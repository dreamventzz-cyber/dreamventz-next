import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { QuickHelpButton } from '../../utils/whatsappHelper.jsx';
import { 
  FaCalendarAlt, 
  FaMapMarkerAlt, 
  FaUsers, 
  FaUtensils,
  FaPhone,
  FaEnvelope,
  FaEye,
  FaDownload,
  FaCheckCircle,
  FaTimes,
  FaClock
} from 'react-icons/fa';

const AdminVenueBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchBookings();
    fetchAnalytics();
  }, [filter]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const statusFilter = filter !== 'all' ? `?status=${filter}` : '';
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/booking/venue-bookings${statusFilter}`);
      
      if (response.data.success) {
        setBookings(response.data.bookings);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/booking/venue-analytics`);
      if (response.data.success) {
        setAnalytics(response.data.analytics);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const updateBookingStatus = async (bookingId, newStatus) => {
    try {
      const response = await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/booking/${bookingId}/status`, {
        status: newStatus
      });
      
      if (response.data.success) {
        fetchBookings(); // Refresh the list
        alert(`Booking status updated to ${newStatus}`);
      }
    } catch (error) {
      console.error('Error updating booking status:', error);
      alert('Failed to update booking status');
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const exportBookings = () => {
    const csvContent = [
      ['Confirmation Number', 'Customer Name', 'Email', 'Phone', 'Venue', 'Event Date', 'Guests', 'Amount', 'Status', 'Booking Date'].join(','),
      ...bookings.map(booking => [
        booking.categorySpecificData?.confirmationNumber || 'N/A',
        booking.customerName,
        booking.email,
        booking.phone,
        booking.categorySpecificData?.venueName || booking.venue,
        new Date(booking.eventDate).toLocaleDateString(),
        booking.categorySpecificData?.guestCount || 'N/A',
        booking.totalAmount,
        booking.status,
        new Date(booking.createdAt).toLocaleDateString()
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `venue-bookings-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#0B71B9]"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Venue Bookings</h1>
            <p className="text-gray-600">Manage and monitor venue bookings</p>
          </div>
          <div className="flex gap-4 mt-4 sm:mt-0">
            <QuickHelpButton message="Admin: Need support with venue bookings system" className="py-2" />
            <button
              onClick={exportBookings}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <FaDownload /> Export CSV
            </button>
          </div>
        </div>

        {/* Analytics Cards */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Bookings</p>
                  <p className="text-3xl font-bold text-gray-900">{analytics.totalBookings}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <FaCalendarAlt className="text-blue-600 text-xl" />
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Revenue</p>
                  <p className="text-3xl font-bold text-gray-900">₹{analytics.totalRevenue?.toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <FaCheckCircle className="text-green-600 text-xl" />
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Avg. Booking Value</p>
                  <p className="text-3xl font-bold text-gray-900">₹{analytics.avgBookingValue?.toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <FaUsers className="text-purple-600 text-xl" />
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">This Month</p>
                  <p className="text-3xl font-bold text-gray-900">{analytics.monthlyBookings?.length || 0}</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <FaClock className="text-orange-600 text-xl" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white p-4 rounded-xl shadow-md mb-6">
          <div className="flex flex-wrap gap-4">
            {['all', 'confirmed', 'pending', 'cancelled', 'completed'].map(status => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === status
                    ? 'bg-[#0B71B9] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Bookings Table */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Venue & Event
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
                {bookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{booking.customerName}</div>
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                          <FaEnvelope className="w-3 h-3" /> {booking.email}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                          <FaPhone className="w-3 h-3" /> {booking.phone}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {booking.categorySpecificData?.venueName || booking.venue}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                          <FaCalendarAlt className="w-3 h-3" />
                          {new Date(booking.eventDate).toLocaleDateString()}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                          <FaUsers className="w-3 h-3" />
                          {booking.categorySpecificData?.guestCount || 'N/A'} guests
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        ₹{booking.totalAmount?.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(booking.status)}`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => {
                          setSelectedBooking(booking);
                          setShowDetails(true);
                        }}
                        className="text-[#0B71B9] hover:text-[#001B44] bg-blue-100 hover:bg-blue-200 px-3 py-1 rounded transition-colors"
                      >
                        <FaEye className="inline mr-1" /> View
                      </button>
                      {booking.status === 'pending' && (
                        <button
                          onClick={() => updateBookingStatus(booking._id, 'confirmed')}
                          className="text-green-600 hover:text-green-900 bg-green-100 hover:bg-green-200 px-3 py-1 rounded transition-colors"
                        >
                          Confirm
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Booking Details Modal */}
        {showDetails && selectedBooking && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-bold text-gray-900">
                    Booking Details
                  </h3>
                  <button
                    onClick={() => setShowDetails(false)}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <FaTimes className="text-gray-500" />
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Customer Information */}
                  <div className="space-y-6">
                    <div className="bg-blue-50 p-6 rounded-xl">
                      <h4 className="text-lg font-bold text-gray-900 mb-4">Customer Information</h4>
                      <div className="space-y-3">
                        <p><strong>Name:</strong> {selectedBooking.customerName}</p>
                        <p><strong>Email:</strong> {selectedBooking.email}</p>
                        <p><strong>Phone:</strong> {selectedBooking.phone}</p>
                        <p><strong>Event Type:</strong> {selectedBooking.eventType}</p>
                      </div>
                    </div>

                    <div className="bg-green-50 p-6 rounded-xl">
                      <h4 className="text-lg font-bold text-gray-900 mb-4">Booking Information</h4>
                      <div className="space-y-3">
                        <p><strong>Confirmation:</strong> {selectedBooking.categorySpecificData?.confirmationNumber}</p>
                        <p><strong>Booking Date:</strong> {new Date(selectedBooking.createdAt).toLocaleDateString()}</p>
                        <p><strong>Event Date:</strong> {new Date(selectedBooking.eventDate).toLocaleDateString()}</p>
                        <p><strong>Status:</strong> 
                          <span className={`ml-2 px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(selectedBooking.status)}`}>
                            {selectedBooking.status}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Venue & Service Details */}
                  <div className="space-y-6">
                    <div className="bg-purple-50 p-6 rounded-xl">
                      <h4 className="text-lg font-bold text-gray-900 mb-4">Venue Details</h4>
                      <div className="space-y-3">
                        <p><strong>Venue:</strong> {selectedBooking.categorySpecificData?.venueName || selectedBooking.venue}</p>
                        <p><strong>Location:</strong> {selectedBooking.categorySpecificData?.location}</p>
                        <p><strong>Guests:</strong> {selectedBooking.categorySpecificData?.guestCount}</p>
                        <p><strong>Food Type:</strong> {selectedBooking.categorySpecificData?.foodType?.toUpperCase()}</p>
                      </div>
                    </div>

                    {selectedBooking.categorySpecificData?.selectedMenu && (
                      <div className="bg-orange-50 p-6 rounded-xl">
                        <h4 className="text-lg font-bold text-gray-900 mb-4">Selected Menu</h4>
                        <div className="space-y-2">
                          <p><strong>Package:</strong> {selectedBooking.categorySpecificData.selectedMenu.name}</p>
                          <p><strong>Price per Plate:</strong> ₹{selectedBooking.categorySpecificData.selectedMenu.pricePerPlate}</p>
                        </div>
                      </div>
                    )}

                    <div className="bg-blue-50/50 p-6 rounded-xl">
                      <h4 className="text-lg font-bold text-gray-900 mb-4">Payment Details</h4>
                      <div className="space-y-2">
                        <p><strong>Total Amount:</strong> ₹{selectedBooking.totalAmount?.toLocaleString()}</p>
                        <p><strong>Convenience Fee:</strong> ₹{selectedBooking.categorySpecificData?.convenienceFee?.toLocaleString()}</p>
                        <p><strong>Payment Status:</strong> {selectedBooking.paymentStatus || 'Pending'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {selectedBooking.specialRequirements && (
                  <div className="mt-6 bg-gray-50 p-6 rounded-xl">
                    <h4 className="text-lg font-bold text-gray-900 mb-2">Special Requirements</h4>
                    <p className="text-gray-700">{selectedBooking.specialRequirements}</p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-4 mt-8 pt-6 border-t">
                  <button
                    onClick={() => setShowDetails(false)}
                    className="flex-1 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-bold"
                  >
                    Close
                  </button>
                  {selectedBooking.status === 'pending' && (
                    <button
                      onClick={() => {
                        updateBookingStatus(selectedBooking._id, 'confirmed');
                        setShowDetails(false);
                      }}
                      className="flex-1 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-bold"
                    >
                      Confirm Booking
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminVenueBookings;