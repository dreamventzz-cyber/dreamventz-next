import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import {
  FiCalendar,
  FiUser,
  FiMail,
  FiPhone,
  FiClock,
  FiUsers,
  FiDollarSign,
  FiAlertCircle,
  FiCheckCircle,
  FiXCircle,
  FiRefreshCw,
} from "react-icons/fi";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL;

const VendorVenueBookings = ({ venue }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (venue?._id) {
      fetchBookings();
    }
  }, [venue]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${BACKEND}/bookings/venue/${venue._id}`,
        { withCredentials: true }
      );
      const bookingData = Array.isArray(res.data) ? res.data : res.data?.bookings || [];
      setBookings(bookingData);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      // Try alternative endpoint
      try {
        const res2 = await axios.get(
          `${BACKEND}/unified-dashboard/venue/bookings/${venue._id}`,
          { withCredentials: true }
        );
        const bookingData = Array.isArray(res2.data) ? res2.data : res2.data?.bookings || [];
        setBookings(bookingData);
      } catch (err2) {
        console.error("Error fetching bookings (alt):", err2);
        toast.error("Failed to fetch bookings");
      }
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (bookingId, status) => {
    try {
      await axios.patch(
        `${BACKEND}/bookings/${bookingId}/status`,
        { status },
        { withCredentials: true }
      );
      toast.success(`Booking ${status} successfully`);
      fetchBookings();
    } catch (error) {
      console.error("Error updating booking:", error);
      toast.error("Failed to update booking status");
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "pending":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "cancelled":
        return "bg-red-100 text-red-700 border-red-200";
      case "completed":
        return "bg-blue-100 text-blue-700 border-blue-200";
      default:
        return "bg-gray-100 text-gray-600 border-gray-200";
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return <FiCheckCircle className="w-4 h-4" />;
      case "pending":
        return <FiAlertCircle className="w-4 h-4" />;
      case "cancelled":
        return <FiXCircle className="w-4 h-4" />;
      default:
        return <FiClock className="w-4 h-4" />;
    }
  };

  const filteredBookings =
    filter === "all"
      ? bookings
      : bookings.filter(
          (b) => b.status?.toLowerCase() === filter.toLowerCase()
        );

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Bookings — {venue.name}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            View and manage all bookings for your venue
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchBookings}
            className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-blue-600 transition-colors bg-white px-3 py-2 rounded-lg border shadow-sm"
          >
            <FiRefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {["all", "pending", "confirmed", "completed", "cancelled"].map(
          (tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                filter === tab
                  ? "bg-blue-600 text-white shadow-md"
                  : "bg-white text-gray-600 border hover:bg-gray-50"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              {tab !== "all" && (
                <span className="ml-1.5 text-xs opacity-70">
                  (
                  {
                    bookings.filter(
                      (b) => b.status?.toLowerCase() === tab
                    ).length
                  }
                  )
                </span>
              )}
            </button>
          )
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-3 text-gray-500">Loading bookings...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredBookings.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl shadow-sm border">
          <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mb-4">
            <FiCalendar className="w-7 h-7 text-amber-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-1">
            No Bookings Found
          </h3>
          <p className="text-sm text-gray-500">
            {filter === "all"
              ? "You don't have any bookings yet."
              : `No ${filter} bookings found.`}
          </p>
        </div>
      )}

      {/* Booking Cards */}
      {!loading && filteredBookings.length > 0 && (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <div
              key={booking._id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex flex-col sm:flex-row justify-between gap-4">
                {/* Left: Booking Info */}
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(
                        booking.status
                      )}`}
                    >
                      {getStatusIcon(booking.status)}
                      {booking.status}
                    </span>
                    <span className="text-xs text-gray-400">
                      ID: {booking._id?.slice(-8)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {/* Customer */}
                    <div className="flex items-center gap-2 text-sm">
                      <FiUser className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-700">
                        {booking.customerName ||
                          booking.userId?.name ||
                          booking.name ||
                          "N/A"}
                      </span>
                    </div>

                    {/* Email */}
                    <div className="flex items-center gap-2 text-sm">
                      <FiMail className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-700 truncate">
                        {booking.customerEmail ||
                          booking.userId?.email ||
                          booking.email ||
                          "N/A"}
                      </span>
                    </div>

                    {/* Phone */}
                    <div className="flex items-center gap-2 text-sm">
                      <FiPhone className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-700">
                        {booking.customerPhone ||
                          booking.phone ||
                          "N/A"}
                      </span>
                    </div>

                    {/* Date */}
                    <div className="flex items-center gap-2 text-sm">
                      <FiCalendar className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-700">
                        {formatDate(
                          booking.eventDate || booking.date || booking.createdAt
                        )}
                      </span>
                    </div>

                    {/* Guests */}
                    <div className="flex items-center gap-2 text-sm">
                      <FiUsers className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-700">
                        {booking.guestCount || booking.guests || "N/A"} guests
                      </span>
                    </div>

                    {/* Amount */}
                    {(booking.totalAmount || booking.amount) && (
                      <div className="flex items-center gap-2 text-sm">
                        <FiDollarSign className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-700 font-medium">
                          ₹{booking.totalAmount || booking.amount}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Event type / message */}
                  {(booking.eventType || booking.message) && (
                    <div className="text-sm text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                      {booking.eventType && (
                        <span className="font-medium text-gray-700">
                          {booking.eventType}
                        </span>
                      )}
                      {booking.message && (
                        <p className="mt-1">{booking.message}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Right: Actions */}
                {booking.status?.toLowerCase() === "pending" && (
                  <div className="flex sm:flex-col gap-2 sm:min-w-[120px]">
                    <button
                      onClick={() =>
                        updateBookingStatus(booking._id, "confirmed")
                      }
                      className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-sm font-medium transition-colors"
                    >
                      <FiCheckCircle className="w-3.5 h-3.5" />
                      Confirm
                    </button>
                    <button
                      onClick={() =>
                        updateBookingStatus(booking._id, "cancelled")
                      }
                      className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg text-sm font-medium transition-colors"
                    >
                      <FiXCircle className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats Summary */}
      {!loading && bookings.length > 0 && (
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            {
              label: "Total",
              count: bookings.length,
              color: "bg-blue-50 text-blue-700",
            },
            {
              label: "Pending",
              count: bookings.filter(
                (b) => b.status?.toLowerCase() === "pending"
              ).length,
              color: "bg-amber-50 text-amber-700",
            },
            {
              label: "Confirmed",
              count: bookings.filter(
                (b) => b.status?.toLowerCase() === "confirmed"
              ).length,
              color: "bg-emerald-50 text-emerald-700",
            },
            {
              label: "Cancelled",
              count: bookings.filter(
                (b) => b.status?.toLowerCase() === "cancelled"
              ).length,
              color: "bg-red-50 text-red-700",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`rounded-xl p-4 ${stat.color} text-center`}
            >
              <div className="text-2xl font-bold">{stat.count}</div>
              <div className="text-xs font-medium mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VendorVenueBookings;
