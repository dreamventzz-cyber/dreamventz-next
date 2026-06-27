import { useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectLoggedInUser } from '../UserLogin/authSlice';
import axios from 'axios';
import PaymentSelectionModal from '../../components/PaymentSelectionModal';
import InvoiceModal from '../../components/InvoiceModal';

export default function BookingConfirmationWithPartialPayment() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const user = useSelector(selectLoggedInUser);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentTrackingId, setPaymentTrackingId] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceData, setInvoiceData] = useState(null);

  const { packageData, total } = state || {};

  const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL.replace(/\/$/, '');
  const authHeaders = user?.token ? { Authorization: `Bearer ${user.token}` } : {};

  if (!packageData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">No package selected</h2>
          <button
            onClick={() => navigate('/customize-package')}
            className="px-6 py-3 bg-pink-600 text-white rounded-lg font-bold hover:bg-pink-700"
          >
            Start Customizing
          </button>
        </div>
      </div>
    );
  }

  const handleBookNow = () => {
    // Show payment selection modal
    setShowPaymentModal(true);
  };

  const handlePaymentSelection = async (paymentData) => {
    // Validate minimum payment amount
    const minAmount = Math.min(total || 0, 499);
    if (paymentData.paymentType === 'partial' && Number(paymentData.amount) < minAmount) {
      alert(`Minimum partial payment amount is ₹${minAmount}`);
      return;
    }

    setIsProcessing(true);
    try {
      // 1. Create booking first
      const bookingPayload = {
        ...packageData,
        userId: user?._id,
        totalAmount: total,
        paymentStatus: paymentData.paymentType === 'full' ? 'paid' : 'partially_paid'
      };

      const bookingResponse = await axios.post(
        `${API_BASE_URL}/custom-package`,
        bookingPayload,
        {
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders
          },
          withCredentials: true
        }
      );

      const bookingId = bookingResponse.data._id;

      // 2. Create payment tracking
      const paymentTrackingPayload = {
        bookingId: bookingId,
        bookingType: 'CustomPackage',
        totalAmount: total,
        paymentType: paymentData.paymentType,
        initialPaymentAmount: paymentData.amount,
        serviceType: 'custom_package',
        serviceName: packageData.eventType || 'Custom Package',
        notes: `Booking for ${packageData.eventType} on ${packageData.date}`
      };

      const trackingResponse = await axios.post(
        `${API_BASE_URL}/payment-tracking/create`,
        paymentTrackingPayload,
        {
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders
          },
          withCredentials: true
        }
      );

      const trackingId = trackingResponse.data.paymentTracking._id;
      setPaymentTrackingId(trackingId);

      // 3. Create Razorpay order
      const orderPayload = {
        amount: Math.round(paymentData.amount * 100),
        userId: user?._id,
        paymentTrackingId: trackingId
      };

      const { data } = await axios.post(
        `${API_BASE_URL}/payment/create-order`,
        orderPayload,
        {
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders
          },
          withCredentials: true
        }
      );

      if (!data?.orderId) {
        throw new Error(data?.message || 'Unable to create payment order');
      }

      // 4. Initialize Razorpay
      const options = {
        key: data.key || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: data.currency || "INR",
        name: "DreamVentz",
        description: `${paymentData.paymentType === 'full' ? 'Full' : 'Partial'} Payment for ${packageData.eventType}`,
        order_id: data.orderId,
        handler: async function (response) {
          try {
            // 5. Verify Payment
            const verifyResponse = await axios.post(
              `${API_BASE_URL}/payment/verify`,
              {
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                paymentTrackingId: trackingId,
                amount: paymentData.amount
              },
              {
                headers: {
                  'Content-Type': 'application/json',
                  ...authHeaders
                },
                withCredentials: true
              }
            );

            // Show invoice modal instead of alert
            if (verifyResponse.data?.invoice) {
              setInvoiceData(verifyResponse.data.invoice);
              setShowInvoiceModal(true);
            } else {
              // Fallback: just redirect to bookings if no invoice data
              navigate('/user-dashboard?tab=bookings');
            }
            setIsProcessing(false);
          } catch (error) {
            console.error("Payment verification failed", error);
            alert("Payment verification failed. Please contact support.");
            setIsProcessing(false);
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email,
          contact: user?.phone
        },
        theme: {
          color: "#db2777"
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
          }
        }
      };

      const razor = new window.Razorpay(options);
      razor.open();
    } catch (error) {
      console.error("Payment initiation failed", error);
      alert("Could not initiate payment. Please try again.");
      setIsProcessing(false);
    }
  };

  const handleGoToBookings = () => {
    setShowInvoiceModal(false);
    navigate('/user-dashboard?tab=bookings');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">Booking Confirmation</h1>

          {/* Package Details */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Package Details</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Event Type:</span>
                <span className="font-medium">{packageData.eventType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Event Date:</span>
                <span className="font-medium">{packageData.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Location:</span>
                <span className="font-medium">{packageData.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Guests:</span>
                <span className="font-medium">{packageData.guests}</span>
              </div>
            </div>
          </div>

          {/* Total Amount */}
          <div className="border-t pt-6 mb-8">
            <div className="flex justify-between items-center">
              <span className="text-2xl font-bold text-gray-800">Total Amount:</span>
              <span className="text-3xl font-bold text-pink-600">₹{total?.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={handleBookNow}
            disabled={isProcessing}
            className="w-full bg-pink-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-pink-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isProcessing ? 'Processing...' : 'Book Now'}
          </button>

          <p className="text-center text-sm text-gray-500 mt-4">
            You can choose to pay full amount or partial amount in the next step
          </p>
        </div>
      </div>

      {/* Payment Selection Modal */}
      <PaymentSelectionModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        totalAmount={total}
        minPartialAmount={499}
        onPaymentSelect={handlePaymentSelection}
      />

      {/* Invoice Modal - shown after successful payment */}
      <InvoiceModal
        invoiceData={invoiceData}
        isOpen={showInvoiceModal}
        onClose={handleGoToBookings}
        onGoToBookings={handleGoToBookings}
      />
    </div>
  );
}
