import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, MapPin, Users, Package, CreditCard, CheckCircle, Clock, AlertCircle, Download, Eye, X, Search, Filter } from 'lucide-react';

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
const AdminPaymentDetails = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    paymentType: '',
    serviceType: ''
  });
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  useEffect(() => {
    fetchPayments();
  }, [filters, pagination.page]);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({
        page: pagination.page,
        limit: 10,
        ...filters
      });

      const response = await axios.get(
        `${API_BASE_URL}/payment-tracking/admin/all?${params}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true
        }
      );

      setPayments(response.data.paymentTrackings);
      setPagination(response.data.pagination);
      setStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (payment) => {
    setSelectedPayment(payment);
    setShowDetailsModal(true);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock, label: 'Pending' },
      partially_paid: { bg: 'bg-blue-100', text: 'text-blue-800', icon: CreditCard, label: 'Partially Paid' },
      fully_paid: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle, label: 'Fully Paid' }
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

  if (loading && payments.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0B71B9]"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Payment Management</h1>
        <p className="text-gray-600">View and manage all customer payments and bookings</p>
      </div>

      {/* Statistics */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Bookings</p>
                <p className="text-2xl font-bold text-gray-800">{stats.count}</p>
              </div>
              <Package className="text-[#0B71B9]" size={32} />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-800">{formatCurrency(stats.totalAmount)}</p>
              </div>
              <CreditCard className="text-green-600" size={32} />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Amount Collected</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(stats.totalPaid)}</p>
              </div>
              <CheckCircle className="text-green-600" size={32} />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Pending Amount</p>
                <p className="text-2xl font-bold text-orange-600">{formatCurrency(stats.totalRemaining)}</p>
              </div>
              <AlertCircle className="text-orange-600" size={32} />
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center gap-4">
          <Filter size={20} className="text-gray-500" />
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#0B71B9]"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="partially_paid">Partially Paid</option>
            <option value="fully_paid">Fully Paid</option>
          </select>
          <select
            value={filters.paymentType}
            onChange={(e) => setFilters({ ...filters, paymentType: e.target.value })}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#0B71B9]"
          >
            <option value="">All Payment Types</option>
            <option value="full">Full Payment</option>
            <option value="partial">Partial Payment</option>
          </select>
          <select
            value={filters.serviceType}
            onChange={(e) => setFilters({ ...filters, serviceType: e.target.value })}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#0B71B9]"
          >
            <option value="">All Services</option>
            <option value="custom_package">Custom Package</option>
            <option value="venue">Venue</option>
            <option value="vendor">Vendor</option>
            <option value="package">Package</option>
          </select>
        </div>
      </div>

      {/* Payments List */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Service
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Event Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {payments.map((payment) => (
                <tr key={payment._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <div className="text-sm font-medium text-gray-900">
                        {payment.userId?.name || 'Unknown'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {payment.userId?.email || 'N/A'}
                      </div>
                      <div className="text-xs text-gray-400">
                        {payment.userId?.phoneNumber || payment.userId?.phone || 'N/A'}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <div className="text-sm font-medium text-gray-900">
                        {payment.serviceName || 'N/A'}
                      </div>
                      <div className="text-xs text-gray-500 capitalize">
                        {payment.serviceType || 'N/A'}
                      </div>
                      <div className="text-xs text-gray-400">
                        {payment.bookingType || 'N/A'}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col text-sm">
                      {payment.bookingId?.eventType && (
                        <span className="text-gray-900 font-medium">{payment.bookingId.eventType}</span>
                      )}
                      {payment.bookingId?.date || payment.bookingId?.eventDate ? (
                        <span className="text-gray-500 flex items-center">
                          <Calendar size={12} className="mr-1" />
                          {formatDate(payment.bookingId.date || payment.bookingId.eventDate)}
                        </span>
                      ) : null}
                      {payment.bookingId?.location && (
                        <span className="text-gray-500 flex items-center">
                          <MapPin size={12} className="mr-1" />
                          {payment.bookingId.location}
                        </span>
                      )}
                      {payment.bookingId?.guests && (
                        <span className="text-gray-500 flex items-center">
                          <Users size={12} className="mr-1" />
                          {payment.bookingId.guests} guests
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col text-sm">
                      <div className="text-gray-900 font-semibold">
                        {formatCurrency(payment.totalAmount)}
                      </div>
                      <div className="text-green-600 text-xs">
                        Paid: {formatCurrency(payment.paidAmount)}
                      </div>
                      {payment.remainingAmount > 0 && (
                        <div className="text-orange-600 text-xs">
                          Remaining: {formatCurrency(payment.remainingAmount)}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(payment.paymentStatus)}
                    <div className="text-xs text-gray-500 mt-1">
                      {payment.payments?.length || 0} payment{payment.payments?.length !== 1 ? 's' : ''}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => handleViewDetails(payment)}
                      className="flex items-center px-3 py-1 bg-[#0B71B9] text-white rounded hover:bg-[#001B44] transition-colors"
                    >
                      <Eye size={14} className="mr-1" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-t">
            <div className="text-sm text-gray-700">
              Showing page {pagination.page} of {pagination.pages} ({pagination.total} total)
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                disabled={pagination.page === 1}
                className="px-4 py-2 bg-white border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                disabled={pagination.page >= pagination.pages}
                className="px-4 py-2 bg-white border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Complete Payment & Booking Details</h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Customer Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Customer Information</h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-500">Name</p>
                    <p className="font-medium">{selectedPayment.userId?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{selectedPayment.userId?.email || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p className="font-medium">{selectedPayment.userId?.phoneNumber || selectedPayment.userId?.phone || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">User ID</p>
                    <p className="font-medium text-xs">{selectedPayment.userId?._id || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Booking Information */}
              {selectedPayment.bookingId && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">📋 Complete Booking Information</h3>
                  <div className="grid grid-cols-2 gap-4 bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200">
                    <div>
                      <p className="text-sm text-gray-500">Booking Type</p>
                      <p className="font-medium text-gray-900">{selectedPayment.bookingType || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Event Name</p>
                      <p className="font-medium text-gray-900">{selectedPayment.bookingId.eventName || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Event Type</p>
                      <p className="font-medium text-gray-900">{selectedPayment.bookingId.eventType || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Event Date</p>
                      <p className="font-medium text-blue-700">{formatDate(selectedPayment.bookingId.date || selectedPayment.bookingId.eventDate)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Event Time</p>
                      <p className="font-medium text-gray-900">
                        {selectedPayment.bookingId.startTime || 'N/A'} - {selectedPayment.bookingId.endTime || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Location</p>
                      <p className="font-medium text-gray-900">{selectedPayment.bookingId.location || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Number of Guests</p>
                      <p className="font-medium text-gray-900">{selectedPayment.bookingId.guests || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Booking ID</p>
                      <p className="font-medium text-xs text-gray-600">{selectedPayment.bookingId._id}</p>
                    </div>
                  </div>

                  {/* Contact Information */}
                  {selectedPayment.bookingId.contactInfo && (
                    <div className="mt-4">
                      <h4 className="font-medium text-gray-700 mb-2">📞 Customer Contact Details</h4>
                      <div className="grid grid-cols-3 gap-3 bg-white p-3 rounded border border-gray-200">
                        <div>
                          <p className="text-xs text-gray-500">Name</p>
                          <p className="text-sm font-medium">{selectedPayment.bookingId.contactInfo.name || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Email</p>
                          <p className="text-sm font-medium">{selectedPayment.bookingId.contactInfo.email || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Phone</p>
                          <p className="text-sm font-medium">{selectedPayment.bookingId.contactInfo.phone || 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Custom Package Specific Details */}
                  {selectedPayment.bookingType === 'CustomPackage' && (
                    <>
                      {/* Venue Details */}
                      {selectedPayment.bookingId.needsVenue && (
                        <div className="mt-4">
                          <h4 className="font-medium text-gray-700 mb-2">🏛️ Venue Details</h4>
                          <div className="bg-purple-50 p-3 rounded border border-purple-200">
                            {selectedPayment.bookingId.venueDetails ? (
                              <div className="space-y-2">
                                {selectedPayment.bookingId.venueDetails.name && (
                                  <div className="flex justify-between">
                                    <span className="text-sm text-gray-600">Venue Name:</span>
                                    <span className="text-sm font-medium">{selectedPayment.bookingId.venueDetails.name}</span>
                                  </div>
                                )}
                                {selectedPayment.bookingId.venueDetails.location && (
                                  <div className="flex justify-between">
                                    <span className="text-sm text-gray-600">Location:</span>
                                    <span className="text-sm font-medium">{selectedPayment.bookingId.venueDetails.location}</span>
                                  </div>
                                )}
                                {selectedPayment.bookingId.venueDetails.capacity && (
                                  <div className="flex justify-between">
                                    <span className="text-sm text-gray-600">Capacity:</span>
                                    <span className="text-sm font-medium">{selectedPayment.bookingId.venueDetails.capacity} guests</span>
                                  </div>
                                )}
                                {selectedPayment.bookingId.venueDetails.pricePerPlate && (
                                  <div className="flex justify-between">
                                    <span className="text-sm text-gray-600">Price Per Plate:</span>
                                    <span className="text-sm font-medium">{formatCurrency(selectedPayment.bookingId.venueDetails.pricePerPlate)}</span>
                                  </div>
                                )}
                                {selectedPayment.bookingId.venueDetails.amenities && (
                                  <div>
                                    <span className="text-sm text-gray-600">Amenities:</span>
                                    <p className="text-sm font-medium mt-1">{selectedPayment.bookingId.venueDetails.amenities.join(', ')}</p>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <p className="text-sm">Venue Required: Yes</p>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Selected Vendors */}
                      {selectedPayment.bookingId.selectedVendors && Object.keys(selectedPayment.bookingId.selectedVendors).length > 0 && (
                        <div className="mt-4">
                          <h4 className="font-medium text-gray-700 mb-2">🎯 Selected Vendors</h4>
                          <div className="bg-green-50 p-3 rounded border border-green-200">
                            <div className="space-y-2">
                              {Object.entries(selectedPayment.bookingId.selectedVendors).map(([service, vendorData]) => (
                                <div key={service} className="flex justify-between py-1 border-b border-green-100 last:border-0">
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
                      {selectedPayment.bookingId.selectedServices && Object.keys(selectedPayment.bookingId.selectedServices).length > 0 && (
                        <div className="mt-4">
                          <h4 className="font-medium text-gray-700 mb-2">✨ Service Details</h4>
                          <div className="space-y-2">
                            {Object.entries(selectedPayment.bookingId.selectedServices).map(([service, details]) => (
                              <div key={service} className="bg-blue-50 p-3 rounded border border-blue-200">
                                <p className="font-semibold capitalize text-gray-800 mb-2">
                                  {service === 'catering' && '🍽️'}
                                  {service === 'decor' && '🎨'}
                                  {service === 'photography' && '📸'}
                                  {service === 'entertainment' && '🎵'}
                                  {service === 'mehndi' && '✋'}
                                  {service === 'makeup' && '💄'}
                                  {' '}{service}
                                </p>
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

                      {/* Coordination Charge */}
                      {selectedPayment.bookingId.coordinationCharge && (
                        <div className="mt-4">
                          <h4 className="font-medium text-gray-700 mb-2">🎯 Event Coordination</h4>
                          <div className="bg-blue-50/50 p-3 rounded border border-blue-200">
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Coordination Charge:</span>
                              <span className="text-sm font-semibold text-[#0B71B9]">{formatCurrency(selectedPayment.bookingId.coordinationCharge)}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {/* Notes */}
                  {selectedPayment.bookingId.notes && (
                    <div className="mt-4">
                      <h4 className="font-medium text-gray-700 mb-2">📝 Booking Notes</h4>
                      <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
                        <p className="text-sm text-gray-700">{selectedPayment.bookingId.notes}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Payment Summary */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Payment Summary</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-500">Total Amount</p>
                      <p className="text-2xl font-bold text-gray-800">{formatCurrency(selectedPayment.totalAmount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Paid Amount</p>
                      <p className="text-2xl font-bold text-green-600">{formatCurrency(selectedPayment.paidAmount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Remaining</p>
                      <p className="text-2xl font-bold text-orange-600">{formatCurrency(selectedPayment.remainingAmount)}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div>
                      <p className="text-sm text-gray-500">Payment Type</p>
                      <p className="font-medium capitalize">{selectedPayment.paymentType}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Payment Status</p>
                      <div>{getStatusBadge(selectedPayment.paymentStatus)}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment History */}
              {selectedPayment.payments && selectedPayment.payments.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Payment History ({selectedPayment.payments.length} transactions)</h3>
                  <div className="space-y-3">
                    {selectedPayment.payments.map((payment, index) => (
                      <div key={index} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-semibold text-gray-800">Payment #{index + 1}</p>
                            <p className="text-sm text-gray-500">{formatDate(payment.paidAt)}</p>
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(payment.paidAt).toLocaleTimeString('en-IN')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold text-green-600">{formatCurrency(payment.amount)}</p>
                            <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs rounded mt-1">
                              {payment.status || 'Success'}
                            </span>
                          </div>
                        </div>
                        {payment.razorpay_payment_id && (
                          <div className="mt-2 pt-2 border-t border-gray-200">
                            <p className="text-xs text-gray-500">Transaction Details:</p>
                            <div className="grid grid-cols-2 gap-2 mt-1 text-xs text-gray-600">
                              <div>
                                <span className="text-gray-400">Payment ID:</span>
                                <p className="font-mono">{payment.razorpay_payment_id}</p>
                              </div>
                              {payment.razorpay_order_id && (
                                <div>
                                  <span className="text-gray-400">Order ID:</span>
                                  <p className="font-mono">{payment.razorpay_order_id}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Admin Notes */}
              {selectedPayment.notes && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Admin Notes</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-700">{selectedPayment.notes}</p>
                  </div>
                </div>
              )}

              {/* Timestamps */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Timeline</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between text-sm">
                    <div>
                      <p className="text-gray-500">Created At</p>
                      <p className="font-medium">{formatDate(selectedPayment.createdAt)}</p>
                      <p className="text-xs text-gray-400">{new Date(selectedPayment.createdAt).toLocaleTimeString('en-IN')}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Last Updated</p>
                      <p className="font-medium">{formatDate(selectedPayment.updatedAt)}</p>
                      <p className="text-xs text-gray-400">{new Date(selectedPayment.updatedAt).toLocaleTimeString('en-IN')}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-end">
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

export default AdminPaymentDetails;
