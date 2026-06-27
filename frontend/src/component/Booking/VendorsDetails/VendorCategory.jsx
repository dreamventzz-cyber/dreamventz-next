import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate, NavLink, useLocation } from "react-router-dom";
import { getVendorImageUrl, getVendorTypeFallbackImage } from "../../../utils/imageUtils";
import ImageWithFallback from "../../common/ImageWithFallback";
import { FaStar, FaMapMarkerAlt, FaPhone, FaEye, FaHeart, FaRegHeart, FaCheckCircle, FaShareAlt, FaClipboardList } from "react-icons/fa";
import Select from "react-select";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";

/* --- ADDED: 30% OFFER HELPER FUNCTION FROM OLD CODE --- */
const getDiscountedDisplay = (price) => {
  const numeric = Number(price);
  if (!numeric || isNaN(numeric)) return null;

  return {
    original: Math.round(numeric / 0.7),
    discounted: numeric
  };
};

const VendorCategory = () => {
  const { category } = useParams();
  const navigate = useNavigate();
  const isPhotographerCategory = category === "photographer";
  const isMehndiCategory = category === "mehndi";
  const isMakeupCategory = category === "makeup";
  const isCateringCategory = ["catering", "caterer", "caterers"].includes(category);
  const isDjCategory = ["dj", "bands", "dj-bands", "music"].includes(category);
  const isDecorCategory = ["decor", "decorator", "decorators"].includes(category);
  const isArtistCategory = ["artist", "artists"].includes(category);
  const isInviteGiftCategory = ["invite", "invites", "gifts", "invites-gifts"].includes(category);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [hoveredVendorId, setHoveredVendorId] = useState(null);
  const [slideshowIndexes, setSlideshowIndexes] = useState({});
  // Filter state
  const [filterCity, setFilterCity] = useState("");
  const [filterPrice, setFilterPrice] = useState("");
  // Applied filter state (only updated on search button click)
  const [appliedCity, setAppliedCity] = useState("");
  const [appliedPrice, setAppliedPrice] = useState("");

  // Request Modal State
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestForm, setRequestForm] = useState({
    name: "",
    phone: "",
    email: "",
    category: category || "", // Auto-filled from URL params
    cities: [],
    date: "",
    budget: "",
    requirements: "",
  });

  const MAHARASHTRA_CITIES = [
    "Mumbai", "Navi Mumbai", "Thane", "Pune", "Nashik", "Aurangabad", "Nagpur",
    "Solapur", "Amravati", "Kolhapur", "Sangli", "Jalgaon", "Akola", "Latur",
    "Dhule", "Ahmednagar", "Chandrapur", "Parbhani", "Ichalkaranji", "Ambarnath",
    "Bhiwandi", "Panvel", "Kalyan-Dombivli", "Mira-Bhayandar", "Vasai-Virar",
    "Ulhasnagar", "Satara", "Beed", "Yavatmal", "Gondia", "Nandurbar"
  ];
  const [submittingRequest, setSubmittingRequest] = useState(false);

  const user = useSelector((state) => state.auth.loggedInUser);

  // Pre-fill user info
  useEffect(() => {
    if (user) {
      setRequestForm((prev) => ({
        ...prev,
        name: user.name || prev.name,
        phone: user.phone || prev.phone,
        email: user.email || prev.email,
      }));
    }
  }, [user, showRequestModal]);

  // Scroll to top on route change (PRESERVED FROM NEW CODE)
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        setLoading(true);
        console.log('Fetching vendors for category:', category);
        console.log('Fetching from:', `${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/category/${category}`);

        // Fetch from new Vendor model endpoint
        const newVendorsPromise = axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/category/${category}`
        );
        // Fetch from old VendorList model endpoint
        const oldVendorsPromise = axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/category/${category}`
        );

        const [newVendorsRes, oldVendorsRes] = await Promise.allSettled([newVendorsPromise, oldVendorsPromise]);
        let newVendors = [];
        let oldVendors = [];

        if (newVendorsRes.status === 'fulfilled') {
          newVendors = newVendorsRes.value.data?.data || newVendorsRes.value.data || [];
          console.log('New vendors response:', newVendorsRes.value.data);
          console.log('New vendors count:', newVendors.length);
        }

        if (oldVendorsRes.status === 'fulfilled') {
          oldVendors = oldVendorsRes.value.data?.data || oldVendorsRes.value.data || [];
          console.log('Old vendors response:', oldVendorsRes.value.data);
          console.log('Old vendors count:', oldVendors.length);
        }

        // Merge and deduplicate by _id
        const allVendorsMap = new Map();
        [...newVendors, ...oldVendors].forEach(vendor => {
          if (vendor && vendor._id) allVendorsMap.set(vendor._id, vendor);
        });

        // Backend already filters for approved/active vendors, so no need for additional filtering
        const mergedVendors = Array.from(allVendorsMap.values());
        console.log('Final merged vendors count:', mergedVendors.length);
        console.log('Vendor statuses:', mergedVendors.map(v => ({ name: v.name, status: v.status })));

        setVendors(mergedVendors);
      } catch (error) {
        console.error("Error fetching vendors:", error);
        setVendors([]);
      } finally {
        setLoading(false);
      }
    };

    fetchVendors();
  }, [category]);

  const handleNavigation = (id) => {
    navigate(`/vendors/${category}/${id}`);
  };

  const toggleFavorite = (vendorId) => {
    setFavorites(prev =>
      prev.includes(vendorId)
        ? prev.filter(id => id !== vendorId)
        : [...prev, vendorId]
    );
  };

  const handleShare = async (e, vendorId, vendorName) => {
    e.stopPropagation();

    const shareUrl = `${window.location.origin}/vendors/${category}/${vendorId}`;

    const shareData = {
      title: vendorName,
      text: `Check out ${vendorName} on DreamVentz!`,
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareUrl);
        alert("Link copied to clipboard!");
      }
    } catch (err) {
      console.error("Share failed:", err);
    }
  };

  const renderStars = (rating) => {
    return Array(5).fill(0).map((_, i) => (
      <FaStar
        key={i}
        className={`w-4 h-4 ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  const getVendorImages = (vendor) =>
    [...new Set([
      getVendorImageUrl(vendor),
      vendor.CoverImage,
      vendor.coverImgSrc,
      ...(Array.isArray(vendor.photos) ? vendor.photos : []),
    ].filter(Boolean))];

  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = () => {
    setAppliedCity(filterCity);
    setAppliedPrice(filterPrice);
    setHasSearched(true);
  };

  const handleClear = () => {
    setFilterCity("");
    setFilterPrice("");
    setAppliedCity("");
    setAppliedPrice("");
    setHasSearched(false);
  };

  // Unique cities for filter dropdown
  const uniqueCities = Array.from(new Set(vendors.map(v => typeof v.location === 'string' ? v.location : null).filter(Boolean)));

  // Filtered vendors (uses applied filters, not live filter state)
  const filteredVendors = vendors.filter(vendor => {
    // City filter
    if (appliedCity && vendor.location !== appliedCity) return false;
    // Price filter (assume vendor.pricing.price is a string or number)
    const price = Number(vendor.pricing?.price || 0);
    if (price < 1000) return false; // Exclude vendors with price below 1,000
    if (appliedPrice) {
      if (appliedPrice === '1k-10k' && (price < 1000 || price >= 10000)) return false;
      if (appliedPrice === 'under50k' && price >= 50000) return false;
      if (appliedPrice === '50k-1l' && (price < 50000 || price >= 100000)) return false;
      if (appliedPrice === '1l-2l' && (price < 100000 || price >= 200000)) return false;
      if (appliedPrice === 'over2l' && price < 200000) return false;
    }
    return true;
  });

  const allVendors = filteredVendors;

  useEffect(() => {
    if (!hoveredVendorId) return undefined;

    const hoveredVendor = allVendors.find((vendor) => vendor._id === hoveredVendorId);
    const images = hoveredVendor ? getVendorImages(hoveredVendor) : [];

    if (images.length <= 1) return undefined;

    const interval = setInterval(() => {
      setSlideshowIndexes((prev) => ({
        ...prev,
        [hoveredVendorId]: ((prev[hoveredVendorId] || 0) + 1) % images.length,
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, [hoveredVendorId, allVendors]);

  const handleRequestVendor = async (e) => {
    e.preventDefault();
    if (!requestForm.name || !requestForm.phone) {
      toast.error("Please provide your name and phone number");
      return;
    }

    try {
      setSubmittingRequest(true);
      const payload = {
        name: requestForm.name || user?.name || user?.fullName || "User",
        phone: requestForm.phone,
        email: requestForm.email || user?.email || "",
        category: requestForm.category,
        cities: requestForm.cities,
        date: requestForm.date,
        budget: requestForm.budget,
        requirements: requestForm.requirements,
        userId: user?._id || user?.id || null
      };

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/vendor-request`,
        payload
      );

      if (response.data.success) {
        toast.success(response.data.message);
        setShowRequestModal(false);
        setRequestForm({
          ...requestForm,
          cities: [],
          date: "",
          budget: "",
          requirements: ""
        });
      }
    } catch (error) {
      console.error("Error submitting vendor request:", error);
      toast.error("Failed to submit request. Please try again.");
    } finally {
      setSubmittingRequest(false);
    }
  };

  const budgetOptions = [
    { value: "Below 10k", label: "Below 10k" },
    { value: "10k-50k", label: "10k-50k" },
    { value: "50k-1l", label: "50k-1l" },
    { value: "1l-2l", label: "1l-2l" },
    { value: "Above 2l", label: "Above 2l" }
  ];

  if (loading) {
    return (
      <div className="mx-8 md:mx-16 my-8">
        <div className="flex justify-center items-center min-h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#0B71B9]"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-8 md:mx-16 my-8">
      {/* Breadcrumb Navigation */}
      <nav className="mb-6" aria-label="Breadcrumb">
        <ol className="flex space-x-2 text-gray-600 text-sm">
          <li>
            <NavLink to="/" className="hover:text-[#0B71B9]">
              Home
            </NavLink>
          </li>
          <li>/</li>
          <li>
            <NavLink to="/vendors" className="hover:text-[#0B71B9]">
              Vendors
            </NavLink>
          </li>
          <li>/</li>
          <li className="text-[#001B44] dark:text-white font-medium">
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </li>
        </ol>
      </nav>

      {/* Page Title */}
      <h1 className="text-4xl font-bold text-[#001B44] dark:text-white mb-4 font-serif">
        Top {category.charAt(0).toUpperCase() + category.slice(1)} in Your Area
      </h1>
      <p className="text-gray-700 dark:text-gray-300 text-lg mb-8">
        Explore curated professionals to make your event unforgettable.
      </p>

      {/* Filter Bar */}
      <div className="bg-blue-50/50 border border-blue-100 shadow-xl rounded-2xl p-6 mb-8 flex flex-wrap gap-6 items-end">
        <div className="flex-1 min-w-[160px]">
          <label className="block text-xs font-semibold text-[#0B71B9] mb-1 tracking-wide uppercase">City</label>
          <select
            className="w-full border border-blue-200 rounded-lg px-3 py-2 bg-white focus:border-[#0B71B9] focus:ring-2 focus:ring-[#0B71B9]/20 outline-none transition-all text-[#001B44]"
            value={filterCity}
            onChange={e => setFilterCity(e.target.value)}
          >
            <option value="">All</option>
            {uniqueCities.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </div>
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs font-semibold text-[#0B71B9] mb-1 tracking-wide uppercase">Price</label>
          <select
            className="w-full border border-blue-200 rounded-lg px-3 py-2 bg-white focus:border-[#0B71B9] focus:ring-2 focus:ring-[#0B71B9]/20 outline-none transition-all text-[#001B44]"
            value={filterPrice}
            onChange={e => setFilterPrice(e.target.value)}
          >
            <option value="">All</option>
            <option value="1k-10k">₹1,000 - ₹10,000</option>
            <option value="under50k">Under ₹50,000</option>
            <option value="50k-1l">₹50,000 - ₹1,00,000</option>
            <option value="1l-2l">₹1,00,000 - ₹2,00,000</option>
            <option value="over2l">Over ₹2,00,000</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="block text-xs font-semibold text-transparent mb-1 tracking-wide uppercase select-none">Action</label>
          <div className="flex gap-3">
            <button
              onClick={handleSearch}
              className="bg-[#0B71B9] hover:bg-[#001B44] text-white px-6 py-2 rounded-lg font-medium transition-all shadow-md hover:shadow-lg"
            >
              Search
            </button>
            {hasSearched && (
              <button
                onClick={handleClear}
                className="border border-[#0B71B9] text-[#0B71B9] hover:bg-[#0B71B9] hover:text-white px-6 py-2 rounded-lg font-medium transition-all"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-blue-100 mb-8" />

      {/* Vendor Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {allVendors.map((vendor, index) => (
          <div
            key={index}
            className="group bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer border border-blue-100 hover:border-blue-300 transform hover:-translate-y-1"
            onClick={() => handleNavigation(vendor._id)}
            onMouseEnter={() => {
              const images = getVendorImages(vendor);
              if (images.length > 1) {
                setHoveredVendorId(vendor._id);
              }
            }}
            onMouseLeave={() => {
              setHoveredVendorId((prev) => (prev === vendor._id ? null : prev));
              setSlideshowIndexes((prev) => ({
                ...prev,
                [vendor._id]: 0,
              }));
            }}
          >
            {/* Image Section */}
            <div className="relative overflow-hidden h-64"> {/* Increased height for better photos */}
              {getVendorImages(vendor).length > 0 ? (
                <div
                  className="flex h-full transition-transform duration-700 ease-in-out"
                  style={{
                    width: `${getVendorImages(vendor).length * 100}%`,
                    transform: `translateX(-${(slideshowIndexes[vendor._id] || 0) * (100 / getVendorImages(vendor).length)}%)`,
                  }}
                >
                  {getVendorImages(vendor).map((image, imageIndex) => (
                    <img
                      key={`${vendor._id}-${imageIndex}`}
                      className="h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      style={{ width: `${100 / getVendorImages(vendor).length}%` }}
                      src={image}
                      alt={typeof vendor.name === 'string' ? `${vendor.name} ${imageIndex + 1}` : 'Vendor'}
                      onError={e => { e.target.style.display = 'none'; }}
                      loading="lazy"
                    />
                  ))}
                </div>
              ) : null}

              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-70"></div>

              {/* Favorite Button */}
              <div className="absolute inset-0 ">
                <div className="absolute top-3 left-3 flex gap-2 z-10">

                  {/* Heart Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(vendor._id);
                    }}
                    className="bg-white bg-opacity-90 p-2 rounded-full hover:bg-opacity-100 transition-all shadow-md hover:scale-110"
                  >
                    {favorites.includes(vendor._id) ? (
                      <FaHeart className="text-[#0B71B9]" />
                    ) : (
                      <FaRegHeart className="text-[#0B71B9] hover:text-[#001B44]" />
                    )}
                  </button>

                  {/* Share Button */}
                  <button
                    onClick={(e) => handleShare(e, vendor._id, vendor.name)}
                    className="bg-white bg-opacity-90 p-2 rounded-full hover:bg-opacity-100 transition-all shadow-md hover:scale-110"
                  >
                    <FaShareAlt className="text-[#0B71B9]" />
                  </button>

                </div>
                <h1 className="absolute top-2 right-2 bg-green-600 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                  <FaCheckCircle /> Verified</h1>
              </div>


              {/* Location Badge */}
              <div className="absolute bottom-3 left-3 bg-white/90 text-[#001B44] px-3 py-1.5 rounded-full text-xs font-medium shadow-md z-10 flex items-center gap-1.5">
                <FaMapMarkerAlt className="text-[#0B71B9]" />
                {typeof vendor.location === 'string' ? vendor.location : 'Location'}
              </div>

              {/* Vendor Name - now on the image */}
              <h5 className="absolute bottom-12 left-3 text-white text-xl font-bold z-10 drop-shadow-md font-serif">
                {typeof vendor.name === 'string' ? vendor.name : 'Vendor Name'}
              </h5>
            </div>

            {/* Details Section */}
            <div className="p-5">

              {/* Services Tags */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {Array.isArray(vendor.services) && vendor.services.slice(0, 3).map((service, index) => (
                  <span key={index} className="bg-blue-50 text-[#0B71B9] text-xs font-medium px-3 py-1.5 rounded-full">
                    {typeof service === 'string' ? service : 'Service'}
                  </span>
                ))}
                {Array.isArray(vendor.services) && vendor.services.length > 3 && (
                  <span className="bg-blue-50 text-[#0B71B9] text-xs font-medium px-3 py-1.5 rounded-full">
                    +{vendor.services.length - 3} more
                  </span>
                )}
              </div>

              {/* Features/Highlights */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {['Quality Service', 'Experienced', 'Customizable'].map((feature, index) => (
                  <span key={index} className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">
                    {feature}
                  </span>
                ))}
              </div>

              {/* Pricing - UPDATED WITH 30% DISCOUNT LOGIC */}
              <div className="bg-blue-50/50 text-[#001B44] px-4 py-3 rounded-lg mb-4 border border-blue-100">
                {(() => {
                  const price = getDiscountedDisplay(vendor.pricing?.price);
                  return price ? (
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold text-[#001B44]">Starting from:</span>
                      <div className="text-right">
                        <div className="text-xs text-gray-400 line-through">
                          ₹{price.original.toLocaleString()}
                        </div>
                        <div className="text-lg font-bold text-[#0B71B9]">
                          ₹{price.discounted.toLocaleString()}
                        </div>
                        <span className="inline-block mt-1 text-[10px] bg-[#0B71B9]/10 text-[#0B71B9] px-2 py-0.5 rounded-full font-semibold border border-[#0B71B9]/20">
                          30% OFF
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center">
                      <span className="text-base font-semibold text-[#001B44]">Starting from:</span>
                      <span className="text-lg text-[#0B71B9]">Contact for pricing</span>
                    </div>
                  );
                })()}
              </div>

              <div className="pt-3 border-t border-blue-100">
                <button className="w-full bg-[#0B71B9] hover:bg-[#001B44] text-white py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg">
                  <FaEye />
                  View Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* No Vendors Message */}
      {vendors.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📸</div>
          <h3 className="text-xl font-semibold text-[#001B44] dark:text-white mb-2">No vendors found</h3>
          <p className="text-[#001B44]/60 dark:text-white/60 mb-6">We're working on adding vendors in this category.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={handleClear}
              className="bg-white text-[#0B71B9] border-2 border-[#0B71B9] px-6 py-2 rounded-lg hover:bg-blue-50 transition-colors font-semibold"
            >
              Clear Filters
            </button>
            <button
              onClick={() => setShowRequestModal(true)}
              className="bg-[#0B71B9] text-white px-6 py-2 rounded-lg hover:bg-[#001B44] transition-colors font-semibold flex items-center gap-2"
            >
              <FaClipboardList />
              Request Vendor
            </button>
          </div>
        </div>
      )}

      {/* Request Vendor Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowRequestModal(false)}
          />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden transform transition-all">
            <div className="bg-gradient-to-r from-[#0B71B9] to-blue-500 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <FaClipboardList /> Request Vendor
              </h3>
              <button
                onClick={() => setShowRequestModal(false)}
                className="text-white hover:text-blue-100 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleRequestVendor} className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
              <p className="text-sm text-gray-600">
                Can't find what you're looking for? Tell us your requirements and we'll help you find the perfect {category}.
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

              {/* Service Requirements Section */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h4 className="text-sm font-bold text-[#001B44] border-l-4 border-[#0B71B9] pl-2">Service Requirements</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Category</label>
                    <input
                      type="text"
                      readOnly
                      value={requestForm.category.charAt(0).toUpperCase() + requestForm.category.slice(1)}
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-500 cursor-not-allowed text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Event Date</label>
                    <input
                      type="date"
                      required
                      value={requestForm.date}
                      onChange={(e) => setRequestForm({ ...requestForm, date: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Approximate Budget</label>
                    <input
                      type="text"
                      value={requestForm.budget}
                      onChange={(e) => setRequestForm({ ...requestForm, budget: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent outline-none transition-all text-sm"
                      placeholder="e.g. ₹50,000"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Preferred Cities</label>
                  <Select
                    isMulti
                    options={MAHARASHTRA_CITIES.map(c => ({ value: c, label: c }))}
                    value={MAHARASHTRA_CITIES.filter(c => requestForm.cities.includes(c)).map(c => ({ value: c, label: c }))}
                    onChange={(selected) => setRequestForm({
                      ...requestForm,
                      cities: selected ? selected.map(o => o.value) : []
                    })}
                    placeholder="Select cities..."
                    className="text-sm"
                    styles={{
                      control: (base) => ({ ...base, borderRadius: '0.5rem', borderColor: '#d1d5db' }),
                      multiValue: (base) => ({ ...base, background: 'rgba(11,113,185,0.1)', borderRadius: 999 }),
                    }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Specific Requirements *</label>
                  <textarea
                    required
                    rows={4}
                    value={requestForm.requirements}
                    onChange={(e) => setRequestForm({ ...requestForm, requirements: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent outline-none transition-all text-sm resize-none"
                    placeholder="e.g. Need a destination wedding photographer for Mumbai and Pune locations, budget roughly 50k..."
                  />
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={submittingRequest}
                  className="w-full bg-[#0B71B9] hover:bg-[#001B44] text-white py-3 rounded-lg font-bold shadow-lg transition-all transform active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submittingRequest ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Request"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default VendorCategory;
