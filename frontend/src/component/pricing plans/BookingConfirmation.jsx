import { useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectLoggedInUser } from '../UserLogin/authSlice';
import axios from 'axios';
import PaymentSelectionModal from '../../components/PaymentSelectionModal';
import InvoiceModal from '../../components/InvoiceModal';

export default function BookingConfirmation() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const user = useSelector(selectLoggedInUser);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentTrackingId, setPaymentTrackingId] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceData, setInvoiceData] = useState(null);

  const { packageData = {}, total = 0 } = state || {};

  const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL.replace(/\/$/, '');
  const authHeaders = {};
  const MIN_ADVANCE_DAYS = 7;

  const validateEventDate = () => {
    const eventDateStr = packageData?.eventDate;
    if (!eventDateStr) return false;
    const eventDate = new Date(eventDateStr);
    if (Number.isNaN(eventDate.getTime())) return false;

    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const eventDay = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate());
    const diffDays = (eventDay - startOfToday) / (1000 * 60 * 60 * 24);
    return diffDays >= MIN_ADVANCE_DAYS;
  };

  if (!packageData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">No package selected</h2>
          <button
            onClick={() => navigate('/customize-package')}
            className="px-6 py-3 bg-[#0B71B9] text-white rounded-lg font-bold hover:bg-[#001B44]"
          >
            Start Customizing
          </button>
        </div>
      </div>
    );
  }

  const handleBookNow = () => {
    console.log("USER:", user);
    console.log("TOKEN:", user?.token);

    console.log('Book Now clicked!');
    console.log('Total amount:', total);
    console.log('Package data:', packageData);

    if (!validateEventDate()) {
      alert(`Bookings must be made at least ${MIN_ADVANCE_DAYS} days before the event date.`);
      return;
    }

    console.log('Opening payment modal...');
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
      // Ensure user._id is defined before proceeding
      if (!user?._id) {
        console.error("User ID is missing. Cannot proceed with payment.", user);
        alert("User authentication is required. Please log in again.");
        setIsProcessing(false);
        return;
      }

      // Log user object for debugging
      console.log("User object:", user);

      // 1. Create booking first
      const bookingPayload = {
        ...packageData,
        userId: user?._id, // Updated to use user._id
        totalAmount: total,
        paymentStatus: paymentData.paymentType === 'full' ? 'paid' : 'partially_paid'
      };

      const bookingResponse = await axios.post(
        `${API_BASE_URL}/custom-package`,
        bookingPayload,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          withCredentials: true // Ensure cookies are sent
        }
      );

      const booking = bookingResponse?.data?.booking;

      if (!booking || !booking._id) {
        throw new Error("Booking was not created. Cannot continue payment.");
      }

      const bookingId = booking._id;

      // 2. Create payment tracking
      const paymentTrackingPayload = {
        bookingId: bookingId,
        userId: user?._id, // Added userId
        bookingType: 'CustomPackage',
        totalAmount: total,
        paymentType: paymentData.paymentType,
        initialPaymentAmount: paymentData.amount,
        serviceType: 'custom_package',
        serviceName: packageData.eventType || 'Custom Package',
        notes: `Booking for ${packageData.eventType} on ${packageData.eventDate}`
      };

      const trackingResponse = await axios.post(
        `${API_BASE_URL}/payment-tracking/create`,
        paymentTrackingPayload,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          withCredentials: true
        }
      );

      const paymentTracking = trackingResponse?.data?.paymentTracking;

      if (!paymentTracking || !paymentTracking._id) {
        throw new Error("Payment tracking was not created. Cannot continue payment.");
      }

      const trackingId = paymentTracking._id;
      setPaymentTrackingId(trackingId);

      // 3. Create Razorpay order
      const orderPayload = {
        amount: Math.round(paymentData.amount * 100),
        userId: user?._id, // Updated to use user._id
        paymentTrackingId: trackingId
      };

      const { data } = await axios.post(
        `${API_BASE_URL}/payment/create-order`,
        orderPayload,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          withCredentials: true
        }
      );

      if (!data?.orderId) {
        throw new Error(data?.message || 'Unable to create payment order');
      }

      // Check if Razorpay is loaded
      if (!window.Razorpay) {
        throw new Error('Razorpay SDK not loaded. Please refresh the page.');
      }

      // 4. Initialize Razorpay
      const options = {
        key: data.key || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: data.currency || "INR",
        name: "DreamVentz",
        description: `${paymentData.paymentType === 'full' ? 'Full' : 'Partial'} Payment for ${packageData.eventType}`,
        order_id: data.orderId,
        timeout: 900, // 15 minutes timeout (in seconds)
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
                amount: paymentData.amount // Send in rupees
              },
              {
                headers: {
                  'Content-Type': 'application/json',
                },
                withCredentials: true
              }
            );

            // Show invoice after successful payment
            if (verifyResponse.data?.invoice) {
              setInvoiceData(verifyResponse.data.invoice);
              setShowInvoiceModal(true);
            } else {
              navigate('/user-dashboard?tab=bookings');
            }
            setIsProcessing(false);
          } catch (error) {
            console.error("Payment verification failed", error);
            alert("Payment verification failed. Please contact support.");
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email,
          contact: user?.phone
        },
        theme: {
          color: "#0B71B9"
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
            alert('Payment cancelled. You can try again when ready.');
          },
          escape: true,
          confirm_close: true
        },
        retry: {
          enabled: true,
          max_count: 3
        }
      };

      const razor = new window.Razorpay(options);

      // Handle payment failures
      razor.on('payment.failed', function (response) {
        console.error('=== RAZORPAY PAYMENT FAILED ===');
        console.error('Error Code:', response.error.code);
        console.error('Error Description:', response.error.description);
        console.error('Error Reason:', response.error.reason);

        let errorMsg = 'Payment failed. ';
        if (response.error.reason === 'payment_timed_out') {
          errorMsg += 'Payment timed out. Please complete the payment on your phone within the time limit.';
        } else if (response.error.reason === 'payment_cancelled') {
          errorMsg += 'Payment was cancelled.';
        } else {
          errorMsg += response.error.description || 'Please try again.';
        }

        alert(errorMsg);
        setIsProcessing(false);
      });

      razor.open();
    } catch (error) {
      console.error("Payment initiation failed", error);
      const errorMessage = error.response?.data?.message || error.message || "Could not initiate payment. Please try again.";
      alert(errorMessage);
      setIsProcessing(false);
    }
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    try {
      if (!validateEventDate()) {
        alert(`Bookings must be made at least ${MIN_ADVANCE_DAYS} days before the event date.`);
        return;
      }

      // 1. Create Order
      const orderPayload = {
        amount: Math.round(Number(total || 0) * 100), // convert to paise
        userId: user?._id, // Updated to use user._id
        packageDetails: packageData
      };

      const { data } = await axios.post(
        `${API_BASE_URL}/payment/create-order`,
        orderPayload,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          withCredentials: true
        }
      );

      if (!data?.orderId) {
        throw new Error(data?.message || 'Unable to create payment order');
      }

      // Check if Razorpay is loaded
      if (!window.Razorpay) {
        throw new Error('Razorpay SDK not loaded. Please refresh the page.');
      }

      // 2. Initialize Razorpay
      const options = {
        key: data.key || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: data.currency || "INR",
        name: "DreamVentz",
        description: "Custom Event Package Booking",
        order_id: data.orderId,
        timeout: 900, // 15 minutes timeout
        handler: async function (response) {
          // 3. Verify Payment
          try {
            await axios.post(
              `${API_BASE_URL}/payment/verify`,
              {
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature
              },
              {
                headers: {
                  'Content-Type': 'application/json',
                },
                withCredentials: true
              }
            );

            const bookingPayload = {
              ...packageData,
              userId: user?._id, // Updated to use user._id
              totalAmount: total,
              paymentStatus: paymentData.paymentType === 'full' ? 'paid' : 'partially_paid'
            };


            await axios.post(
              `${API_BASE_URL}/custom-package`,
              bookingPayload,
              {
                headers: {
                  'Content-Type': 'application/json',
                },
                withCredentials: true
              }
            );

            alert('Booking Successful!');
            navigate('/user-dashboard');
          } catch (error) {
            console.error("Payment verification failed", error);
            alert("Payment verification failed. Please contact support.");
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
          contact: user.phone
        },
        theme: {
          color: "#0B71B9"
        },
        modal: {
          ondismiss: function () {
            alert('Payment cancelled. You can try again when ready.');
          },
          escape: true,
          confirm_close: true
        },
        retry: {
          enabled: true,
          max_count: 3
        }
      };

      const razor = new window.Razorpay(options);

      razor.on('payment.failed', function (response) {
        console.error('=== RAZORPAY PAYMENT FAILED ===');
        console.error('Error Code:', response.error.code);
        console.error('Error Description:', response.error.description);
        console.error('Error Reason:', response.error.reason);

        let errorMsg = 'Payment failed. ';
        if (response.error.reason === 'payment_timed_out') {
          errorMsg += 'Payment timed out. Please complete the payment on your phone within the time limit.';
        } else if (response.error.reason === 'payment_cancelled') {
          errorMsg += 'Payment was cancelled.';
        } else {
          errorMsg += response.error.description || 'Please try again.';
        }

        alert(errorMsg);
      });

      razor.open();
    } catch (error) {
      console.error("Payment initiation failed", error);
      const errorMessage = error.response?.data?.message || error.message || "Could not initiate payment. Please try again.";
      alert(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-[#0B71B9] px-6 py-4">
          <h1 className="text-2xl font-bold text-white">Confirm Booking</h1>
        </div>

        <div className="p-8 space-y-6">
          <div className="border-b pb-4">
            <h2 className="text-xl font-bold text-gray-800 mb-2">Event Summary</h2>
            <p className="text-gray-600"><strong>Event Name:</strong> {packageData.eventName}</p>
            <p className="text-gray-600"><strong>Type:</strong> {packageData.eventType}</p>
            <p className="text-gray-600"><strong>Date:</strong> {packageData.eventDate}</p>
            <p className="text-gray-600"><strong>Time:</strong> {packageData.startTime} - {packageData.endTime}</p>
            <p className="text-gray-600"><strong>Location:</strong> {packageData.location}</p>
            <p className="text-gray-600"><strong>Guests:</strong> {packageData.guestCount}</p>
          </div>

          <div className="border-b pb-4">
            <h2 className="text-xl font-bold text-gray-800 mb-2">Selected Services</h2>
            <ul className="space-y-2 text-gray-600">
              {packageData.selectedVenue && <li>• Venue: {packageData.selectedVenue.name}</li>}
              {packageData.cuisineType && <li>• Catering: {packageData.menuType} ({packageData.numberOfPlates} plates)</li>}
              {packageData.decorStyle && <li>• Décor: {packageData.decorStyle.name}</li>}
              {packageData.photographyPackage && <li>• Photography: {packageData.photographyPackage.name}</li>}
              {packageData.entertainment?.length > 0 && (
                <li>• Entertainment: {packageData.entertainment.length} items selected</li>
              )}            </ul>
          </div>

          <div className="flex justify-between items-center pt-4">
            <div>
              <p className="text-gray-500">Total Amount Payable</p>
              <p className="text-3xl font-bold text-[#0B71B9]">₹{total.toLocaleString()}</p>
            </div>
            <button
              onClick={handleBookNow}
              disabled={isProcessing}
              className="px-8 py-3 bg-[#0B71B9] text-white font-bold rounded-lg hover:bg-[#001B44] disabled:opacity-50 transition-colors"
            >
              {isProcessing ? 'Processing...' : 'Book Now'}
            </button>
          </div>
        </div>
      </div>

      {/* Payment Selection Modal */}
      <PaymentSelectionModal
        isOpen={showPaymentModal}
        onClose={() => {
          console.log('Closing modal');
          setShowPaymentModal(false);
        }}
        totalAmount={total || 0}
        minPartialAmount={499}
        onPaymentSelect={handlePaymentSelection}
      />

      {/* Invoice Modal - shown after successful payment */}
      <InvoiceModal
        invoiceData={invoiceData}
        isOpen={showInvoiceModal}
        onClose={() => {
          setShowInvoiceModal(false);
          navigate('/user-dashboard?tab=bookings');
        }}
        onGoToBookings={() => {
          setShowInvoiceModal(false);
          navigate('/user-dashboard?tab=bookings');
        }}
      />
    </div>
  );
}
