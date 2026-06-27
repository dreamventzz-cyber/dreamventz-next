import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";
import { selectLoggedInUser } from "../UserLogin/authSlice";
import ServiceTimeline from "./ServiceTimeline";
import { useUserActivities } from "../../hooks/useActivityTracker";
import PaymentTrackingDashboard from "../../components/PaymentTrackingDashboard";
import EventTimeline from "./EventTimeline";
// import InvoiceModal from "../../components/InvoiceModal";
import InvoiceModal from "../../components/InvoiceModal";
import { QuickHelpButton } from "../../utils/whatsappHelper.jsx";
import UserQuoteRequests from "./UserQuoteRequests";
import { useChat } from "../../context/ChatContext";

const UserDashboard = () => {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(() => {
    const tabParam = new URLSearchParams(window.location.search).get('tab');
    return tabParam || 'profile';
  });
  const [bookings, setBookings] = useState([]);
  const [pkgBookings, setPkgBookings] = useState([]);
  const [serviceInquiries, setServiceInquiries] = useState([]);
  const [activities, setActivities] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profile, setProfile] = useState(null);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [selectedBookingForDetails, setSelectedBookingForDetails] = useState(null);
  const [payingBookingId, setPayingBookingId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    alternativeEmail: "",
    address: {
      street: "",
      city: "",
      state: "",
      pincode: "",
      country: "India"
    }
  });
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
  });
  const user = useSelector(selectLoggedInUser);
  const navigate = useNavigate();
  const { fetchActivities } = useUserActivities();

  useEffect(() => {
    if (!user) {
      navigate("/userlogin");
    }
  }, [user, navigate]);

  const fetchUserProfile = useCallback(async () => {
    setProfileLoading(true);
    try {
      let token = user?.token;
      if (!token) {
        const userString = localStorage.getItem("user");
        if (userString) {
          try {
            const userObj = JSON.parse(userString);
            token = userObj.token;
          } catch (e) {
            token = null;
          }
        }
      }

      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/user/profile`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true
        }
      );
      if (res.data.success) {
        const userData = res.data.data || res.data.user || {};
        setProfile(userData);
        setFormData({
          name: userData.name || "",
          email: userData.email || "",
          phone: userData.phone || "",
          alternativeEmail: userData.alternativeEmail || "",
          address: {
            street: userData.address?.street || "",
            city: userData.address?.city || "",
            state: userData.address?.state || "",
            pincode: userData.address?.pincode || "",
            country: userData.address?.country || "India"
          }
        });
      } else {
        showNotification(res.data.message || "Failed to load profile", "error");
        if (user) {
          setProfile({
            email: user.email || "",
            phone: user.phoneNumber || user.phone || "",
            name: user.name || "",
          });
          setFormData({
            name: user.name || "",
            email: user.email || "",
            phone: user.phoneNumber || user.phone || "",
            alternativeEmail: "",
            address: {
              street: "",
              city: "",
              state: "",
              pincode: "",
              country: "India"
            }
          });
        }
      }
    } catch (err) {
      console.error("Profile fetch error:", err);
      const errorMessage = err.response?.data?.message || "Failed to load profile";
      showNotification(errorMessage, "error");
      if (user) {
        setProfile({
          email: user.email || "",
          phone: user.phoneNumber || user.phone || "",
          name: user.name || "",
        });
        setFormData({
          name: user.name || "",
          email: user.email || "",
          phone: user.phoneNumber || user.phone || "",
          alternativeEmail: "",
          address: {
            street: "",
            city: "",
            state: "",
            pincode: "",
            country: "India"
          }
        });
      }
    } finally {
      setProfileLoading(false);
    }
  }, [user]);

  const fetchDashboardData = useCallback(async () => {
    let token = user?.token;
    if (!token) {
      const userString = localStorage.getItem("user");
      if (userString) {
        try {
          const userObj = JSON.parse(userString);
          token = userObj.token;
        } catch (e) {
          token = null;
        }
      }
    }

    if (!token) return;

    setIsLoading(true);
    try {
      const [bookingsRes, inquiriesRes] = await Promise.all([
        axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/booking/user-bookings`,
          { headers: { Authorization: `Bearer ${token}` }, withCredentials: true }
        ),
        axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/service-inquiry/user-inquiries`,
          { headers: { Authorization: `Bearer ${token}` }, withCredentials: true }
        ),
      ]);
      setBookings(bookingsRes.data || []);
      setServiceInquiries(inquiriesRes.data.data || []);

      // Fetch pre-designed package bookings
      const userId = user?._id || user?.id || user?.userId;
      if (userId) {
        try {
          const pkgRes = await axios.get(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/pre-designed-packages/user/bookings/${userId}`,
            { withCredentials: true }
          );
          setPkgBookings(pkgRes.data?.data || []);
        } catch (pkgErr) {
          console.warn("Could not fetch package bookings:", pkgErr.message);
        }
      }
    } catch (err) {
      showNotification("Failed to load dashboard data", "error");
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchUserProfile();
    fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (user) {
      fetchUserProfile();
      fetchDashboardData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const loadUserActivities = useCallback(async () => {
    setActivityLoading(true);
    try {
      const result = await fetchActivities(1, 50);
      if (result.success) {
        setActivities(result.activities || []);
      }
    } catch (error) {
      console.error("Failed to fetch activities:", error);
    } finally {
      setActivityLoading(false);
    }
  }, [fetchActivities]);

  useEffect(() => {
    if (activeTab === 'activity' && user) {
      loadUserActivities();
    }
  }, [activeTab, user, loadUserActivities]);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    if (name.startsWith("address.")) {
      const addressField = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        address: {
          ...prev.address,
          [addressField]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  }, []);

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      setProfileLoading(true);
      const response = await axios.put(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/user/profile`,
        formData,
        { withCredentials: true }
      );

      if (response.data.success) {
        setIsEditing(false);
        showNotification("Profile updated successfully!", "success");
        fetchUserProfile();
        const updatedUser = { ...(response.data.data || response.data.user) };
        const userString = localStorage.getItem('user');
        if (userString) {
          try {
            const userObj = JSON.parse(userString);
            if (userObj.token) updatedUser.token = userObj.token;
          } catch (e) { }
        }
        localStorage.setItem('user', JSON.stringify(updatedUser));
      } else {
        showNotification(response.data.message || "Failed to update profile", "error");
      }
    } catch (error) {
      console.error("Profile update error:", error);
      const errorMessage = error.response?.data?.message || "Failed to update profile. Please try again.";
      showNotification(errorMessage, "error");
    } finally {
      setProfileLoading(false);
    }
  };

  const showNotification = (message, type) => {
    setNotification({
      show: true,
      message,
      type,
    });
    setTimeout(() => {
      setNotification((prev) => ({ ...prev, show: false }));
    }, 3000);
  };

  // ─── Razorpay loader (shared) ─────────────────────────────────────────────────
  const loadRazorpay = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });

  const Notification = () => {
    if (!notification.show) return null;
    const bgClass = notification.type === "success" ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200";
    const textClass = notification.type === "success" ? "text-green-800" : "text-red-800";
    return (
      <div className={`fixed top-4 right-4 p-3 rounded-md border ${bgClass} ${textClass} shadow-sm z-50`}>
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium">{notification.message}</span>
        </div>
      </div>
    );
  };

  // Consistent card style
  const cardClass = "bg-white rounded-md shadow p-6 border border-gray-100";

  const profileSectionContent = profileLoading ? (
    <div className="flex justify-center items-center py-16">
      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#0B71B9]"></div>
    </div>
  ) : (
    <div className={cardClass}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">My Profile</h2>
          <p className="text-sm text-gray-500 mt-1">Manage your personal information</p>
        </div>
        <button
          onClick={() => {
            if (isEditing) {
              setFormData({
                name: profile?.name || "",
                email: profile?.email || "",
                phone: profile?.phone || "",
                alternativeEmail: profile?.alternativeEmail || "",
                address: {
                  street: profile?.address?.street || "",
                  city: profile?.address?.city || "",
                  state: profile?.address?.state || "",
                  pincode: profile?.address?.pincode || "",
                  country: profile?.address?.country || "India"
                }
              });
            }
            setIsEditing(!isEditing);
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all text-sm ${isEditing
            ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
            : "bg-[#0B71B9] text-white hover:bg-[#001B44]"
            }`}
        >
          {isEditing ? "Cancel" : "Edit Profile"}
        </button>
      </div>

      {isEditing ? (
        <form onSubmit={handleEditSubmit} className="space-y-5 max-w-2xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Full Name</label>
              <input name="name" value={formData.name} onChange={handleInputChange} className="mt-1 w-full px-3 py-2 border rounded-md focus:ring-1 focus:ring-[#0B71B9]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Phone Number</label>
              <input name="phone" value={formData.phone} onChange={handleInputChange} className="mt-1 w-full px-3 py-2 border rounded-md focus:ring-1 focus:ring-[#0B71B9]" required />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Email (Primary)</label>
              <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="mt-1 w-full px-3 py-2 border rounded-md bg-gray-50 cursor-not-allowed" disabled />
              <p className="text-xs text-gray-500 mt-1">Primary email cannot be changed</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Alternative Email</label>
              <input type="email" name="alternativeEmail" value={formData.alternativeEmail} onChange={handleInputChange} className="mt-1 w-full px-3 py-2 border rounded-md focus:ring-1 focus:ring-[#0B71B9]" />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Address</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input name="address.street" value={formData.address.street} onChange={handleInputChange} placeholder="Street" className="px-3 py-2 border rounded-md" />
              <input name="address.city" value={formData.address.city} onChange={handleInputChange} placeholder="City" className="px-3 py-2 border rounded-md" />
              <input name="address.state" value={formData.address.state} onChange={handleInputChange} placeholder="State" className="px-3 py-2 border rounded-md" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
              <input name="address.pincode" value={formData.address.pincode} onChange={handleInputChange} placeholder="Pincode" className="px-3 py-2 border rounded-md" />
              <input name="address.country" value={formData.address.country} onChange={handleInputChange} placeholder="Country" className="px-3 py-2 border rounded-md" />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-3">
            <button type="button" onClick={() => { setFormData({ name: profile?.name || "", email: profile?.email || "", phone: profile?.phone || "", alternativeEmail: profile?.alternativeEmail || "", address: { street: profile?.address?.street || "", city: profile?.address?.city || "", state: profile?.address?.state || "", pincode: profile?.address?.pincode || "", country: profile?.address?.country || "India" } }); setIsEditing(false); }} className="px-5 py-2 border rounded-md text-gray-700">Cancel</button>
            <button type="submit" className="px-5 py-2 bg-[#0B71B9] text-white rounded-md" disabled={profileLoading}>{profileLoading ? "Saving..." : "Save Changes"}</button>
          </div>
        </form>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-md">
              <h4 className="text-sm text-gray-600">Full Name</h4>
              <p className="text-gray-800 font-medium mt-1">{profile?.name || "Not set"}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-md">
              <h4 className="text-sm text-gray-600">Primary Email</h4>
              <p className="text-gray-800 font-medium mt-1">{profile?.email || "Not set"}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-md">
              <h4 className="text-sm text-gray-600">Alternative Email</h4>
              <p className="text-gray-800 font-medium mt-1">{profile?.alternativeEmail || "Not set"}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-md">
              <h4 className="text-sm text-gray-600">Phone</h4>
              <p className="text-gray-800 font-medium mt-1">{profile?.phone || "Not set"}</p>
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-md">
            <h4 className="text-sm text-gray-600">Address</h4>
            <div className="mt-2 text-gray-800">
              {profile?.address?.street || profile?.address?.city || profile?.address?.state ? (
                <>
                  {profile?.address?.street && <div>{profile.address.street}</div>}
                  <div className="mt-1">
                    {[profile?.address?.city, profile?.address?.state, profile?.address?.pincode].filter(Boolean).join(", ")}
                  </div>
                  <div className="mt-1">{profile?.address?.country || "India"}</div>
                </>
              ) : (
                <div className="text-gray-500 italic">Address not set</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const BookingCard = ({ booking, isLatest }) => {
    const statusColors = {
      confirmed: "bg-green-100 text-green-800",
      pending: "bg-yellow-100 text-yellow-800",
      cancelled: "bg-red-100 text-red-800",
      rejected: "bg-gray-100 text-gray-800",
      completed: "bg-blue-100 text-blue-800",
    };

    const paymentStatusColors = {
      paid: "bg-green-100 text-green-700",
      partially_paid: "bg-yellow-100 text-yellow-700",
      pending: "bg-orange-100 text-orange-700",
    };

    const defaultImage = "https://placehold.co/600x400?text=No+Image";

    const isVendor = !!booking.vendorId;
    const isVenue = !!booking.venueId;
    const isCustomPackage = !isVendor && !isVenue;

    const getImageUrl = () => {
      // For custom packages
      if (isCustomPackage) {
        return booking.packageImage ||
          booking.image ||
          "https://placehold.co/600x400/ec4899/white?text=Custom+Package";
      }

      // For venue bookings - venueImage comes from backend (coverImgSrc field)
      if (isVenue) {
        return booking.venueImage || defaultImage;
      }

      // For vendor bookings - vendorImage comes from backend (CoverImage field)
      if (isVendor) {
        return booking.vendorImage || defaultImage;
      }

      // General fallback
      return booking.image || defaultImage;
    };

    const handleViewDetails = () => {
      if (isVenue && booking.venueId) {
        // Handle both populated and unpopulated venueId
        const venueIdValue = typeof booking.venueId === 'object' ? booking.venueId._id : booking.venueId;
        navigate(`/event-venue/${venueIdValue}`);
      } else if (isVendor && booking.vendorId) {
        // Handle both populated and unpopulated vendorId
        const vendorIdValue = typeof booking.vendorId === 'object' ? booking.vendorId._id : booking.vendorId;
        const vendorCategory = booking.vendorCategory || booking.vendorId?.category;

        // Navigate with category if available for better routing
        if (vendorCategory) {
          navigate(`/vendors/${vendorCategory.toLowerCase()}/${vendorIdValue}`);
        } else {
          navigate(`/vendor/${vendorIdValue}`);
        }
      } else if (isCustomPackage) {
        // For custom packages, switch to event timeline tab
        setActiveTab('events');
      }
      setSelectedBookingForDetails(booking);
    };

    const handleViewInvoice = () => {
      setSelectedBookingId(booking._id);
      setInvoiceModalOpen(true);
    };

    const handlePayment = async () => {
      if (payingBookingId) return; // prevent double-click

      const totalAmt = booking.totalAmount || 0;
      const paidAmt = booking.paidAmount || 0;
      const amountToPay = Math.max(0, totalAmt - paidAmt);

      if (!amountToPay) {
        showNotification('No remaining amount to pay', 'error');
        return;
      }

      setPayingBookingId(booking._id);
      try {
        const loaded = await loadRazorpay();
        if (!loaded) {
          showNotification('Payment gateway unavailable. Please try again.', 'error');
          setPayingBookingId(null);
          return;
        }

        const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL;
        const userId = user?._id || user?.id;

        const { data: orderData } = await axios.post(
          `${BACKEND}/payment/create-order`,
          { amount: Math.round(amountToPay * 100), userId },
          { withCredentials: true }
        );
        if (!orderData.success) throw new Error(orderData.message || 'Order creation failed');

        const options = {
          key: orderData.key,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'DreamVentz',
          description: `Payment for ${booking.eventType || booking.vendorName || booking.venueName || 'booking'}`,
          order_id: orderData.orderId,
          prefill: {
            name: user?.name || '',
            email: user?.email || '',
            contact: user?.phoneNumber || user?.phone || ''
          },
          theme: { color: '#0B71B9' },
          handler: async (response) => {
            try {
              await axios.post(`${BACKEND}/payment/verify`, {
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                userId,
                amount: amountToPay
              }, { withCredentials: true });

              showNotification('✅ Payment successful! Booking updated.', 'success');
              fetchDashboardData();
            } catch (err) {
              showNotification(err.response?.data?.message || 'Payment verification failed', 'error');
            } finally {
              setPayingBookingId(null);
            }
          },
          modal: { ondismiss: () => setPayingBookingId(null) }
        };

        new window.Razorpay(options).open();
      } catch (err) {
        showNotification(err.response?.data?.message || 'Could not initiate payment', 'error');
        setPayingBookingId(null);
      }
    };

    // Calculate remaining amount
    // Prefer server-provided remainingAmount (from PaymentTracking join) so it
    // reflects actual payments already made. Fall back to local subtraction only
    // when the server hasn't supplied these fields.
    const totalAmount = booking.totalAmount || 0;
    const paidAmount = booking.paidAmount ?? 0;
    const remainingAmount = booking.remainingAmount != null
      ? booking.remainingAmount
      : Math.max(0, totalAmount - paidAmount);
    const showPaymentButton = remainingAmount > 0 && (booking.paymentStatus === 'partially_paid' || booking.paymentStatus === 'pending');
    const isPayingThis = payingBookingId === booking._id;

    /* ---------------- REVIEW LOGIC ---------------- */
    const reviewKey = `reviewed_${booking._id}`;
    const [hasReviewed, setHasReviewed] = useState(false);
    const [openReviewModal, setOpenReviewModal] = useState(false);
    const [rating, setRating] = useState(0);
    const [review, setReview] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
      setHasReviewed(localStorage.getItem(reviewKey) === "true");
    }, [reviewKey]);

    const submitReview = async () => {
      if (!rating || !review.trim()) {
        alert("Please add rating and review");
        return;
      }

      try {
        setLoading(true);

        // Ensure we have all required data
        if (!booking.vendorId) {
          alert("Vendor information not available");
          return;
        }

        // Get vendorId (handle both populated and plain ID formats)
        const vendorIdValue = typeof booking.vendorId === 'object' ? booking.vendorId._id : booking.vendorId;
        const userIdValue = user?._id || user?.id || user?.userId;

        if (!userIdValue) {
          alert("User information not available. Please login again.");
          return;
        }

        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/review/addVendorReview/${vendorIdValue}/${booking._id}`,
          {
            rating,
            review,
            userId: userIdValue,
            bookingId: booking._id,
          },
          {
            headers: {
              'Content-Type': 'application/json'
            },
            withCredentials: true
          }
        );

        if (response.data.success) {
          localStorage.setItem(reviewKey, "true");
          setHasReviewed(true);
          setOpenReviewModal(false);
          alert("Review submitted successfully!");
        }
      } catch (err) {
        console.error("Review submission error:", {
          message: err.message,
          response: err.response?.data,
          status: err.response?.status
        });
        alert(err.response?.data?.message || "Failed to submit review. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    return (
      <div>
        <div className="bg-white rounded-md shadow p-4 border border-gray-100 hover:shadow-lg transition-shadow">
          <div className="relative h-40 rounded-md overflow-hidden">
            <img
              src={getImageUrl()}
              alt={isCustomPackage ? "Event" : isVendor ? "Vendor" : "Venue"}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = defaultImage;
              }}
            />

            {/* Latest Tag */}
            {isLatest && (
              <div className="absolute top-3 left-3">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-pink-500 to-orange-500 text-white shadow-md">
                  Latest
                </span>
              </div>
            )}

            {/* Status Badge */}
            <div className="absolute top-3 right-3">
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[booking.status] ||
                  "bg-gray-100 text-gray-800"
                  }`}
              >
                {booking.status}
              </span>
            </div>
          </div>

          <div className="pt-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-1">
              {isCustomPackage
                ? booking.eventType || "Custom Package"
                : isVendor
                  ? booking.vendorName || "Vendor"
                  : booking.venueName || "Venue"}
            </h3>

            <div className="text-sm text-gray-600 space-y-1 mb-3">
              <div className="font-medium">{booking.eventType || "Event"}</div>
              <div className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>{booking.venue || booking.location || "No location specified"}</span>
              </div>
              {booking.totalAmount && (
                <div className="flex items-center gap-1 font-semibold text-gray-800">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>₹{booking.totalAmount?.toLocaleString('en-IN')}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm text-gray-600 border-t pt-3">
              <div>
                <div className="text-xs text-gray-500">Booking Date</div>
                <div className="font-medium">
                  {new Date(booking.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs text-gray-500">Event Date</div>
                <div className="font-medium">
                  {new Date(booking.eventDate).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs text-gray-500">Booking ID</div>
                <div className="font-medium text-xs font-mono">
                  #{booking._id ? booking._id.slice(-8).toUpperCase() : "-"}
                </div>
              </div>

              <div>
                <div className="text-xs text-gray-500">Payment</div>
                <span
                  className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${paymentStatusColors[booking.paymentStatus] || "bg-gray-100 text-gray-700"
                    }`}
                >
                  {booking.paymentStatus === 'paid' ? 'Paid' :
                    booking.paymentStatus === 'partially_paid' ? 'Partial' :
                      'Pending'}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center gap-2 mt-4">
              {/* ADD REVIEW INDICATOR */}
              {booking.status === "completed" && !hasReviewed && (
                <button
                  onClick={() => setOpenReviewModal(true)}
                  className="relative text-sm text-gray-700 font-medium"
                >
                  Add Review
                  <span className="absolute -top-1 -right-2 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
              )}

              <div className="flex gap-2 flex-1">
                {/* Show Payment Button */}
                {showPaymentButton && (
                  <button
                    onClick={handlePayment}
                    disabled={isPayingThis}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors disabled:opacity-60"
                  >
                    {isPayingThis ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Processing…
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Pay ₹{remainingAmount.toLocaleString('en-IN')}
                      </>
                    )}
                  </button>
                )}

                {/* Show Invoice Button */}
                <button
                  onClick={handleViewInvoice}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border-2 border-[#0B71B9] text-[#0B71B9] text-sm font-medium rounded-lg hover:bg-blue-50 hover:text-[#001B44] transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  Invoice
                </button>

                {/* View Details Button */}
                <button
                  onClick={handleViewDetails}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-[#0B71B9] text-white text-sm font-medium rounded-lg hover:bg-[#001B44] hover:text-white transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                  Details
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ---------------- REVIEW MODAL ---------------- */}
        {openReviewModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center px-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitReview();
              }}
              className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6"
            >
              {/* Header */}
              <div className="mb-5">
                <h2 className="text-xl font-semibold text-gray-800">
                  Leave a Review
                </h2>
                <p className="text-sm text-gray-500">
                  Share your experience 💖
                </p>
              </div>

              {/* Rating */}
              <div className="mb-5">
                <label
                  htmlFor="rating"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Rating
                </label>

                <input
                  type="hidden"
                  id="rating"
                  name="rating"
                  value={rating}
                />

                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`${star} star rating`}
                      className={`text-3xl transition ${star <= rating
                        ? "text-yellow-400 scale-110"
                        : "text-gray-300 hover:scale-110"
                        }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              {/* Review */}
              <div className="mb-6">
                <label
                  htmlFor="review"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Your Review
                </label>

                <textarea
                  id="review"
                  name="review"
                  autoComplete="off"
                  rows="4"
                  placeholder="Tell us what you liked..."
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9] resize-none"
                  required
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setOpenReviewModal(false)}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className={`px-5 py-2 rounded-xl text-sm font-medium text-white ${loading
                    ? "bg-blue-300 cursor-not-allowed"
                    : "bg-[#0B71B9] hover:bg-[#001B44]"
                    }`}

                >
                  {loading ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  };

  // ─── Package Pre-Booking Section ─────────────────────────────────────────────
  const PackageBookingsSection = () => {
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL;
    const [payingId, setPayingId] = useState(null);

    const loadRazorpay = () =>
      new Promise((resolve) => {
        if (window.Razorpay) return resolve(true);
        const s = document.createElement("script");
        s.src = "https://checkout.razorpay.com/v1/checkout.js";
        s.onload = () => resolve(true);
        s.onerror = () => resolve(false);
        document.body.appendChild(s);
      });

    const handlePayRemaining = async (bk, derivedRemaining) => {
      setPayingId(bk._id);
      const amountToPay = derivedRemaining > 0 ? derivedRemaining : (bk.remainingAmount || 0);
      if (!amountToPay) { showNotification("No remaining amount to pay", "error"); setPayingId(null); return; }
      try {
        const loaded = await loadRazorpay();
        if (!loaded) { alert("Payment gateway unavailable"); setPayingId(null); return; }

        const { data: orderData } = await axios.post(
          `${BACKEND}/payment/create-order`,
          { amount: Math.round(amountToPay * 100), userId: user?._id },
          { withCredentials: true }
        );
        if (!orderData.success) throw new Error(orderData.message);

        const options = {
          key: orderData.key,
          amount: orderData.amount,
          currency: orderData.currency,
          name: "DreamVentz",
          description: `Remaining payment — ${bk.packageTitle}`,
          order_id: orderData.orderId,
          prefill: { name: user?.name || "", email: user?.email || "", contact: user?.phoneNumber || "" },
          theme: { color: "#0B71B9" },
          handler: async (response) => {
            try {
              await axios.post(`${BACKEND}/payment/verify`, {
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                userId: user?._id,
                amount: amountToPay,
              }, { withCredentials: true });

              const { data } = await axios.post(`${BACKEND}/pre-designed-packages/pay-remaining`, {
                bookingId: bk._id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                amount: amountToPay,
              }, { withCredentials: true });

              if (data.success) {
                showNotification("✅ Remaining amount paid! Package fully confirmed.", "success");
                fetchDashboardData();
              }
            } catch (err) {
              showNotification(err.response?.data?.message || "Payment failed", "error");
            } finally {
              setPayingId(null);
            }
          },
          modal: { ondismiss: () => setPayingId(null) },
        };
        new window.Razorpay(options).open();
      } catch (err) {
        showNotification(err.response?.data?.message || "Could not initiate payment", "error");
        setPayingId(null);
      }
    };

    if (!pkgBookings || pkgBookings.length === 0) return null;

    const statusColors = {
      advance_paid: "bg-amber-100 text-amber-800",
      fully_paid: "bg-green-100 text-green-800",
      pending: "bg-gray-100 text-gray-700",
    };
    const statusLabels = {
      advance_paid: "Advance Paid",
      fully_paid: "Fully Paid",
      pending: "Pending",
    };

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Pre-Booked Packages</h2>
            <p className="text-sm text-gray-500">Your pre-designed package bookings</p>
          </div>
          <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded-full">{pkgBookings.length} booking{pkgBookings.length !== 1 ? "s" : ""}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pkgBookings.map((bk) => {
            const pkg = bk.packageId;
            const imgSrc = pkg?.image || "https://placehold.co/600x400/e2e8f0/94a3b8?text=Package";
            // Smart fallback: for old records missing advancePaid, read from invoice
            const invoicePaid = bk.invoiceId?.payment?.paidAmount || 0;
            const invoiceRemaining = bk.invoiceId?.payment?.remainingAmount ?? null;
            const total = bk.amount || 0;
            const advance = bk.advancePaid > 0 ? bk.advancePaid : invoicePaid;
            const remaining =
              bk.remainingAmount > 0 ? bk.remainingAmount :
                invoiceRemaining !== null && invoiceRemaining > 0 ? invoiceRemaining :
                  Math.max(0, total - advance);

            // Always re-derive status from amounts — never trust DB status alone
            let rawStatus;
            if (advance <= 0) rawStatus = "pending";
            else if (advance >= total || remaining <= 0) rawStatus = "fully_paid";
            else rawStatus = "advance_paid";
            const pStatus = rawStatus;
            const showPayBtn = remaining > 0 && pStatus === "advance_paid";

            return (
              <div key={bk._id} className="bg-white rounded-xl shadow border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative h-36 bg-gray-100">
                  <img src={imgSrc} alt={bk.packageTitle} className="w-full h-full object-cover" onError={(e) => { e.target.src = "https://placehold.co/600x400/e2e8f0/94a3b8?text=Package"; }} />
                  <span className={`absolute top-2 right-2 text-xs font-bold px-2 py-0.5 rounded-full ${statusColors[pStatus] || "bg-gray-100 text-gray-700"}`}>
                    {statusLabels[pStatus] || pStatus}
                  </span>
                  <span className="absolute top-2 left-2 bg-[#0B71B9] text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {bk.packageCategory || "Package"}
                  </span>
                </div>

                <div className="p-4">
                  <h3 className="font-bold text-gray-900 text-sm line-clamp-2 mb-1">{bk.packageTitle}</h3>
                  {bk.location && <p className="text-xs text-gray-500 mb-3">📍 {bk.location}</p>}

                  <div className="space-y-1 text-xs mb-3">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Total Price</span>
                      <span className="font-semibold text-gray-700">₹{Number(total).toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Advance Paid</span>
                      <span className="font-semibold text-green-600">₹{Number(advance).toLocaleString("en-IN")}</span>
                    </div>
                    {remaining > 0 && (
                      <div className="flex justify-between text-amber-600 font-bold border-t pt-1">
                        <span>Balance Due</span>
                        <span>₹{Number(remaining).toLocaleString("en-IN")}</span>
                      </div>
                    )}
                  </div>

                  <div className="text-xs text-gray-400 mb-3">
                    Booked on {new Date(bk.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    <span className="ml-2 font-mono text-gray-300">#{bk._id.slice(-6).toUpperCase()}</span>
                  </div>

                  {showPayBtn && (
                    <button
                      onClick={() => handlePayRemaining(bk, remaining)}
                      disabled={payingId === bk._id}
                      className="w-full py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-bold rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all shadow disabled:opacity-60 flex items-center justify-center gap-2"
                    >
                      {payingId === bk._id ? (
                        <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing…</>
                      ) : (
                        <>💳 Pay Remaining ₹{Number(remaining).toLocaleString("en-IN")}</>
                      )}
                    </button>
                  )}
                  {pStatus === "fully_paid" && (
                    <div className="text-center text-xs text-green-600 font-bold py-2">✅ Fully Paid & Confirmed</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ─── Booking Details Modal ────────────────────────────────────────────────────
  const BookingDetailsModal = () => {
    const bk = selectedBookingForDetails;
    if (!bk) return null;

    const isVendor = !!bk.vendorId;
    const isVenue = !!bk.venueId;
    const isCustom = !isVendor && !isVenue;

    const statusBadge = {
      confirmed: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      cancelled: 'bg-red-100 text-red-800',
      completed: 'bg-blue-100 text-blue-800',
    };
    const payBadge = {
      paid: 'bg-green-100 text-green-700',
      partially_paid: 'bg-yellow-100 text-yellow-700',
      pending: 'bg-orange-100 text-orange-700',
    };

    const fmt = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
    const money = (n) => n != null ? `₹${Number(n).toLocaleString('en-IN')}` : '—';

    const title = isCustom ? (bk.eventType || 'Custom Package') : isVendor ? (bk.vendorName || 'Vendor Booking') : (bk.venueName || 'Venue Booking');
    const typeLabel = isCustom ? 'Custom Package' : isVendor ? 'Vendor' : 'Venue';

    const categoryData = bk.categorySpecificData || {};
    const confirmNo = categoryData.confirmationNumber;
    const remaining = Math.max(0, (bk.totalAmount || 0) - (bk.paidAmount || 0));

    return (
      <div
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={() => setSelectedBookingForDetails(null)}
      >
        <div
          className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#0B71B9] to-[#001B44] px-6 py-5 text-white">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider opacity-70 mb-1">{typeLabel} Booking</p>
                <h2 className="text-xl font-bold leading-tight">{title}</h2>
                {confirmNo && <p className="text-xs mt-1 opacity-70">Confirmation: {confirmNo}</p>}
              </div>
              <button
                onClick={() => setSelectedBookingForDetails(null)}
                className="ml-4 p-1.5 rounded-full hover:bg-white/20 transition-colors flex-shrink-0"
                aria-label="Close"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Status badges */}
            <div className="flex gap-2 mt-3 flex-wrap">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusBadge[bk.status] || 'bg-gray-100 text-gray-800'}`}>
                {bk.status ? bk.status.charAt(0).toUpperCase() + bk.status.slice(1) : 'Unknown'}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${payBadge[bk.paymentStatus] || 'bg-gray-100 text-gray-700'}`}>
                {bk.paymentStatus === 'paid' ? 'Fully Paid' : bk.paymentStatus === 'partially_paid' ? 'Advance Paid' : 'Payment Pending'}
              </span>
            </div>
          </div>

          {/* Body */}
          <div className="px-6 py-5 space-y-4 max-h-[60vh] overflow-y-auto">

            {/* Event Info */}
            <section>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Event Details</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Event Type</p>
                  <p className="text-sm font-semibold text-gray-800 mt-0.5">{bk.eventType || '—'}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Event Date</p>
                  <p className="text-sm font-semibold text-gray-800 mt-0.5">{fmt(bk.eventDate)}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Booking Date</p>
                  <p className="text-sm font-semibold text-gray-800 mt-0.5">{fmt(bk.createdAt)}</p>
                </div>
                {(bk.venue || bk.venueLocation || bk.vendorLocation || bk.location || categoryData.location) && (
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">Location</p>
                    <p className="text-sm font-semibold text-gray-800 mt-0.5">
                      {bk.venue || bk.venueLocation || bk.vendorLocation || bk.location || categoryData.location}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Venue / Vendor Info */}
            {(isVenue || isVendor) && (
              <section>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  {isVenue ? 'Venue Info' : 'Vendor Info'}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {isVenue && (
                    <>
                      <div className="bg-blue-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500">Venue Name</p>
                        <p className="text-sm font-semibold text-gray-800 mt-0.5">{bk.venueName || (typeof bk.venueId === 'object' ? bk.venueId?.name : '—')}</p>
                      </div>
                      {bk.venueType && (
                        <div className="bg-blue-50 rounded-lg p-3">
                          <p className="text-xs text-gray-500">Venue Type</p>
                          <p className="text-sm font-semibold text-gray-800 mt-0.5">{bk.venueType}</p>
                        </div>
                      )}
                    </>
                  )}
                  {isVendor && (
                    <>
                      <div className="bg-purple-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500">Vendor Name</p>
                        <p className="text-sm font-semibold text-gray-800 mt-0.5">{bk.vendorName || (typeof bk.vendorId === 'object' ? bk.vendorId?.name || bk.vendorId?.businessName : '—')}</p>
                      </div>
                      {bk.vendorCategory && (
                        <div className="bg-purple-50 rounded-lg p-3">
                          <p className="text-xs text-gray-500">Category</p>
                          <p className="text-sm font-semibold text-gray-800 mt-0.5">{bk.vendorCategory}</p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </section>
            )}

            {/* Additional Venue Details */}
            {(categoryData.guestCount || categoryData.foodType) && (
              <section>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Additional Details</h3>
                <div className="grid grid-cols-2 gap-3">
                  {categoryData.guestCount && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Guest Count</p>
                      <p className="text-sm font-semibold text-gray-800 mt-0.5">{categoryData.guestCount}</p>
                    </div>
                  )}
                  {categoryData.foodType && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Food Type</p>
                      <p className="text-sm font-semibold text-gray-800 mt-0.5">{categoryData.foodType}</p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Payment Summary */}
            <section>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Payment Summary</h3>
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Total Amount</span>
                  <span className="font-semibold text-gray-800">{money(bk.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Amount Paid</span>
                  <span className="font-semibold text-green-600">{money(bk.paidAmount || 0)}</span>
                </div>
                {remaining > 0 && (
                  <div className="flex justify-between text-sm border-t pt-2 mt-2">
                    <span className="text-amber-600 font-medium">Balance Due</span>
                    <span className="font-bold text-amber-600">{money(remaining)}</span>
                  </div>
                )}
              </div>
            </section>

            {/* Special Requirements */}
            {bk.specialRequirements && !bk.specialRequirements.startsWith('{') && (
              <section>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Special Requirements</h3>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-sm text-gray-700 leading-relaxed">{bk.specialRequirements}</p>
                </div>
              </section>
            )}

            {/* Booking ID */}
            <div className="pt-1 flex items-center justify-between text-xs text-gray-400">
              <span>Booking ID: <span className="font-mono text-gray-600">#{bk._id?.slice(-10).toUpperCase()}</span></span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-6 py-4 border-t bg-gray-50 flex gap-3 justify-end">
            <button
              onClick={() => { setSelectedBookingForDetails(null); setSelectedBookingId(bk._id); setInvoiceModalOpen(true); }}
              className="px-4 py-2 border-2 border-[#0B71B9] text-[#0B71B9] text-sm font-medium rounded-lg hover:bg-blue-50 transition-colors"
            >
              View Invoice
            </button>
            {(isVenue || isVendor) && (
              <button
                onClick={() => {
                  setSelectedBookingForDetails(null);
                  if (isVenue) {
                    const id = typeof bk.venueId === 'object' ? bk.venueId._id : bk.venueId;
                    navigate(`/wedding-venue/${id}`);
                  } else {
                    const id = typeof bk.vendorId === 'object' ? bk.vendorId._id : bk.vendorId;
                    const cat = bk.vendorCategory || (typeof bk.vendorId === 'object' ? bk.vendorId?.category : null);
                    navigate(cat ? `/vendors/${cat.toLowerCase()}/${id}` : `/vendors/${id}`);
                  }
                }}
                className="px-4 py-2 bg-[#0B71B9] text-white text-sm font-medium rounded-lg hover:bg-[#001B44] transition-colors"
              >
                View {isVenue ? 'Venue' : 'Vendor'} Page
              </button>
            )}
            <button
              onClick={() => setSelectedBookingForDetails(null)}
              className="px-4 py-2 bg-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-300 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  const BookingsSection = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#0B71B9]"></div>
        </div>
      );
    }


    return (
      <div className="space-y-6">
        {/* Pre-designed package bookings */}
        <PackageBookingsSection />

        {(bookings && bookings.length > 0) && (
          <>
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-gray-800">My Venue & Vendor Bookings</h2>
                <p className="text-sm text-gray-600">View and manage your upcoming events</p>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1 border rounded-md text-sm text-gray-700">Filter</button>
                <button className="px-3 py-1 border rounded-md text-sm text-gray-700">Export</button>
                <QuickHelpButton message="Hi! I need help with my booking." />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...bookings]
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .map((booking, index) => (
                  <BookingCard
                    key={booking._id}
                    booking={booking}
                    isLatest={index === 0}
                  />
                ))}
            </div>

            <div className="flex justify-center">
              <button className="px-4 py-2 border rounded-md text-sm">Load More</button>
            </div>
          </>
        )}

        {(!bookings || bookings.length === 0) && (!pkgBookings || pkgBookings.length === 0) && (
          <div className={`${cardClass} text-center`}>
            <div className="mx-auto max-w-md">
              <div className="p-4 bg-blue-50/50 rounded inline-block mb-4">
                <svg className="w-10 h-10 text-[#0B71B9]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-800">No Bookings Yet</h2>
              <p className="text-sm text-gray-600 mt-2">You haven't made any bookings yet. Start planning your event.</p>
              <div className="flex gap-3 justify-center mt-5">
                <button onClick={() => navigate("/event-venues")} className="bg-[#0B71B9] text-white px-4 py-2 rounded-md">Browse Venues</button>
                <button onClick={() => navigate("/vendors")} className="border border-[#0B71B9] text-[#0B71B9] px-4 py-2 rounded-md">Find Vendors</button>
                <button onClick={() => navigate("/pre-designed-packages")} className="border border-purple-500 text-purple-600 px-4 py-2 rounded-md">View Packages</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const ServiceInquiryCard = ({ inquiry }) => {
    const getStatusColor = (status) => {
      switch (status) {
        case "pending":
          return "bg-yellow-100 text-yellow-800";
        case "contacted":
          return "bg-blue-100 text-blue-800";
        case "confirmed":
          return "bg-green-100 text-green-800";
        case "cancelled":
          return "bg-red-100 text-red-800";
        default:
          return "bg-gray-100 text-gray-800";
      }
    };

    return (
      <div className="bg-white rounded-md shadow p-4 border border-gray-100">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="text-md font-semibold text-gray-800">{inquiry.service?.service || "Service Inquiry"}</h3>
            <p className="text-sm text-gray-500">{inquiry.service?.category || "General"}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(inquiry.status)}`}>
            {inquiry.status ? inquiry.status.charAt(0).toUpperCase() + inquiry.status.slice(1) : "Unknown"}
          </span>
        </div>

        <div className="text-sm text-gray-600 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">{inquiry.eventDate ? new Date(inquiry.eventDate).toLocaleDateString() : "-"}</span>
            <span className="ml-auto text-xs text-gray-400">{inquiry.createdAt ? new Date(inquiry.createdAt).toLocaleDateString() : "-"}</span>
          </div>
          <div className="mt-2">{inquiry.vision}</div>
        </div>

        <div className="flex justify-end">
          <button className="text-[#0B71B9] text-sm">View Details</button>
        </div>
      </div>
    );
  };

  const ServiceInquiriesSection = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#0B71B9]"></div>
        </div>
      );
    }

    if (!serviceInquiries || serviceInquiries.length === 0) {
      return (
        <div className={`${cardClass} text-center`}>
          <div className="mx-auto max-w-md">
            <div className="p-4 bg-blue-50/50 rounded inline-block mb-4">
              <svg className="w-10 h-10 text-[#0B71B9]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-800">No Service Inquiries Yet</h2>
            <p className="text-sm text-gray-600 mt-2">Explore services and start planning.</p>
            <div className="flex justify-center mt-5">
              <button onClick={() => navigate("/pricing-plans")} className="bg-[#0B71B9] text-white px-4 py-2 rounded-md">
                Browse Services
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Service Inquiries</h2>
            <p className="text-sm text-gray-600">Track your service inquiries and status</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {serviceInquiries.map((inquiry) => <ServiceInquiryCard key={inquiry._id} inquiry={inquiry} />)}
        </div>
      </div>
    );
  };

  const formatActivityAction = (action) => {
    const actionLabels = {
      page_view: "Viewed Page",
      venue_view: "Viewed Venue",
      vendor_view: "Viewed Vendor",
      package_view: "Viewed Package",
      booking_created: "Created Booking",
      wishlist_add: "Added to Wishlist",
      wishlist_remove: "Removed from Wishlist",
      profile_update: "Updated Profile",
      login: "Logged In",
      search: "Searched",
    };
    return actionLabels[action] || action;
  };

  const getActivityIcon = (action) => {
    switch (action) {
      case "page_view":
        return (
          <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        );
      case "venue_view":
        return (
          <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16" />
          </svg>
        );
      case "vendor_view":
        return (
          <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        );
      case "package_view":
        return (
          <svg className="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        );
      case "booking_created":
        return (
          <svg className="w-5 h-5 text-[#0B71B9]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        );
      case "wishlist_add":
        return (
          <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        );
      case "wishlist_remove":
        return (
          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        );
      case "profile_update":
        return (
          <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        );
      case "login":
        return (
          <svg className="w-5 h-5 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
          </svg>
        );
      case "search":
        return (
          <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01" />
          </svg>
        );
    }
  };

  const formatActivityTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  const ActivitySection = () => {
    if (activityLoading) {
      return (
        <div className="flex justify-center items-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#0B71B9]"></div>
        </div>
      );
    }

    if (!activities || activities.length === 0) {
      return (
        <div className={`${cardClass} text-center`}>
          <div className="bg-blue-50/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-[#0B71B9]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">No Activity Yet</h2>
          <p className="text-sm text-gray-600 mb-4">Start exploring venues, vendors, and packages to see your activity here.</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate("/venues")} className="bg-[#0B71B9] text-white px-4 py-2 rounded-md">
              Explore Venues
            </button>
            <button onClick={() => navigate("/vendors")} className="border border-[#0B71B9] text-[#0B71B9] px-4 py-2 rounded-md">
              Browse Vendors
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-5">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Your Activity</h2>
            <p className="text-sm text-gray-600">Track your recent actions</p>
          </div>
          <button onClick={loadUserActivities} className="px-3 py-1 bg-blue-50/50 text-[#0B71B9] rounded-md text-sm">
            Refresh
          </button>
        </div>

        <div className="bg-white rounded-md shadow divide-y border border-gray-100">
          {activities.map((activity, index) => (
            <div key={activity._id || index} className="flex items-start gap-4 p-4">
              <div className="flex-shrink-0 w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center">{getActivityIcon(activity.action)}</div>
              <div className="flex-grow min-w-0">
                <div className="flex items-center justify-between">
                  <div className="truncate">
                    <span className="font-medium text-gray-900">{formatActivityAction(activity.action)}</span>
                    {activity.details?.itemName && <span className="text-gray-600"> — {activity.details.itemName}</span>}
                  </div>
                  <div className="text-xs text-gray-400 ml-3">{formatActivityTime(activity.timestamp)}</div>
                </div>
                <div className="mt-1 text-sm text-gray-600">
                  {activity.page && <span className="truncate max-w-xs">{activity.page}</span>}
                  {activity.details?.searchQuery && <span className="bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded text-xs ml-2">"{activity.details.searchQuery}"</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const ChatsSection = () => {
    const { conversations, unreadCount, fetchConversations, markAsRead, sendMessage } = useChat();
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [activeBooking, setActiveBooking] = useState(null);
    const hasAutoSelected = React.useRef(false);

    const getAuthHeaders = () => {
      try {
        const token = user?.token || 
          user?.accessToken ||
          localStorage.getItem('token') || 
          JSON.parse(localStorage.getItem('user'))?.token ||
          JSON.parse(localStorage.getItem('user'))?.accessToken;
        return token ? { Authorization: `Bearer ${token}` } : {};
      } catch (e) {
        const token = user?.token || user?.accessToken || localStorage.getItem('token');
        return token ? { Authorization: `Bearer ${token}` } : {};
      }
    };

    // Fetch conversations on component mount to refresh new threads
    useEffect(() => {
      fetchConversations();
    }, [fetchConversations]);

    // Auto-select conversation based on search param ?conversationId=...
    // Handles both: conversation already in list, OR brand-new conversation not yet fetched
    useEffect(() => {
      const conversationIdParam = searchParams.get('conversationId');
      if (!conversationIdParam || hasAutoSelected.current) return;

      // Try to find it in the already-loaded conversations list
      const conv = conversations.find(c => c._id === conversationIdParam);
      if (conv) {
        hasAutoSelected.current = true;
        setSelectedConversation(conv);
        return;
      }

      // Not in the list yet — fetch it directly from the API
      const headers = getAuthHeaders();
      if (!headers.Authorization) return; // Not logged in, skip

      axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/conversations`,
        { headers, withCredentials: true }
      ).then(res => {
        if (res.data.success) {
          const freshConv = (res.data.conversations || []).find(c => c._id === conversationIdParam);
          if (freshConv) {
            hasAutoSelected.current = true;
            setSelectedConversation(freshConv);
          }
        }
      }).catch(err => {
        console.error('UserDashboard: Error fetching conversation by ID:', err);
      });
    }, [conversations, searchParams]);

    // Fetch messages when selectedConversation changes
    useEffect(() => {
      if (!selectedConversation) {
        setActiveBooking(null);
        return;
      }

      setLoadingMessages(true);
      const headers = getAuthHeaders();
      const fetchUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/messages/${selectedConversation._id}`;
      
      axios.get(fetchUrl, { headers, withCredentials: true })
        .then(res => {
          if (res.data.success) {
            setMessages(res.data.messages || []);
            markAsRead(selectedConversation._id);
          }
        })
        .catch(err => {
          console.error('Error loading messages:', err.response?.data || err.message || err);
          showNotification('Failed to load messages', 'error');
        })
        .finally(() => {
          setLoadingMessages(false);
        });

      // Resolve the active booking for this vendor/venue
      const convVendorId = selectedConversation.participants?.vendor?._id || selectedConversation.participants?.vendor;
      const convVenueId = selectedConversation.participants?.venue?._id || selectedConversation.participants?.venue;

      const booking = bookings.find(b => {
        const bVendorId = b.vendorId?._id || b.vendorId;
        const bVenueId = b.venueId?._id || b.venueId;
        return (convVendorId && bVendorId && bVendorId.toString() === convVendorId.toString()) ||
               (convVenueId && bVenueId && bVenueId.toString() === convVenueId.toString());
      });

      setActiveBooking(booking || null);
    }, [selectedConversation, bookings]);

    const handleSendMsg = () => {
      if (!newMessage.trim() || !selectedConversation) return;

      sendMessage(selectedConversation._id, newMessage.trim())
        .then(res => {
          if (res.success) {
            setMessages(prev => [...prev, res.message]);
            setNewMessage('');
            fetchConversations();
          }
        })
        .catch(err => {
          console.error('Error sending message:', err);
          const errMsg = err.response?.data?.message || err.message || 'Failed to send message';
          showNotification(errMsg, 'error');
        });
    };

    const handlePayBooking = async (bookingToPay) => {
      if (payingBookingId) return;

      const totalAmt = bookingToPay.totalAmount || 0;
      const paidAmt = bookingToPay.paidAmount || 0;
      const amountToPay = Math.max(0, totalAmt - paidAmt);

      if (!amountToPay) {
        showNotification('No remaining amount to pay', 'error');
        return;
      }

      setPayingBookingId(bookingToPay._id);
      try {
        const loaded = await loadRazorpay();
        if (!loaded) {
          showNotification('Payment gateway unavailable. Please try again.', 'error');
          setPayingBookingId(null);
          return;
        }

        const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL;
        const userId = user?._id || user?.id;

        const { data: orderData } = await axios.post(
          `${BACKEND}/payment/create-order`,
          { amount: Math.round(amountToPay * 100), userId },
          { withCredentials: true }
        );
        if (!orderData.success) throw new Error(orderData.message || 'Order creation failed');

        const options = {
          key: orderData.key,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'DreamVentz',
          description: `Payment for ${bookingToPay.eventType || 'booking'}`,
          order_id: orderData.orderId,
          prefill: {
            name: user?.name || '',
            email: user?.email || '',
            contact: user?.phoneNumber || user?.phone || ''
          },
          theme: { color: '#0B71B9' },
          handler: async (response) => {
            try {
              await axios.post(`${BACKEND}/payment/verify`, {
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                userId,
                amount: amountToPay
              }, { withCredentials: true });

              showNotification('✅ Payment successful! Booking updated.', 'success');
              fetchDashboardData();
            } catch (err) {
              showNotification(err.response?.data?.message || 'Payment verification failed', 'error');
            } finally {
              setPayingBookingId(null);
            }
          },
          modal: { ondismiss: () => setPayingBookingId(null) }
        };

        new window.Razorpay(options).open();
      } catch (err) {
        showNotification(err.response?.data?.message || 'Could not initiate payment', 'error');
        setPayingBookingId(null);
      }
    };

    const getRecipientName = (conv) => {
      if (conv.participants?.vendor) return conv.participants.vendor.name || 'Vendor';
      if (conv.participants?.venue) return conv.participants.venue.name || 'Venue Partner';
      if (conv.participants?.admin) return conv.participants.admin.name || 'DreamVentz Support';
      return 'DreamVentz User';
    };

    const getRecipientSubtitle = (conv) => {
      if (conv.participants?.vendor) return conv.participants.vendor.type || 'Vendor';
      if (conv.participants?.venue) return conv.participants.venue.type || 'Venue Partner';
      if (conv.participants?.admin) return 'Support Agent';
      return 'Client';
    };

    return (
      <div className="bg-white rounded-md shadow border border-gray-100 overflow-hidden mb-12" style={{ height: '600px' }}>
        <div className="flex h-full">
          {/* Conversation List Sidebar */}
          <div className="w-1/3 border-r border-gray-200 flex flex-col h-full bg-gray-50">
            <div className="p-4 border-b border-gray-200 bg-white">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <svg className="w-5 h-5 text-[#0B71B9]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                Conversations
              </h3>
            </div>
            <div className="flex-1 overflow-y-auto">
              {conversations.length === 0 ? (
                <div className="p-6 text-center text-gray-500 mt-10">
                  <svg className="w-10 h-10 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <p className="font-medium text-sm">No messages yet</p>
                  <p className="text-xs mt-1">Chat with vendors & venues from their detail pages</p>
                </div>
              ) : (
                conversations.map(conv => (
                  <div
                    key={conv._id}
                    onClick={() => setSelectedConversation(conv)}
                    className={`p-4 border-b border-gray-200 cursor-pointer hover:bg-white transition-colors ${
                      selectedConversation?._id === conv._id ? 'bg-blue-50 border-l-4 border-l-[#0B71B9]' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-[#0B71B9]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                        <div className="truncate">
                          <h4 className="font-medium text-sm text-gray-800 truncate">{getRecipientName(conv)}</h4>
                          <p className="text-xs text-gray-500 truncate">{conv.lastMessage?.content || 'No messages'}</p>
                        </div>
                      </div>
                      {conv.unreadCount > 0 && (
                        <span className="bg-pink-600 text-white text-[10px] font-bold rounded-full px-1.5 py-0.5 ml-2 flex-shrink-0">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Active Chat Area */}
          <div className="flex-1 flex flex-col h-full bg-white">
            {selectedConversation ? (
              <>
                {/* Header */}
                <div className="p-4 border-b border-gray-200 bg-white flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-[#0B71B9]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 text-sm">{getRecipientName(selectedConversation)}</h4>
                      <p className="text-xs text-gray-500">{getRecipientSubtitle(selectedConversation)}</p>
                    </div>
                  </div>

                  {/* Quick Booking Info overlay if any */}
                  {activeBooking && (
                    <div className="flex items-center gap-3 bg-gray-50 px-3 py-1.5 rounded border border-gray-200">
                      <div>
                        <p className="text-[10px] font-semibold text-gray-700">Booking Status:</p>
                        <p className="text-[9px] text-gray-500 capitalize">{activeBooking.status} ({activeBooking.paymentStatus || 'Pending Payment'})</p>
                      </div>
                      {activeBooking.status === 'confirmed' && activeBooking.paymentStatus !== 'paid' && (
                        <button
                          onClick={() => handlePayBooking(activeBooking)}
                          className="bg-green-600 hover:bg-green-700 text-white text-[10px] px-2 py-1 rounded font-medium transition"
                        >
                          Pay Now (₹{activeBooking.totalAmount})
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Message stream */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                  {loadingMessages ? (
                    <div className="flex justify-center items-center h-full">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#0B71B9]"></div>
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex justify-center items-center h-full text-gray-500 text-xs">
                      <p>Send a message to start conversing</p>
                    </div>
                  ) : (
                    messages.map((msg, index) => {
                      const isOwn = msg.sender?.id === user?._id || msg.sender?.id === user?.id;
                      const isBookingCard = msg.messageType === 'booking-inquiry';
                      
                      return (
                        <div key={msg._id || index} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                          {isBookingCard ? (
                            <div className="bg-white border border-blue-200 rounded-xl p-4 max-w-sm shadow-sm">
                              <div className="flex items-center gap-2 border-b pb-2 mb-2">
                                <span className="text-lg">📅</span>
                                <h4 className="font-semibold text-sm text-gray-800">Booking Inquiry Details</h4>
                              </div>
                              <pre className="text-xs text-gray-600 font-sans whitespace-pre-wrap">{msg.content}</pre>
                            </div>
                          ) : (
                            <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                              isOwn ? 'bg-[#0B71B9] text-white rounded-br-none' : 'bg-white text-gray-800 rounded-bl-none shadow-sm border border-gray-100'
                            }`}>
                              <p className="text-sm break-words">{msg.content}</p>
                              <span className={`text-[10px] block text-right mt-1 ${isOwn ? 'text-blue-200' : 'text-gray-400'}`}>
                                {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Message input */}
                <div className="p-4 border-t border-gray-200 bg-white">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') handleSendMsg();
                      }}
                      placeholder="Type your message..."
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]"
                    />
                    <button
                      onClick={handleSendMsg}
                      className="bg-[#0B71B9] text-white p-2.5 rounded-full hover:bg-blue-600 transition-colors flex items-center justify-center"
                    >
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col justify-center items-center text-gray-500">
                <svg className="w-12 h-12 text-gray-200 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <p className="font-medium text-sm">No Active Conversation</p>
                <p className="text-xs mt-1">Select a conversation from the list to start chatting.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50/50 to-white py-12">
      <Notification />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-semibold text-gray-800 mb-2">Welcome back, {profile?.name || user?.name || "User"}!</h1>
          <p className="text-sm text-gray-600">Manage your profile, bookings, and payments</p>
        </div>

        <div className="flex justify-center mb-8">
          <div className="w-full max-w-4xl overflow-x-auto pb-2 scrollbar-hide">
            <div className="inline-flex min-w-full bg-white rounded-md p-1 border border-gray-200 whitespace-nowrap">
              {[
                { key: "profile", label: "Profile" },
                { key: "bookings", label: "My Bookings" },
                { key: "chats", label: "Inbox" },
                { key: "inquiries", label: "Service Inquiries" },
                { key: "timeline", label: "Service Timeline" },
                { key: "activity", label: "Activity" },
                { key: "payments", label: "Payments" },
                { key: "eventTimeline", label: "Event Timeline" },
                { key: "quoteRequests", label: "Requested Quotes" },
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => setActiveTab(t.key)}
                  className={`flex-1 min-w-max px-4 py-2 text-sm rounded-md transition ${activeTab === t.key ? "bg-[#0B71B9] text-white" : "text-gray-600 hover:bg-gray-50"
                    }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="transition-all duration-200">
          {activeTab === "profile" ? profileSectionContent
            : activeTab === "bookings" ? <BookingsSection />
              : activeTab === "chats" ? <ChatsSection />
              : activeTab === "inquiries" ? <ServiceInquiriesSection />
                : activeTab === "activity" ? <ActivitySection />
                  : activeTab === "payments" ? <PaymentTrackingDashboard />
                    : activeTab === "timeline" ? <ServiceTimeline />
                      : activeTab === "eventTimeline" ? <EventTimeline bookings={bookings} />
                        : activeTab === "quoteRequests" ? <UserQuoteRequests />
                          : null
          }
        </div>
      </div>

      {/* Invoice Modal */}
      <InvoiceModal
        bookingId={selectedBookingId}
        isOpen={invoiceModalOpen}
        onClose={() => {
          setInvoiceModalOpen(false);
          setSelectedBookingId(null);
        }}
      />

      {/* Booking Details Modal */}
      <BookingDetailsModal />
    </div>
  );
};

export default UserDashboard;
