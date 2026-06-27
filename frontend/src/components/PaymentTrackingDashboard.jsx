import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  CreditCard,
  CheckCircle,
  AlertCircle,
  Clock,
  DollarSign,
  Calendar,
  TrendingUp,
  Download,
  Eye,
  X
} from 'lucide-react';

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
const PaymentTrackingDashboard = () => {
  const [paymentTrackings, setPaymentTrackings] = useState([]);
  const [pkgPayments, setPkgPayments] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');

  useEffect(() => {
    fetchPaymentTrackings();
    fetchStatistics();
    fetchPkgBookings();
  }, []);

  const fetchPaymentTrackings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/payment-tracking/user/my-payments`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      setPaymentTrackings(response.data.paymentTrackings);
    } catch (error) {
      console.error('Error fetching payment trackings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/payment-tracking/statistics`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      setStatistics(response.data.overall);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const fetchPkgBookings = async () => {
    try {
      // Get userId from localStorage
      const userStr = localStorage.getItem('user');
      if (!userStr) return;
      const userObj = JSON.parse(userStr);
      const userId = userObj?._id || userObj?.id || userObj?.userId;
      if (!userId) return;

      const response = await axios.get(`${API_BASE_URL}/pre-designed-packages/user/bookings/${userId}`, {
        withCredentials: true
      });
      const bookings = response.data?.data || [];

      // Shape them to look like payment tracking entries
      const shaped = bookings.map((bk) => {
        // Derive amounts — always use invoice as fallback for old DB records
        const invoicePaid = bk.invoiceId?.payment?.paidAmount || 0;
        const invoiceRemaining = bk.invoiceId?.payment?.remainingAmount ?? null;
        const totalAmt = bk.amount || 0;

        const paidAmt = bk.advancePaid > 0 ? bk.advancePaid : invoicePaid;
        const remainingAmt =
          bk.remainingAmount > 0 ? bk.remainingAmount :
            invoiceRemaining !== null && invoiceRemaining > 0 ? invoiceRemaining :
              Math.max(0, totalAmt - paidAmt);

        // Always re-derive status from amounts — never trust DB status alone
        let pStatus;
        if (paidAmt <= 0) pStatus = 'pending';
        else if (paidAmt >= totalAmt || remainingAmt <= 0) pStatus = 'fully_paid';
        else pStatus = 'advance_paid';

        return {
          _id: bk._id,
          _isPkgBooking: true,
          _origBooking: bk,
          serviceName: bk.packageTitle,
          serviceType: 'pre-designed package',
          totalAmount: totalAmt,
          paidAmount: paidAmt,
          remainingAmount: remainingAmt,
          paymentStatus:
            pStatus === 'fully_paid' ? 'fully_paid' :
              pStatus === 'advance_paid' ? 'partially_paid' : 'pending',
          createdAt: bk.createdAt,
          bookingId: bk,
          userId: userId,
        };
      });
      setPkgPayments(shaped);
    } catch (err) {
      console.warn('Could not fetch package payments:', err.message);
    }
  };

  const handlePayRemaining = (payment) => {
    setSelectedPayment(payment);
    setPaymentAmount(payment.remainingAmount.toString());
    setShowPaymentModal(true);
  };

  const handleViewDetails = (payment) => {
    setSelectedPayment(payment);
    setShowDetailsModal(true);
  };

  const initiatePayment = async () => {
    try {
      const token = localStorage.getItem('token');
      const amount = parseFloat(paymentAmount);

      if (!amount || amount <= 0 || amount > selectedPayment.remainingAmount) {
        alert('Invalid payment amount');
        return;
      }

      // Check if Razorpay is loaded
      if (!window.Razorpay) {
        alert('Razorpay SDK not loaded. Please refresh the page.');
        return;
      }

      // Create Razorpay order
      const orderResponse = await axios.post(
        `${API_BASE_URL}/payment/create-order`,
        {
          amount: Math.round(amount * 100),
          userId: selectedPayment.userId,
          paymentTrackingId: selectedPayment._id
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          withCredentials: true
        }
      );

      if (!orderResponse.data?.orderId) {
        throw new Error(orderResponse.data?.message || 'Unable to create payment order');
      }

      const { orderId, key } = orderResponse.data;

      // Initialize Razorpay
      const options = {
        key: key || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: Math.round(amount * 100),
        currency: "INR",
        name: "DreamVentz",
        description: `Payment for ${selectedPayment.serviceName}`,
        order_id: orderId,
        timeout: 900, // 15 minutes timeout
        handler: async function (response) {
          try {
            console.log('Payment successful, verifying...', {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              paymentTrackingId: selectedPayment._id,
              amount: amount
            });

            // Verify payment
            const verifyResponse = await axios.post(
              `${API_BASE_URL}/payment/verify`,
              {
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                paymentTrackingId: selectedPayment._id,
                amount: amount // Send in rupees
              },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                  'Content-Type': 'application/json'
                },
                withCredentials: true
              }
            );

            console.log('Verification response:', verifyResponse.data);

            if (verifyResponse.data.success) {
              // If paying remaining for a pre-designed package booking,
              // also update the booking + invoice records
              if (selectedPayment._isPkgBooking) {
                try {
                  await axios.post(
                    `${API_BASE_URL}/pre-designed-packages/pay-remaining`,
                    {
                      bookingId: selectedPayment._id,
                      razorpayOrderId: response.razorpay_order_id,
                      razorpayPaymentId: response.razorpay_payment_id,
                      razorpaySignature: response.razorpay_signature,
                      amount: amount,
                    },
                    { withCredentials: true }
                  );
                } catch (pkgErr) {
                  console.warn('pkg pay-remaining update failed:', pkgErr.message);
                }
              }

              alert('Payment Successful! Your payment has been recorded.');
              setShowPaymentModal(false);
              // Refresh all payment data
              await fetchPaymentTrackings();
              await fetchStatistics();
              await fetchPkgBookings();
            } else {
              throw new Error(verifyResponse.data.message || 'Verification failed');
            }
          } catch (error) {
            console.error("Payment verification failed", error);
            const errorMsg = error.response?.data?.message || error.message || "Payment verification failed";
            alert(`Payment verification failed: ${errorMsg}. Please contact support with your transaction ID: ${response.razorpay_payment_id}`);
          }
        },
        prefill: {
          contact: selectedPayment.phone || ''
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
          errorMsg += 'Payment timed out. Please complete the payment on your phone within 15 minutes.';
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
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock },
      partially_paid: { bg: 'bg-blue-100', text: 'text-blue-800', icon: TrendingUp },
      fully_paid: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
      refunded: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`}>
        <Icon size={16} className="mr-1" />
        {status.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0B71B9]"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Payment Tracking</h1>
        <p className="text-gray-600">Track all your payments and pending amounts</p>
      </div>

      {/* Statistics Cards */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
                <p className="text-2xl font-bold text-gray-800">{statistics.totalBookings}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <CreditCard className="text-blue-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                <p className="text-2xl font-bold text-gray-800">
                  ₹{statistics.totalAmount.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <DollarSign className="text-purple-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Amount Paid</p>
                <p className="text-2xl font-bold text-green-600">
                  ₹{statistics.totalPaid.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <CheckCircle className="text-green-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Amount Remaining</p>
                <p className="text-2xl font-bold text-red-600">
                  ₹{statistics.totalRemaining.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="bg-red-100 p-3 rounded-lg">
                <AlertCircle className="text-red-600" size={24} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Tracking List */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-[#0B71B9] to-[#001B44]">
          <h2 className="text-xl font-bold text-white">Your Payments</h2>
        </div>

        {(() => {
          const allPayments = [...paymentTrackings, ...pkgPayments].sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );
          return allPayments.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <CreditCard size={48} className="mx-auto mb-4 text-gray-400" />
              <p>No payment records found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Service
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Paid Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Remaining
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Progress
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {allPayments.map((payment) => {
                    const progress = (payment.paidAmount / payment.totalAmount) * 100;
                    return (
                      <tr key={payment._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div>
                            <div className="font-medium text-gray-900">{payment.serviceName || 'N/A'}</div>
                            <div className="text-sm text-gray-500 capitalize">{payment.serviceType}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-900">
                          ₹{payment.totalAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="px-6 py-4 text-green-600 font-medium">
                          ₹{payment.paidAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="px-6 py-4 text-red-600 font-medium">
                          ₹{payment.remainingAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(payment.paymentStatus)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div
                              className="bg-[#0B71B9] h-2.5 rounded-full transition-all duration-300"
                              style={{ width: `${progress}%` }}
                            ></div>
                          </div>
                          <div className="text-xs text-gray-600 mt-1">{progress.toFixed(0)}%</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleViewDetails(payment)}
                              className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-1"
                            >
                              <Eye size={16} />
                              View Details
                            </button>
                            {payment.remainingAmount > 0 && (
                              <button
                                onClick={() => handlePayRemaining(payment)}
                                className="bg-[#0B71B9] text-white px-3 py-2 rounded-lg hover:bg-[#001B44] transition-colors text-sm font-medium"
                              >
                                Pay Now
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        })()}
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Complete Payment</h3>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Service: <span className="font-medium text-gray-800">{selectedPayment.serviceName}</span></p>
              <p className="text-sm text-gray-600 mb-2">Remaining Amount: <span className="font-medium text-red-600">₹{selectedPayment.remainingAmount.toLocaleString('en-IN')}</span></p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter Amount to Pay
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">₹</span>
                <input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  max={selectedPayment.remainingAmount}
                  className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent text-black"

                />
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowPaymentModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={initiatePayment}
                className="flex-1 px-4 py-2 bg-[#0B71B9] text-white rounded-lg hover:bg-[#001B44]"
              >
                Proceed to Pay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Details Modal */}
      {showDetailsModal && selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold text-gray-800">Payment Details</h3>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Booking Information */}
            {selectedPayment.bookingId && typeof selectedPayment.bookingId === 'object' && (
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Your Booking Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  {/* Customer Details */}
                  {(selectedPayment.bookingId.customerName || selectedPayment.bookingId.contactInfo?.name) && (
                    <div>
                      <p className="text-sm text-gray-600">Name</p>
                      <p className="font-medium text-gray-800">
                        {selectedPayment.bookingId.customerName || selectedPayment.bookingId.contactInfo?.name}
                      </p>
                    </div>
                  )}
                  {(selectedPayment.bookingId.email || selectedPayment.bookingId.contactInfo?.email) && (
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium text-gray-800">
                        {selectedPayment.bookingId.email || selectedPayment.bookingId.contactInfo?.email}
                      </p>
                    </div>
                  )}
                  {(selectedPayment.bookingId.phone || selectedPayment.bookingId.contactInfo?.phone) && (
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <p className="font-medium text-gray-800">
                        {selectedPayment.bookingId.phone || selectedPayment.bookingId.contactInfo?.phone}
                      </p>
                    </div>
                  )}

                  {/* Event Details */}
                  {(selectedPayment.bookingId.eventDate || selectedPayment.bookingId.date) && (
                    <div>
                      <p className="text-sm text-gray-600">Event Date</p>
                      <p className="font-medium text-gray-800">
                        {selectedPayment.bookingId.eventDate
                          ? new Date(selectedPayment.bookingId.eventDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })
                          : selectedPayment.bookingId.date
                        }
                      </p>
                    </div>
                  )}
                  {selectedPayment.bookingId.eventType && (
                    <div>
                      <p className="text-sm text-gray-600">Event Type</p>
                      <p className="font-medium text-gray-800 capitalize">{selectedPayment.bookingId.eventType}</p>
                    </div>
                  )}
                  {(selectedPayment.bookingId.venue || selectedPayment.bookingId.location) && (
                    <div className="col-span-2">
                      <p className="text-sm text-gray-600">Venue/Location</p>
                      <p className="font-medium text-gray-800">
                        {selectedPayment.bookingId.venue || selectedPayment.bookingId.location}
                      </p>
                    </div>
                  )}
                  {selectedPayment.bookingId.guests && (
                    <div>
                      <p className="text-sm text-gray-600">Number of Guests</p>
                      <p className="font-medium text-gray-800">{selectedPayment.bookingId.guests}</p>
                    </div>
                  )}
                  {selectedPayment.bookingId.status && (
                    <div>
                      <p className="text-sm text-gray-600">Booking Status</p>
                      <p className="font-medium text-gray-800 capitalize">{selectedPayment.bookingId.status}</p>
                    </div>
                  )}
                </div>

                {/* Special Requirements / Additional Requests */}
                {(selectedPayment.bookingId.specialRequirements || selectedPayment.bookingId.notes) && (
                  <div className="mt-4 pt-4 border-t border-blue-200">
                    <p className="text-sm font-semibold text-gray-700 mb-2">
                      {selectedPayment.bookingId.specialRequirements ? 'Your Special Requirements' : 'Additional Notes'}
                    </p>
                    <p className="text-sm text-gray-600 bg-white p-3 rounded">
                      {selectedPayment.bookingId.specialRequirements || selectedPayment.bookingId.notes}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Payment Summary */}
            <div className="bg-gradient-to-r from-blue-50/50 to-blue-50 rounded-lg p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-800 mb-3">Service Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Service Name</p>
                  <p className="font-medium text-gray-800">{selectedPayment.serviceName || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Service Type</p>
                  <p className="font-medium text-gray-800 capitalize">{selectedPayment.serviceType}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Booking Created</p>
                  <p className="font-medium text-gray-800">
                    {new Date(selectedPayment.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Payment Status</p>
                  <div className="mt-1">{getStatusBadge(selectedPayment.paymentStatus)}</div>
                </div>
              </div>
            </div>

            {/* Payment Breakdown */}
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-800 mb-4">Payment Breakdown</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                  <span className="text-gray-600">Total Amount</span>
                  <span className="font-semibold text-xl text-gray-800">
                    ₹{selectedPayment.totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                  <span className="text-gray-600">Amount Paid</span>
                  <span className="font-semibold text-xl text-green-600">
                    ₹{selectedPayment.paidAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                  <span className="text-gray-600">Amount Remaining</span>
                  <span className="font-semibold text-xl text-red-600">
                    ₹{selectedPayment.remainingAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="pt-2">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600">Payment Progress</span>
                    <span className="text-sm font-medium text-gray-800">
                      {((selectedPayment.paidAmount / selectedPayment.totalAmount) * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-[#0B71B9] to-[#001B44] h-3 rounded-full transition-all duration-300"
                      style={{ width: `${(selectedPayment.paidAmount / selectedPayment.totalAmount) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment History */}
            {selectedPayment.payments && selectedPayment.payments.length > 0 && (
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-4">Payment History</h4>
                <div className="space-y-3">
                  {selectedPayment.payments.map((payment, index) => (
                    <div key={index} className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-gray-800">Payment #{index + 1}</p>
                          <p className="text-sm text-gray-600">
                            {new Date(payment.paidAt).toLocaleString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-green-600">
                            ₹{payment.amount.toLocaleString('en-IN')}
                          </p>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${payment.status === 'success' ? 'bg-green-100 text-green-800' :
                            payment.status === 'failed' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                            {payment.status}
                          </span>
                        </div>
                      </div>
                      {payment.razorpay_payment_id && (
                        <div className="mt-2 text-xs text-gray-500">
                          <p>Payment ID: {payment.razorpay_payment_id}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {selectedPayment.notes && (
              <div className="bg-blue-50 rounded-lg p-4 mb-6">
                <h4 className="text-sm font-semibold text-gray-800 mb-2">Notes</h4>
                <p className="text-sm text-gray-600">{selectedPayment.notes}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
              {selectedPayment.remainingAmount > 0 && (
                <button
                  onClick={() => {
                    setShowDetailsModal(false);
                    handlePayRemaining(selectedPayment);
                  }}
                  className="flex-1 px-4 py-2 bg-[#0B71B9] text-white rounded-lg hover:bg-[#001B44] transition-colors"
                >
                  Pay Remaining Amount
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentTrackingDashboard;
