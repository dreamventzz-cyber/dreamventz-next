import React, { useEffect, useState } from "react";
import axios from "axios";
import Select from "react-select";
import { useNavigate, useParams } from "react-router-dom";
import Filter from "../Banner/Filter";
import { FaStar, FaMapMarkerAlt, FaUsers, FaCheckCircle, FaClipboardList, FaHeart, FaRegHeart, FaShareAlt, FaFilter } from "react-icons/fa";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";

const PAGE_SIZE = 20;

// Helper to capitalize first letter of a string
const capitalize = (str) => str ? str.charAt(0).toUpperCase() + str.slice(1) : "";

// Static options — defined outside component to avoid re-creation on each render
const cityOptions = [
  { value: "Mumbai", label: "Mumbai" },
  { value: "Navi Mumbai", label: "Navi Mumbai" },
  { value: "Dombivli", label: "Dombivli" },
  { value: "Mulund", label: "Mulund" },
  { value: "Ghatkopar", label: "Ghatkopar" },
  { value: "Airoli", label: "Airoli" },
  { value: "Kalwa", label: "Kalwa" },
  { value: "Vashi", label: "Vashi" },
  { value: "Sanpada", label: "Sanpada" },
  { value: "Seawoods", label: "Seawoods" },
  { value: "Kalyan", label: "Kalyan" },
  { value: "Thane", label: "Thane" },
  { value: "Pune", label: "Pune" },
  { value: "Delhi", label: "Delhi" },
  { value: "Bangalore", label: "Bangalore" },
  { value: "Hyderabad", label: "Hyderabad" },
  { value: "Chennai", label: "Chennai" },
  { value: "Kolkata", label: "Kolkata" },
  { value: "Jaipur", label: "Jaipur" },
  { value: "Udaipur", label: "Udaipur" },
  { value: "Goa", label: "Goa" },
];
const capacityOptions = ["50", "100", "200", "300", "500", "1000+"];

