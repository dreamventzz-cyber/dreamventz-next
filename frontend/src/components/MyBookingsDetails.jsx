import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, MapPin, Users, Package, CreditCard, CheckCircle, Clock, AlertCircle, Download, Eye, X } from 'lucide-react';

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
const MyBookingsDetails = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('token');

      // Fetch custom packages with payment details
      const customPackagesResponse = await axios.get(
        `${API_BASE_URL}/custom-package/user/my-packages`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true
        }
      );

      // Fetch payment trackings
      const paymentTrackingsResponse = await axios.get(
        `${API_BASE_URL}/payment-tracking/user/my-payments`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true
        }
      );

      // Combine data
      const packagesWithPayments = customPackagesResponse.data.packages.map(pkg => {
        const payment = paymentTrackingsResponse.data.paymentTrackings.find(
          pt => pt.bookingId?._id === pkg._id
        );
        return {
          ...pkg,
          paymentDetails: payment || pkg.paymentTrackingId
        };
      });

      setBookings(packagesWithPayments);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setShowDetailsModal(true);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock, label: 'Pending' },
      partially_paid: { bg: 'bg-blue-100', text: 'text-blue-800', icon: CreditCard, label: 'Partially Paid' },
      fully_paid: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle, label: 'Fully Paid' },
      confirmed: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle, label: 'Confirmed' }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`}>
        <Icon size={16} className="mr-1" />
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return `₹${(amount || 0).toLocaleString('en-IN')}`;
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
        <h1 className="text-3xl font-bold text-gray-800 mb-2">My Bookings</h1>
        <p className="text-gray-600">View all your event bookings and payment details</p>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <Package size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 text-lg">No bookings found</p>
          <p className="text-gray-500 mt-2">Start planning your dream event!</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {bookings.map((booking) => (
            <div key={booking._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">
                      {booking.eventType || 'Custom Package'}
                    </h3>
                    <div className="flex items-center text-gray-600 text-sm space-x-4">
                      <span className="flex items-center">
                        <Calendar size={16} className="mr-1" />
                        {formatDate(booking.date || booking.eventDate)}
                      </span>
                      <span className="flex items-center">
                        <Users size={16} className="mr-1" />
                        {booking.guests || 0} Guests
                      </span>
                      <span className="flex items-center">
                        <MapPin size={16} className="mr-1" />
                        {booking.location || 'N/A'}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    {getStatusBadge(booking.paymentDetails?.paymentStatus || booking.status)}
                    <p className="text-2xl font-bold text-[#0B71B9] mt-2">
                      {formatCurrency(booking.total || booking.totalAmount)}
                    </p>
                    <p className="text-sm text-gray-500">Total Amount</p>
                  </div>
                </div>

                {/* Payment Summary */}
                {booking.paymentDetails && (
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <h4 className="font-semibold text-gray-700 mb-3">Payment Summary</h4>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Total Amount</p>
                        <p className="font-semibold text-gray-800">
                          {formatCurrency(booking.paymentDetails.totalAmount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Paid Amount</p>
                        <p className="font-semibold text-green-600">
                          {formatCurrency(booking.paymentDetails.paidAmount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Remaining Amount</p>
                        <p className="font-semibold text-orange-600">
                          {formatCurrency(booking.paymentDetails.remainingAmount)}
                        </p>
                      </div>
                    </div>

                    {/* Payment History */}
                    {booking.paymentDetails.payments && booking.paymentDetails.payments.length > 0 && (
                      <div className="mt-4 border-t pt-4">
                        <h5 className="font-semibold text-gray-700 mb-2">Payment History</h5>
                        <div className="space-y-2">
                          {booking.paymentDetails.payments.map((payment, index) => (
                            <div key={index} className="flex justify-between items-center text-sm bg-white p-2 rounded">
                              <div>
                                <span className="text-gray-600">
                                  {formatDate(payment.paidAt)}
                                </span>
                                {payment.razorpay_payment_id && (
                                  <span className="text-xs text-gray-400 ml-2">
                                    ID: {payment.razorpay_payment_id.substring(0, 20)}...
                                  </span>
                                )}
                              </div>
                              <span className="font-semibold text-green-600">
                                {formatCurrency(payment.amount)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Booking Details Preview */}
                <div className="mb-4">
                  <h4 className="font-semibold text-gray-700 mb-2">Booking Details</h4>
                  <div className="grid grid-cols-2 gap-3 bg-blue-50 p-3 rounded-lg mb-3">
                    <div>
                      <p className="text-xs text-gray-500">Event Date</p>
                      <p className="text-sm font-medium text-gray-800">{formatDate(booking.date || booking.eventDate)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Event Time</p>
                      <p className="text-sm font-medium text-gray-800">
                        {booking.startTime || 'N/A'} - {booking.endTime || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Location</p>
                      <p className="text-sm font-medium text-gray-800">{booking.location || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Number of Guests</p>
                      <p className="text-sm font-medium text-gray-800">{booking.guests || 0}</p>
                    </div>
                  </div>

                  {/* Venue Information */}
                  {booking.needsVenue && booking.venueDetails && (
                    <div className="bg-purple-50 p-3 rounded-lg mb-3">
                      <p className="text-xs font-semibold text-purple-800 mb-1">📍 Venue Booked</p>
                      <p className="text-sm font-medium text-gray-800">
                        {booking.venueDetails.name || 'Venue Selected'}
                      </p>
                      {booking.venueDetails.location && (
                        <p className="text-xs text-gray-600">{booking.venueDetails.location}</p>
                      )}
                      {booking.venueDetails.capacity && (
                        <p className="text-xs text-gray-600">Capacity: {booking.venueDetails.capacity} guests</p>
                      )}
                    </div>
                  )}

                  {/* Selected Vendors */}
                  {booking.selectedVendors && Object.keys(booking.selectedVendors).length > 0 && (
                    <div className="bg-green-50 p-3 rounded-lg mb-3">
                      <p className="text-xs font-semibold text-green-800 mb-2">🎯 Selected Vendors</p>
                      <div className="space-y-1">
                        {Object.entries(booking.selectedVendors).map(([service, vendorId]) => (
                          <div key={service} className="flex justify-between text-xs">
                            <span className="text-gray-600 capitalize">{service}:</span>
                            <span className="text-gray-800 font-medium">
                              {typeof vendorId === 'object' ? JSON.stringify(vendorId) : vendorId}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <h4 className="font-semibold text-gray-700 mb-2 mt-3">Services Included</h4>
                  <div className="flex flex-wrap gap-2">
                    {booking.needsVenue && (
                      <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                        🏛️ Venue
                      </span>
                    )}
                    {booking.selectedServices && Object.keys(booking.selectedServices).length > 0 && (
                      Object.keys(booking.selectedServices).map((service) => (
                        <span key={service} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm capitalize">
                          {service === 'catering' && '🍽️'}
                          {service === 'decor' && '🎨'}
                          {service === 'photography' && '📸'}
                          {service === 'entertainment' && '🎵'}
                          {service === 'mehndi' && '✋'}
                          {service === 'makeup' && '💄'}
                          {' '}{service}
                        </span>
                      ))
                    )}
                    {booking.coordinationCharge && (
                      <span className="px-3 py-1 bg-blue-100 text-[#001B44] rounded-full text-sm">
                        🎯 Event Coordination
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button
                    onClick={() => handleViewDetails(booking)}
                    className="flex items-center px-4 py-2 bg-[#0B71B9] text-white rounded-lg hover:bg-[#001B44] transition-colors"
                  >
                    <Eye size={16} className="mr-2" />
                    View Full Details
                  </button>
                  {booking.paymentDetails?.remainingAmount > 0 && (
                    <button className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                      <CreditCard size={16} className="mr-2" />
                      Pay Remaining Amount
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Booking Details</h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Event Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">📅 Event Information</h3>
                <div className="grid grid-cols-2 gap-4 bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200">
                  <div>
                    <p className="text-sm text-gray-500">Event Name</p>
                    <p className="font-medium text-gray-900">{selectedBooking.eventName || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Event Type</p>
                    <p className="font-medium text-gray-900">{selectedBooking.eventType || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Event Date</p>
                    <p className="font-medium text-blue-700">{formatDate(selectedBooking.date || selectedBooking.eventDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Event Time</p>
                    <p className="font-medium text-gray-900">
                      {selectedBooking.startTime || 'N/A'} - {selectedBooking.endTime || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Location</p>
                    <p className="font-medium text-gray-900">{selectedBooking.location || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Number of Guests</p>
                    <p className="font-medium text-gray-900">{selectedBooking.guests || 0}</p>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              {selectedBooking.contactInfo && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">📞 Contact Information</h3>
                  <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <div>
                      <p className="text-sm text-gray-500">Name</p>
                      <p className="font-medium">{selectedBooking.contactInfo.name || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium">{selectedBooking.contactInfo.email || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Phone</p>
                      <p className="font-medium">{selectedBooking.contactInfo.phone || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Venue Details */}
              {selectedBooking.needsVenue && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">🏛️ Venue Details</h3>
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                    {selectedBooking.venueDetails ? (
                      <div className="space-y-2">
                        {selectedBooking.venueDetails.name && (
                          <div>
                            <p className="text-sm text-gray-500">Venue Name</p>
                            <p className="font-medium text-gray-900">{selectedBooking.venueDetails.name}</p>
                          </div>
                        )}
                        {selectedBooking.venueDetails.location && (
                          <div>
                            <p className="text-sm text-gray-500">Venue Location</p>
                            <p className="font-medium text-gray-900">{selectedBooking.venueDetails.location}</p>
                          </div>
                        )}
                        {selectedBooking.venueDetails.capacity && (
                          <div>
                            <p className="text-sm text-gray-500">Capacity</p>
                            <p className="font-medium text-gray-900">{selectedBooking.venueDetails.capacity} guests</p>
                          </div>
                        )}
                        {selectedBooking.venueDetails.pricePerPlate && (
                          <div>
                            <p className="text-sm text-gray-500">Price Per Plate</p>
                            <p className="font-medium text-gray-900">{formatCurrency(selectedBooking.venueDetails.pricePerPlate)}</p>
                          </div>
                        )}
                        {selectedBooking.venueDetails.amenities && (
                          <div>
                            <p className="text-sm text-gray-500">Amenities</p>
                            <p className="font-medium text-gray-900">{selectedBooking.venueDetails.amenities.join(', ')}</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-600">Venue required for this event</p>
                    )}
                  </div>
                </div>
              )}

              {/* Selected Vendors */}
              {selectedBooking.selectedVendors && Object.keys(selectedBooking.selectedVendors).length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">🎯 Selected Vendors</h3>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <div className="space-y-2">
                      {Object.entries(selectedBooking.selectedVendors).map(([service, vendorData]) => (
                        <div key={service} className="flex justify-between items-start py-2 border-b border-green-100 last:border-0">
                          <span className="text-sm font-medium text-gray-700 capitalize">{service}:</span>
                          <span className="text-sm text-gray-900 text-right max-w-md">
                            {typeof vendorData === 'object'
                              ? vendorData.name || vendorData.businessName || JSON.stringify(vendorData)
                              : vendorData}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Selected Services */}
              {selectedBooking.selectedServices && Object.keys(selectedBooking.selectedServices).length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">✨ Selected Services Details</h3>
                  <div className="space-y-3">
                    {Object.entries(selectedBooking.selectedServices).map(([service, details]) => (
                      <div key={service} className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
                        <h4 className="font-semibold text-gray-800 capitalize mb-2 flex items-center">
                          {service === 'catering' && '🍽️'}
                          {service === 'decor' && '🎨'}
                          {service === 'photography' && '📸'}
                          {service === 'entertainment' && '🎵'}
                          {service === 'mehndi' && '✋'}
                          {service === 'makeup' && '💄'}
                          <span className="ml-2">{service}</span>
                        </h4>
                        <div className="text-sm text-gray-700">
                          {typeof details === 'object' ? (
                            <div className="space-y-1">
                              {Object.entries(details).map(([key, value]) => (
                                <div key={key} className="flex justify-between">
                                  <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>
                                  <span className="font-medium">{String(value)}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p>{String(details)}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Payment Details */}
              {selectedBooking.paymentDetails && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Complete Payment History</h3>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                    <div className="grid grid-cols-3 gap-4 pb-3 border-b">
                      <div>
                        <p className="text-sm text-gray-500">Total Amount</p>
                        <p className="text-xl font-bold text-gray-800">
                          {formatCurrency(selectedBooking.paymentDetails.totalAmount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Paid Amount</p>
                        <p className="text-xl font-bold text-green-600">
                          {formatCurrency(selectedBooking.paymentDetails.paidAmount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Remaining</p>
                        <p className="text-xl font-bold text-orange-600">
                          {formatCurrency(selectedBooking.paymentDetails.remainingAmount)}
                        </p>
                      </div>
                    </div>

                    {selectedBooking.paymentDetails.payments && selectedBooking.paymentDetails.payments.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-700 mb-2 mt-3">All Payments</h4>
                        {selectedBooking.paymentDetails.payments.map((payment, index) => (
                          <div key={index} className="bg-white p-3 rounded mb-2">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-medium">Payment #{index + 1}</p>
                                <p className="text-sm text-gray-500">{formatDate(payment.paidAt)}</p>
                                {payment.razorpay_payment_id && (
                                  <p className="text-xs text-gray-400 mt-1">
                                    Transaction ID: {payment.razorpay_payment_id}
                                  </p>
                                )}
                              </div>
                              <div className="text-right">
                                <p className="text-lg font-semibold text-green-600">
                                  {formatCurrency(payment.amount)}
                                </p>
                                <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                                  {payment.status || 'Success'}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Notes */}
              {selectedBooking.notes && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Additional Notes</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-700">{selectedBooking.notes}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-end gap-3">
              {selectedBooking.paymentDetails?.remainingAmount > 0 && (
                <button className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                  Pay Remaining ₹{selectedBooking.paymentDetails.remainingAmount.toLocaleString('en-IN')}
                </button>
              )}
              <button
                onClick={() => setShowDetailsModal(false)}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookingsDetails;
