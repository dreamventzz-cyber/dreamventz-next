import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import { selectLoggedInUser } from "../../component/UserLogin/authSlice";
import { useNavigate } from "react-router-dom";
import {
  FiEdit,
  FiEye,
  FiExternalLink,
  FiPlus,
  FiCalendar,
  FiBookOpen,
  FiArrowLeft,
  FiMapPin,
  FiUsers,
  FiPhone,
  FiMail,
  FiStar,
} from "react-icons/fi";
import VendorCreateQRVenueModal from "./VendorCreateQRVenueModal";
import VendorEditQRVenueModal from "./VendorEditQRVenueModal";
import VendorVenueBookings from "./VendorVenueBookings";
import VendorVenueAvailability from "./VendorVenueAvailability";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL;

const VendorQRVenueManagement = () => {
  const user = useSelector(selectLoggedInUser);
  const navigate = useNavigate();

  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showBookings, setShowBookings] = useState(false);
  const [showAvailability, setShowAvailability] = useState(false);
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [activeTab, setActiveTab] = useState("venues");

  useEffect(() => {
    fetchVenues();
  }, []);

  const fetchVenues = async () => {
    setLoading(true);
    try {
      // Fetch all venues and filter by current logged-in venue owner's email
      const response = await axios.get(`${BACKEND}/venue/`, {
        withCredentials: true,
      });
      const allVenues = response.data?.venues || response.data || [];
      // Filter to show only venues belonging to this venue owner
      const myVenues = Array.isArray(allVenues)
        ? allVenues.filter(
            (v) =>
              v._id === user?.id ||
              v.email === user?.email ||
              v.email?.toLowerCase() === user?.email?.toLowerCase()
          )
        : [];
      setVenues(myVenues);
    } catch (error) {
      console.error("Error fetching venues:", error);
      toast.error("Failed to fetch your venues");
    } finally {
      setLoading(false);
    }
  };

  const handleEditVenue = (venue) => {
    setSelectedVenue(venue);
    setShowEditModal(true);
  };

  const handleViewProfile = (venue) => {
    setSelectedVenue(venue);
    setShowProfileModal(true);
  };

  const handleViewBookings = (venue) => {
    setSelectedVenue(venue);
    setShowBookings(true);
    setActiveTab("bookings");
  };

  const handleManageAvailability = (venue) => {
    setSelectedVenue(venue);
    setShowAvailability(true);
    setActiveTab("availability");
  };

  const generateSlug = (name) => {
    return name
      ?.toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "approved":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "pending":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "rejected":
        return "bg-red-100 text-red-700 border-red-200";
      case "suspended":
        return "bg-gray-100 text-gray-700 border-gray-200";
      default:
        return "bg-gray-100 text-gray-600 border-gray-200";
    }
  };

  // Back to venues list
  if (showBookings && selectedVenue) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <button
            onClick={() => {
              setShowBookings(false);
              setSelectedVenue(null);
              setActiveTab("venues");
            }}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6 font-medium transition-colors"
          >
            <FiArrowLeft className="w-4 h-4" />
            Back to My Venues
          </button>
          <VendorVenueBookings venue={selectedVenue} />
        </div>
      </div>
    );
  }

  if (showAvailability && selectedVenue) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <button
            onClick={() => {
              setShowAvailability(false);
              setSelectedVenue(null);
              setActiveTab("venues");
            }}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6 font-medium transition-colors"
          >
            <FiArrowLeft className="w-4 h-4" />
            Back to My Venues
          </button>
          <VendorVenueAvailability venue={selectedVenue} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                My Venue Management
              </h1>
              <p className="mt-1 text-gray-500 text-sm">
                Add, edit, and manage your venues — bookings & availability
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500 bg-white px-3 py-1.5 rounded-full border shadow-sm">
                {venues.length} Venue{venues.length !== 1 ? "s" : ""}
              </span>
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg shadow-blue-500/25 font-medium"
              >
                <FiPlus className="w-4 h-4" />
                Add New Venue
              </button>
            </div>
          </div>

          {/* Navigation back to dashboard */}
          <button
            onClick={() => navigate("/unified-dashboard")}
            className="mt-4 flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 transition-colors"
          >
            <FiArrowLeft className="w-3.5 h-3.5" />
            Back to Dashboard
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-500 font-medium">
              Loading your venues...
            </p>
          </div>
        )}

        {/* Empty State */}
        {!loading && venues.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-4">
              <FiMapPin className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              No Venues Yet
            </h3>
            <p className="text-gray-500 text-sm mb-6 max-w-md text-center">
              You haven't added any venues yet. Click the button below to create
              your first QR venue.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl hover:bg-blue-700 transition-all font-medium"
            >
              <FiPlus className="w-4 h-4" />
              Add Your First Venue
            </button>
          </div>
        )}

        {/* Venue Cards */}
        {!loading && venues.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {venues.map((venue) => (
              <div
                key={venue._id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group"
              >
                {/* Cover Image */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={
                      venue.CoverImage ||
                      venue.coverImgSrc ||
                      venue.photos?.[0] ||
                      "https://via.placeholder.com/600x300?text=No+Image"
                    }
                    alt={venue.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3">
                    <span
                      className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(
                        venue.status
                      )}`}
                    >
                      {venue.status}
                    </span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent h-20"></div>
                  <h3 className="absolute bottom-3 left-4 text-white font-bold text-lg">
                    {venue.name}
                  </h3>
                </div>

                {/* Venue Info */}
                <div className="p-5">
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiMapPin className="w-3.5 h-3.5 text-gray-400" />
                      <span className="truncate">
                        {venue.location || venue.city || "N/A"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiUsers className="w-3.5 h-3.5 text-gray-400" />
                      <span>
                        {venue.capacity ? `${venue.capacity} guests` : "N/A"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiPhone className="w-3.5 h-3.5 text-gray-400" />
                      <span className="truncate">{venue.phone || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiStar className="w-3.5 h-3.5 text-amber-400" />
                      <span>
                        {venue.averageRating
                          ? `${venue.averageRating} rating`
                          : "No ratings"}
                      </span>
                    </div>
                  </div>

                  {/* Type badge */}
                  <div className="mb-4">
                    <span className="text-xs bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-full font-medium">
                      {venue.type || "N/A"}
                    </span>
                    {venue.menu?.packages?.length > 0 && (
                      <span className="ml-2 text-xs bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full font-medium">
                        {venue.menu.packages.length} Menu Packages
                      </span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      onClick={() => handleEditVenue(venue)}
                      className="flex items-center justify-center gap-1.5 text-sm font-medium px-3 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                    >
                      <FiEdit className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleViewProfile(venue)}
                      className="flex items-center justify-center gap-1.5 text-sm font-medium px-3 py-2 rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors"
                    >
                      <FiEye className="w-3.5 h-3.5" />
                      View
                    </button>
                    <button
                      onClick={() => handleViewBookings(venue)}
                      className="flex items-center justify-center gap-1.5 text-sm font-medium px-3 py-2 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors"
                    >
                      <FiBookOpen className="w-3.5 h-3.5" />
                      Bookings
                    </button>
                    <button
                      onClick={() => handleManageAvailability(venue)}
                      className="flex items-center justify-center gap-1.5 text-sm font-medium px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                    >
                      <FiCalendar className="w-3.5 h-3.5" />
                      Availability
                    </button>
                  </div>

                  {/* View Live Page Link */}
                  <div className="mt-3 pt-3 border-t">
                    <button
                      onClick={() => {
                        const slug = generateSlug(venue.name);
                        window.open(`/${slug}`, "_blank");
                      }}
                      className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-blue-600 transition-colors"
                    >
                      <FiExternalLink className="w-3 h-3" />
                      View Live Venue Page
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modals */}
        {showCreateModal && (
          <VendorCreateQRVenueModal
            onClose={() => setShowCreateModal(false)}
            onSuccess={fetchVenues}
            vendorEmail={user?.email}
          />
        )}

        {showEditModal && selectedVenue && (
          <VendorEditQRVenueModal
            venue={selectedVenue}
            onClose={() => {
              setShowEditModal(false);
              setSelectedVenue(null);
            }}
            onSuccess={fetchVenues}
          />
        )}

        {showProfileModal && selectedVenue && (
          <VenueProfileModal
            venue={selectedVenue}
            onClose={() => {
              setShowProfileModal(false);
              setSelectedVenue(null);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default VendorQRVenueManagement;

/* ─── Venue Profile Modal ─── */
const VenueProfileModal = ({ venue, onClose }) => {
  const generateSlug = (name) => {
    return name
      ?.toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-emerald-100 text-emerald-700";
      case "approved":
        return "bg-blue-100 text-blue-700";
      case "pending":
        return "bg-amber-100 text-amber-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 overflow-y-auto h-full w-full z-50 flex items-start justify-center pt-10">
      <div className="relative w-full max-w-3xl shadow-2xl rounded-2xl bg-white mb-10 mx-4 overflow-hidden">
        {/* Cover */}
        {(venue.CoverImage || venue.coverImgSrc) && (
          <div className="h-52 overflow-hidden relative">
            <img
              src={venue.CoverImage || venue.coverImgSrc}
              alt={venue.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <h3 className="absolute bottom-4 left-6 text-2xl font-bold text-white">
              {venue.name}
            </h3>
          </div>
        )}

        <div className="p-6">
          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm rounded-full p-2 text-gray-500 hover:text-gray-800 transition-colors"
          >
            ✕
          </button>

          {!venue.CoverImage && !venue.coverImgSrc && (
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              {venue.name}
            </h3>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <InfoItem label="Email" value={venue.email} />
            <InfoItem label="Phone" value={venue.phone} />
            <InfoItem label="Type" value={venue.type} />
            <InfoItem
              label="Location"
              value={venue.location || venue.address}
            />
            <InfoItem label="City" value={venue.city} />
            <InfoItem
              label="Capacity"
              value={venue.capacity ? `${venue.capacity} guests` : "N/A"}
            />
            <div>
              <span className="text-xs font-medium text-gray-500 uppercase">
                Status
              </span>
              <div className="mt-1">
                <span
                  className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                    venue.status
                  )}`}
                >
                  {venue.status}
                </span>
              </div>
            </div>
          </div>

          {venue.description && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-700 mb-1">
                Description
              </h4>
              <p className="text-sm text-gray-600">{venue.description}</p>
            </div>
          )}

          {/* Menu Packages */}
          {venue.menu?.packages?.length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">
                Menu Packages
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {venue.menu.packages.map((pkg, i) => (
                  <div
                    key={i}
                    className="border rounded-xl p-4 bg-gradient-to-br from-blue-50/50 to-indigo-50/30"
                  >
                    <h5 className="font-bold text-blue-700 text-sm">
                      {pkg.name} — ₹{pkg.pricePerPlate}/plate
                    </h5>
                    {pkg.menu &&
                      Object.entries(pkg.menu).map(
                        ([section, dishes]) =>
                          dishes?.length > 0 && (
                            <div key={section} className="mt-1">
                              <span className="text-xs font-bold capitalize text-gray-700">
                                {section}:
                              </span>{" "}
                              <span className="text-xs text-gray-600">
                                {Array.isArray(dishes)
                                  ? dishes.join(", ")
                                  : dishes}
                              </span>
                            </div>
                          )
                      )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Amenities */}
          {venue.amenities?.length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">
                Amenities
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {venue.amenities.map((a, i) => (
                  <span
                    key={i}
                    className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Gallery */}
          {venue.photos?.length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">
                Gallery
              </h4>
              <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                {venue.photos.map((photo, i) => (
                  <img
                    key={i}
                    src={photo}
                    alt={`Photo ${i + 1}`}
                    className="w-full h-20 object-cover rounded-lg"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Venue Page Link */}
          <div className="pt-4 border-t flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-gray-500">
                Live Venue Page:
              </span>
              <a
                href={`/${generateSlug(venue.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline ml-2 text-sm"
              >
                /{generateSlug(venue.name)}
              </a>
            </div>
            <button
              onClick={onClose}
              className="px-5 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-medium text-sm transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ label, value }) => (
  <div>
    <span className="text-xs font-medium text-gray-500 uppercase">{label}</span>
    <p className="text-sm text-gray-900 mt-0.5">{value || "N/A"}</p>
  </div>
);
