import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearAdminUser } from '../UserLogin/authSlice';
import { toast } from 'react-hot-toast';
import {
  FiUsers, FiDollarSign, FiFileText, FiCheckCircle, FiXCircle,
  FiPlus, FiEdit, FiTrash2, FiEye, FiTrendingUp, FiBarChart2,
  FiCalendar, FiMapPin, FiMail, FiPhone, FiGlobe, FiTarget, FiLogOut,
  FiClock, FiStar, FiAward, FiSettings, FiMessageSquare, FiAlertCircle,
  FiKey, FiLock, FiCreditCard
} from 'react-icons/fi';
import SponsorManagement from "./SponsorManagement";
import { FaUsers, FaHandshake, FaCog, FaChartBar, FaQrcode, FaBuilding, FaClipboardList, FaEye, FaCalendarAlt, FaGem } from "react-icons/fa";
import AllReviews from "./AllReviews";
import SecurityCodeManagement from "./SecurityCodeManagement";
import AdminRequestsManagement from './AdminRequestsManagement';
import QuoteRequestManagement from './QuoteRequestManagement';
import VenueRequestManagement from './VenueRequestManagement';
import VendorRequestManagement from './VendorRequestManagement';
import CustomPackageRequestManagement from './CustomPackageRequestManagement';
import AdminConsultations from '../../screens/admin/AdminConsultations';
import AdminPaymentTracking from "./AdminPaymentTracking";
import AnalyticsWebDashboard from './Analytics/AnalyticsDashboard';
import ScanTicket from './Analytics/qr';
import ScanTicketSheet from './Analytics/qr';
import ChatMessages from "./ChatMessages";
import PlatformChats from "./PlatformChats";
import InvoiceModal from "../../components/InvoiceModal";
import AdminEmergencyRequests from '../../screens/admin/AdminEmergencyRequests';
import AdminVenueAvailability from '../../screens/admin/AdminVenueAvailability';
import AdminPackageManagement from './AdminPackageManagement';
import AdminPackageEnquiries from './AdminPackageEnquiries';
import QRVenueManagement from './QRVenueManagement';
import AdminEInvitesManagement from './AdminEInvitesManagement';
import AdminVIPPassManagement from './AdminVIPPassManagement';
import VIPModuleAccess from './VIPModuleAccess';
import VIPModuleEditor from './VIPModuleEditor';


// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 text-center">
          <h3 className="text-xl font-bold text-red-600 mb-4">Something went wrong</h3>
          <p className="text-gray-600 mb-4">{this.state.error?.message}</p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("vendors");
  const [sponsors, setSponsors] = useState([]);
  const [payments, setPayments] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openScanner, setOpenScanner] = useState(false);
  const [pendingConsultationCount, setPendingConsultationCount] = useState(0);
  const [showConsultationPopup, setShowConsultationPopup] = useState(false);
  const [stats, setStats] = useState({
    totalSponsors: 0,
    totalPayments: 0,
    totalCommission: 0,
    pendingProposals: 0,
    totalVendors: 0,
    totalVenues: 0,
    pendingApprovals: 0,
    totalBookings: 0,
    totalEInvitesPosts: 0,
    activeEInvitesPosts: 0,
    totalEInvitesApplications: 0,
    pendingEInvitesApplications: 0
  });
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const admin = useSelector(state => state.auth.loggedInUser);

  // Ref for tab scroll container
  const tabScrollRef = React.useRef(null);

  const scrollTabs = (direction) => {
    if (tabScrollRef.current) {
      const scrollAmount = 300;
      tabScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Fetch pending consultation count on mount and show popup
  useEffect(() => {
    const fetchPendingConsultations = async () => {
      try {
        const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8001/api';
        const { data } = await axios.get(`${API_BASE_URL}/consultation/all`, {
          withCredentials: true
        });
        const pendingCount = data.filter(c => c.status === 'pending').length;
        setPendingConsultationCount(pendingCount);

        // Show popup whenever there are pending requests
        if (pendingCount > 0) {
          setShowConsultationPopup(true);
        }
      } catch (err) {
        console.log('Could not fetch consultation count:', err.message);
      }
    };

    if (admin?.role === 'admin') {
      fetchPendingConsultations();
    }
  }, [admin]);

  useEffect(() => {
    if (admin?.role !== 'admin') {
      toast.error('Access denied. Admin privileges required.');
      return;
    }
    fetchDashboardData();
  }, [admin]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch sponsors
      const sponsorsRes = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/sponsor/admin/all`, {
        withCredentials: true
      });
      setSponsors(sponsorsRes.data);

      // Fetch proposals (may require authentication)
      let proposalsData = [];
      try {
        const proposalsRes = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/proposal/status/Pending`, {
          withCredentials: true
        });
        proposalsData = proposalsRes.data || [];
      } catch (error) {
        console.log('Proposals endpoint requires authentication or no proposals found:', error.message);
        proposalsData = [];
      }
      setProposals(proposalsData);

      // Fetch vendor and venue stats
      const vendorsRes = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/vendors`, {
        withCredentials: true
      });

      const venuesRes = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/venues`, {
        withCredentials: true
      });

      // Fetch pending approvals (vendors/venues awaiting approval)
      const pendingVendors = vendorsRes.data.vendors?.filter(v => v.status === 'pending') || [];
      const pendingVenues = venuesRes.data.venues?.filter(v => v.status === 'pending') || [];

      // Fetch total bookings
      const bookingsRes = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/booking/admin/all`, {
        withCredentials: true
      });

      // Fetch E-Invites stats
      let eInvitesStats = { totalPosts: 0, activePosts: 0, totalApplications: 0, pendingApplications: 0 };
      try {
        const eInvitesRes = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/einvites/admin/stats`, {
          withCredentials: true
        });
        eInvitesStats = eInvitesRes.data.data;
      } catch (error) {
        console.log('E-Invites stats endpoint not available:', error.message);
      }

      setStats({
        totalSponsors: sponsorsRes.data.length,
        totalPayments: 0,
        totalCommission: 0,
        pendingProposals: proposalsData.length,
        totalVendors: vendorsRes.data.vendors?.length || 0,
        totalVenues: venuesRes.data.venues?.length || 0,
        pendingApprovals: pendingVendors.length + pendingVenues.length,
        totalBookings: bookingsRes.data?.length || 0,
        totalEInvitesPosts: eInvitesStats.posts?.total || 0,
        activeEInvitesPosts: eInvitesStats.posts?.active || 0,
        totalEInvitesApplications: eInvitesStats.applications?.total || 0,
        pendingEInvitesApplications: eInvitesStats.applications?.pending || 0
      });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      if (error.response?.status === 401) {
        window.location.href = '/admin/login';
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSponsorAction = async (sponsorId, action) => {
    try {
      if (action === 'verify') {
        await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/sponsor/${sponsorId}/verify`, {}, {
          withCredentials: true
        });
      } else if (action === 'delete') {
        await axios.delete(`${process.env.NEXT_PUBLIC_BACKEND_URL}/sponsor/${sponsorId}`, {
          withCredentials: true
        });
      }
      fetchDashboardData();
      toast.success(`Sponsor ${action}d successfully`);
    } catch (error) {
      console.error('Error performing sponsor action:', error);
      toast.error(`Failed to ${action} sponsor: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleProposalAction = async (proposalId, action) => {
    try {
      await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/proposal/${proposalId}`, {
        status: action === 'approve' ? 'Approved' : 'Rejected'
      }, {
        withCredentials: true
      });
      fetchDashboardData();
      toast.success(`Proposal ${action}d successfully`);
    } catch (error) {
      console.error('Error performing proposal action:', error);
      toast.error(`Failed to ${action} proposal: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/logout`, {}, {
        withCredentials: true
      });
      dispatch(clearAdminUser());
      toast.success('Logged out successfully');
      navigate('/admin/login');
    } catch (error) {
      console.error('Logout error:', error);
      // Even if backend logout fails, clear local state
      dispatch(clearAdminUser());
      toast.success('Logged out successfully');
      navigate('/admin/login');
    }
  };

  const tabs = [
    {
      id: "vendors",
      name: "Vendor Management",
      icon: <FaUsers />,
      component: <VendorManagement />
    },
    {
      id: "venues",
      name: "Venue Management",
      icon: <FaBuilding />,
      component: <VenueManagement />
    },
    {
      id: "qr-venues",
      name: "QR Venue Management",
      icon: <FaQrcode />,
      component: (
        <ErrorBoundary>
          <QRVenueManagement />
        </ErrorBoundary>
      )
    },
    {
      id: "venue-requests",
      name: "Venue Requests",
      icon: <FiFileText />,
      component: <VenueRequestManagement />
    },
    {
      id: "vendor-requests",
      name: "Vendor Requests",
      icon: <FiFileText />,
      component: <VendorRequestManagement />
    },
    {
      id: "custom-package-requests",
      name: "Customized Requests",
      icon: <FiMessageSquare />,
      component: <CustomPackageRequestManagement />
    },
    {
      id: "bookings",
      name: "Booking Management",
      icon: <FaClipboardList />,
      component: <BookingManagement />
    },
    {
      id: "payments",
      name: "Payment Tracking",
      icon: <FiCreditCard />,
      component: (
        <ErrorBoundary>
          <AdminPaymentTracking />
        </ErrorBoundary>
      )
    },
    {
      id: "sponsors",
      name: "Sponsor Management",
      icon: <FaHandshake />,
      component: <SponsorManagement />
    },
    {
      id: "security-codes",
      name: "Security Codes",
      icon: <FiKey />,
      component: <SecurityCodeManagement />
    },
    {
      id: "admin-requests",
      name: "Admin Requests",
      icon: <FiUsers />,
      component: <AdminRequestsManagement />
    },
    {
      id: "quote-requests",
      name: "Quote Requests",
      icon: <FiMessageSquare />,
      component: <QuoteRequestManagement />
    },
    {
      id: "chat-messages",
      name: "Chat Messages",
      icon: <FiMessageSquare />,
      component: <ChatMessages />
    },
    {
      id: "platform-chats",
      name: "Platform Chats",
      icon: <FiMessageSquare />,
      component: (
        <ErrorBoundary>
          <PlatformChats />
        </ErrorBoundary>
      )
    },
    {
      id: "consultations",
      name: "Consultation Requests",
      icon: <FiMessageSquare />,
      badge: pendingConsultationCount,
      component: <AdminConsultations onPendingCountChange={(count) => setPendingConsultationCount(count)} />
    },
    {
      id: "emergency-services",
      name: "Emergency Services",
      icon: <FiAlertCircle />,
      component: <AdminEmergencyRequests />
    },

    {
      id: "reviews",
      name: "Reviews Management",
      icon: <FaEye />,
      component: <ReviewsManagement />
    },
    {
      id: "packages",
      name: "Package Management",
      icon: <FiFileText />,
      component: (
        <ErrorBoundary>
          <AdminPackageManagement />
        </ErrorBoundary>
      )
    },
    {
      id: "package-enquiries",
      name: "Inquiries & Quotations",
      icon: <FiMessageSquare />,
      component: (
        <ErrorBoundary>
          <AdminPackageEnquiries />
        </ErrorBoundary>
      ),
    },
    {
      id: "venue-availability",
      name: "Venue Availability",
      icon: <FaCalendarAlt />,
      component: (
        <ErrorBoundary>
          <AdminVenueAvailability />
        </ErrorBoundary>
      ),
    },
    {
      id: "analytics",
      name: "Analytics",
      icon: <FaChartBar />,
      component: <AnalyticsDashboard />
    },
    {
      id: "e-invites",
      name: "Event Connect",
      icon: <FiMessageSquare />,
      component: <AdminEInvitesManagement />
    },
    {
      id: "vip-pass-management",
      name: "VIP Pass Management",
      icon: <FaGem />,
      component: (
        <ErrorBoundary>
          <AdminVIPPassManagement />
        </ErrorBoundary>
      )
    },
    {
      id: "vip-module-access",
      name: "VIP Module Access",
      icon: <FaQrcode />,
      component: (
        <ErrorBoundary>
          <VIPModuleAccess />
        </ErrorBoundary>
      )
    },
    {
      id: "vip-module-editor",
      name: "VIP Page Editor",
      icon: <FiEdit />,
      component: (
        <ErrorBoundary>
          <VIPModuleEditor />
        </ErrorBoundary>
      )
    },
    {
      id: "settings",
      name: "Settings",
      icon: <FaCog />,
      component: <AdminSettings />
    }
  ];

  // QR Scanner state
  const [scannerOpen, setScannerOpen] = useState(false);




  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600">Manage vendors, venues, bookings, and platform settings</p>
            </div>
            <div className="flex items-center space-x-4">
              {/* QR Scanner Button */}
              <button
                onClick={() => setScannerOpen(true)}
                className="flex items-center gap-2 bg-pink-600 text-white px-4 py-2 rounded-lg hover:bg-pink-700 transition-colors"
                title="Scan QR Code"
              >
                <FaQrcode className="w-4 h-4" />
                <span className="text-sm font-medium">Scan QR</span>
              </button>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                title="Logout"
              >
                <FiLogOut className="w-4 h-4" />
                <span className="text-sm font-medium">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FaUsers className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Vendors</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalVendors}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <FaBuilding className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Venues</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalVenues}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <FiClock className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending Approvals</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.pendingApprovals}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <FaClipboardList className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalBookings}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <FiMessageSquare className="w-6 h-6 text-indigo-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Event Connect Posts</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalEInvitesPosts}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-pink-100 rounded-lg">
                <FiUsers className="w-6 h-6 text-pink-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Event Connect Apps</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalEInvitesApplications}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs - Scrollable with Arrows */}
        <div className="border-b border-gray-200 mb-8">
          <div className="relative flex items-center">
            {/* Left Arrow */}
            <button
              onClick={() => scrollTabs('left')}
              className="absolute left-0 z-10 bg-white/90 hover:bg-white p-2 rounded-full shadow-md border border-gray-200 hover:border-gray-300 transition-all"
              title="Scroll left"
            >
              <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Tabs Container */}
            <nav
              ref={tabScrollRef}
              className="-mb-px flex space-x-8 overflow-x-auto pb-2 scrollbar-hide scroll-smooth px-10"
            >
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center gap-2 whitespace-nowrap transition-colors relative ${activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                >
                  {tab.icon}
                  {tab.name}
                  {tab.badge > 0 && (
                    <span className="inline-flex items-center justify-center px-2 py-0.5 ml-1 text-xs font-bold leading-none text-white bg-red-500 rounded-full min-w-[20px]">
                      {tab.badge}
                    </span>
                  )}
                </button>
              ))}
            </nav>

            {/* Right Arrow */}
            <button
              onClick={() => scrollTabs('right')}
              className="absolute right-0 z-10 bg-white/90 hover:bg-white p-2 rounded-full shadow-md border border-gray-200 hover:border-gray-300 transition-all"
              title="Scroll right"
            >
              <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow">
          {tabs.find(tab => tab.id === activeTab)?.component}
        </div>
      </div>

      {/* QR Scanner Modal */}
      <ScanTicketSheet
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
      />

      {/* Consultation Toast Notification - Right Side */}
      {showConsultationPopup && (
        <div className="fixed top-24 right-6 z-50 consultation-toast-slide">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 w-80 relative">
            {/* Close button */}
            <button
              onClick={() => setShowConsultationPopup(false)}
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 transition-colors p-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="flex items-start gap-3">
              {/* Icon */}
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>

              {/* Content */}
              <div className="flex-1 pr-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-0.5">
                  New Consultation Requests
                </h4>
                <p className="text-xs text-gray-500 mb-2">
                  <span className="font-bold text-orange-600">{pendingConsultationCount}</span> pending {pendingConsultationCount === 1 ? 'request' : 'requests'} awaiting review
                </p>
                <button
                  onClick={() => {
                    setShowConsultationPopup(false);
                    setActiveTab('consultations');
                  }}
                  className="text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
                >
                  View Requests →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Animation Style */}
      <style>{`
        @keyframes slideInRight {
          0% { transform: translateX(120%); opacity: 0; }
          100% { transform: translateX(0); opacity: 1; }
        }
        .consultation-toast-slide {
          animation: slideInRight 0.4s ease-out;
        }
      `}</style>
    </div>
  );
};

// Vendor Management Component
import CreateVendorModal from './Modals/VendorModal';
import EditVendorModal from './Modals/EditVendorModal';
const VendorManagement = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const timestamp = new Date().getTime();
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/vendors?t=${timestamp}`, { 
        withCredentials: true,
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      });
      const data = response.data?.vendors ?? response.data?.data ?? response.data ?? [];
      const newVendors = Array.isArray(data) ? data : [];
      setVendors(newVendors);
    } catch (err) {
      console.error('Error fetching vendors:', err);
      toast.error('Failed to fetch vendors');
    } finally {
      setLoading(false);
    }
  };

  const handleVendorAction = async (vendorId, action) => {
    try {
      const response = await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/vendor-management/admin/${vendorId}/status`, {
        status: action === 'approve' ? 'approved' :
          action === 'activate' ? 'active' :
            action === 'reject' ? 'rejected' : 'suspended'
      }, {
        withCredentials: true
      });
      fetchVendors();
      toast.success(`Vendor ${action}d successfully`);
    } catch (error) {
      console.error('Error performing vendor action:', error);
      toast.error('Failed to perform action');
    }
  };

  const handleVendorTogglePriority = async (vendorId) => {
    try {
      const response = await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/vendors/${vendorId}/featured`, {}, {
        withCredentials: true
      });
      if (response.data.success) {
        fetchVendors();
        toast.success(response.data.message);
      }
    } catch (error) {
      console.error('Error toggling priority:', error);
      toast.error('Failed to toggle priority');
    }
  };

  const handleEditVendor = (vendor) => {
    setSelectedVendor(vendor);
    setShowEditModal(true);
  };

  const handleViewProfile = (vendor) => {
    setSelectedVendor(vendor);
    setShowProfileModal(true);
  };

  const handleManageCredentials = (vendor) => {
    setSelectedVendor(vendor);
    setShowCredentialsModal(true);
  };

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-2 text-gray-600">Loading vendors...</p>
      </div>
    );
  }

  const categories = ['All', ...new Set(vendors.map(v => v.businessType || 'N/A').filter(Boolean))];
  const filteredVendors = selectedCategory === 'All'
    ? vendors
    : vendors.filter(v => (v.businessType || 'N/A') === selectedCategory);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Vendor Management</h2>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-600">
            Total Vendors: {filteredVendors.length}
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add Vendor
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Vendor
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div className="flex items-center">
                  <span>Category</span>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="ml-2 bg-transparent text-gray-500 text-xs font-medium uppercase tracking-wider border border-gray-200 rounded outline-none cursor-pointer focus:ring-0 p-1"
                  >
                    {categories.map((cat, idx) => (
                      <option key={idx} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Location
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rating
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {[...filteredVendors].sort((a, b) => {
              if (a.featured && !b.featured) return -1;
              if (!a.featured && b.featured) return 1;
              return 0;
            }).map((vendor) => (
              <tr key={vendor._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="h-10 w-10 flex-shrink-0">
                      <img
                        className="h-10 w-10 rounded-full object-cover"
                        src={vendor.CoverImage || vendor.coverImgSrc || 'https://via.placeholder.com/40x40?text=V'}
                        alt={vendor.name}
                      />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{vendor.name || vendor.businessName}</div>
                      <div className="text-sm text-gray-500">{vendor.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {vendor.businessType || 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {vendor.location || vendor.city || 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${vendor.status === 'approved' ? 'bg-green-100 text-green-800' :
                    vendor.status === 'active' ? 'bg-blue-100 text-blue-800' :
                      vendor.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        vendor.status === 'suspended' ? 'bg-orange-100 text-orange-800' :
                        'bg-red-100 text-red-800'
                    }`}>
                    {vendor.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div className="flex items-center">
                    <FiStar className="w-4 h-4 text-yellow-400 mr-1" />
                    {vendor.averageRating || vendor.rating || '0.0'}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleVendorTogglePriority(vendor._id)}
                      className={vendor.featured ? "text-yellow-500 hover:text-yellow-600" : "text-gray-400 hover:text-yellow-500"}
                      title={vendor.featured ? "Un-prioritize" : "Prioritize"}
                    >
                      <FiStar className={`w-4 h-4 ${vendor.featured ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      onClick={() => handleManageCredentials(vendor)}
                      className="text-purple-600 hover:text-purple-900"
                      title="Manage Credentials"
                    >
                      <FiKey className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleViewProfile(vendor)}
                      className="text-blue-600 hover:text-blue-900"
                      title="View Profile"
                    >
                      <FiEye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEditVendor(vendor)}
                      className="text-green-600 hover:text-green-900"
                      title="Edit"
                    >
                      <FiEdit className="w-4 h-4" />
                    </button>
                    {vendor.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleVendorAction(vendor._id, 'approve')}
                          className="text-green-600 hover:text-green-900"
                          title="Approve"
                        >
                          <FiCheckCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleVendorAction(vendor._id, 'reject')}
                          className="text-red-600 hover:text-red-900"
                          title="Reject"
                        >
                          <FiXCircle className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    {vendor.status === 'approved' && (
                      <>
                        <button
                          onClick={() => handleVendorAction(vendor._id, 'activate')}
                          className="text-green-600 hover:text-green-900"
                          title="Activate"
                        >
                          <FiCheckCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleVendorAction(vendor._id, 'suspend')}
                          className="text-orange-600 hover:text-orange-900"
                          title="Suspend"
                        >
                          <FiAlertCircle className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    {vendor.status === 'active' && (
                      <button
                        onClick={() => handleVendorAction(vendor._id, 'suspend')}
                        className="text-orange-600 hover:text-orange-900"
                        title="Suspend"
                      >
                        <FiAlertCircle className="w-4 h-4" />
                      </button>
                    )}
                    {(vendor.status === 'suspended' || vendor.status === 'rejected') && (
                      <button
                        onClick={() => handleVendorAction(vendor._id, 'activate')}
                        className="text-green-600 hover:text-green-900"
                        title="Reactivate"
                      >
                        <FiCheckCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>


      {showCreateModal && (
        <CreateVendorModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchVendors();
          }}
        />
      )}

      {/* Edit Vendor Modal */}
      {showEditModal && selectedVendor && (
        <EditVendorModal
          vendor={selectedVendor}
          onClose={() => {
            setShowEditModal(false);
            setSelectedVendor(null);
          }}
          onSuccess={() => {
            setShowEditModal(false);
            setSelectedVendor(null);
            fetchVendors();
          }}
        />
      )}


      {/* View Profile Modal */}
      {showProfileModal && selectedVendor && (
        <ViewProfileModal
          vendor={selectedVendor}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {/* Credentials Modal */}
      {showCredentialsModal && selectedVendor && (
        <CredentialsModal
          entity={selectedVendor}
          type="vendor"
          onClose={() => setShowCredentialsModal(false)}
          onUpdate={fetchVendors}
        />
      )}
    </div>
  );
};

import AddVenueModal from './Modals/AddVenueModal';

// Edit Venue Modal Component
const EditVenueModal = ({ venue, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    name: venue.name || '',
    description: venue.description || '',
    location: venue.location || '',
    address: venue.address || '',
    city: venue.city || '',
    state: venue.state || '',
    pincode: venue.pincode || '',
    capacity: venue.capacity || '',
    price: venue.rentPrice || venue.price || '',
    pricing: {
      min: venue.pricingRange?.min || (typeof venue.pricing === 'object' ? venue.pricing.min : 0) || 0,
      max: venue.pricingRange?.max || (typeof venue.pricing === 'object' ? venue.pricing.max : 0) || 0
    },
    contact: venue.contact || { phone: '', email: '' },
    amenities: Array.isArray(venue.amenities) ? venue.amenities : [],
    images: Array.isArray(venue.images) ? venue.images : (Array.isArray(venue.photos) ? venue.photos : []),
    youtubeLinks: Array.isArray(venue.videos) ? venue.videos : (Array.isArray(venue.youtubeLinks) ? venue.youtubeLinks : []),
    pricingImages: Array.isArray(venue.pricingImages) ? venue.pricingImages : [],
    status: venue.status || 'pending',
    featured: venue.featured || false
  });

  const [loading, setLoading] = useState(false);
  const [newAmenity, setNewAmenity] = useState('');
  const [newYoutubeLink, setNewYoutubeLink] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [pricingImageFiles, setPricingImageFiles] = useState([]);
  const [pricingImagePreviews, setPricingImagePreviews] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNestedChange = (parent, field, value) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  // Amenities handlers
  const addAmenity = () => {
    if (newAmenity.trim()) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, newAmenity.trim()]
      }));
      setNewAmenity('');
    }
  };

  const removeAmenity = (index) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter((_, i) => i !== index)
    }));
  };

  // YouTube Links handlers
  const addYoutubeLink = () => {
    if (newYoutubeLink.trim()) {
      // Basic YouTube URL validation
      const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.?be)\/.+$/;
      if (!youtubeRegex.test(newYoutubeLink.trim())) {
        toast.error('Please enter a valid YouTube URL');
        return;
      }

      setFormData(prev => ({
        ...prev,
        youtubeLinks: [...prev.youtubeLinks, newYoutubeLink.trim()]
      }));
      setNewYoutubeLink('');
    }
  };

  const removeYoutubeLink = (index) => {
    setFormData(prev => ({
      ...prev,
      youtubeLinks: prev.youtubeLinks.filter((_, i) => i !== index)
    }));
  };

  // Images handlers
  const addImage = () => {
    if (newImageUrl.trim()) {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, newImageUrl.trim()]
      }));
      setNewImageUrl('');
    }
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  // Pricing Images handlers
  const handlePricingImageChange = (e) => {
    const files = Array.from(e.target.files);
    setPricingImageFiles(prev => [...prev, ...files]);

    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPricingImagePreviews(prev => [...prev, ...newPreviews]);
  };

  const removePricingImagePreview = (index) => {
    setPricingImageFiles(prev => prev.filter((_, i) => i !== index));
    setPricingImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingPricingImage = (index) => {
    setFormData(prev => ({
      ...prev,
      pricingImages: prev.pricingImages.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formDataToSend = new FormData();

      // Basic fields
      formDataToSend.append('name', formData.name);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('location', formData.location);
      formDataToSend.append('address', formData.address);
      formDataToSend.append('city', formData.city);
      formDataToSend.append('state', formData.state);
      formDataToSend.append('pincode', formData.pincode);
      formDataToSend.append('capacity', formData.capacity);
      formDataToSend.append('status', formData.status);
      formDataToSend.append('featured', formData.featured);

      formDataToSend.append('contact', JSON.stringify(formData.contact));
      // Map min/max to a specific field for the backend to handle or just pricing as JSON
      // We will send rentPrice as 'price' and pricing range separately
      formDataToSend.append('rentPrice', formData.price);
      formDataToSend.append('pricingRange', JSON.stringify({
        min: Number(formData.pricing.min) || 0,
        max: Number(formData.pricing.max) || 0
      }));
      // Keep pricing object if needed for other things
      formDataToSend.append('price', JSON.stringify(formData.price));

      // Amenities
      const finalAmenities = [...formData.amenities];
      if (newAmenity.trim() && !finalAmenities.includes(newAmenity.trim())) {
        finalAmenities.push(newAmenity.trim());
      }
      formDataToSend.append('amenities', JSON.stringify(finalAmenities));

      // YouTube Links
      const finalYoutubeLinks = [...formData.youtubeLinks];
      if (newYoutubeLink.trim()) {
        const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.?be)\/.+$/;
        if (youtubeRegex.test(newYoutubeLink.trim()) && !finalYoutubeLinks.includes(newYoutubeLink.trim())) {
          finalYoutubeLinks.push(newYoutubeLink.trim());
        }
      }
      formDataToSend.append('youtubeLinks', JSON.stringify(finalYoutubeLinks));

      // Photos (Existing URLs)
      const finalImages = [...formData.images];
      if (newImageUrl.trim() && !finalImages.includes(newImageUrl.trim())) {
        finalImages.push(newImageUrl.trim());
      }
      formDataToSend.append('photos', JSON.stringify(finalImages));

      // Existing Pricing Images
      formDataToSend.append('existingPricingImages', JSON.stringify(formData.pricingImages));

      // New Pricing Images (Files)
      pricingImageFiles.forEach((file) => {
        formDataToSend.append('pricingImages', file);
      });

      const response = await axios.put(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/admin/${venue._id}`,
        formDataToSend,
        {
          withCredentials: true,
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      );

      if (response.data.success) {
        toast.success('Venue updated successfully');
        onUpdate();
        onClose();
      }
    } catch (error) {
      console.error('Error updating venue:', error);
      toast.error(error.response?.data?.message || 'Failed to update venue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white max-h-[90vh] overflow-y-auto">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4 sticky top-0 bg-white pb-2 border-b">
            <h3 className="text-lg font-medium text-gray-900">
              Edit Venue: {venue.name}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <FiXCircle className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Venue Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Location Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State
                </label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pincode
                </label>
                <input
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Capacity
                </label>
                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Phone
                </label>
                <input
                  type="text"
                  value={formData.contact.phone || ''}
                  onChange={(e) => handleNestedChange('contact', 'phone', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={formData.contact.email || ''}
                  onChange={(e) => handleNestedChange('contact', 'email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Pricing Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price (if fixed)
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Min Price Range
                </label>
                <input
                  type="number"
                  value={formData.pricing.min || 0}
                  onChange={(e) => handleNestedChange('pricing', 'min', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Price Range
                </label>
                <input
                  type="number"
                  value={formData.pricing.max || 0}
                  onChange={(e) => handleNestedChange('pricing', 'max', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* YouTube Links Section */}
            <div className="border-t pt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                YouTube Video Links
              </label>
              <div className="space-y-3">
                {/* Existing YouTube Links */}
                {formData.youtubeLinks.map((link, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={link}
                      onChange={(e) => {
                        const newLinks = [...formData.youtubeLinks];
                        newLinks[index] = e.target.value;
                        setFormData(prev => ({ ...prev, youtubeLinks: newLinks }));
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="YouTube URL"
                    />
                    <button
                      type="button"
                      onClick={() => removeYoutubeLink(index)}
                      className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {/* Add New YouTube Link */}
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={newYoutubeLink}
                    onChange={(e) => setNewYoutubeLink(e.target.value)}
                    placeholder="Enter YouTube URL"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={addYoutubeLink}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    <FiPlus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Amenities Section */}
            <div className="border-t pt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amenities
              </label>
              <div className="space-y-3">
                {/* Existing Amenities */}
                <div className="flex flex-wrap gap-2">
                  {formData.amenities.map((amenity, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                    >
                      {amenity}
                      <button
                        type="button"
                        onClick={() => removeAmenity(index)}
                        className="ml-2 text-blue-600 hover:text-blue-800"
                      >
                        <FiXCircle className="w-4 h-4" />
                      </button>
                    </span>
                  ))}
                </div>

                {/* Add New Amenity */}
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={newAmenity}
                    onChange={(e) => setNewAmenity(e.target.value)}
                    placeholder="Enter amenity"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={addAmenity}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    <FiPlus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Images Section */}
            <div className="border-t pt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Image URLs
              </label>
              <div className="space-y-3">
                {/* Existing Images */}
                {formData.images.map((image, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={image}
                      onChange={(e) => {
                        const newImages = [...formData.images];
                        newImages[index] = e.target.value;
                        setFormData(prev => ({ ...prev, images: newImages }));
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Image URL"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {/* Add New Image */}
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Enter image URL"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={addImage}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    <FiPlus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Pricing Images Section */}
            <div className="border-t pt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pricing Images (Upload New or Manage Existing)
              </label>

              <div className="space-y-4">
                {/* Existing Pricing Images */}
                {formData.pricingImages && formData.pricingImages.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {formData.pricingImages.map((url, index) => (
                      <div key={`existing-pricing-${index}`} className="relative group aspect-square">
                        <img
                          src={url}
                          alt={`Pricing ${index}`}
                          className="w-full h-full object-cover rounded-lg border border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => removeExistingPricingImage(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow hover:bg-red-600 transition-colors"
                        >
                          <FiXCircle className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Previews of newly selected files */}
                {pricingImagePreviews.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {pricingImagePreviews.map((url, index) => (
                      <div key={`preview-pricing-${index}`} className="relative group aspect-square">
                        <img
                          src={url}
                          alt={`Preview ${index}`}
                          className="w-full h-full object-cover rounded-lg border border-blue-200 opacity-70"
                        />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <span className="bg-blue-600 text-white text-[10px] px-1 rounded">New</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removePricingImagePreview(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow hover:bg-red-600 transition-colors"
                        >
                          <FiXCircle className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload Button */}
                <div className="flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <FiPlus className="w-8 h-8 text-gray-500 mb-2" />
                      <p className="text-sm text-gray-500">Click to upload pricing images</p>
                      <p className="text-xs text-gray-400">PNG, JPG up to 10MB</p>
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      multiple
                      accept="image/*"
                      onChange={handlePricingImageChange}
                    />
                  </label>
                </div>
              </div>
            </div>
            <div className="border-t pt-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  name="featured"
                  checked={formData.featured}
                  onChange={(e) => setFormData(prev => ({ ...prev, featured: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Featured Venue</span>
              </label>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Updating...</span>
                  </>
                ) : (
                  <span>Update Venue</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
// Venue Management Component
const VenueManagement = () => {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchVenues();
  }, []);

  const fetchVenues = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/venues`, {
        withCredentials: true
      });
      setVenues(response.data.venues || []);
    } catch (error) {
      console.error('Error fetching venues:', error);
      toast.error('Failed to fetch venues');
    } finally {
      setLoading(false);
    }
  };

  const handleVenueAction = async (venueId, action) => {
    try {
      const response = await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/admin/${venueId}/status`, {
        status: action === 'approve' ? 'approved' : 'rejected'
      }, {
        withCredentials: true
      });
      fetchVenues();
      toast.success(`Venue ${action}d successfully`);
    } catch (error) {
      console.error('Error performing venue action:', error);
      toast.error('Failed to perform action');
    }
  };

  const handleVenueTogglePriority = async (venueId) => {
    try {
      const response = await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/venues/${venueId}/featured`, {}, {
        withCredentials: true
      });
      if (response.data.success) {
        fetchVenues();
        toast.success(response.data.message);
      }
    } catch (error) {
      console.error('Error toggling priority:', error);
      toast.error('Failed to toggle priority');
    }
  };

  const handleEditVenue = (venue) => {
    setSelectedVenue(venue);
    setShowEditModal(true);
  };

  const handleManageCredentials = (venue) => {
    setSelectedVenue(venue);
    setShowCredentialsModal(true);
  };




  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-2 text-gray-600">Loading venues...</p>
      </div>
    );
  }



  return (
    <div className="p-6">
      {/* <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Venue Management</h2>
        <div className="text-sm text-gray-600">
          Total Venues: {venues.length}
        </div>
        
      </div> */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Venue Management</h2>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-600">
            Total Venues: {venues.length}
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add Venue
          </button>
        </div>
      </div>


      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Venue
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Location
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rating
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {[...venues].sort((a, b) => {
              if (a.featured && !b.featured) return -1;
              if (!a.featured && b.featured) return 1;
              return 0;
            }).map((venue) => (
              <tr key={venue._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="h-10 w-10 flex-shrink-0">
                      <img
                        className="h-10 w-10 rounded-full object-cover"
                        src={venue.CoverImage || 'https://via.placeholder.com/40x40?text=V'}
                        alt={venue.name}
                      />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{venue.name}</div>
                      <div className="text-sm text-gray-500">{venue.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {venue.location}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${venue.status === 'approved' ? 'bg-green-100 text-green-800' :
                    venue.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                    {venue.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div className="flex items-center">
                    <FiStar className="w-4 h-4 text-yellow-400 mr-1" />
                    {venue.averageRating || '0.0'}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleVenueTogglePriority(venue._id)}
                      className={venue.featured ? "text-yellow-500 hover:text-yellow-600" : "text-gray-400 hover:text-yellow-500"}
                      title={venue.featured ? "Un-prioritize" : "Prioritize"}
                    >
                      <FiStar className={`w-4 h-4 ${venue.featured ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      onClick={() => handleManageCredentials(venue)}
                      className="text-purple-600 hover:text-purple-900"
                      title="Manage Credentials"
                    >
                      <FiKey className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEditVenue(venue)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <FiEdit className="w-4 h-4" />
                    </button>
                    {venue.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleVenueAction(venue._id, 'approve')}
                          className="text-green-600 hover:text-green-900"
                        >
                          <FiCheckCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleVenueAction(venue._id, 'reject')}
                          className="text-red-600 hover:text-red-900"
                        >
                          <FiXCircle className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Venue Modal */}
      {showEditModal && selectedVenue && (
        <EditVenueModal
          venue={selectedVenue}
          onClose={() => setShowEditModal(false)}
          onUpdate={fetchVenues}
        />
      )}

      {/* Credentials Modal */}
      {showCredentialsModal && selectedVenue && (
        <CredentialsModal
          entity={selectedVenue}
          type="venue"
          onClose={() => setShowCredentialsModal(false)}
          onUpdate={fetchVenues}
        />
      )}

      {showCreateModal && (
        <AddVenueModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={fetchVenues}
        />
      )}
    </div>
  );
};

// Booking Management Component
const BookingManagement = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/booking/admin/all`, {
        withCredentials: true
      });
      setBookings(response.data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setShowDetailsModal(true);
  };

  const handleStatusUpdate = async (bookingId, newStatus) => {
    try {
      await axios.patch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/booking/${bookingId}/status`, {
        status: newStatus
      }, {
        withCredentials: true
      });
      fetchBookings();
      toast.success(`Booking status updated to ${newStatus}`);
    } catch (error) {
      console.error('Error updating booking status:', error);
      toast.error('Failed to update booking status');
    }
  };

  const handleViewInvoice = (bookingId) => {
    setSelectedBookingId(bookingId);
    setInvoiceModalOpen(true);
  };

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-2 text-gray-600">Loading bookings...</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Booking Management</h2>
        <div className="text-sm text-gray-600">
          Total Bookings: {bookings.length}
        </div>
      </div>

      {/* Full-width table container */}
      <div className="-mx-6 overflow-x-auto">
        <div className="inline-block min-w-full align-middle px-6">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Vendor/Venue
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Event Details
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
                      <div className="text-sm text-gray-500">{booking.phone}</div>
                      <div className="text-sm text-gray-500">{booking.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {booking.vendorId ?
                          (booking.vendorId.name || booking.vendorId.businessName || 'Vendor') :
                          (booking.venueId ? (booking.venueId.name || 'Venue') : 'N/A')
                        }
                      </div>
                      <div className="text-sm text-gray-500">
                        {booking.vendorId ? 'Vendor' : 'Venue'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {booking.vendorId?.email || booking.venueId?.email || 'N/A'}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{booking.eventType}</div>
                      <div className="text-sm text-gray-500">
                        {new Date(booking.eventDate).toLocaleDateString()}
                      </div>
                      <div className="text-sm text-gray-500">
                        {booking.venue || 'Venue not specified'}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        booking.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                          booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-gray-100 text-gray-800'
                      }`}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleViewInvoice(booking._id)}
                        className="text-purple-600 hover:text-purple-900"
                        title="View Invoice"
                      >
                        <FiFileText className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleViewDetails(booking)}
                        className="text-blue-600 hover:text-blue-900"
                        title="View Details"
                      >
                        <FiEye className="w-4 h-4" />
                      </button>
                      {booking.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleStatusUpdate(booking._id, 'admin_approved')}
                            className="text-green-600 hover:text-green-900"
                            title="Confirm"
                          >
                            <FiCheckCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(booking._id, 'cancelled')}
                            className="text-red-600 hover:text-red-900"
                            title="Cancel"
                          >
                            <FiXCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      {booking.status === 'confirmed' && (
                        <button
                          onClick={() => handleStatusUpdate(booking._id, 'completed')}
                          className="text-blue-600 hover:text-blue-900"
                          title="Mark Complete"
                        >
                          <FiCheckCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Details Modal */}
      {showDetailsModal && selectedBooking && (
        <BookingDetailsModal
          booking={selectedBooking}
          onClose={() => setShowDetailsModal(false)}
          onStatusUpdate={handleStatusUpdate}
        />
      )}

      {/* Invoice Modal */}
      <InvoiceModal
        bookingId={selectedBookingId}
        isOpen={invoiceModalOpen}
        onClose={() => {
          setInvoiceModalOpen(false);
          setSelectedBookingId(null);
        }}
      />
    </div>
  );
};

// Analytics Dashboard Component
const AnalyticsDashboard = () => {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Analytics Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Overview</h3>
          <div className="text-3xl font-bold text-blue-600">₹2,45,000</div>
          <p className="text-sm text-gray-600 mt-2">+12% from last month</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Bookings</h3>
          <div className="text-3xl font-bold text-green-600">156</div>
          <p className="text-sm text-gray-600 mt-2">+8% from last week</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Satisfaction</h3>
          <div className="text-3xl font-bold text-yellow-600">4.8/5</div>
          <p className="text-sm text-gray-600 mt-2">Based on 1,234 reviews</p>
        </div>
      </div>
      <AnalyticsWebDashboard />
    </div>
  );
};

// Admin Settings Component
const AdminSettings = () => {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Admin Settings</h2>
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Platform Configuration</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Commission Rate (%)</label>
              <input
                type="number"
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                defaultValue="15"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Auto-approval Threshold</label>
              <input
                type="number"
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                defaultValue="4.5"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Support Configuration</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Support Email</label>
              <input
                type="email"
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                defaultValue="support@dreamventz.in"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Support Phone</label>
              <input
                type="tel"
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                defaultValue="+91-XXXXXXXXXX"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Edit Venue Modal Component
// const EditVenueModal = ({ venue, onClose, onUpdate }) => {
//   const [formData, setFormData] = useState({
//     name: venue.name || '',
//     description: venue.description || '',
//     location: venue.location || '',
//     pricing: venue.pricing || {},
//     contact: venue.contact || {},
//     status: venue.status || 'pending'
//   });
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/admin/${venue._id}/status`, {
//         status: formData.status
//       }, {
//         withCredentials: true
//       });
//       toast.success('Venue updated successfully');
//       onUpdate();
//       onClose();
//     } catch (error) {
//       console.error('Error updating venue:', error);
//       toast.error('Failed to update venue');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   return (
//     <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
//       <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
//         <div className="mt-3">
//           <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Venue</h3>
//           <form onSubmit={handleSubmit} className="space-y-4">
//             <div>
//               <label className="block text-sm font-medium text-gray-700">Name</label>
//               <input
//                 type="text"
//                 name="name"
//                 value={formData.name}
//                 onChange={handleChange}
//                 className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700">Description</label>
//               <textarea
//                 name="description"
//                 value={formData.description}
//                 onChange={handleChange}
//                 rows={3}
//                 className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700">Location</label>
//               <input
//                 type="text"
//                 name="location"
//                 value={formData.location}
//                 onChange={handleChange}
//                 className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700">Status</label>
//               <select
//                 name="status"
//                 value={formData.status}
//                 onChange={handleChange}
//                 className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
//               >
//                 <option value="pending">Pending</option>
//                 <option value="approved">Approved</option>
//                 <option value="rejected">Rejected</option>
//               </select>
//             </div>

//             <div className="flex justify-end space-x-3">
//               <button
//                 type="button"
//                 onClick={onClose}
//                 className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
//               >
//                 {loading ? 'Updating...' : 'Update'}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// Edit Vendor Modal Component
// const EditVendorModal = ({ vendor, onClose, onUpdate }) => {
//   const [formData, setFormData] = useState({
//     name: vendor.name || vendor.businessName || '',
//     businessType: vendor.businessType || '',
//     description: vendor.description || '',
//     location: vendor.location || vendor.city || '',
//     status: vendor.status || 'pending'
//   });
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/vendor-management/admin/${vendor._id}/status`, {
//         status: formData.status
//       }, {
//         withCredentials: true
//       });
//       toast.success('Vendor updated successfully');
//       onUpdate();
//       onClose();
//     } catch (error) {
//       console.error('Error updating vendor:', error);
//       toast.error('Failed to update vendor');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   return (
//     <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
//       <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
//         <div className="mt-3">
//           <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Vendor</h3>
//           <form onSubmit={handleSubmit} className="space-y-4">
//             <div>
//               <label className="block text-sm font-medium text-gray-700">Name</label>
//               <input
//                 type="text"
//                 name="name"
//                 value={formData.name}
//                 onChange={handleChange}
//                 className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700">Business Type</label>
//               <input
//                 type="text"
//                 name="businessType"
//                 value={formData.businessType}
//                 onChange={handleChange}
//                 className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700">Description</label>
//               <textarea
//                 name="description"
//                 value={formData.description}
//                 onChange={handleChange}
//                 rows={3}
//                 className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700">Location</label>
//               <input
//                 type="text"
//                 name="location"
//                 value={formData.location}
//                 onChange={handleChange}
//                 className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700">Status</label>
//               <select
//                 name="status"
//                 value={formData.status}
//                 onChange={handleChange}
//                 className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
//               >
//                 <option value="pending">Pending</option>
//                 <option value="approved">Approved</option>
//                 <option value="active">Active</option>
//                 <option value="rejected">Rejected</option>
//                 <option value="suspended">Suspended</option>
//               </select>
//             </div>

//             <div className="flex justify-end space-x-3">
//               <button
//                 type="button"
//                 onClick={onClose}
//                 className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
//               >
//                 {loading ? 'Updating...' : 'Update'}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// View Profile Modal Component
const ViewProfileModal = ({ vendor, onClose }) => {
  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Vendor Profile
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <FiXCircle className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Basic Information</h4>
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Name:</span> {vendor.name || vendor.businessName || 'N/A'}</p>
                <p><span className="font-medium">Email:</span> {vendor.email || 'N/A'}</p>
                <p><span className="font-medium">Phone:</span> {vendor.phone || 'N/A'}</p>
                <p><span className="font-medium">Business Type:</span> {vendor.businessType || 'N/A'}</p>
                <p><span className="font-medium">Location:</span> {vendor.location || vendor.city || 'N/A'}</p>
                <p><span className="font-medium">Status:</span>
                  <span className={`ml-2 px-2 py-1 text-xs font-semibold rounded-full ${vendor.status === 'approved' ? 'bg-green-100 text-green-800' :
                    vendor.status === 'active' ? 'bg-blue-100 text-blue-800' :
                      vendor.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                    }`}>
                    {vendor.status}
                  </span>
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Services & Pricing</h4>
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Services:</span></p>
                <div className="flex flex-wrap gap-1">
                  {Array.isArray(vendor.services) && vendor.services.map((service, index) => (
                    <span key={index} className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded">
                      {service}
                    </span>
                  ))}
                </div>
                <p><span className="font-medium">Pricing:</span> {vendor.pricing?.price || 'Contact for pricing'}</p>
              </div>
            </div>
          </div>

          {vendor.description && (
            <div className="mt-6">
              <h4 className="font-semibold text-gray-900 mb-2">Description</h4>
              <p className="text-sm text-gray-600">{vendor.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Credentials Management Modal Component
const CredentialsModal = ({ entity, type, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    email: entity.email || '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (!formData.email && !formData.password) {
      toast.error('Please provide either email or password');
      return;
    }
    setLoading(true);
    try {
      const endpoint = type === 'vendor'
        ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/credentials/${entity._id}`
        : `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/venues/${entity._id}/credentials`;
      const updateData = {};
      if (formData.email) updateData.email = formData.email;
      if (formData.password) updateData.password = formData.password;
      await axios.put(endpoint, updateData, { withCredentials: true });
      toast.success(`${type === 'vendor' ? 'Vendor' : 'Venue'} credentials updated successfully`);
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error updating credentials:', error);
      toast.error(error.response?.data?.message || 'Failed to update credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Manage {type === 'vendor' ? 'Vendor' : 'Venue'} Credentials
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <FiXCircle className="w-6 h-6" />
            </button>
          </div>

          <div className="mb-4">
            <p className="text-sm text-gray-600">
              {type === 'vendor' ? 'Vendor' : 'Venue'}: <strong>{entity.name || entity.businessName}</strong>
            </p>
          </div>

          <div className="mb-2">
            <span className="text-xs text-gray-400">{type === 'vendor' ? 'Vendor' : 'Venue'} ID: {entity._id}</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter new email (optional)"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter new password (optional)"
                  className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? <FiEye className="w-4 h-4 text-gray-400" /> : <FiLock className="w-4 h-4 text-gray-400" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm new password"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div className="flex space-x-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Update Credentials'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Create Vendor Modal Component
// const CreateVendorModal = ({ onClose, onCreated }) => {
//   const [formData, setFormData] = useState({
//     name: '',
//     email: '',
//     password: '',
//     businessType: '',
//     location: '',
//     description: ''
//   });
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/vendors`, formData, { withCredentials: true });
//       toast.success('Vendor created successfully');
//       onCreated();
//       onClose();
//     } catch (error) {
//       console.error('Error creating vendor:', error);
//       toast.error('Failed to create vendor');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   return (
//     <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
//       <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
//         <div className="mt-3">
//           <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Vendor</h3>
//           <form onSubmit={handleSubmit} className="space-y-4">
//             <div>
//               <label className="block text-sm font-medium text-gray-700">Name</label>
//               <input
//                 type="text"
//                 name="name"
//                 value={formData.name}
//                 onChange={handleChange}
//                 required
//                 className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700">Email</label>
//               <input
//                 type="email"
//                 name="email"
//                 value={formData.email}
//                 onChange={handleChange}
//                 required
//                 className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700">Password</label>
//               <input
//                 type="password"
//                 name="password"
//                 value={formData.password}
//                 onChange={handleChange}
//                 required
//                 className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700">Business Type</label>
//               <input
//                 type="text"
//                 name="businessType"
//                 value={formData.businessType}
//                 onChange={handleChange}
//                 className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700">Location</label>
//               <input
//                 type="text"
//                 name="location"
//                 value={formData.location}
//                 onChange={handleChange}
//                 className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700">Description</label>
//               <textarea
//                 name="description"
//                 value={formData.description}
//                 onChange={handleChange}
//                 rows={3}
//                 className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>

//             <div className="flex justify-end space-x-3">
//               <button
//                 type="button"
//                 onClick={onClose}
//                 className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
//               >
//                 {loading ? 'Creating...' : 'Create Vendor'}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// Booking Details Modal Component
const BookingDetailsModal = ({ booking, onClose, onStatusUpdate }) => {
  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Booking Details
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <FiXCircle className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Customer Information</h4>
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Name:</span> {booking.customerName}</p>
                <p><span className="font-medium">Email:</span> {booking.email || 'N/A'}</p>
                <p><span className="font-medium">Phone:</span> {booking.phone || 'N/A'}</p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Booking Details</h4>
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Booking ID:</span> {booking._id}</p>
                <p><span className="font-medium">Event Type:</span> {booking.eventType}</p>
                <p><span className="font-medium">Event Date:</span> {new Date(booking.eventDate).toLocaleDateString()}</p>
                <p><span className="font-medium">Venue:</span> {booking.venue || 'N/A'}</p>
                <p><span className="font-medium">Status:</span>
                  <span className={`ml-2 px-2 py-1 text-xs font-semibold rounded-full ${booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                    booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      booking.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                        booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                    }`}>
                    {booking.status}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end space-x-3">
            {booking.status === 'pending' && (
              <>
                <button
                  onClick={() => onStatusUpdate(booking._id, 'confirmed')}
                  className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                >
                  Confirm Booking
                </button>
                <button
                  onClick={() => onStatusUpdate(booking._id, 'cancelled')}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
                >
                  Cancel Booking
                </button>
              </>
            )}
            {booking.status === 'confirmed' && (
              <button
                onClick={() => onStatusUpdate(booking._id, 'completed')}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
              >
                Mark as Completed
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Reviews Management Component
const ReviewsManagement = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedReview, setSelectedReview] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const [vendorReviewsRes, venueReviewsRes] = await Promise.all([
        axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/review/allVendorReviews`, {
          withCredentials: true
        }),
        axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/review/allVenueReviews`, {
          withCredentials: true
        })
      ]);
      console.log('Vendor Reviews:', vendorReviewsRes.data);
      const allReviews = [
        ...(vendorReviewsRes.data.reviews || []).map(review => ({ ...review, type: 'vendor' })),
        ...(venueReviewsRes.data.reviews || []).map(review => ({ ...review, type: 'venue' }))
      ];

      setReviews(allReviews);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      toast.error('Failed to fetch reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleViewReview = (review) => {
    setSelectedReview(review);
    setShowReviewModal(true);
  };

  const handleDeleteReview = async (reviewId, type) => {
    if (!confirm('Are you sure you want to delete this review?')) return;

    try {
      // Note: You'll need to add delete endpoints to your review routes
      await axios.delete(`${process.env.NEXT_PUBLIC_BACKEND_URL}/review/${type}/${reviewId}`, {
        withCredentials: true
      });
      fetchReviews();
      toast.success('Review deleted successfully');
    } catch (error) {
      console.error('Error deleting review:', error);
      toast.error('Failed to delete review');
    }
  };

  const filteredReviews = reviews.filter(review => {
    if (activeTab === 'all') return true;
    if (activeTab === 'vendors') return review.type === 'vendor';
    if (activeTab === 'venues') return review.type === 'venue';
    return true;
  });

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-2 text-gray-600">Loading reviews...</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Reviews Management</h2>
        <div className="text-sm text-gray-600">
          Total Reviews: {reviews.length}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
        <button
          onClick={() => setActiveTab('all')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${activeTab === 'all'
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
            }`}
        >
          All Reviews ({reviews.length})
        </button>
        <button
          onClick={() => setActiveTab('vendors')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${activeTab === 'vendors'
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
            }`}
        >
          Vendor Reviews ({reviews.filter(r => r.type === 'vendor').length})
        </button>
        <button
          onClick={() => setActiveTab('venues')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${activeTab === 'venues'
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
            }`}
        >
          Venue Reviews ({reviews.filter(r => r.type === 'venue').length})
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Reviewer
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Entity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rating
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Review
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredReviews.map((review) => (
              <tr key={`${review.entityId}-${review.createdAt}`} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{review.reviewerName || 'Anonymous'}</div>
                    <div className="text-sm text-gray-500">{review.reviewerEmail || 'N/A'}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{review.vendorName || 'N/A'}</div>
                    <div className="text-sm text-gray-500 capitalize">{review.type}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <FiStar
                          key={i}
                          className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                            }`}
                        />
                      ))}
                    </div>
                    <span className="ml-2 text-sm text-gray-900">{review.rating}/5</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900 max-w-xs truncate">
                    {review.comment || 'No comment provided'}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(review.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleViewReview(review)}
                      className="text-blue-600 hover:text-blue-900"
                      title="View Details"
                    >
                      <FiEye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteReview(review.entityId, review.type)}
                      className="text-red-600 hover:text-red-900"
                      title="Delete Review"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Review Details Modal */}
      {showReviewModal && selectedReview && (
        <ReviewDetailsModal
          review={selectedReview}
          onClose={() => setShowReviewModal(false)}
          onDelete={handleDeleteReview}
        />
      )}
    </div>
  );
};

// Review Details Modal Component
const ReviewDetailsModal = ({ review, onClose, onDelete }) => {
  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Review Details
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <FiXCircle className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Reviewer Information</h4>
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Name:</span> {review.reviewerName || 'Anonymous'}</p>
                <p><span className="font-medium">Email:</span> {review.reviewerEmail || 'N/A'}</p>
                <p><span className="font-medium">Review Date:</span> {new Date(review.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Entity Information</h4>
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Name:</span> {review.vendorName || 'N/A'}</p>
                <p><span className="font-medium">Type:</span> <span className="capitalize">{review.type}</span></p>
                <p><span className="font-medium">Rating:</span>
                  <div className="flex items-center mt-1">
                    {[...Array(5)].map((_, i) => (
                      <FiStar
                        key={i}
                        className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                          }`}
                      />
                    ))}
                    <span className="ml-2">{review.rating}/5</span>
                  </div>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="font-semibold text-gray-900 mb-2">Review Content</h4>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-700">
                {review.comment || 'No comment provided'}
              </p>
            </div>
          </div>

          <div className="mt-6 flex justify-end space-x-3">
            <button
              onClick={() => onDelete(review.entityId, review.type)}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
            >
              Delete Review
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};



export default AdminDashboard; 