const Venue = () => {
  const { city } = useParams();
  const [allVenues, setAllVenues] = useState([]);
  const [displayedVenues, setDisplayedVenues] = useState([]);
  const [reviews, setReviews] = useState({});
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [hoveredVenueId, setHoveredVenueId] = useState(null);
  const [slideshowIndexes, setSlideshowIndexes] = useState({});

  // SEO title and description with city name if available
  const seoTitle = city
    ? `Wedding Venues in ${capitalize(city)} | Dream Ventz`
    : `Find Perfect Wedding Venues | Dream Ventz`;

  const seoDescription = city
    ? `Discover the best wedding venues in ${capitalize(city)}. Browse banquet halls, resorts, hotels, and more for your special day.`
    : `Find the perfect wedding venue for your special day. Browse top-rated banquet halls, resorts, hotels, and more across India.`;

  const [filters, setFilters] = useState({
    cities: city ? [capitalize(city)] : [],
    venueTypes: [],
    budgets: [],
    vegOnly: false,
    nonVegOnly: false,
    guestCapacity: null,
    search: "",
    availabilityDate: "",
  });
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showSidebar, setShowSidebar] = useState(false);

  // ===== Venue Request Modal State =====
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestForm, setRequestForm] = useState({
    name: "",
    phone: "",
    email: "",
    requirements: {
      cities: [],
      venueTypes: [],
      budgets: [],
      guestCapacity: null,
      vegOnly: false,
      nonVegOnly: false,
    },
  });
  const [submittingRequest, setSubmittingRequest] = useState(false);

  const user = useSelector((state) => state.auth.loggedInUser);

  // ===== Availability Filter State =====
  const [availabilityDate, setAvailabilityDate] = useState("");
  const [availableOnDate, setAvailableOnDate] = useState(null); // null = no filter, Set = filter active

  // ===== Pre-fill user info & sync filters =====
  useEffect(() => {
    setRequestForm((prev) => ({
      ...prev,
      name: user?.name || prev.name,
      phone: user?.phone || prev.phone,
      email: user?.email || prev.email,
      requirements: {
        cities: filters.cities || [],
        venueTypes: filters.venueTypes || [],
        budgets: filters.budgets || [],
        guestCapacity: filters.guestCapacity || null,
        vegOnly: filters.vegOnly || false,
        nonVegOnly: filters.nonVegOnly || false,
      },
    }));
  }, [user, showRequestModal, filters]);

  const navigate = useNavigate();

  // Header styles - Updated to blue theme
  const headerBg = "bg-gradient-to-r from-blue-50/50 via-white to-blue-50/50";
  const headerShadow = "shadow-md";

  // Helper function to get discounted display
  const getDiscountedDisplay = (price) => {
    if (!price || price === "On Request") return null;
    const numPrice = Number(price);
    if (isNaN(numPrice)) return null;
    const discounted = Math.round(numPrice * 0.7); // 30% off
    return {
      original: numPrice.toLocaleString("en-IN"),
      discounted: discounted.toLocaleString("en-IN"),
    };
  };

  const getVenueImages = (venue) =>
    [...new Set([
      venue.coverImgSrc,
      venue.CoverImage,
      ...(Array.isArray(venue.photos) ? venue.photos : []),
    ].filter(Boolean))];

  // Toggle favorite/wishlist
  const toggleFavorite = (e, venueId) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(venueId)
        ? prev.filter((id) => id !== venueId)
        : [...prev, venueId]
    );
  };

  // Share handler
  const handleShare = async (e, venueId, venueName) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/wedding-venue/${venueId}`;
    const shareData = {
      title: venueName,
      text: `Check out ${venueName} on DreamVentz!`,
      url: shareUrl,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast.success("Link copied to clipboard!");
      }
    } catch (err) {
      console.error("Share failed:", err);
    }
  };

  // Fetch all venues on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue`
        );
        const venuesArray = Array.isArray(response.data.venues)
          ? response.data.venues
          : [];

        // Filter out venues with status "pending"
        const activeVenues = venuesArray.filter(venue => venue.status !== "pending");

        setAllVenues(activeVenues);
        setDisplayedVenues(activeVenues);
        activeVenues.forEach((venue) => {
          fetchReviews(venue._id);
        });
      } catch (error) {
        setAllVenues([]);
        setDisplayedVenues([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Update filters when city param changes
  useEffect(() => {
    if (city) {
      const formattedCity = capitalize(city);
      setFilters((prev) => ({
        ...prev,
        cities: [formattedCity],
      }));
    }
  }, [city]);

  // Apply filters whenever filters change
  useEffect(() => {
    if (allVenues.length > 0) {
      applyFilters();
    }
    // Reset visible count on filter change
    setVisibleCount(PAGE_SIZE);
  }, [filters, allVenues]);

  useEffect(() => {
    if (!hoveredVenueId) return undefined;

    const hoveredVenue = displayedVenues.find((venue) => venue._id === hoveredVenueId);
    const images = hoveredVenue ? getVenueImages(hoveredVenue) : [];

    if (images.length <= 1) return undefined;

    const interval = setInterval(() => {
      setSlideshowIndexes((prev) => ({
        ...prev,
        [hoveredVenueId]: ((prev[hoveredVenueId] || 0) + 1) % images.length,
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, [hoveredVenueId, displayedVenues]);

  const fetchReviews = async (venueId) => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/venuereviews/${venueId}`
      );
      const reviewsData = response.data;
      const totalRating = reviewsData.reduce(
        (acc, review) => acc + review.rating,
        0
      );
      const averageRating = reviewsData.length
        ? (totalRating / reviewsData.length).toFixed(1)
        : 0;
      setReviews((prev) => ({
        ...prev,
        [venueId]: {
          averageRating,
          count: reviewsData.length,
        },
      }));
    } catch (error) { }
  };

  const applyFilters = async () => {
    let filtered = [...allVenues];

    // Availability date filter (fetch from backend)
    if (filters.availabilityDate) {
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/availability-filter?date=${filters.availabilityDate}`
        );
        const availableVenueIds = new Set(
          Array.isArray(res.data?.venues) ? res.data.venues.map((v) => v._id) : []
        );
        filtered = filtered.filter((venue) => availableVenueIds.has(venue._id));
      } catch (error) {
        console.error("Error fetching available venues:", error);
      }
    }

    // City
    if (filters.cities.length > 0) {
      filtered = filtered.filter((venue) =>
        filters.cities.some(
          (city) =>
            (venue.location && venue.location.includes(city)) ||
            (venue.city && city === venue.city)
        )
      );
    }
    // Venue Type
    if (filters.venueTypes && filters.venueTypes.length > 0) {
      filtered = filtered.filter((venue) => {
        const venueType =
          venue.categories?.[0] || venue.type || venue.venueType;
        return filters.venueTypes.includes(venueType);
      });
    }

    // Food type
    if (filters.vegOnly) {
      filtered = filtered.filter((venue) => venue.price?.nonVeg === "NA");
    }
    if (filters.nonVegOnly) {
      filtered = filtered.filter((venue) => venue.price?.nonVeg !== "NA");
    }
    
// Capacity — field is "guests" e.g. "300-500" or "300"
if (filters.guestCapacity) {
  const minSelected = filters.guestCapacity === "1000+" ? 1000 : Number(filters.guestCapacity);

  filtered = filtered.filter((venue) => {
    const raw = String(venue.guests || "").trim();
    if (!raw) return false;

    if (raw.includes("-")) {
      const parts = raw.split("-");
      const low = Number(parts[0]);
      const high = Number(parts[1]);
      // Selected must fall within the venue's capacity range
      return !isNaN(low) && !isNaN(high) && minSelected >= low && minSelected <= high;
    }

    // Plain number — exact or higher
    const num = Number(raw);
    return !isNaN(num) && minSelected <= num;
  });
}
    // Search
    if (filters.search && filters.search.trim() !== "") {
      const q = filters.search.trim().toLowerCase();
      filtered = filtered.filter(
        (venue) =>
          (venue.name && venue.name.toLowerCase().includes(q)) ||
          (venue.description && venue.description.toLowerCase().includes(q)) ||
          (venue.location && venue.location.toLowerCase().includes(q))
      );
    }

    setDisplayedVenues(filtered);
  };

  const resetFilters = () => {
    setFilters({
      cities: [],
      venueTypes: [],
      budgets: [],
      vegOnly: false,
      nonVegOnly: false,
      guestCapacity: null,
      search: "",
      availabilityDate: "",
    });
    navigate("/event-venues");
  };

  const handleVenueClick = (id) => {
    if (id) {
      navigate(`/event-venue/${id}`);
      window.scrollTo(0, 0);
    }
  };

  const handleRequestVenue = async (e) => {
    e.preventDefault();
    if (!requestForm.name || !requestForm.phone) {
      toast.error("Please provide your name and phone number");
      return;
    }

    try {
      setSubmittingRequest(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue-request`,
        {
          userId: user?._id || null,
          name: requestForm.name,
          phone: requestForm.phone,
          email: requestForm.email,
          filters: requestForm.requirements,
        }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        setShowRequestModal(false);
      }
    } catch (error) {
      console.error("Error submitting venue request:", error);
      toast.error("Failed to submit request. Please try again.");
    } finally {
      setSubmittingRequest(false);
    }
  };

  if (loading) {
    return null;
  }

  // Extract unique venue types from allVenues categories
  const extractedVenueTypes = Array.from(
    new Set(
      allVenues
        .map((v) => v.categories?.[0] || v.type || "Banquet Hall")
        .filter(Boolean)
    )
  );

  const predefinedVenueTypes = [
    "Banquet Hall",
    "Lawn/Garden",
    "Hotel",
    "Resort",
    "Farmhouse",
    "Rooftop",
    "Beach",
    "Palace/Heritage",
  ];

  // Use extracted types if available, otherwise use predefined
  const uniqueVenueTypes =
    extractedVenueTypes.length > 0 ? extractedVenueTypes : predefinedVenueTypes;

  const uniqueBudgets = [
    "Below 500",
    "500 - 1000",
    "1000 - 1500",
    "1500 - 2000",
    "2000 - 3000",
    "Above 3000",
  ];

  return (
    <div className="flex flex-col w-full bg-blue-50/30">
      {/* Header */}
      <div
        className={`w-full px-4 md:px-8 pt-8 pb-4 ${headerBg} ${headerShadow} rounded-b-3xl flex flex-col items-center justify-center`}
      >
        <h3 className="text-xl md:text-2xl font-extrabold text-[#001B44] dark:text-white tracking-tight text-center drop-shadow-sm">
          Find Your Perfect Venue
        </h3>
      </div>

      {/* Mobile filter toggle - below header, centered */}
      <div className="md:hidden flex justify-center w-full mt-5 mb-2">
        <button
          className="flex items-center gap-2 bg-gradient-to-r from-[#0B71B9] to-blue-500 text-white px-6 py-3 rounded-full border-2 border-blue-100 shadow-xl hover:from-[#001B44] hover:to-[#0B71B9] transition-all text-lg font-bold drop-shadow-lg"
          onClick={() => setShowSidebar(true)}
          aria-label="Open venue filter"
        >
          <span className="text-bold">Filter</span>
        </button>
      </div>

      <div className="flex w-full">
        {/* Sidebar for filters */}
        <div className="hidden md:block w-80 flex-shrink-0 relative">
          <div className="fixed top-[11.25rem] w-80 max-h-[calc(100vh-12.25rem)] overflow-y-auto pr-2">
            <Filter
              filters={filters}
              setFilters={setFilters}
              cityOptions={cityOptions}
              capacityOptions={capacityOptions}
              budgetOptions={uniqueBudgets}
              venueTypes={uniqueVenueTypes}
            />
          </div>
        </div>

        {/* Mobile filter sidebar/modal */}
        {showSidebar && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setShowSidebar(false)}
            />

            {/* Modal Sheet */}
            <div
              className="
                relative
                w-full max-w-md
                bg-white
                rounded-2xl
                shadow-xl
                max-h-[85vh]
                overflow-hidden
              "
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b">
                <h2 className="text-lg font-bold text-[#001B44]">
                  Filter Venues
                </h2>
                <button
                  className="text-[#0B71B9] text-2xl font-bold hover:text-[#001B44]"
                  onClick={() => setShowSidebar(false)}
                  aria-label="Close filter"
                >
                  ×
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="px-5 py-4 overflow-y-auto max-h-[75vh]">
                <Filter
                  filters={filters}
                  setFilters={setFilters}
                  cityOptions={cityOptions}
                  capacityOptions={capacityOptions}
                  budgetOptions={uniqueBudgets}
                  venueTypes={uniqueVenueTypes}
                />
              </div>
            </div>
          </div>
        )}

        {/* Venue cards grid */}
        <div className="flex-1 min-h-screen p-4 md:p-8">
          {displayedVenues.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">🏛️</div>
              <h3 className="text-xl font-semibold text-[#001B44] mb-2">
                No venues found
              </h3>
              <p className="text-gray-600 mb-6">
                Try adjusting your search criteria or filters.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  onClick={resetFilters}
                  className="bg-white text-[#0B71B9] border-2 border-[#0B71B9] px-6 py-2 rounded-lg hover:bg-blue-50 transition-colors font-semibold"
                >
                  Clear Filters
                </button>
                <button
                  onClick={() => setShowRequestModal(true)}
                  className="bg-[#0B71B9] text-white px-6 py-2 rounded-lg hover:bg-[#001B44] transition-colors font-semibold flex items-center gap-2"
                >
                  <FaClipboardList />
                  Request Venue
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-3 sm:grid-cols-2 gap-8 mb-8">
                {displayedVenues.slice(0, visibleCount).map((venue) => (
                  <div
                    key={venue._id}
                    onClick={() => handleVenueClick(venue._id)}
                    onMouseEnter={() => {
                      const images = getVenueImages(venue);
                      if (images.length > 1) {
                        setHoveredVenueId(venue._id);
                      }
                    }}
                    onMouseLeave={() => {
                      setHoveredVenueId((prev) => (prev === venue._id ? null : prev));
                      setSlideshowIndexes((prev) => ({
                        ...prev,
                        [venue._id]: 0,
                      }));
                    }}
                    className="group bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer border border-gray-100 flex flex-col h-full overflow-hidden"
                  >
                    {/* Image Section */}
                    <div className="relative overflow-hidden h-64 bg-gray-200 flex-shrink-0">
                      {getVenueImages(venue).length > 0 ? (
                        <div
                          className="flex h-full transition-transform duration-700 ease-in-out"
                          style={{
                            width: `${getVenueImages(venue).length * 100}%`,
                            transform: `translateX(-${(slideshowIndexes[venue._id] || 0) * (100 / getVenueImages(venue).length)}%)`,
                          }}
                        >
                          {getVenueImages(venue).map((image, index) => (
                            <img
                              key={`${venue._id}-${index}`}
                              src={image}
                              alt={`${venue.name} ${index + 1}`}
                              className="h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              style={{ width: `${100 / getVenueImages(venue).length}%` }}
                              onError={(e) => {
                                e.target.style.display = "none";
                              }}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                          <span className="text-gray-300 text-5xl">🏛️</span>
                        </div>
                      )}

                      {/* ===== ADDED: Heart + Share buttons (top-left) ===== */}
                      <div className="absolute top-3 left-3 flex gap-2 z-10">
                        <button
                          onClick={(e) => toggleFavorite(e, venue._id)}
                          className="bg-white bg-opacity-90 p-2 rounded-full hover:bg-opacity-100 transition-all shadow-md hover:scale-110"
                        >
                          {favorites.includes(venue._id) ? (
                            <FaHeart className="text-[#0B71B9]" />
                          ) : (
                            <FaRegHeart className="text-[#0B71B9] hover:text-[#001B44]" />
                          )}
                        </button>
                        <button
                          onClick={(e) => handleShare(e, venue._id, venue.name)}
                          className="bg-white bg-opacity-90 p-2 rounded-full hover:bg-opacity-100 transition-all shadow-md hover:scale-110"
                        >
                          <FaShareAlt className="text-[#0B71B9]" />
                        </button>
                      </div>
                      {/* ===== END ADDED ===== */}

                      {/* Verified Badge */}
                      {venue.status === "active" && (
                        <div className="absolute top-3 right-3 bg-gradient-to-r from-green-500 to-emerald-500 px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 z-10">
                          <FaCheckCircle className="text-white text-sm" />
                          <span className="text-xs font-bold text-white">
                            Verified
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Content Section */}
                    <div className="p-5 flex-1 flex flex-col">
                      {/* Venue Name - Hover Color Updated */}
                      <h5 className="text-lg font-bold text-[#001B44] mb-2 line-clamp-2 group-hover:text-[#0B71B9] transition-colors">
                        {venue.name}
                      </h5>

                      {/* Location */}
                      <div className="flex items-start gap-2 text-gray-600 mb-4 text-sm">
                        <FaMapMarkerAlt className="text-[#0B71B9] flex-shrink-0 mt-0.5" />
                        <span className="line-clamp-2 flex-1">
                          {venue.location}
                        </span>
                      </div>

                      {/* Capacity Section */}
                      <div className="mb-4 pb-4 border-b border-gray-200">
                        <div className="flex flex-wrap gap-2">
                          {venue.capacity && (
                            <span className="inline-flex items-center gap-1 text-gray-700 text-xs font-semibold">
                              <FaUsers className="text-[#0B71B9]" />
                              {typeof venue.capacity === "object"
                                ? venue.capacity.maxCapacity
                                : venue.capacity}{" "}
                              guests
                            </span>
                          )}
                          {venue.pax && !venue.capacity && (
                            <span className="inline-flex items-center gap-1 text-gray-700 text-xs font-semibold">
                              <FaUsers className="text-[#0B71B9]" />
                              {venue.pax}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Pricing Section */}
                      {((venue.price?.veg && venue.price.veg !== "NA") || (venue.price?.nonVeg && venue.price.nonVeg !== "NA")) && (
                        <div className="mb-4 space-y-1">
                          {venue.price?.veg && venue.price.veg !== "NA" && (() => {
                            const veg = getDiscountedDisplay(venue.price.veg);
                            return veg && (
                              <div className="text-sm font-semibold flex gap-2 items-center">
                                <span>Veg-</span>
                                <span className="line-through text-gray-400 text-xs">
                                  ₹{veg.original}
                                </span>
                                <span className="text-green-600">₹{veg.discounted}</span>
                                <span className="text-xs bg-green-100 text-green-700 px-2 rounded-full">
                                  30% OFF
                                </span>
                              </div>
                            );
                          })()}
                          {venue.price?.nonVeg && venue.price.nonVeg !== "NA" && (() => {
                            const nv = getDiscountedDisplay(venue.price.nonVeg);
                            return nv && (
                              <div className="text-sm font-semibold flex gap-2 items-center">
                                <span>Non-Veg-</span>
                                <span className="line-through text-gray-400 text-xs">
                                  ₹{nv.original}
                                </span>
                                <span className="text-red-600">₹{nv.discounted}</span>
                                <span className="text-xs bg-red-100 text-red-700 px-2 rounded-full">
                                  30% OFF
                                </span>
                              </div>
                            );
                          })()}

                          {venue.rentPrice === "On Request" && (
                            <div className="text-sm font-bold text-[#0B71B9]">
                              Packages: On Request
                            </div>
                          )}
                        </div>
                      )}

                      {/* CTA Button */}
                      <button data-event="view_details" className="w-full mt-auto bg-[#0B71B9] hover:bg-[#001B44] text-white py-3 px-4 rounded-lg font-semibold transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95">
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {visibleCount < displayedVenues.length && (
                <div className="flex justify-center mb-8">
                  <button
                    className="bg-[#0B71B9] hover:bg-[#001B44] text-white px-8 py-3 rounded-lg font-semibold shadow-lg transition-colors"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  >
                    See More
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Request Venue Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowRequestModal(false)}
          />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden transform transition-all">
            <div className="bg-gradient-to-r from-[#0B71B9] to-blue-500 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <FaClipboardList /> Request Venue
              </h3>
              <button
                onClick={() => setShowRequestModal(false)}
                className="text-white hover:text-blue-100 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleRequestVenue} className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
              <p className="text-sm text-gray-600">
                Can't find what you're looking for? Tell us your requirements and we'll help you find the perfect venue.
              </p>

              {/* Personal Details Section */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-[#001B44] border-l-4 border-[#0B71B9] pl-2">Personal Details</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={requestForm.name}
                      onChange={(e) =>
                        setRequestForm({ ...requestForm, name: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent outline-none transition-all text-sm"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={requestForm.phone}
                      onChange={(e) =>
                        setRequestForm({ ...requestForm, phone: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent outline-none transition-all text-sm"
                      placeholder="+91 1234567890"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={requestForm.email}
                    onChange={(e) =>
                      setRequestForm({ ...requestForm, email: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent outline-none transition-all text-sm"
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              {/* Requirement Details Section */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h4 className="text-sm font-bold text-[#001B44] border-l-4 border-[#0B71B9] pl-2">Venue Requirements</h4>

                {/* Cities */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Cities</label>
                  <Select
                    isMulti
                    options={cityOptions}
                    value={cityOptions.filter(opt => requestForm.requirements.cities.includes(opt.value))}
                    onChange={(selected) => setRequestForm({
                      ...requestForm,
                      requirements: { ...requestForm.requirements, cities: selected ? selected.map(o => o.value) : [] }
                    })}
                    placeholder="Select cities..."
                    className="text-sm"
                    styles={{
                      control: (base) => ({ ...base, borderRadius: '0.5rem', borderColor: '#d1d5db' }),
                      multiValue: (base) => ({ ...base, background: 'rgba(11,113,185,0.1)', borderRadius: 999 }),
                    }}
                  />
                </div>

                {/* Venue Types */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Venue Types</label>
                  <Select
                    isMulti
                    options={uniqueVenueTypes.map(t => ({ value: t, label: t }))}
                    value={uniqueVenueTypes.filter(t => requestForm.requirements.venueTypes.includes(t)).map(t => ({ value: t, label: t }))}
                    onChange={(selected) => setRequestForm({
                      ...requestForm,
                      requirements: { ...requestForm.requirements, venueTypes: selected ? selected.map(o => o.value) : [] }
                    })}
                    placeholder="Select types..."
                    className="text-sm"
                    styles={{
                      control: (base) => ({ ...base, borderRadius: '0.5rem', borderColor: '#d1d5db' }),
                      multiValue: (base) => ({ ...base, background: 'rgba(11,113,185,0.1)', borderRadius: 999 }),
                    }}
                  />
                </div>

                {/* Capacity */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Guest Capacity</label>
                  <select
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 bg-blue-50/10 text-gray-900 focus:border-[#0B71B9] focus:ring-2 focus:ring-[#0B71B9]/20 outline-none transition-all text-sm"
                    value={requestForm.requirements.guestCapacity || ""}
                    onChange={(e) => setRequestForm({
                      ...requestForm,
                      requirements: { ...requestForm.requirements, guestCapacity: e.target.value || null }
                    })}
                  >
                    <option value="">Any Capacity</option>
                    {capacityOptions.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                {/* Food Preference */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wider">Food Preference</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-700">
                      <input
                        type="checkbox"
                        checked={requestForm.requirements.vegOnly}
                        onChange={() => setRequestForm({
                          ...requestForm,
                          requirements: { ...requestForm.requirements, vegOnly: !requestForm.requirements.vegOnly }
                        })}
                        className="accent-[#0B71B9] w-4 h-4 rounded"
                      />
                      Veg
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-700">
                      <input
                        type="checkbox"
                        checked={requestForm.requirements.nonVegOnly}
                        onChange={() => setRequestForm({
                          ...requestForm,
                          requirements: { ...requestForm.requirements, nonVegOnly: !requestForm.requirements.nonVegOnly }
                        })}
                        className="accent-[#0B71B9] w-4 h-4 rounded"
                      />
                      Non-Veg
                    </label>
                  </div>
                </div>

                {/* Budget Chips */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wider">Budget Preference</label>
                  <div className="flex flex-wrap gap-2">
                    {uniqueBudgets.map(budget => (
                      <button
                        key={budget}
                        type="button"
                        className={`px-3 py-1 rounded-full border text-xs font-medium transition-colors ${requestForm.requirements.budgets.includes(budget) ? 'bg-[#0B71B9] text-white border-[#0B71B9]' : 'bg-white text-gray-600 border-gray-200 hover:bg-blue-50'}`}
                        onClick={() => {
                          const arr = requestForm.requirements.budgets;
                          setRequestForm({
                            ...requestForm,
                            requirements: {
                              ...requestForm.requirements,
                              budgets: arr.includes(budget) ? arr.filter(b => b !== budget) : [...arr, budget]
                            }
                          });
                        }}
                      >{budget}</button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={submittingRequest}
                  className={`w-full bg-[#0B71B9] hover:bg-[#001B44] text-white py-4 rounded-xl font-bold shadow-lg transition-all transform active:scale-95 flex justify-center items-center gap-2 ${submittingRequest ? "opacity-70 cursor-not-allowed" : ""
                    }`}
                >
                  {submittingRequest ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Submitting...
                    </>
                  ) : "Submit Venue Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Venue;
