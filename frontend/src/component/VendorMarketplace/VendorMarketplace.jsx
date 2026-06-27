import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  FaSearch, FaFilter, FaStar, FaMapMarkerAlt, FaHeart,
  FaRegHeart, FaEye, FaPhone, FaEnvelope, FaGlobe,
  FaArrowRight, FaUsers, FaCalendar, FaAward, FaCheckCircle,
  FaBalanceScale
} from 'react-icons/fa';
import { C } from '../../utils/themeColors'; // Added design system variable support

const VendorMarketplace = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [vendors, setVendors] = useState([]);
  const [featuredVendors, setFeaturedVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [selectedForCompare, setSelectedForCompare] = useState([]); // Compare State
  const [stats, setStats] = useState({
    totalVendors: 0,
    totalBookings: 0,
    avgRating: 0,
    happyCustomers: 0
  });

  const categories = [
    { name: "Photographer 📸", value: "photographer", icon: "📸" },
    { name: "Mehndi Artist 🌿", value: "mehndi", icon: "🌿" },
    { name: "Make-Up Artist 💄", value: "makeup", icon: "💄" },
    { name: "Caterers 🍲", value: "caterers", icon: "🍲" },
    { name: "DJ/Bands 🎶", value: "dj", icon: "🎶" },
    { name: "Decorators ✨", value: "decorators", icon: "✨" },
    { name: "Artists", value: "artists", icon: "🎤" },
    { name: "Invites & Gifts 🎁", value: "invite", icon: "🎁" },
    { name: "Venues 🏛️", value: "venues", icon: "🏛️" },
    { name: "Transport 🚗", value: "transport", icon: "🚗" },
    { name: "Fashion Wear 👗", value: "fashion", icon: "👗" },
    { name: "Jewelry 💎", value: "jewelry", icon: "💎" }
  ];

  const locations = [
    "Mumbai", "Delhi", "Bangalore", "Chennai", "Kolkata",
    "Hyderabad", "Pune", "Ahmedabad", "Jaipur", "Lucknow"
  ];

  const priceRanges = [
    { value: "all", label: "All Prices" },
    { value: "0-10000", label: "Under ₹10,000" },
    { value: "10000-25000", label: "₹10,000 - ₹25,000" },
    { value: "25000-50000", label: "₹25,000 - ₹50,000" },
    { value: "50000+", label: "Above ₹50,000" }
  ];

  const ratings = [
    { value: "all", label: "All Ratings" },
    { value: "4.5+", label: "4.5+ Stars" },
    { value: "4.0+", label: "4.0+ Stars" },
    { value: "3.5+", label: "3.5+ Stars" }
  ];

  useEffect(() => {
    fetchVendors();
    fetchFeaturedVendors();
    fetchStats();
  }, []);

  const fetchVendors = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/all`);
      setVendors(response.data?.data || response.data || []);
    } catch (error) {
      console.error("Error fetching vendors:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFeaturedVendors = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/featured`);
      setFeaturedVendors(response.data?.data || response.data || []);
    } catch (error) {
      console.error("Error fetching featured vendors:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/stats`);
      setStats(response.data?.data || response.data || {
        totalVendors: 150,
        totalBookings: 2500,
        avgRating: 4.7,
        happyCustomers: 1200
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const handleVendorClick = (vendor) => {
    navigate(`/vendors/${vendor.type}/${vendor._id}`);
  };

  const toggleFavorite = (vendorId) => {
    setFavorites(prev =>
      prev.includes(vendorId)
        ? prev.filter(id => id !== vendorId)
        : [...prev, vendorId]
    );
  };

  // Compare Logic
  const toggleCompare = (vendorId) => {
    setSelectedForCompare(prev => {
      if (prev.includes(vendorId)) {
        return prev.filter(id => id !== vendorId);
      }
      if (prev.length >= 3) {
        alert("You can only compare up to 3 vendors at a time.");
        return prev;
      }
      return [...prev, vendorId];
    });
  };

  const handleCompareSubmit = () => {
    if (selectedForCompare.length > 0) {
      navigate(`/vendors/compare?ids=${selectedForCompare.join(',')}`);
    }
  };

  // Format price function to handle both string and number types
  const formatPrice = (price) => {
    if (!price) return "Contact for pricing";
    if (typeof price === 'string') {
      const numPrice = price.replace(/[^\d]/g, '');
      return numPrice ? `₹${parseInt(numPrice).toLocaleString()}` : price;
    }
    if (typeof price === 'number') {
      return `₹${price.toLocaleString()}`;
    }
    return "Contact for pricing";
  };

  const filteredVendors = vendors.filter(vendor => {
    const matchesSearch = vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (vendor.description && vendor.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === "all" || vendor.type === selectedCategory;
    const matchesLocation = selectedLocation === "all" || (vendor.location && vendor.location.includes(selectedLocation));
    const matchesRating = ratingFilter === "all" || (vendor.rating && parseFloat(vendor.rating) >= parseFloat(ratingFilter));
    
    // Added true price filtering integration
    let matchesPrice = true;
    if (priceRange !== "all") {
      const price = vendor.pricing?.price;
      if (!price) {
        matchesPrice = false;
      } else {
        const numPrice = typeof price === 'string' ? parseInt(price.replace(/[^\d]/g, '')) : price;
        if (priceRange === "0-10000") matchesPrice = numPrice <= 10000;
        else if (priceRange === "10000-25000") matchesPrice = numPrice > 10000 && numPrice <= 25000;
        else if (priceRange === "25000-50000") matchesPrice = numPrice > 25000 && numPrice <= 50000;
        else if (priceRange === "50000+") matchesPrice = numPrice > 50000;
      }
    }

    return matchesSearch && matchesCategory && matchesLocation && matchesRating && matchesPrice;
  });


  const VendorCard = ({ vendor, featured = false }) => {
    const isCompared = selectedForCompare.includes(vendor._id);
    
    return (
      <div className={`bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow ${featured ? 'ring-2 ring-[#0B71B9]' : ''}`} style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <div className="relative">
          <img
            src={vendor.CoverImage || "https://via.placeholder.com/400x250?text=No+Image"}
            alt={vendor.name}
            className="w-full h-48 object-cover"
            style={{ objectFit: 'cover' }}
          />

          {(vendor.status === 'active') && (
            <div className="absolute top-2 right-2 bg-gradient-to-r from-green-500 to-emerald-500 px-2.5 py-1 rounded-full shadow-xl flex items-center gap-1.5 z-10 backdrop-blur-sm border border-white/20">
              <FaCheckCircle className="text-white text-xs" />
              <span className="text-xs font-bold text-white">Verified</span>
            </div>
          )}
          {featured && (
            <div className="absolute top-2 left-2 bg-[#0B71B9] text-white px-2 py-1 rounded-full text-xs font-semibold">
              Featured
            </div>
          )}
          <button
            onClick={() => toggleFavorite(vendor._id)}
            className={`absolute ${(vendor.verified || vendor.status === 'approved') ? 'top-12' : 'top-2'} right-2 bg-white bg-opacity-90 p-2 rounded-full hover:bg-opacity-100 transition-all`}
          >
            {favorites.includes(vendor._id) ? (
              <FaHeart className="text-[#0B71B9]" />
            ) : (
              <FaRegHeart className="text-gray-400" />
            )}
          </button>
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-semibold text-gray-800 text-lg">{vendor.name}</h3>
            <span className="text-sm text-gray-500 capitalize">{vendor.type}</span>
          </div>

          <div className="flex items-center mb-2">
            <FaMapMarkerAlt className="text-gray-400 mr-1 text-sm" />
            <span className="text-sm text-gray-600">{vendor.location}</span>
          </div>

          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {vendor.description}
          </p>
        </div>

        <div className="flex items-center justify-between p-4 border-t border-gray-100">
          <div>
            <span className="text-[#0B71B9] font-semibold">
              {formatPrice(vendor.pricing?.price)}
            </span>
            <div className="flex items-center mt-1">
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                Smart Pricing
              </span>
            </div>
          </div>
          <div className="flex gap-2 flex-col sm:flex-row">
            <button
              onClick={() => toggleCompare(vendor._id)}
              className={`px-3 py-1 rounded-lg text-sm transition-colors flex items-center justify-center gap-1 border ${isCompared ? 'bg-gray-100 text-[#001B44] border-gray-300' : 'bg-white text-[#C9A84C] border-[#C9A84C] hover:bg-gray-50'}`}
              title={isCompared ? "Remove from compare" : "Add to compare"}
            >
              <FaBalanceScale />
              {isCompared ? 'Added' : 'Compare'}
            </button>
            <button
              onClick={() => handleVendorClick(vendor)}
              className="bg-[#0B71B9] text-white px-3 py-1 rounded-lg text-sm hover:bg-[#001B44] transition-colors flex items-center justify-center gap-1"
            >
              <FaEye />
              Details
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen pb-24" style={{ background: C.bg2 }}>
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#001B44] to-[#0B71B9] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Find Your Perfect Wedding Vendors
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100">
              Connect with trusted professionals to make your special day unforgettable
            </p>

            {/* Enhanced Search & Filters */}
            <div className="max-w-4xl mx-auto space-y-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search for vendors, services, or locations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-6 py-4 pl-12 text-gray-800 rounded-full shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
                />
                <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <select 
                  value={selectedLocation} 
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="px-4 py-3 text-gray-800 rounded-full shadow-md focus:outline-none focus:ring-2 focus:ring-blue-300"
                >
                  <option value="all">All Locations</option>
                  {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                </select>
                <select 
                  value={priceRange} 
                  onChange={(e) => setPriceRange(e.target.value)}
                  className="px-4 py-3 text-gray-800 rounded-full shadow-md focus:outline-none focus:ring-2 focus:ring-blue-300"
                >
                  {priceRanges.map(price => <option key={price.value} value={price.value}>{price.label}</option>)}
                </select>
                <select 
                  value={ratingFilter} 
                  onChange={(e) => setRatingFilter(e.target.value)}
                  className="px-4 py-3 text-gray-800 rounded-full shadow-md focus:outline-none focus:ring-2 focus:ring-blue-300"
                >
                  {ratings.map(rating => <option key={rating.value} value={rating.value}>{rating.label}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white py-12 shadow-sm" style={{ background: C.card }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-[#0B71B9] mb-2">{stats.totalVendors}+</div>
              <div style={{ color: C.txt2 }}>Trusted Vendors</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-[#0B71B9] mb-2">{stats.totalBookings}+</div>
              <div style={{ color: C.txt2 }}>Successful Bookings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-[#0B71B9] mb-2">{stats.avgRating}</div>
              <div style={{ color: C.txt2 }}>Average Rating</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-[#0B71B9] mb-2">{stats.happyCustomers}+</div>
              <div style={{ color: C.txt2 }}>Happy Customers</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Categories Section */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold mb-8 text-center" style={{ color: C.txt1 }}>Browse by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              <button
                key={category.value}
                onClick={() => {
                  setSelectedCategory(category.value);
                  setSearchTerm('');
                }}
                className={`flex flex-col items-center justify-center p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow border ${selectedCategory === category.value ? 'ring-2 ring-[#0B71B9]' : ''}`}
                style={{ background: C.card, borderColor: C.bdr }}
              >
                <span className="text-2xl mb-2">{category.icon}</span>
                <span className="text-sm font-medium" style={{ color: C.txt1 }}>{category.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div>
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0B71B9]"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVendors.length > 0 ? filteredVendors.map((vendor) => (
                <VendorCard key={vendor._id} vendor={vendor} />
              )) : (
                <div className="col-span-full text-center py-12">
                  <h3 className="text-xl font-bold" style={{ color: C.txt1 }}>No vendors found</h3>
                  <p style={{ color: C.txt2 }}>Try adjusting your search or filters.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Floating Compare Bar */}
      {selectedForCompare.length > 0 && (
        <div 
          className="fixed bottom-0 left-0 right-0 p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-50 flex justify-between items-center"
          style={{ background: C.card, borderTop: `1px solid ${C.bdr}` }}
        >
          <div className="flex items-center gap-4">
            <span style={{ color: C.txt1, fontWeight: 'bold' }}>
              {selectedForCompare.length} / 3 Selected for Comparison
            </span>
            <button 
              onClick={() => setSelectedForCompare([])}
              style={{ color: C.txt2, fontSize: '0.875rem', textDecoration: 'underline' }}
            >
              Clear All
            </button>
          </div>
          <button
            onClick={handleCompareSubmit}
            className="px-6 py-2 rounded-lg font-bold transition-colors"
            style={{ background: '#0B71B9', color: '#fff' }}
          >
            Compare Now
          </button>
        </div>
      )}
    </div>
  );
};

export default VendorMarketplace;