import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  CreditCard,
  CheckCircle,
  AlertCircle,
  Clock,
  DollarSign,
  TrendingUp,
  Eye,
  X,
  Filter,
  Download,
  Bell,
  Search,
  RefreshCw
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import InvoiceModal from '../../components/InvoiceModal';

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

const AdminPaymentTracking = () => {
  console.log('AdminPaymentTracking component is rendering');
  const [paymentTrackings, setPaymentTrackings] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // New State for tabs and raw transactions
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' or 'tickets'
  const [tickets, setTickets] = useState([]);
  const [ticketLoading, setTicketLoading] = useState(false);
  const [showTicketInvoice, setShowTicketInvoice] = useState(false);
  const [selectedTicketInvoice, setSelectedTicketInvoice] = useState(null);

  const [filters, setFilters] = useState({
    status: '',
    paymentType: '',
    serviceType: '',
    searchTerm: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    if (activeTab === 'bookings') {
      fetchPaymentTrackings();
    } else {
      fetchTickets();
    }
  }, [filters, pagination.page, activeTab]);

  const fetchTickets = async () => {
    setTicketLoading(true);
    try {
      let token = localStorage.getItem('token');
      if (!token) {
        const userStr = localStorage.getItem('user');
        if (userStr) {
          try {
            const user = JSON.parse(userStr);
            token = user.token;
          } catch (e) {
            console.error('Failed to parse user from localStorage:', e);
          }
        }
      }

      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...(filters.searchTerm && { search: filters.searchTerm })
      });

      const response = await axios.get(`${API_BASE_URL}/ticket/admin/all?${params}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        withCredentials: true
      });

      if (response.data.success) {
        setTickets(response.data.tickets || []);

        setPagination(prev => ({
          ...prev,
          total: response.data.pagination?.total || 0,
          pages: response.data.pagination?.pages || 0
        }));

        if (response.data.stats) {
          setStatistics({
            totalBookings: response.data.stats.count || 0,
            totalAmount: response.data.stats.totalAmount || 0,
            totalPaid: response.data.stats.totalAmount || 0,
            totalRemaining: 0
          });
        }
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
      toast.error('Failed to fetch tickets');
    } finally {
      setTicketLoading(false);
    }
  };

  const fetchPaymentTrackings = async () => {
    setLoading(true);
    try {
      // Get token from localStorage - check both locations
      let token = localStorage.getItem('token');
      if (!token) {
        const userStr = localStorage.getItem('user');
        if (userStr) {
          try {
            const user = JSON.parse(userStr);
            token = user.token;
          } catch (e) {
            console.error('Failed to parse user from localStorage:', e);
          }
        }
      }

      console.log('Token from localStorage:', token ? 'Token exists' : 'No token found');

      if (!token) {
        console.warn('No authentication token found');
        setLoading(false);
        setPaymentTrackings([]);
        return;
      }

      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...(filters.status && { status: filters.status }),
        ...(filters.paymentType && { paymentType: filters.paymentType }),
        ...(filters.serviceType && { serviceType: filters.serviceType })
      });

      console.log('Fetching payment trackings with params:', params.toString());
      console.log('API URL:', `${API_BASE_URL}/payment-tracking/admin/all`);

      const response = await axios.get(`${API_BASE_URL}/payment-tracking/admin/all?${params}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        withCredentials: true
      });

      console.log('Payment trackings response:', response.data);

      if (response.data.success) {
        const trackings = response.data.paymentTrackings || [];
        console.log('Setting payment trackings:', trackings);
        console.log('First tracking userId:', trackings[0]?.userId);
        setPaymentTrackings(trackings);
        setPagination(prev => ({
          ...prev,
          total: response.data.pagination?.total || 0,
          pages: response.data.pagination?.pages || 0
        }));

        if (response.data.stats) {
          setStatistics({
            totalBookings: response.data.stats.count || 0,
            totalAmount: response.data.stats.totalAmount || 0,
            totalPaid: response.data.stats.totalPaid || response.data.stats.paidAmount || 0,
            totalRemaining: response.data.stats.totalRemaining || response.data.stats.remainingAmount || 0
          });
        }
      } else {
        toast.error(response.data.message || 'Failed to fetch payment data');
      }
    } catch (error) {
      console.error('Error fetching payment trackings:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      const errorMsg = error.response?.data?.message || error.message || 'Failed to fetch payment tracking data';

      if (error.response?.status === 401 || error.response?.status === 403) {
        toast.error('Authentication failed. Please login as admin.');
      } else {
        toast.error(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    // Deprecated for the Dashboard top stats, we set stats from pagination now
  };

  const handleViewDetails = (payment) => {
    console.log('View details clicked for payment:', payment._id);
    console.log('Payment data:', payment);
    setSelectedPayment(payment);
    setShowDetailsModal(true);
    console.log('Modal should now be visible');
  };

  const handleSendReminder = async (payment) => {
    try {
      let token = localStorage.getItem('token');
      if (!token) {
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const user = JSON.parse(userStr);
          token = user.token;
        }
      }
      await axios.post(
        `${API_BASE_URL}/notifications/payment-reminder`,
        {
          userId: payment.userId._id,
          paymentTrackingId: payment._id,
          serviceName: payment.serviceName,
          remainingAmount: payment.remainingAmount
        },
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true
        }
      );
      toast.success('Payment reminder sent successfully');
    } catch (error) {
      console.error('Error sending reminder:', error);
      toast.error('Failed to send payment reminder');
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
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

  const filteredPayments = paymentTrackings.filter(payment => {
    if (!filters.searchTerm) return true;
    const searchLower = filters.searchTerm.toLowerCase();
    return (
      payment.serviceName?.toLowerCase().includes(searchLower) ||
      payment.userId?.name?.toLowerCase().includes(searchLower) ||
      payment.userId?.email?.toLowerCase().includes(searchLower)
    );
  });

  console.log('Component state:', {
    loading,
    paymentTrackingsCount: paymentTrackings.length,
    filteredPaymentsCount: filteredPayments.length,
    showDetailsModal,
    hasSelectedPayment: !!selectedPayment
  });

  if (loading && paymentTrackings.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Payment Tracking - Admin</h1>
            <p className="text-gray-600">Monitor all user payments and track outstanding amounts</p>
          </div>
          <button
            onClick={() => {
              if (activeTab === 'bookings') {
                fetchPaymentTrackings();
                fetchStatistics();
              } else {
                fetchTickets();
              }
            }}
            className="flex items-center gap-2 px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
                <p className="text-2xl font-bold text-gray-800">{statistics.totalBookings || 0}</p>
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
                  ₹{(statistics.totalAmount || 0).toLocaleString('en-IN')}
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
                <p className="text-sm text-gray-600 mb-1">Amount Collected</p>
                <p className="text-2xl font-bold text-green-600">
                  ₹{(statistics.totalPaid || 0).toLocaleString('en-IN')}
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
                <p className="text-sm text-gray-600 mb-1">Amount Pending</p>
                <p className="text-2xl font-bold text-red-600">
                  ₹{(statistics.totalRemaining || 0).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="bg-red-100 p-3 rounded-lg">
                <AlertCircle className="text-red-600" size={24} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={20} className="text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-800">Filters</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email, service..."
                value={filters.searchTerm}
                onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-600 focus:border-transparent"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Payment Status</label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-600 focus:border-transparent"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="partially_paid">Partially Paid</option>
              <option value="fully_paid">Fully Paid</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Payment Type</label>
            <select
              value={filters.paymentType}
              onChange={(e) => handleFilterChange('paymentType', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-600 focus:border-transparent"
            >
              <option value="">All Types</option>
              <option value="full">Full Payment</option>
              <option value="partial">Partial Payment</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Service Type</label>
            <select
              value={filters.serviceType}
              onChange={(e) => handleFilterChange('serviceType', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-600 focus:border-transparent"
            >
              <option value="">All Services</option>
              <option value="venue">Venue</option>
              <option value="vendor">Vendor</option>
              <option value="package">Package</option>
              <option value="custom_package">Custom Package</option>
            </select>
          </div>
        </div>
      </div>

      {/* Payment Tracking Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-pink-600 to-purple-600 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Payment Records</h2>
          <div className="flex bg-white/20 rounded-lg p-1">
            <button
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeTab === 'bookings' ? 'bg-white text-pink-600' : 'text-white hover:bg-white/10'}`}
              onClick={() => setActiveTab('bookings')}
            >
              Booking Payments
            </button>
            <button
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeTab === 'tickets' ? 'bg-white text-pink-600' : 'text-white hover:bg-white/10'}`}
              onClick={() => setActiveTab('tickets')}
            >
              Ticket Payments
            </button>
          </div>
        </div>

        {activeTab === 'bookings' ? (
          <>
            {filteredPayments.length === 0 ? (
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
                        Client Details
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Booking Details
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Service
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Paid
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
                    {filteredPayments.map((payment) => {
                      const safeTotal = payment.totalAmount || 0;
                      const safePaid = payment.paidAmount || 0;
                      const progress = safeTotal > 0 ? (safePaid / safeTotal) * 100 : 0;

                      return (
                        <tr key={payment._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div>
                              <div className="font-medium text-gray-900">{payment.userId?.name || 'N/A'}</div>
                              <div className="text-sm text-gray-500">{payment.userId?.email || 'N/A'}</div>
                              {(payment.userId?.phone || payment.userId?.phoneNumber) && (
                                <div className="text-xs text-gray-400">{payment.userId.phone || payment.userId.phoneNumber}</div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              {payment.bookingId?.eventName && (
                                <div className="font-medium text-gray-900">{payment.bookingId.eventName}</div>
                              )}
                              {payment.bookingId?.eventDate && (
                                <div className="text-sm text-gray-500">
                                  {new Date(payment.bookingId.eventDate).toLocaleDateString()}
                                </div>
                              )}
                              {payment.bookingId?.venue && (
                                <div className="text-xs text-gray-400">{payment.bookingId.venue}</div>
                              )}
                              {payment.bookingId?.status && (
                                <span className="inline-block mt-1 px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700">
                                  {payment.bookingId.status}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <div className="font-medium text-gray-900">{payment.serviceName || 'N/A'}</div>
                              <div className="text-sm text-gray-500 capitalize">{payment.serviceType}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-900">
                            ₹{safeTotal.toLocaleString('en-IN')}
                          </td>
                          <td className="px-6 py-4 text-green-600 font-medium">
                            ₹{safePaid.toLocaleString('en-IN')}
                          </td>
                          <td className="px-6 py-4 text-red-600 font-medium">
                            ₹{(payment.remainingAmount || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="px-6 py-4">
                            {getStatusBadge(payment.paymentStatus)}
                          </td>
                          <td className="px-6 py-4">
                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                              <div
                                className="bg-pink-600 h-2.5 rounded-full transition-all duration-300"
                                style={{ width: `${progress}%` }}
                              ></div>
                            </div>
                            <div className="text-xs text-gray-600 mt-1">{progress.toFixed(0)}%</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleViewDetails(payment);
                                }}
                                className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-1"
                                title="View Details"
                              >
                                <Eye size={14} />
                              </button>
                              {payment.remainingAmount > 0 && (
                                <button
                                  onClick={() => handleSendReminder(payment)}
                                  className="bg-orange-600 text-white px-3 py-1 rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium flex items-center gap-1"
                                  title="Send Payment Reminder"
                                >
                                  <Bell size={14} />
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
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Showing page {pagination.page} of {pagination.pages} ({pagination.total} total records)
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                      disabled={pagination.page === 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.pages, prev.page + 1) }))}
                      disabled={pagination.page === pagination.pages}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Ticket View */
          <>
            {ticketLoading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : tickets.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <CreditCard size={48} className="mx-auto mb-4 text-gray-400" />
                <p>No ticket records found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Guest Details</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Event</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ticket/Booking ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount Paid</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {tickets.map((ticket, index) => (
                      <tr key={ticket._id || index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(ticket.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{ticket.guestDetails?.name || 'Unknown Guest'}</div>
                          <div className="text-sm text-gray-500">{ticket.guestDetails?.email || 'N/A'}</div>
                          <div className="text-xs text-gray-400">{ticket.guestDetails?.phone || 'N/A'}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{ticket.eventName || 'N/A'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-mono">
                          {ticket.uniqueBookingId || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap font-medium text-green-600">
                          ₹{(ticket.amountPaid || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {ticket.isCheckedIn ? (
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">Checked In</span>
                          ) : (
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${ticket.status === 'booked' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {ticket.status?.toUpperCase() || 'BOOKED'}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => {
                              setSelectedTicketInvoice({
                                _id: ticket._id,
                                invoiceNumber: ticket.uniqueBookingId,
                                invoiceDate: ticket.createdAt,
                                dueDate: ticket.createdAt,
                                status: ticket.status === 'cancelled' ? 'cancelled' : 'paid',
                                customerInfo: {
                                  name: ticket.guestDetails?.name || 'Guest User',
                                  email: ticket.guestDetails?.email || 'N/A'
                                },
                                serviceDetails: {
                                  name: `Ticket Booking: ${ticket.eventName}`,
                                  eventDate: ticket.createdAt
                                },
                                pricing: {
                                  subtotal: ticket.amountPaid,
                                  total: ticket.amountPaid
                                },
                                payment: {
                                  paidAmount: ticket.amountPaid,
                                  remainingAmount: 0,
                                  paymentType: 'full',
                                  status: 'paid'
                                },
                                disableDownload: true
                              });
                              setShowTicketInvoice(true);
                            }}
                            className="bg-purple-600 text-white px-3 py-1 rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium flex items-center gap-1"
                            title="View Invoice"
                          >
                            Invoice
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination for Tickets */}
            {activeTab === 'tickets' && pagination.pages > 1 && (
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Showing page {pagination.page} of {pagination.pages} ({pagination.total} total records)
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                      disabled={pagination.page === 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.pages, prev.page + 1) }))}
                      disabled={pagination.page === pagination.pages}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Payment Details Modal */}
      {showDetailsModal && selectedPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowDetailsModal(false);
            }
          }}
        >
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold text-gray-800">Payment Details</h3>
              <button
                type="button"
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* User Information */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-800 mb-3">Client Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-medium text-gray-800">{selectedPayment.userId?.name || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium text-gray-800">{selectedPayment.userId?.email || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-medium text-gray-800">{selectedPayment.userId?.phone || selectedPayment.userId?.phoneNumber || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">User ID</p>
                  <p className="font-medium text-gray-800 text-xs">{selectedPayment.userId?._id || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Booking Information */}
            {selectedPayment.bookingId && typeof selectedPayment.bookingId === 'object' && (
              <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-lg p-6 mb-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Booking Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  {/* Customer Details */}
                  {(selectedPayment.bookingId.customerName || selectedPayment.bookingId.contactInfo?.name) && (
                    <div>
                      <p className="text-sm text-gray-600">Customer Name</p>
                      <p className="font-medium text-gray-800">
                        {selectedPayment.bookingId.customerName || selectedPayment.bookingId.contactInfo?.name}
                      </p>
                    </div>
                  )}
                  {(selectedPayment.bookingId.email || selectedPayment.bookingId.contactInfo?.email) && (
                    <div>
                      <p className="text-sm text-gray-600">Customer Email</p>
                      <p className="font-medium text-gray-800">
                        {selectedPayment.bookingId.email || selectedPayment.bookingId.contactInfo?.email}
                      </p>
                    </div>
                  )}
                  {(selectedPayment.bookingId.phone || selectedPayment.bookingId.contactInfo?.phone) && (
                    <div>
                      <p className="text-sm text-gray-600">Customer Phone</p>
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
                    <div>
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
                  {selectedPayment.bookingId.totalAmount && (
                    <div>
                      <p className="text-sm text-gray-600">Booking Amount</p>
                      <p className="font-medium text-gray-800">₹{selectedPayment.bookingId.totalAmount.toLocaleString('en-IN')}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-gray-600">Booking ID</p>
                    <p className="font-medium text-gray-800 text-xs">
                      {typeof selectedPayment.bookingId === 'object' ? selectedPayment.bookingId._id : selectedPayment.bookingId}
                    </p>
                  </div>
                </div>

                {/* Special Requirements / Additional Requests */}
                {(selectedPayment.bookingId.specialRequirements || selectedPayment.bookingId.notes) && (
                  <div className="mt-4 pt-4 border-t border-green-200">
                    <p className="text-sm font-semibold text-gray-700 mb-2">
                      {selectedPayment.bookingId.specialRequirements ? 'Special Requirements' : 'Additional Notes'}
                    </p>
                    <p className="text-sm text-gray-600 bg-white p-3 rounded">
                      {selectedPayment.bookingId.specialRequirements || selectedPayment.bookingId.notes}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Service Information */}
            <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg p-6 mb-6">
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
                  <p className="text-sm text-gray-600">Payment Type</p>
                  <p className="font-medium text-gray-800 capitalize">{selectedPayment.paymentType}</p>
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
                      className="bg-gradient-to-r from-pink-600 to-purple-600 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${(selectedPayment.paidAmount / selectedPayment.totalAmount) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment History */}
            {selectedPayment.payments && Array.isArray(selectedPayment.payments) && selectedPayment.payments.length > 0 && (
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-4">Payment History</h4>
                <div className="space-y-3">
                  {selectedPayment.payments.map((payment, index) => (
                    <div key={index} className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-gray-800">Payment #{index + 1}</p>
                          <p className="text-sm text-gray-600">
                            {payment.paidAt ? new Date(payment.paidAt).toLocaleString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            }) : 'N/A'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-green-600">
                            ₹{payment.amount ? payment.amount.toLocaleString('en-IN') : '0'}
                          </p>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${payment.status === 'success' ? 'bg-green-100 text-green-800' :
                            payment.status === 'failed' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                            {payment.status || 'pending'}
                          </span>
                        </div>
                      </div>
                      {payment.razorpay_payment_id && (
                        <div className="mt-2 text-xs text-gray-500 space-y-1">
                          <p>Payment ID: {payment.razorpay_payment_id}</p>
                          {payment.razorpay_order_id && <p>Order ID: {payment.razorpay_order_id}</p>}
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
                    handleSendReminder(selectedPayment);
                    setShowDetailsModal(false);
                  }}
                  className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Bell size={18} />
                  Send Payment Reminder
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Ticket Invoice Modal */}
      <InvoiceModal
        isOpen={showTicketInvoice}
        onClose={() => setShowTicketInvoice(false)}
        invoiceData={selectedTicketInvoice}
      />
    </div>
  );
};

export default AdminPaymentTracking;
