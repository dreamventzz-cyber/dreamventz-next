import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiCreditCard, FiCheckCircle, FiX, FiDollarSign } from 'react-icons/fi';
import toast, { Toaster } from 'react-hot-toast';

const SponsorPayment = ({ proposal, onPaymentSuccess, onClose }) => {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000';

  const handlePayment = async () => {
    setIsProcessing(true);
    
    try {
      // Create order on backend
      const response = await fetch(`${API_BASE_URL}/payment/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: proposal.amount * 100, // Amount in paise
          proposalId: proposal._id,
          eventId: proposal.eventId?._id,
          sponsorId: proposal.sponsorId?._id
        })
      });

      if (!response.ok) throw new Error(`Failed with status: ${response.status}`);
      
      const data = await response.json();
      if (data?.success && data?.orderId) {
        handlePaymentVerify(data);
      } else {
        throw new Error(data?.message || 'Unable to create order');
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Payment failed');
      setIsProcessing(false);
    }
  };

  const handlePaymentVerify = (orderData) => {
    if (!window.Razorpay) {
      toast.error("Payment gateway is not available.");
      setIsProcessing(false);
      return;
    }

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: orderData.amount,
      currency: orderData.currency || 'INR',
      name: 'Dream Ventz',
      description: 'Sponsor Payment',
      order_id: orderData.orderId,
      handler: async function (response) {
        try {
          // Verify payment on backend
          const verifyRes = await fetch(`${API_BASE_URL}/api/payment/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: orderData.orderId,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature
            })
          });

          if (!verifyRes.ok) throw new Error('Payment verification failed');
          
          const verifyData = await verifyRes.json();
          if (!verifyData.success) throw new Error('Payment verification failed');

          setIsProcessing(false);
          setIsSuccess(true);
          
          // Call success callback after a delay
          setTimeout(() => {
            onPaymentSuccess({
              proposalId: proposal._id,
              amount: proposal.amount,
              status: 'paid'
            });
          }, 2000);
        } catch (error) {
          console.error(error);
          toast.error('Payment verification failed.');
          setIsProcessing(false);
        }
      },
      prefill: {
        name: proposal.sponsorId?.name || 'Sponsor',
        email: proposal.sponsorId?.email || 'sponsor@example.com',
        contact: proposal.sponsorId?.phone || '9999999999',
      },
      theme: { color: '#0B71B9' }
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCardDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (isSuccess) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      >
        <motion.div 
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          className="bg-white rounded-xl shadow-2xl max-w-md w-full p-8 text-center"
        >
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiCheckCircle className="text-green-600 text-3xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h2>
          <p className="text-gray-600 mb-4">
            Your payment of ₹{proposal.amount?.toLocaleString()} has been processed successfully.
          </p>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-green-800">
              Proposal ID: {proposal._id}<br />
              Event: {proposal.eventId?.eventName}<br />
              Sponsor: {proposal.sponsorId?.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-full bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 transition-colors"
          >
            Close
          </button>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
    >
      <Toaster />
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6"
      >
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Complete Payment</h2>
            <p className="text-sm text-gray-600">Proposal for {proposal.eventId?.eventName}</p>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <FiX className="text-xl" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Payment Summary */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600">Amount:</span>
              <span className="font-bold text-lg">₹{proposal.amount?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Event:</span>
              <span>{proposal.eventId?.eventName}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Sponsor:</span>
              <span>{proposal.sponsorId?.name}</span>
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Payment Method</label>
            <div className="space-y-2">
              <label className="flex items-center space-x-3">
                <input
                  type="radio"
                  value="card"
                  checked={paymentMethod === 'card'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <FiCreditCard className="text-gray-400" />
                <span>Credit/Debit Card</span>
              </label>
            </div>
          </div>

          {/* Card Details */}
          {paymentMethod === 'card' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
                <input
                  type="text"
                  name="number"
                  value={cardDetails.number}
                  onChange={handleInputChange}
                  placeholder="1234 5678 9012 3456"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                  <input
                    type="text"
                    name="expiry"
                    value={cardDetails.expiry}
                    onChange={handleInputChange}
                    placeholder="MM/YY"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                  <input
                    type="text"
                    name="cvv"
                    value={cardDetails.cvv}
                    onChange={handleInputChange}
                    placeholder="123"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Cardholder Name</label>
                <input
                  type="text"
                  name="name"
                  value={cardDetails.name}
                  onChange={handleInputChange}
                  placeholder="John Doe"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          )}

          {/* Payment Button */}
          <button
            onClick={handlePayment}
            disabled={isProcessing}
            className={`w-full py-3 px-6 rounded-lg transition-colors flex items-center justify-center ${
              isProcessing 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isProcessing ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Processing...
              </>
            ) : (
              <>
                <FiDollarSign className="mr-2" />
                Pay ₹{proposal.amount?.toLocaleString()}
              </>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SponsorPayment; 