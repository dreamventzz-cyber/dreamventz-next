import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useSelector, useDispatch } from 'react-redux';
import { setLoggedInUser } from '../UserLogin/authSlice';
import {
  FaUser, FaEdit, FaCalendar, FaBookmark, FaSignOutAlt,
  FaPhone, FaEnvelope, FaMapMarkerAlt, FaStar, FaEye,
  FaCheck, FaTimes, FaClock, FaMoneyBillWave, FaSave,
  FaImage, FaGlobe, FaInstagram, FaFacebook, FaTwitter,
  FaSpinner, FaPlus, FaTrash, FaImages, FaBuilding,
  FaLock, FaUnlock, FaShieldAlt, FaCalendarAlt,
  FaComments, FaBox, FaRupeeSign, FaPaperPlane
} from 'react-icons/fa';
import ImageWithFallback from '../common/ImageWithFallback';
import VenueAvailabilityCalendar from '../VenueDashboard/VenueAvailabilityCalendar';
import VendorAvailabilityCalendar from '../VendorDashboard/VendorAvailabilityCalendar';
import VendorPaymentHistory from '../VendorDashboard/VendorPaymentHistory';
import { useChat } from '../../context/ChatContext';
import { format } from 'date-fns';

const UnifiedDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [userData, setUserData] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingPortfolio, setUploadingPortfolio] = useState(false);
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [pendingChanges, setPendingChanges] = useState(null);

  // Package management state
  const [newPackage, setNewPackage] = useState({ name: '', price: '', description: '', features: [] });
  const [newFeature, setNewFeature] = useState('');

  // Chat state
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingMessages, setLoadingMessages] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const loggedInUser = useSelector(state => state.auth.loggedInUser);

  const getAuthHeaders = () => {
    try {
      const token = loggedInUser?.token || 
        loggedInUser?.accessToken ||
        localStorage.getItem('token') || 
        JSON.parse(localStorage.getItem('user'))?.token ||
        JSON.parse(localStorage.getItem('user'))?.accessToken;
      return token ? { Authorization: `Bearer ${token}` } : {};
    } catch (e) {
      const token = loggedInUser?.token || loggedInUser?.accessToken || localStorage.getItem('token');
      return token ? { Authorization: `Bearer ${token}` } : {};
    }
  };

  // Chat context
  const { conversations, unreadCount, fetchConversations, markAsRead } = useChat();

  // Function to ensure user data has all required fields
  const ensureUserData = (user) => {
    if (!user) return null;

    const isVenue = user.type === 'venue' || user.role === 'venue';

    return {
      id: user.id || user._id?.toString(),
      name: user.name || (isVenue ? 'Venue Name' : 'Vendor Name'),
      email: user.email || '',
      phone: user.phone || '',
      type: user.type || user.role || 'vendor',
      category: user.category || '', // ADDED: category for public profile URL
      location: user.location || 'Location not specified',
      status: user.status || 'pending',
      description: user.description || 'No description available',
      CoverImage: user.CoverImage || '',
      rating: user.rating || '0.0',
      reviews: Array.isArray(user.reviews) ? user.reviews.length : (typeof user.reviews === 'number' ? user.reviews : 0),
      averageRating: user.averageRating || 0,
      capacity: user.capacity || 0,
      pricing: user.pricing || { package: 'Standard Package', price: 'Contact for pricing' },
      contact: user.contact || { phone: '', email: user.email || '', website: '' },
      photos: user.photos || [],
      services: Array.isArray(user.services) ? user.services : [],
      amenities: Array.isArray(user.amenities) ? user.amenities : [],
      businessDetails: user.businessDetails || {},
      businessHours: user.businessHours || {},
      socialMedia: user.socialMedia || {},
      bankInfo: user.bankInfo || {},
      availability: user.availability || {},
      performanceBadge: user.performanceBadge || null,
      submittedAt: user.submittedAt,
      approvedAt: user.approvedAt,
      role: user.role || (isVenue ? 'venue' : 'vendor'),
      // New fields for enhanced profile
      additionalEmails: user.additionalEmails || [],
      additionalPhones: user.additionalPhones || [],
      packages: user.packages || []
    };
  };

  useEffect(() => {
    // Debug: Log the loggedInUser to see what we have
    console.log('UnifiedDashboard - loggedInUser:', loggedInUser);

    // Check if user is authenticated
    if (!loggedInUser || (loggedInUser.role !== 'vendor' && loggedInUser.role !== 'venue')) {
      console.log('User not authenticated or wrong role:', loggedInUser);
      navigate(loggedInUser?.role === 'venue' ? '/venue-login' : '/vendorlogin');
      return;
    }

    // Check if vendor/venue is approved or active
    if (loggedInUser.status && loggedInUser.status !== 'approved' && loggedInUser.status !== 'active') {
      console.log('User status not approved/active:', loggedInUser.status);
      const loginPath = loggedInUser.role === 'venue' ? '/venue-login' : '/vendorlogin';
      navigate(loginPath);
      toast.error(`Your account is ${loggedInUser.status}. Please wait for admin approval.`);
      return;
    }

    console.log('User authenticated and approved, allowing dashboard access');

    // If we have user data from login, use it initially
    if (loggedInUser) {
      const validatedUser = ensureUserData(loggedInUser);
      setUserData(validatedUser);
      setEditForm(validatedUser);
      setIsLoading(false);
    }
    // Only fetch reviews if the reviews tab is active to reduce initial load
    if (activeTab === 'reviews') {
      fetchVendorReviews();
    }
    // Then fetch fresh data from server
    fetchUserData();
    fetchBookings();
    fetchConversations();
  }, [loggedInUser, navigate]);

  useEffect(() => {
    // Fetch reviews when userData becomes available and reviews tab is active
    if (userData && userData.id && activeTab === 'reviews') {
      fetchVendorReviews();
    }
  }, [userData, activeTab]);

  useEffect(() => {
    if (activeTab === 'chat') {
      console.log('UnifiedDashboard: Chat tab activated, refreshing conversations list.');
      fetchConversations();
    }
  }, [activeTab, fetchConversations]);

  // useEffect(() => {
  const fetchUserData = async () => {
    try {
      const endpoint = loggedInUser?.type === 'venue' || loggedInUser?.role === 'venue'
        ? '/dashboard/venue/profile'
        : '/dashboard/vendor/profile';
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}${endpoint}`,
        { withCredentials: true }
      );
      if (response.data.success) {
        const validatedUser = ensureUserData(response.data.vendor || response.data.venue);
        setUserData(validatedUser);
        setEditForm(validatedUser);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      if (loggedInUser) {
        const validatedUser = ensureUserData(loggedInUser);

        setUserData(validatedUser);
        setEditForm(validatedUser);
        toast.error('Using cached data. Some features may be limited.');
      } else {
        toast.error('Failed to load user data');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      const endpoint = loggedInUser?.type === 'venue' || loggedInUser?.role === 'venue'
        ? '/dashboard/venue/bookings'
        : '/dashboard/vendor/bookings';
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}${endpoint}`,
        { withCredentials: true }
      );
      if (response.data.success) {
        setBookings(response.data.bookings || []);
      } else {
        setBookings([]);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setBookings([]);
    }
  };

  const handleBookingAction = async (bookingId, status) => {
    try {
      const response = await axios.patch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/booking/${bookingId}/status`,
        { status },
        { withCredentials: true }
      );
      toast.success(`Booking ${status} successfully`);
      fetchBookings(); // Refresh bookings list
    } catch (error) {
      console.error("FULL ERROR:", error.response?.data);
      toast.error(error.response?.data?.message || "Failed to update booking status");
    }
  };


  const getBookingStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-green-100 text-green-800',
      completed: 'bg-blue-100 text-blue-800',
      cancelled: 'bg-red-100 text-red-800',
      rejected: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    const options = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      weekday: 'short'
    };
    return new Date(dateString).toLocaleDateString('en-IN', options);
  };

  const formatCurrency = (amount) => {
    if (!amount) return 'Not specified';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const handleLogout = async () => {
    try {
      const endpoint = loggedInUser?.type === 'venue' || loggedInUser?.role === 'venue'
        ? '/venue/logout'
        : '/vendors/logout';
      await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}${endpoint}`,
        {},
        { withCredentials: true }
      );
      dispatch(setLoggedInUser(null));
      const loginPath = (loggedInUser?.type === 'venue' || loggedInUser?.role === 'venue') ? '/venue-login' : '/vendorlogin';
      navigate(loginPath);
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      const loginPath = (loggedInUser?.type === 'venue' || loggedInUser?.role === 'venue') ? '/venue-login' : '/vendorlogin';
      dispatch(setLoggedInUser(null));
      navigate(loginPath);
    }
  };

  // Handler for viewing public profile
  const handleViewPublicProfile = () => {
    if (!userData || !userData.id) {
      toast.error('Profile data not loaded');
      return;
    }

    const isVenue = userData.role === 'venue' || userData.type === 'venue';
    
    if (isVenue) {
      // For venues, navigate to venue details page
      navigate(`/event-venue/${userData.id}`);
    } else {
      // For vendors, navigate to vendor category page
      const category = userData.category || 'vendor';
      navigate(`/vendors/${category}/${userData.id}`);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Clean the data before sending - only send editable fields
      const cleanedData = {
        name: editForm.name,
        location: editForm.location,
        description: editForm.description,
        contact: {
          phone: editForm.contact?.phone || '',
          email: editForm.contact?.email || editForm.email || '',
          website: editForm.contact?.website || ''
        },
        socialMedia: editForm.socialMedia || {},
        services: editForm.services || [],
        amenities: editForm.amenities || [],
        tags: editForm.tags || [],
        pricing: editForm.pricing || {},
        additionalEmails: editForm.additionalEmails || [],
        additionalPhones: editForm.additionalPhones || [],
        packages: editForm.packages || [],
        businessHours: editForm.businessHours || {},
        photos: editForm.photos || []
      };

      const endpoint = loggedInUser?.type === 'venue' || loggedInUser?.role === 'venue'
        ? '/dashboard/venue/profile'
        : '/dashboard/vendor/profile';
      
      const response = await axios.put(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}${endpoint}`,
        cleanedData,
        { withCredentials: true }
      );

      if (response.data.success) {
        const updatedData = response.data.vendor || response.data.venue;
        const validatedData = ensureUserData(updatedData);

        setUserData(validatedData);
        setEditForm(validatedData);
        setIsEditing(false);
        toast.success('Saved!');

        // Update Redux state with merged data to preserve authentication fields
        dispatch(setLoggedInUser({
          ...loggedInUser,
          ...updatedData,
          role: loggedInUser.role,
          type: loggedInUser.type
        }));

        // Refresh user data to ensure sync
        fetchUserData();
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to save');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNestedChange = (parent, field, value) => {
    setEditForm(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingImage(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const endpoint = loggedInUser?.type === 'venue' || loggedInUser?.role === 'venue'
        ? '/venue/upload-image'
        : '/vendors/upload-image'; // This endpoint might not exist yet
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}${endpoint}`,
        formData,
        {
          withCredentials: true,
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      );

      if (response.data.success) {
        setEditForm(prev => ({
          ...prev,
          CoverImage: response.data.imageUrl
        }));
        setUserData(prev => ({
          ...prev,
          CoverImage: response.data.imageUrl
        }));
        toast.success('Image uploaded successfully (pending moderation)');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Image upload not available yet. Please contact admin.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handlePortfolioUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploadingPortfolio(true);
    const formData = new FormData();

    files.forEach((file, index) => {
      formData.append('images', file);
    });

    try {
      const endpoint = loggedInUser?.type === 'venue' || loggedInUser?.role === 'venue'
        ? '/venue/upload-portfolio'
        : '/vendors/upload-portfolio'; // This endpoint might not exist yet
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}${endpoint}`,
        formData,
        {
          withCredentials: true,
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      );

      if (response.data.success) {
        const updatedPhotos = [...(editForm.photos || []), ...response.data.imageUrls];
        setEditForm(prev => ({
          ...prev,
          photos: updatedPhotos
        }));
        setUserData(prev => ({
          ...prev,
          photos: updatedPhotos
        }));
        toast.success(`${files.length} image(s) uploaded (pending moderation)`);
      }
    } catch (error) {
      console.error('Error uploading portfolio images:', error);
      toast.error('Portfolio upload not available yet. Please contact admin.');
    } finally {
      setUploadingPortfolio(false);
    }
  };

  const handleRemovePortfolioImage = async (imageUrl, index) => {
    try {
      const endpoint = loggedInUser?.type === 'venue' || loggedInUser?.role === 'venue'
        ? '/venue/remove-portfolio-image'
        : '/vendors/remove-portfolio-image';
      const response = await axios.delete(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}${endpoint}`,
        {
          data: { imageUrl },
          withCredentials: true
        }
      );

      if (response.data.success) {
        const updatedPhotos = editForm.photos.filter((_, i) => i !== index);
        setEditForm(prev => ({
          ...prev,
          photos: updatedPhotos
        }));
        setUserData(prev => ({
          ...prev,
          photos: updatedPhotos
        }));
        toast.success('Image removed successfully');
      }
    } catch (error) {
      console.error('Error removing image:', error);
      toast.error('Failed to remove image');
    }
  };

  // Handle sensitive information updates with OTP
  const handleSensitiveInfoUpdate = (field, value) => {
    setPendingChanges({ field, value });
    setShowOTPModal(true);
  };

  const handleOTPSubmit = async () => {
    if (!otpCode || otpCode.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    try {
      // Verify OTP and update sensitive information
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/verify-otp`,
        {
          otp: otpCode,
          field: pendingChanges.field,
          value: pendingChanges.value
        },
        { withCredentials: true }
      );

      if (response.data.success) {
        setEditForm(prev => ({
          ...prev,
          [pendingChanges.field]: pendingChanges.value
        }));
        setShowOTPModal(false);
        setOtpCode('');
        setPendingChanges(null);
        toast.success('Information updated successfully');
      }
    } catch (error) {
      toast.error('Invalid OTP or update failed');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      completed: 'bg-blue-100 text-blue-800',
      cancelled: 'bg-gray-100 text-gray-800'
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  const [reviews, setReviews] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [averageRating, setAverageRating] = useState("0.0");
  const [totalReviews, setTotalReviews] = useState(0);
  const [loadingReviews, setLoadingReviews] = useState(false);

  const fetchVendorReviews = async () => {
    try {
      // Guard against null userData
      if (!userData || !userData.id) {
        console.warn("userData not available yet");
        return;
      }

      setLoadingReviews(true);

      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/review/getVendorReviewsById/${userData.id}`
      );

      if (res.data && res.data.reviews) {
        setReviews((prev) =>
          page === 1 ? res.data.reviews : [...prev, ...res.data.reviews]
        );

        setTotalPages(res.data.totalPages || 1);
        setTotalReviews(res.data.totalReviews || 0);
        setAverageRating(res.data.averageRating || "0.0");
      }
    } catch (err) {
      console.error("Error fetching reviews", err);
    } finally {
      setLoadingReviews(false);
    }
  };

  useEffect(() => {
    if (activeTab === "reviews" && userData && userData.id) {
      fetchVendorReviews();
    }
  }, [activeTab, page, userData]);



  const getPerformanceBadge = (badge) => {
    if (!badge) return null;

    const badges = {
      elite: { color: 'bg-purple-100 text-purple-800', icon: '👑' },
      premium: { color: 'bg-gold-100 text-gold-800', icon: '⭐' },
      verified: { color: 'bg-green-100 text-green-800', icon: '✓' }
    };

    const badgeInfo = badges[badge.toLowerCase()] || badges.verified;
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badgeInfo.color}`}>
        <span className="mr-1">{badgeInfo.icon}</span>
        {badge}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="animate-spin text-4xl text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }




  if (!userData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Error Loading Dashboard</h2>
          <p className="text-gray-600 mb-6">Unable to load user data. Please try again.</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  const isVenue = userData.type === 'venue' || userData.role === 'venue';

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Debug: Show logged-in user details */}
      <div className="p-2 bg-yellow-50 text-xs text-yellow-700 border-b border-yellow-200">
        <strong>Debug Info:</strong><br />
        <strong>User ID:</strong> {userData?.id || userData?._id}<br />
        <strong>Status:</strong> {userData?.status}<br />
        <strong>Role:</strong> {userData?.role}<br />
        <strong>Type:</strong> {userData?.type}<br />
        <strong>Name:</strong> {userData?.name}
      </div>
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">
                {isVenue ? 'Venue' : 'Vendor'} Dashboard
              </h1>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(userData.status)}`}>
                {userData.status}
              </span>
              {getPerformanceBadge(userData.performanceBadge)}
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <FaSignOutAlt className="mr-2" />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-center mb-6">
                <div className="w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden bg-gray-200">
                  {userData.CoverImage ? (
                    <ImageWithFallback
                      src={userData.CoverImage}
                      alt={userData.name}
                      className="w-full h-full object-cover"
                      fallbackSrc="https://via.placeholder.com/400x300?text=Image+Not+Available"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      {isVenue ? <FaBuilding className="text-3xl" /> : <FaUser className="text-3xl" />}
                    </div>
                  )}
                </div>
                <h2 className="text-xl font-bold text-gray-900">{userData.name}</h2>
                <p className="text-gray-600">{isVenue ? 'Venue' : userData.type}</p>
              </div>

              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`w-full flex items-center px-4 py-2 rounded-lg transition-colors ${activeTab === 'overview'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  <FaUser className="mr-3" />
                  Overview
                </button>
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full flex items-center px-4 py-2 rounded-lg transition-colors ${activeTab === 'profile'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  <FaEdit className="mr-3" />
                  Edit Profile
                </button>
                <button
                  onClick={() => setActiveTab('portfolio')}
                  className={`w-full flex items-center px-4 py-2 rounded-lg transition-colors ${activeTab === 'portfolio'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  <FaImages className="mr-3" />
                  Portfolio ({userData?.photos?.length || 0})
                </button>
                <button
                  onClick={() => setActiveTab('availability')}
                  className={`w-full flex items-center px-4 py-2 rounded-lg transition-colors ${activeTab === 'availability'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  <FaCalendarAlt className="mr-3" />
                  Availability
                </button>
                <button
                  onClick={() => setActiveTab('bookings')}
                  className={`w-full flex items-center px-4 py-2 rounded-lg transition-colors ${activeTab === 'bookings'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  <FaCalendar className="mr-3" />
                  Bookings ({bookings.length})
                </button>
                <button
                  onClick={() => setActiveTab('packages')}
                  className={`w-full flex items-center px-4 py-2 rounded-lg transition-colors ${activeTab === 'packages'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  <FaBox className="mr-3" />
                  Packages ({userData?.packages?.length || 0})
                </button>
                <button
                  onClick={() => setActiveTab('chat')}
                  className={`w-full flex items-center px-4 py-2 rounded-lg transition-colors relative ${activeTab === 'chat'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  <FaComments className="mr-3" />
                  Client Chat
                  {unreadCount > 0 && (
                    <span className="absolute right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{unreadCount}</span>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`w-full flex items-center px-4 py-2 rounded-lg transition-colors ${activeTab === 'reviews'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  <FaStar className="mr-3" />
                  Reviews ({reviews.length || 0})
                </button>
                <button
                  onClick={() => setActiveTab('payments')}
                  className={`w-full flex items-center px-4 py-2 rounded-lg transition-colors ${activeTab === 'payments'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  <FaRupeeSign className="mr-3" />
                  Payment History
                </button>

                {/* View Public Profile Button */}
                <button
                  onClick={handleViewPublicProfile}
                  disabled={!userData || !userData.id}
                  className={`w-full flex items-center px-4 py-2 rounded-lg transition-colors ${
                    !userData || !userData.id
                      ? 'text-gray-400 cursor-not-allowed bg-gray-50'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-blue-600'
                  }`}
                  title="View how your profile appears to customers"
                >
                  <FaEye className="mr-3" />
                  View Public Profile
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Overview</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-center">
                      <FaCalendar className="text-blue-600 text-2xl mr-3" />
                      <div>
                        <p className="text-sm text-gray-600">Total Bookings</p>
                        <p className="text-2xl font-bold text-blue-900">{bookings.length}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="flex items-center">
                      <FaStar className="text-green-600 text-2xl mr-3" />
                      <div>
                        <p className="text-sm text-gray-600">Average Rating</p>
                        <p className="text-2xl font-bold text-green-900">{averageRating}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-purple-50 p-4 rounded-lg">
                    <div className="flex items-center">
                      <FaEye className="text-purple-600 text-2xl mr-3" />
                      <div>
                        <p className="text-sm text-gray-600">Profile Views</p>
                        <p className="text-2xl font-bold text-purple-900">{userData.reviews}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    {bookings.slice(0, 5).map((booking, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">Booking #{booking._id?.slice(-6)}</p>
                          <p className="text-sm text-gray-600">{booking.status}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(booking.status)}`}>
                          {booking.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Edit Profile</h2>
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className={`flex items-center px-4 py-2 rounded-lg transition-colors ${isEditing
                        ? 'bg-gray-600 text-white hover:bg-gray-700'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                  >
                    {isEditing ? <FaTimes className="mr-2" /> : <FaEdit className="mr-2" />}
                    {isEditing ? 'Cancel' : 'Edit'}
                  </button>
                </div>

                {isEditing ? (
                  <form onSubmit={handleEditSubmit} className="space-y-6">
                    {/* Basic Information - Editable */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            {isVenue ? 'Venue' : 'Business'} Name *
                          </label>
                          <input
                            type="text"
                            name="name"
                            value={editForm.name || ''}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
                          <input
                            type="text"
                            name="location"
                            value={editForm.location || ''}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                            required
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                          <textarea
                            name="description"
                            value={editForm.description || ''}
                            onChange={handleInputChange}
                            rows={4}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* Contact Information - Editable with OTP */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Phone *</label>
                          <div className="flex">
                            <input
                              type="tel"
                              value={editForm.contact?.phone || ''}
                              onChange={(e) => handleNestedChange('contact', 'phone', e.target.value)}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => handleSensitiveInfoUpdate('contact.phone', editForm.contact?.phone)}
                              className="px-3 py-2 bg-blue-600 text-white rounded-r-md hover:bg-blue-700"
                            >
                              <FaShieldAlt className="text-sm" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Website</label>
                          <input
                            type="url"
                            value={editForm.contact?.website || ''}
                            onChange={(e) => handleNestedChange('contact', 'website', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                          />
                        </div>
                      </div>

                      {/* Additional Emails */}
                      <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <FaEnvelope className="inline mr-2" />Additional Email Addresses (Optional)
                        </label>
                        {(editForm.additionalEmails || []).map((email, index) => (
                          <div key={index} className="flex gap-2 mb-2">
                            <input
                              type="email"
                              value={email}
                              onChange={(e) => {
                                const updated = [...(editForm.additionalEmails || [])];
                                updated[index] = e.target.value;
                                setEditForm(prev => ({ ...prev, additionalEmails: updated }));
                              }}
                              placeholder="additional@email.com"
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const updated = (editForm.additionalEmails || []).filter((_, i) => i !== index);
                                setEditForm(prev => ({ ...prev, additionalEmails: updated }));
                              }}
                              className="bg-red-500 text-white px-3 py-2 rounded-md hover:bg-red-600"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => setEditForm(prev => ({
                            ...prev,
                            additionalEmails: [...(prev.additionalEmails || []), '']
                          }))}
                          className="text-pink-600 hover:text-pink-700 flex items-center text-sm mt-2"
                        >
                          <FaPlus className="mr-1" /> Add Another Email
                        </button>
                      </div>

                      {/* Additional Phones */}
                      <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <FaPhone className="inline mr-2" />Additional Phone Numbers (Optional)
                        </label>
                        {(editForm.additionalPhones || []).map((phone, index) => (
                          <div key={index} className="flex gap-2 mb-2">
                            <input
                              type="tel"
                              value={phone}
                              onChange={(e) => {
                                const updated = [...(editForm.additionalPhones || [])];
                                updated[index] = e.target.value;
                                setEditForm(prev => ({ ...prev, additionalPhones: updated }));
                              }}
                              placeholder="+91 9876543210"
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const updated = (editForm.additionalPhones || []).filter((_, i) => i !== index);
                                setEditForm(prev => ({ ...prev, additionalPhones: updated }));
                              }}
                              className="bg-red-500 text-white px-3 py-2 rounded-md hover:bg-red-600"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => setEditForm(prev => ({
                            ...prev,
                            additionalPhones: [...(prev.additionalPhones || []), '']
                          }))}
                          className="text-pink-600 hover:text-pink-700 flex items-center text-sm mt-2"
                        >
                          <FaPlus className="mr-1" /> Add Another Phone
                        </button>
                      </div>
                    </div>

                    {/* Services - Read Only (Admin Controlled) */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Services</h3>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center mb-2">
                          <FaLock className="text-gray-500 mr-2" />
                          <span className="text-sm text-gray-600">Admin-controlled services</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {(userData.services || []).map((service, index) => (
                            <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                              {service}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Pricing - Read Only (System-based) */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Pricing</h3>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center mb-2">
                          <FaMoneyBillWave className="text-gray-500 mr-2" />
                          <span className="text-sm text-gray-600">System-based pricing</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">Package</p>
                            <p className="font-medium">{userData.pricing?.package || 'Standard Package'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Price</p>
                            <p className="font-medium">{userData.pricing?.price || 'Contact for pricing'}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bank Information - Editable with OTP */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Bank Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Account Number</label>
                          <div className="flex">
                            <input
                              type="text"
                              value={editForm.bankInfo?.accountNumber || ''}
                              onChange={(e) => handleNestedChange('bankInfo', 'accountNumber', e.target.value)}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                            />
                            <button
                              type="button"
                              onClick={() => handleSensitiveInfoUpdate('bankInfo.accountNumber', editForm.bankInfo?.accountNumber)}
                              className="px-3 py-2 bg-blue-600 text-white rounded-r-md hover:bg-blue-700"
                            >
                              <FaShieldAlt className="text-sm" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">IFSC Code</label>
                          <div className="flex">
                            <input
                              type="text"
                              value={editForm.bankInfo?.ifscCode || ''}
                              onChange={(e) => handleNestedChange('bankInfo', 'ifscCode', e.target.value)}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                            />
                            <button
                              type="button"
                              onClick={() => handleSensitiveInfoUpdate('bankInfo.ifscCode', editForm.bankInfo?.ifscCode)}
                              className="px-3 py-2 bg-blue-600 text-white rounded-r-md hover:bg-blue-700"
                            >
                              <FaShieldAlt className="text-sm" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end space-x-4">
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                      >
                        {isLoading ? <FaSpinner className="animate-spin" /> : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-6">
                    {/* Display current profile information */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">{isVenue ? 'Venue' : 'Business'} Name</p>
                          <p className="font-medium">{userData.name}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Location</p>
                          <p className="font-medium">{userData.location}</p>
                        </div>
                        <div className="md:col-span-2">
                          <p className="text-sm text-gray-600">Description</p>
                          <p className="font-medium">{userData.description}</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Phone</p>
                          <p className="font-medium">{userData.contact?.phone || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Website</p>
                          <p className="font-medium">{userData.contact?.website || 'Not provided'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Portfolio Tab */}
            {activeTab === 'portfolio' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Portfolio Management</h2>

                {/* Cover Image */}
                <div className="mb-8">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Cover Image</h3>
                  <div className="flex items-center space-x-4">
                    <div className="w-32 h-32 rounded-lg overflow-hidden bg-gray-200">
                      {userData.CoverImage ? (
                        <ImageWithFallback
                          src={userData.CoverImage}
                          alt="Cover"
                          className="w-full h-full object-cover"
                          fallbackSrc="https://via.placeholder.com/400x300?text=Image+Not+Available"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <FaImage className="text-2xl" />
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Upload Cover Image
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={uploadingImage}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      />
                      {uploadingImage && (
                        <div className="flex items-center mt-2">
                          <FaSpinner className="animate-spin text-blue-600 mr-2" />
                          <span className="text-sm text-gray-600">Uploading...</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Portfolio Images */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Portfolio Images</h3>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Upload Portfolio Images
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePortfolioUpload}
                      disabled={uploadingPortfolio}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100"
                    />
                    {uploadingPortfolio && (
                      <div className="flex items-center mt-2">
                        <FaSpinner className="animate-spin text-blue-600 mr-2" />
                        <span className="text-sm text-gray-600">Uploading...</span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {(userData.photos || []).map((photo, index) => (
                      <div key={index} className="relative group">
                        <ImageWithFallback
                          src={photo}
                          alt={`Portfolio ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                          fallbackSrc="https://via.placeholder.com/400x300?text=Image+Not+Available"
                        />
                        <button
                          onClick={() => handleRemovePortfolioImage(photo, index)}
                          className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <FaTrash className="text-xs" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Availability Tab */}
            {activeTab === 'availability' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center gap-3 mb-2">
                  <FaCalendarAlt className="text-pink-600 text-2xl" />
                  <h2 className="text-2xl font-bold text-gray-900">Availability Calendar</h2>
                </div>
                <p className="text-gray-500 mb-6 text-sm">
                  {isVenue 
                    ? 'Click a date to cycle its status: Available → Booked → Unmarked. Save when done.'
                    : 'Click a date to cycle its status: Available → Unavailable → Not Booked → Clear. Save when done.'
                  }
                </p>
                {isVenue ? (
                  <VenueAvailabilityCalendar
                    venueId={userData?.id || userData?._id}
                    mode="edit"
                  />
                ) : (
                  <VendorAvailabilityCalendar
                    vendorId={userData?._id || userData?.id}
                    mode="edit"
                  />
                )}
              </div>
            )}

            {/* Bookings Tab */}
            {activeTab === 'bookings' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Bookings Management</h2>
                  <div className="text-sm text-gray-600">
                    Total Bookings: {bookings.length}
                  </div>
                </div>

                {bookings.length === 0 ? (
                  <div className="text-center py-12">
                    <FaCalendar className="text-6xl text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">No Bookings Yet</h3>
                    <p className="text-gray-500">When customers book your services, they will appear here.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookings.map((booking, index) => (
                      <div key={booking._id || index} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-semibold text-gray-900">
                                Booking #{booking._id?.slice(-6) || `BK${index + 1}`}
                              </h3>
                              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getBookingStatusColor(booking.status)}`}>
                                {booking.status}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                              <div>
                                <p className="text-gray-600 font-medium">Customer</p>
                                <p className="text-gray-900">{booking.customerName}</p>
                                <p className="text-gray-500">{booking.phone}</p>
                                {booking.email && <p className="text-gray-500">{booking.email}</p>}
                              </div>

                              <div>
                                <p className="text-gray-600 font-medium">Event Details</p>
                                <p className="text-gray-900">{booking.eventType}</p>
                                <p className="text-gray-500">{formatDate(booking.eventDate)}</p>
                                {booking.guestCount && <p className="text-gray-500">{booking.guestCount} guests</p>}
                              </div>

                              <div>
                                <p className="text-gray-600 font-medium">Location & Budget</p>
                                <p className="text-gray-900">{booking.venue || 'Not specified'}</p>
                                {booking.budget && <p className="text-gray-500">{booking.budget}</p>}
                              </div>
                            </div>

                            {/* Additional Services */}
                            {booking.additionalServices && (
                              <div className="mt-3">
                                <p className="text-gray-600 font-medium text-sm">Additional Services:</p>
                                <p className="text-gray-700 text-sm">{booking.additionalServices}</p>
                              </div>
                            )}

                            {/* Special Requirements */}
                            {booking.specialRequirements && (
                              <div className="mt-3">
                                <p className="text-gray-600 font-medium text-sm">Special Requirements:</p>
                                <p className="text-gray-700 text-sm">{booking.specialRequirements}</p>
                              </div>
                            )}

                            {/* Booking Date */}
                            <div className="mt-3 text-xs text-gray-500">
                              Booked on: {formatDate(booking.createdAt)}
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
                          {booking.status === 'pending' && booking.vendorApproval !== 'approved' && (
                            <>
                              <button
                                onClick={() => handleBookingAction(booking._id, 'vendor_approved')}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium"
                              >
                                <FaCheck className="inline mr-1" />
                                Accept Booking
                              </button>

                              <button
                                onClick={() => handleBookingAction(booking._id, 'rejected')}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium"
                              >
                                <FaTimes className="inline mr-1" />
                                Cancel Booking
                              </button>
                            </>
                          )}

                          {/* Waiting for admin */}
                          {booking.vendorApproval === 'approved' && booking.status !== 'confirmed' && (
                            <span className="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg text-sm font-medium">
                              Waiting for Admin Approval
                            </span>
                          )}

                          {/* After both approved */}
                          {booking.status === 'confirmed' && (
                            <button
                              onClick={() => handleBookingAction(booking._id, 'completed')}
                              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
                            >
                              <FaCheck className="inline mr-1" />
                              Mark Completed
                            </button>
                          )}

                          {/* Contact Customer Button */}
                          <button
                            onClick={() => {
                              // You can implement a contact modal or redirect to messaging
                              toast.info('Contact feature coming soon!');
                            }}
                            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
                          >
                            <FaPhone className="inline mr-1" />
                            Contact Customer
                          </button>

                          {/* View Details Button */}
                          <button
                            onClick={() => {
                              // You can implement a detailed view modal
                              toast.info('Detailed view coming soon!');
                            }}
                            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                          >
                            <FaEye className="inline mr-1" />
                            View Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Booking Statistics */}
                {bookings.length > 0 && (
                  <div className="mt-8 p-4 bg-gray-50 rounded-lg">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Statistics</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                      <div>
                        <p className="text-2xl font-bold text-blue-600">
                          {bookings.filter(b => b.status === 'pending').length}
                        </p>
                        <p className="text-sm text-gray-600">Pending</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-green-600">
                          {bookings.filter(b => b.status === 'confirmed').length}
                        </p>
                        <p className="text-sm text-gray-600">Confirmed</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-purple-600">
                          {bookings.filter(b => b.status === 'completed').length}
                        </p>
                        <p className="text-sm text-gray-600">Completed</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-red-600">
                          {bookings.filter(b => b.status === 'cancelled' || b.status === 'rejected').length}
                        </p>
                        <p className="text-sm text-gray-600">Cancelled/Rejected</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Packages Tab */}
            {activeTab === 'packages' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Manage Packages</h2>

                {/* Existing Packages */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {(editForm.packages || []).map((pkg, index) => (
                    <div key={pkg.id || index} className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 border-2 border-blue-100 hover:border-blue-300 transition-colors">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-xl font-semibold text-gray-800">{pkg.name}</h3>
                        <button
                          onClick={() => {
                            const updatedPackages = editForm.packages.filter((_, i) => i !== index);
                            setEditForm(prev => ({ ...prev, packages: updatedPackages }));
                          }}
                          className="text-red-500 hover:text-red-600 p-1"
                        >
                          <FaTrash />
                        </button>
                      </div>
                      <div className="text-2xl font-bold text-blue-600 mb-3">
                        <FaRupeeSign className="inline" />{pkg.price}
                      </div>
                      <p className="text-gray-600 text-sm mb-4">{pkg.description}</p>
                      {pkg.features && pkg.features.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="font-medium text-gray-700 text-sm">Includes:</h4>
                          <ul className="space-y-1">
                            {pkg.features.map((feature, fIndex) => (
                              <li key={fIndex} className="flex items-center text-sm text-gray-600">
                                <FaCheck className="text-green-500 mr-2 text-xs" />{feature}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Add New Package */}
                <div className="bg-gray-50 rounded-xl p-6 border-2 border-dashed border-gray-300">
                  <h3 className="text-xl font-semibold text-gray-800 mb-4">
                    <FaPlus className="inline mr-2" />Add New Package
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Package Name *</label>
                      <input
                        type="text"
                        value={newPackage.name}
                        onChange={(e) => setNewPackage(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="e.g., Premium Package, Gold Package"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Price (₹) *</label>
                      <div className="relative">
                        <span className="absolute left-3 top-2 text-gray-500">₹</span>
                        <input
                          type="text"
                          value={newPackage.price}
                          onChange={(e) => setNewPackage(prev => ({ ...prev, price: e.target.value }))}
                          placeholder="50,000"
                          className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                        />
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                      <textarea
                        value={newPackage.description}
                        onChange={(e) => setNewPackage(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Describe what this package includes..."
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                      />
                    </div>
                  </div>

                  {/* Package Features */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Package Features</label>
                    <div className="space-y-2 mb-3">
                      {newPackage.features.map((feature, index) => (
                        <div key={index} className="flex items-center gap-2 bg-white p-2 rounded border">
                          <FaCheck className="text-green-500" />
                          <span className="flex-1">{feature}</span>
                          <button
                            onClick={() => setNewPackage(prev => ({
                              ...prev,
                              features: prev.features.filter((_, i) => i !== index)
                            }))}
                            className="text-red-500 hover:text-red-600"
                          >
                            <FaTimes />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newFeature}
                        onChange={(e) => setNewFeature(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && newFeature.trim()) {
                            setNewPackage(prev => ({
                              ...prev,
                              features: [...prev.features, newFeature.trim()]
                            }));
                            setNewFeature('');
                          }
                        }}
                        placeholder="e.g., 4K Video Recording, 2 Photographers..."
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                      />
                      <button
                        onClick={() => {
                          if (newFeature.trim()) {
                            setNewPackage(prev => ({
                              ...prev,
                              features: [...prev.features, newFeature.trim()]
                            }));
                            setNewFeature('');
                          }
                        }}
                        className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300"
                      >
                        <FaPlus />
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (!newPackage.name || !newPackage.price) {
                        toast.error('Package name and price are required');
                        return;
                      }
                      setEditForm(prev => ({
                        ...prev,
                        packages: [...(prev.packages || []), { ...newPackage, id: Date.now() }]
                      }));
                      setNewPackage({ name: '', price: '', description: '', features: [] });
                      toast.success('Package added! Don\'t forget to save changes.');
                    }}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium"
                  >
                    <FaPlus className="inline mr-2" />Add Package
                  </button>
                </div>

                {/* Save Button */}
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={handleEditSubmit}
                    disabled={isLoading}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 flex items-center font-medium disabled:opacity-50"
                  >
                    {isLoading ? <FaSpinner className="animate-spin mr-2" /> : <FaSave className="mr-2" />}
                    Save All Changes
                  </button>
                </div>
              </div>
            )}

            {/* Chat Tab */}
            {activeTab === 'chat' && (
              <div className="bg-white rounded-lg shadow-md overflow-hidden" style={{ height: 'calc(100vh - 200px)', minHeight: '500px' }}>
                <div className="flex h-full">
                  {/* Conversations List */}
                  <div className="w-1/3 border-r border-gray-200 overflow-y-auto">
                    <div className="p-4 border-b border-gray-200 bg-gray-50">
                      <h3 className="font-semibold text-gray-800">
                        <FaComments className="inline mr-2" />Client Messages
                      </h3>
                    </div>
                    {conversations.length === 0 ? (
                      <div className="p-6 text-center text-gray-500">
                        <FaComments className="text-5xl mx-auto mb-3 text-gray-300" />
                        <p className="font-medium">No messages yet</p>
                        <p className="text-sm mt-1">When clients message you, they'll appear here</p>
                      </div>
                    ) : (
                      conversations.map((conv) => (
                        <div
                          key={conv._id}
                          onClick={() => {
                            setSelectedConversation(conv);
                            setLoadingMessages(true);
                            axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/messages/${conv._id}`, { headers: getAuthHeaders(), withCredentials: true })
                              .then(res => {
                                if (res.data.success) {
                                  setMessages(res.data.messages);
                                  markAsRead(conv._id);
                                }
                              })
                              .catch(err => {
                                console.error('Error loading messages:', err);
                                toast.error('Failed to load messages');
                              })
                              .finally(() => setLoadingMessages(false));
                          }}
                          className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${selectedConversation?._id === conv._id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                            }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                              <FaUser className="text-blue-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-gray-800 truncate">
                                {conv.participants?.user?.name || 'Client'}
                              </h4>
                              <p className="text-sm text-gray-500 truncate">
                                {conv.lastMessage?.content || 'No messages'}
                              </p>
                            </div>
                            {conv.unreadCount > 0 && (
                              <span className="bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center flex-shrink-0">
                                {conv.unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Messages Area */}
                  <div className="flex-1 flex flex-col">
                    {selectedConversation ? (
                      <>
                        {/* Chat Header */}
                        <div className="p-4 border-b border-gray-200 bg-gray-50 flex flex-wrap justify-between items-center gap-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <FaUser className="text-pink-600" />
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-800">
                                {selectedConversation.participants?.user?.name || 'Client'}
                              </h4>
                              <p className="text-sm text-gray-500">
                                DreamVentz Client
                              </p>
                            </div>
                          </div>

                          {/* Active Booking Workflow */}
                          {(() => {
                            const clientId = selectedConversation.participants?.user?._id || selectedConversation.participants?.user;
                            const activeBooking = bookings.find(b => {
                              const bUserId = b.userId?._id || b.userId;
                              return bUserId && bUserId.toString() === clientId.toString();
                            });

                            if (!activeBooking) return null;

                            return (
                              <div className="flex items-center gap-4 bg-white p-3 rounded-lg border border-gray-200 shadow-sm text-xs">
                                <div>
                                  <p className="font-semibold text-gray-700 capitalize">
                                    {activeBooking.eventType || 'Event'} Inquiry:
                                  </p>
                                  <p className="text-gray-500">
                                    Date: {new Date(activeBooking.eventDate).toLocaleDateString('en-IN')} | Total: ₹{activeBooking.totalAmount || 'TBD'}
                                  </p>
                                  <p className="text-[10px] text-gray-400">
                                    Status: <span className="font-semibold text-blue-600 capitalize">{activeBooking.status}</span> | 
                                    Vendor Approval: <span className="font-semibold text-blue-600 capitalize">{activeBooking.vendorApproval}</span> | 
                                    Admin Approval: <span className="font-semibold text-blue-600 capitalize">{activeBooking.adminApproval}</span>
                                  </p>
                                </div>
                                {activeBooking.vendorApproval === 'pending' && (
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => handleBookingAction(activeBooking._id, 'vendor_approved')}
                                      className="bg-green-600 hover:bg-green-700 text-white font-medium px-3 py-1.5 rounded transition active:scale-95"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      onClick={() => handleBookingAction(activeBooking._id, 'rejected')}
                                      className="bg-red-600 hover:bg-red-700 text-white font-medium px-3 py-1.5 rounded transition active:scale-95"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                          {loadingMessages ? (
                            <div className="flex justify-center items-center h-full">
                              <FaSpinner className="animate-spin text-blue-500 text-2xl" />
                            </div>
                          ) : messages.length === 0 ? (
                            <div className="flex justify-center items-center h-full text-gray-500">
                              <p>No messages in this conversation yet</p>
                            </div>
                          ) : (
                            messages.map((msg, index) => {
                              const isOwn = msg.sender?.type === 'vendor' || msg.sender?.type === 'venue';
                              return (
                                <div key={msg._id || index} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                                  <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${isOwn
                                      ? 'bg-blue-600 text-white rounded-br-md'
                                      : 'bg-white text-gray-800 rounded-bl-md shadow-sm'
                                    }`}>
                                    <p className="break-words">{msg.content}</p>
                                    <p className={`text-xs mt-1 ${isOwn ? 'text-blue-200' : 'text-gray-500'}`}>
                                      {msg.createdAt ? format(new Date(msg.createdAt), 'p') : ''}
                                    </p>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>

                        {/* Message Input */}
                        <div className="p-4 border-t border-gray-200 bg-white">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newMessage}
                              onChange={(e) => setNewMessage(e.target.value)}
                              onKeyPress={(e) => {
                                if (e.key === 'Enter' && newMessage.trim()) {
                                  axios.post(
                                    `${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/send`,
                                    { conversationId: selectedConversation._id, content: newMessage.trim() },
                                    { headers: getAuthHeaders(), withCredentials: true }
                                  )
                                    .then(res => {
                                      if (res.data.success) {
                                        setMessages(prev => [...prev, res.data.message]);
                                        setNewMessage('');
                                      }
                                    })
                                    .catch(err => {
                                      console.error('Error sending message:', err);
                                      toast.error(err.response?.data?.message || err.message || 'Failed to send message');
                                    });
                                }
                              }}
                              placeholder="Type a message..."
                              className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button
                              onClick={() => {
                                if (!newMessage.trim()) return;
                                axios.post(
                                  `${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/send`,
                                  { conversationId: selectedConversation._id, content: newMessage.trim() },
                                  { headers: getAuthHeaders(), withCredentials: true }
                                )
                                  .then(res => {
                                    if (res.data.success) {
                                      setMessages(prev => [...prev, res.data.message]);
                                      setNewMessage('');
                                    }
                                  })
                                  .catch(err => {
                                    console.error('Error sending message:', err);
                                    toast.error(err.response?.data?.message || err.message || 'Failed to send message');
                                  });
                              }}
                              className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 transition-colors"
                            >
                              <FaPaperPlane />
                            </button>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="flex-1 flex items-center justify-center text-gray-500 bg-gray-50">
                        <div className="text-center">
                          <FaComments className="text-6xl mx-auto mb-4 text-gray-300" />
                          <p className="text-lg font-medium">Select a conversation</p>
                          <p className="text-sm mt-1">Choose a client to view messages</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === "reviews" && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Reviews & Ratings
                </h2>

                {/* Summary */}
                <div className="bg-gray-50 p-4 rounded-lg mb-6 flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-600">Average Rating</p>
                    <div className="flex items-center">
                      <span className="text-2xl font-bold text-gray-900">
                        {averageRating}
                      </span>
                      <FaStar className="text-yellow-400 ml-2" />
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600">Total Reviews</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {totalReviews}
                    </p>
                  </div>
                </div>

                {/* Reviews */}
                {loadingReviews ? (
                  <p className="text-center text-gray-500 py-8">Loading reviews...</p>
                ) : reviews.length > 0 ? (
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div
                        key={review._id}
                        className="border border-gray-200 rounded-xl p-5 hover:shadow-sm transition"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-semibold text-gray-800">
                              {review.userId?.name || review.user || "Anonymous User"}
                            </p>

                            <div className="flex mt-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <FaStar
                                  key={star}
                                  className={`text-sm ${star <= (review.rating || 0)
                                      ? "text-yellow-400"
                                      : "text-gray-300"
                                    }`}
                                />
                              ))}
                            </div>
                          </div>

                          <span className="text-xs text-gray-500">
                            {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'Unknown date'}
                          </span>
                        </div>

                        <p className="text-gray-600 text-sm mt-3">
                          {review.comment || 'No comment provided'}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <FaStar className="text-4xl text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">
                      No reviews yet
                    </p>
                  </div>
                )}

                {/* Load More */}
                {page < totalPages && (
                  <div className="text-center mt-6">
                    <button
                      onClick={() => setPage((p) => p + 1)}
                      className="px-5 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700"
                    >
                      Load More
                    </button>
                  </div>
                )}
              </div>
            )}


            {/* Payment History Tab */}
            {activeTab === 'payments' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Payment History
                </h2>
                <VendorPaymentHistory vendorId={userData?._id || userData?.id} />
              </div>
            )}


          </div>
        </div>
      </div>

      {/* OTP Modal */}
      {showOTPModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Verify OTP</h3>
            <p className="text-sm text-gray-600 mb-4">
              Please enter the 6-digit OTP sent to your registered email to update sensitive information.
            </p>
            <input
              type="text"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="Enter 6-digit OTP"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
              maxLength={6}
            />
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowOTPModal(false);
                  setOtpCode('');
                  setPendingChanges(null);
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleOTPSubmit}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Verify & Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UnifiedDashboard; 