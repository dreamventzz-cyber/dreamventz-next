import axios from 'axios';
import { toast } from 'react-hot-toast';
import Select from 'react-select';
import { useEffect, useMemo, useState, useRef } from 'react';
import { FaMapMarkerAlt, FaStar, FaUsers, FaCheckCircle, FaMusic, FaMicrophoneAlt, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { FiCamera, FiCheck, FiMapPin, FiUser, FiMessageSquare, FiPlus, FiX } from 'react-icons/fi';
import { GiMicrophone, GiMusicalNotes, GiHighHeel, GiKnifeFork, GiFlowerPot, GiLipstick, GiMusicSpell } from "react-icons/gi";

import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { useWishlist } from '../../context/WishlistContext';
import { getVendorImageUrl } from '../../utils/imageUtils';
import { selectLoggedInUser } from '../UserLogin/authSlice';
import MagicBento, { ParticleCard, GlobalSpotlight } from "../Blog/MagicBento";
import { FiClock } from 'react-icons/fi';

import { CITY_LOCALITIES } from '../../data/localities';

import { LOCALITY_PROXIMITY } from '../../utils/localitySort';

import { sortByLocalityPriority } from '../../utils/localitySort';

const CUSTOM_PACKAGE_STORAGE_KEY = "custom_package_dreamventz_v1";

// --- Time Helpers ---
function to12HourDisplay(time24) {
  if (!time24) return { time: '12:00', period: 'AM' };
  let [h, m] = time24.split(':');
  h = parseInt(h, 10);
  const period = h >= 12 ? 'PM' : 'AM';
  let hour = h % 12;
  if (hour === 0) hour = 12;
  return {
    time: `${hour.toString().padStart(2, '0')}:${m}`,
    period
  };
}

function to24HourFromDisplay(time12, period) {
  if (!time12) return '12:00';
  let [h, m] = time12.split(':');
  let hour = parseInt(h, 10);
  if (period === 'PM' && hour !== 12) hour += 12;
  if (period === 'AM' && hour === 12) hour = 0;
  return `${hour.toString().padStart(2, '0')}:${m}`;
}

const timeOptions = [];
for (let h = 1; h <= 12; h++) {
  const hourStr = h.toString().padStart(2, '0');
  timeOptions.push(`${hourStr}:00`);
  timeOptions.push(`${hourStr}:30`);
}
const periods = ['AM', 'PM'];

// --- Mock Data (Simulating Database) ---

const VENUES = [
  {
    id: 1,
    name: 'Grand Banquet Hall',
    type: 'banquet',
    location: 'Andheri, Mumbai',
    capacity: 500,
    price: 50000,
    rating: 4.8,
    reviews: 156,
    image: 'https://images.unsplash.com/photo-1519167758481-83f29da8c8d0?w=500',
    extras: ['valet', 'ac', 'parking', 'sound_system'],
    availability: 'Available',
  },
  {
    id: 2,
    name: 'Skyline Rooftop',
    type: 'rooftop',
    location: 'Bandra, Mumbai',
    capacity: 150,
    price: 75000,
    rating: 4.9,
    reviews: 203,
    image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=500',
    extras: ['valet', 'parking', 'sound_system'],
    availability: 'Available',
  },
  // ... (Keep existing venues or fetch from DB)
];

// Updated Catering Options
const CATERING_OPTIONS = {
  menuTypes: [
    { id: 'regular', name: 'Regular Menu', description: 'Standard spread' },
    { id: 'premium', name: 'Premium Menu', description: 'Exquisite delicacies' },
  ],
  cuisineTypes: [
    { id: 'veg', name: 'Vegetarian', pricePerPlate: 350 },
    { id: 'nonveg', name: 'Non-Vegetarian', pricePerPlate: 500 },
  ],
  addOns: [
    { id: 'mocktails', name: 'Mocktails', price: 2500 },
    { id: 'desserts', name: 'Premium Desserts', price: 3000 },
    { id: 'starters', name: 'Extra Starters', price: 4000 },
  ],
};

const DECOR_STYLES = [
  { id: 'minimal', name: 'Minimal Décor', price: 15000, image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=500' },
  { id: 'traditional', name: 'Traditional', price: 25000, image: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=500' },
  { id: 'modern_led', name: 'Modern LED Theme', price: 35000, image: 'https://images.unsplash.com/photo-1519167758481-83f29da8c8d0?w=500' },
  { id: 'floral', name: 'Floral Décor', price: 40000, image: 'https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=500' },
  { id: 'rustic', name: 'Rustic', price: 30000, image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=500' },
  { id: 'pastel', name: 'Pastel', price: 32000, image: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=500' },
  { id: 'bollywood', name: 'Bollywood', price: 45000, image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=500' },
];

const DECOR_ELEMENTS = {
  backdrop: [
    { id: 'floral_backdrop', name: 'Floral Backdrop', price: 8000 },
    { id: 'led_backdrop', name: 'LED Backdrop', price: 12000 },
    { id: 'fabric_backdrop', name: 'Fabric Draping', price: 6000 },
  ],
  entrance: [
    { id: 'floral_arch', name: 'Floral Arch', price: 5000 },
    { id: 'balloon_arch', name: 'Balloon Arch', price: 3000 },
    { id: 'led_entrance', name: 'LED Entrance', price: 7000 },
  ],
  centerpieces: [
    { id: 'floral_centerpiece', name: 'Floral Centerpieces', price: 4000 },
    { id: 'candle_centerpiece', name: 'Candle Centerpieces', price: 2500 },
    { id: 'led_centerpiece', name: 'LED Centerpieces', price: 5000 },
  ],
  lighting: [
    { id: 'fairy_lights', name: 'Fairy Lights', price: 3000 },
    { id: 'uplighting', name: 'Uplighting', price: 6000 },
    { id: 'chandelier', name: 'Chandeliers', price: 8000 },
  ],
  photoBooth: [
    { id: 'basic_booth', name: 'Basic Photo Booth', price: 5000 },
    { id: 'premium_booth', name: 'Premium Photo Booth', price: 8000 },
    { id: '360_booth', name: '360° Photo Booth', price: 12000 },
  ],
};

const PHOTOGRAPHY_PACKAGES = [
  { id: 'basic', name: 'Basic Package', duration: '2 hours', price: 15000, features: ['2 hours coverage', '100 edited photos', 'Online gallery'] },
  { id: 'standard', name: 'Standard Package', duration: '4 hours', price: 25000, features: ['4 hours coverage', '200 edited photos', 'Online gallery', '1 album'] },
  { id: 'premium', name: 'Premium Package', duration: 'Full event', price: 45000, features: ['Full event coverage', '500+ edited photos', 'Online gallery', '2 albums', 'Video highlights'] },
];

const PHOTOGRAPHY_BUDGETS = [
  { label: 'Any', value: '' },
  { label: 'Under ₹5,000', value: 5000 },
  { label: '₹5,000 - ₹10,000', value: 10000 },
  { label: '₹10,000 - ₹20,000', value: 20000 },
  { label: 'Above ₹20,000', value: 20001 },
];

const PHOTOGRAPHY_STYLES = [
  { id: 'candid', label: 'Candid Photography', icon: '📸' },
  { id: 'cinematic', label: 'Cinematography', icon: '🎥' },
  { id: 'traditional', label: 'Traditional Photo/Video', icon: '🖼️' },
  { id: 'drone', label: 'Drone Shoots', icon: '🛸' },
  { id: 'pre-wedding', label: 'Pre-Wedding Shoot', icon: '💑' },
];

const PHOTOGRAPHY_ADDONS = [
  { id: 'candid', name: 'Candid Photography', price: 8000 },
  { id: 'drone', name: 'Drone Shots', price: 12000 },
  { id: 'cinematography', name: 'Cinematography', price: 15000 },
  { id: 'traditional', name: 'Traditional Photo/Video', price: 10000 },
];

const CATERING_BUDGETS = [
  { label: 'Any', value: '' },
  { label: 'Under ₹500/plate', value: 500 },
  { label: 'Under ₹1,000/plate', value: 1000 },
  { label: 'Under ₹1,500/plate', value: 1500 },
  { label: 'Under ₹2,500/plate', value: 2500 },
  { label: '₹2,500+/plate', value: 5000 },
];

const DECOR_BUDGETS = [
  { label: 'Any', value: '' },
  { label: 'Under ₹30,000', value: 30000 },
  { label: 'Under ₹50,000', value: 50000 },
  { label: 'Under ₹1,00,000', value: 100000 },
  { label: 'Under ₹2,50,000', value: 250000 },
  { label: '₹2,50,000+', value: 1000000 },
];

const MAKEUP_BUDGETS = [
  { label: 'Any', value: '' },
  { label: 'Under ₹10,000', value: 10000 },
  { label: 'Under ₹20,000', value: 20000 },
  { label: 'Under ₹50,000', value: 50000 },
  { label: '₹50,000+', value: 100000 },
];

const MEHNDI_BUDGETS = [
  { label: 'Any', value: '' },
  { label: 'Under ₹5,000', value: 5000 },
  { label: 'Under ₹15,000', value: 15000 },
  { label: 'Under ₹25,000', value: 25000 },
  { label: '₹25,000+', value: 50000 },
];

const DJ_BUDGETS = [
  { label: 'Any', value: '' },
  { label: 'Under ₹15,000', value: 15000 },
  { label: 'Under ₹25,000', value: 25000 },
  { label: 'Under ₹50,000', value: 50000 },
  { label: '₹50,000+', value: 100000 },
];

const ARTIST_BUDGETS = [
  { label: 'Any', value: '' },
  { label: 'Under ₹20,000', value: 20000 },
  { label: 'Under ₹50,000', value: 50000 },
  { label: 'Under ₹1,00,000', value: 100000 },
  { label: '₹1,00,000+', value: 500000 },
];

// Updated Artist Options (Replaces Entertainment)
const ARTIST_TYPES = [
  { id: 'anchor', label: 'Anchor', icon: <GiMicrophone className="text-xl" /> },
  { id: 'choreographer', label: 'Choreographer', icon: <GiHighHeel className="text-xl" /> },
  { id: 'music_band', label: 'Music Band', icon: <GiMusicalNotes className="text-xl" /> },
];

const MAHARASHTRA_CITIES = [
  "Mumbai", "Navi Mumbai", "Thane", "Pune", "Nashik", "Aurangabad", "Nagpur",
  "Solapur", "Amravati", "Kolhapur", "Sangli", "Jalgaon", "Akola", "Latur",
  "Dhule", "Ahmednagar", "Chandrapur", "Parbhani", "Ichalkaranji", "Ambarnath",
  "Bhiwandi", "Panvel", "Kalyan-Dombivli", "Mira-Bhayandar", "Vasai-Virar",
  "Ulhasnagar", "Satara", "Beed", "Yavatmal", "Gondia", "Nandurbar"
];

export default function EnhancedCustomPackage() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(selectLoggedInUser);
  const MIN_ADVANCE_DAYS = 7;
  const minBookingDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + MIN_ADVANCE_DAYS);
    return date.toISOString().split('T')[0];
  }, []);
  const [currentStep, setCurrentStep] = useState(1);
  const [activeVendorTab, setActiveVendorTab] = useState('venue');
  const [showMoreVenues, setShowMoreVenues] = useState(false);
  const [showMoreCaterers, setShowMoreCaterers] = useState(false);
  const [showMorePhotographers, setShowMorePhotographers] = useState(false);
  const [showMoreDecorators, setShowMoreDecorators] = useState(false);
  const [showMoreMehndi, setShowMoreMehndi] = useState(false);
  const [showMoreMakeup, setShowMoreMakeup] = useState(false);
  const [showMoreDJs, setShowMoreDJs] = useState(false);
  const [showMoreBands, setShowMoreBands] = useState(false);
  const [showMoreArtists, setShowMoreArtists] = useState(false);
  const [showMoreInvites, setShowMoreInvites] = useState(false);
  const [showMoreFashion, setShowMoreFashion] = useState(false);
  const [showMoreEntertainers, setShowMoreEntertainers] = useState(false);
  const [venues, setVenues] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [reviews, setReviews] = useState({});
  const [loading, setLoading] = useState(true);
  const [vendorsLoading, setVendorsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [vendorsError, setVendorsError] = useState(null);
  const [errors, setErrors] = useState({});

  // ========== CATEGORY FILTER STATES ==========
  const [showVenueFilters, setShowVenueFilters] = useState(true);
  const [venueFilters, setVenueFilters] = useState({
    venueTypes: [],
  });

  const [showVendorFilters, setShowVendorFilters] = useState(true);
  const [vendorFilters, setVendorFilters] = useState({
    vendorTypes: [],
    priceRange: '',
    rating: 0
  });
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showCustomRequestModal, setShowCustomRequestModal] = useState(false);
  const [showVendorRequestModal, setShowVendorRequestModal] = useState(false);
  const [vendorRequestForm, setVendorRequestForm] = useState({
    name: '',
    phone: '',
    email: '',
    category: '',
    cities: [],
    date: '',
    budget: '',
    requirements: ''
  });
  const [customRequestForm, setCustomRequestForm] = useState({
    eventType: '',
    eventDate: '',
    guestCount: '',
    budget: '',
    requirements: ''
  });
  const [submittingCustomRequest, setSubmittingCustomRequest] = useState(false);
  const { addToWishlist } = useWishlist();
  const gridRef = useRef(null); // Ref for GlobalSpotlight

  // 🔹 Redirect to login if user is not authenticated
  useEffect(() => {
    if (!user) {
      alert("Please log in to create your custom package.");
      navigate('/userlogin', { state: { from: location }, replace: true });
    }
  }, [user, navigate, location]);

  // Prevent rendering the component for a non-logged-in user before redirect
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-600">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  // Filter Constants
  const VENUE_TYPE_FILTERS = [
    { id: 'banquet', label: 'Banquet Hall', icon: '🏛️' },
    { id: 'lawn', label: 'Lawn/Garden', icon: '🌳' },
    { id: 'hotel', label: 'Hotel', icon: '🏨' },
    { id: 'resort', label: 'Resort', icon: '🌴' },
    { id: 'farmhouse', label: 'Farmhouse', icon: '🏡' },
    { id: 'rooftop', label: 'Rooftop', icon: '🌆' },
    { id: 'beach', label: 'Beach', icon: '🏖️' },
    { id: 'palace', label: 'Palace/Heritage', icon: '🏰' }
  ];

  const VENDOR_CATEGORY_FILTERS = [
    { id: 'photographer', label: 'Photographer', icon: '📸' },
    { id: 'mehndi', label: 'Mehndi Artist', icon: '🎨' },
    { id: 'makeup', label: 'Makeup Artist', icon: '💄' },
    { id: 'catering', label: 'Caterer', icon: '🍽️' },
    { id: 'decor', label: 'Decorator', icon: '🎪' },
    { id: 'dj', label: 'DJ', icon: '🎧' },
    { id: 'artist', label: 'Artist', icon: '🎭' }, // Replaces Bands, etc.
  ];

  // Filter Handlers
  const handleVenueFilterChange = (filterType, value) => {
    setVenueFilters(prev => {
      if (Array.isArray(prev[filterType])) {
        const newArr = prev[filterType].includes(value)
          ? prev[filterType].filter(v => v !== value)
          : [...prev[filterType], value];
        return { ...prev, [filterType]: newArr };
      }
      return { ...prev, [filterType]: prev[filterType] === value ? '' : value };
    });
  };

  const handleVendorFilterChange = (filterType, value) => {
    setVendorFilters(prev => {
      if (Array.isArray(prev[filterType])) {
        const newArr = prev[filterType].includes(value)
          ? prev[filterType].filter(v => v !== value)
          : [...prev[filterType], value];
        return { ...prev, [filterType]: newArr };
      }
      return { ...prev, [filterType]: prev[filterType] === value ? '' : value };
    });
  };

  const clearVenueFilters = () => {
    setVenueFilters({ venueTypes: [], capacityRange: '', foodType: [], facilities: [] });
  };

  const clearVendorFilters = () => {
    setVendorFilters({ vendorTypes: [], priceRange: '', rating: 0 });
  };

  const getActiveVenueFilterCount = () => {
    let count = 0;
    count += venueFilters.venueTypes.length;
    return count;
  };

  const getActiveVendorFilterCount = () => {
    let count = 0;
    count += vendorFilters.vendorTypes.length;
    if (vendorFilters.priceRange) count++;
    if (vendorFilters.rating > 0) count++;
    return count;
  };

  // Filter venues based on selected filters
  const getFilteredVenues = (venueList) => {
    return venueList.filter(venue => {
      // Venue Type Filter - check multiple fields for type matching
      if (venueFilters.venueTypes.length > 0) {
        // Build a searchable string from all venue properties
        const venueName = (venue.name || '').toLowerCase();
        const venueType = (venue.type || venue.venueType || venue.category || '').toLowerCase();
        const venueDescription = (venue.description || '').toLowerCase();
        const venueFeatures = (venue.features || venue.amenities || []).join(' ').toLowerCase();
        const searchString = `${venueName} ${venueType} ${venueDescription} ${venueFeatures}`;

        // Type matching keywords
        const typeKeywords = {
          'banquet': ['banquet', 'hall', 'ballroom', 'convention'],
          'lawn': ['lawn', 'garden', 'outdoor', 'open air', 'green'],
          'hotel': ['hotel', 'inn', 'lodge'],
          'resort': ['resort', 'spa', 'retreat'],
          'farmhouse': ['farm', 'farmhouse', 'villa', 'country'],
          'rooftop': ['rooftop', 'terrace', 'skyline', 'top floor'],
          'beach': ['beach', 'seaside', 'coastal', 'waterfront'],
          'palace': ['palace', 'heritage', 'haveli', 'royal', 'fort', 'mahal']
        };

        const matchesType = venueFilters.venueTypes.some(filterType => {
          const keywords = typeKeywords[filterType] || [filterType];
          return keywords.some(keyword => searchString.includes(keyword));
        });

        if (!matchesType) return false;
      }

      return true;
    });
  };

  // Filter vendors based on selected style/type filters
  const getFilteredVendors = (vendorList, vendorCategory, styleFilters = []) => {
    if (!styleFilters || styleFilters.length === 0) return vendorList;

    return vendorList.filter(vendor => {
      const vendorName = (vendor.name || vendor.businessName || '').toLowerCase();
      const vendorDescription = (vendor.description || vendor.about || '').toLowerCase();
      const vendorServices = Array.isArray(vendor.services)
        ? vendor.services.join(' ').toLowerCase()
        : (vendor.services || '').toLowerCase();
      const vendorTags = Array.isArray(vendor.tags || vendor.specialties)
        ? (vendor.tags || vendor.specialties || []).join(' ').toLowerCase()
        : '';
      const vendorType = (vendor.type || vendor.category || '').toLowerCase();
      const vendorPackages = Array.isArray(vendor.packages)
        ? vendor.packages.map(p => p.name || p.title || '').join(' ').toLowerCase()
        : '';
      const searchString = `${vendorName} ${vendorDescription} ${vendorServices} ${vendorTags} ${vendorType} ${vendorPackages}`;

      // Style keywords for different vendor categories
      const styleKeywords = {
        // Photography styles
        'wedding': ['wedding', 'bridal', 'marriage', 'shaadi', 'vivah', 'nikah'],
        'candid': ['candid', 'natural', 'spontaneous', 'lifestyle', 'unposed', 'documentary'],
        'pre-wedding': ['pre-wedding', 'prewedding', 'pre wedding', 'couple shoot', 'proposal'],
        'cinematic': ['cinematic', 'film', 'movie', 'video', 'cinematography', 'cinematographer'],
        'traditional': ['traditional', 'classic', 'formal', 'studio', 'posed', 'portfolio'],
        'drone': ['drone', 'aerial', 'sky', 'bird eye', 'dji', 'quadcopter'],
        'portraits': ['portrait', 'portraiture', 'headshot', 'model', 'solo'],
        'videography': ['video', 'videography', 'videographer', 'film', 'cinematographer', 'reel'],
        'album': ['album', 'photobook', 'coffee table', 'prints', 'frames'],

        // Mehndi styles
        'bridal': ['bridal', 'bride', 'dulhan', 'wedding', 'marriage', 'dulhaniya'],
        'arabic': ['arabic', 'arab', 'khaleeji', 'gulf', 'middle east', 'persian'],
        'indian': ['indian', 'traditional', 'rajasthani', 'marwari', 'gujarati', 'south indian'],
        'indo-arabic': ['indo-arabic', 'fusion', 'mixed', 'indo arab', 'contemporary'],
        'portrait': ['portrait', 'face', 'figurative', 'groom', 'dulha'],
        'glitter': ['glitter', 'stone', 'diamond', 'sparkle', 'rhinestone', 'crystal'],

        // Makeup styles  
        'hd': ['hd', 'high definition', 'high-definition', 'professional', 'studio'],
        'airbrush': ['airbrush', 'air brush', 'spray', 'flawless'],
        'natural': ['natural', 'minimal', 'no makeup', 'subtle', 'dewy', 'nude'],
        'party': ['party', 'cocktail', 'evening', 'glamour', 'glam', 'night'],
        'engagement': ['engagement', 'ring ceremony', 'roka', 'sangeet', 'mehndi function']
      };

      return styleFilters.some(styleId => {
        const keywords = styleKeywords[styleId] || [styleId];
        return keywords.some(keyword => searchString.includes(keyword));
      });
    });
  };

  // Separate filter states for each vendor category
  const [photographyStyle, setPhotographyStyle] = useState([]);
  const [mehndiStyle, setMehndiStyle] = useState([]);
  const [makeupStyle, setMakeupStyle] = useState([]);
  const [decorStyle, setDecorStyle] = useState([]);
  const [djStyle, setDjStyle] = useState([]);

  // Toggle style filter for a specific vendor category
  const toggleStyleFilter = (setFilter, currentFilters, styleId) => {
    if (currentFilters.includes(styleId)) {
      setFilter(currentFilters.filter(s => s !== styleId));
    } else {
      setFilter([...currentFilters, styleId]);
    }
  };

  // Handler functions for each vendor category
  const handlePhotographyStyleChange = (styleId) => {
    toggleStyleFilter(setPhotographyStyle, photographyStyle, styleId);
  };

  const handleMehndiStyleChange = (styleId) => {
    toggleStyleFilter(setMehndiStyle, mehndiStyle, styleId);
  };

  const handleMakeupStyleChange = (styleId) => {
    toggleStyleFilter(setMakeupStyle, makeupStyle, styleId);
  };
  // ========== END CATEGORY FILTER STATES ==========

  useEffect(() => {
    const fetchVenues = async () => {
      try {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/`);
        const data = response.data.venues || response.data;
        setVenues(data);
        setLoading(false);
        // Fetch reviews for each venue
        data.forEach(venue => {
          if (venue._id) {
            fetchVenueReviews(venue._id);
          }
        });
      } catch (err) {
        console.error("Error fetching venues:", err);
        setError("Failed to load venues");
        setLoading(false);
      }
    };
    const fetchVenueReviews = async (venueId) => {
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
        setReviews(prev => ({
          ...prev,
          [venueId]: {
            averageRating,
            count: reviewsData.length,
          },
        }));
      } catch (error) {
        // Silently handle errors for reviews
      }
    };

    const fetchVendors = async () => {
      try {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/`);
        const data = response.data.vendors || response.data;
        console.log('Fetched vendors:', data);
        console.log('Total vendors:', data.length);
        console.log('Vendor categories:', [...new Set(data.map(v => v.category))]);
        setVendors(data);
        setVendorsLoading(false);
      } catch (err) {
        console.error("Error fetching vendors:", err);
        setVendorsError("Failed to load vendors");
        setVendorsLoading(false);
      }
    };

    fetchVenues();
    fetchVendors();
  }, []);

  // Extract city names from venue locations
  // Locations come in format like "Dighe, Navi Mumbai..." or "Dadar" or "Mulund, Mumbai..."
  // We want to extract the city part (e.g., "Navi Mumbai", "Mumbai", "Dadar")
  const extractCity = (location) => {
    if (!location) return '';
    // Ensure location is a string
    const locationStr = typeof location === 'string' ? location : String(location);
    // Remove trailing "..." if present
    const cleaned = locationStr.replace(/\.\.\.$/g, '').trim();
    // Split by comma and get the last part (usually the city)
    const parts = cleaned.split(',').map(p => p.trim());
    if (parts.length >= 2) {
      // Return the second-to-last or last part depending on structure
      // For "Dighe, Navi Mumbai..." -> "Navi Mumbai"
      // For "Mulund, Mumbai..." -> "Mumbai"
      return parts[parts.length - 1];
    }
    // If no comma, return as is (e.g., "Dadar")
    return cleaned;
  };

  const uniqueLocations = [...new Set(venues.map(v => extractCity(v.location)))].filter(Boolean).sort();

  // Helper function to parse price from strings like "₹15,000" and handle numbers
  const parsePrice = (price) => {
    if (price == null) return 0;
    if (typeof price === 'number' && isFinite(price)) return price;
    if (typeof price !== 'string') return 0;
    const numericString = price.replace(/[^0-9]/g, '');
    return parseInt(numericString) || 0;
  };


  // Comparable price for filtering vendors by budget; returns Infinity if unknown
  const getFilterPrice = (vendor) => {
    if (!vendor) return Number.POSITIVE_INFINITY;
    if (typeof vendor.price === 'number' && isFinite(vendor.price)) return vendor.price;
    if (vendor.pricing && vendor.pricing.price != null) {
      const p = vendor.pricing.price;
      if (typeof p === 'number' && isFinite(p)) return p;
      const parsed = parsePrice(p);
      return parsed > 0 ? parsed : Number.POSITIVE_INFINITY;
    }
    if (typeof vendor.startingPrice === 'number' && isFinite(vendor.startingPrice)) return vendor.startingPrice;
    if (typeof vendor.basePrice === 'number' && isFinite(vendor.basePrice)) return vendor.basePrice;
    if (typeof vendor.cost === 'number' && isFinite(vendor.cost)) return vendor.cost;
    if (typeof vendor.rate === 'number' && isFinite(vendor.rate)) return vendor.rate;
    if (Array.isArray(vendor.packages)) {
      const prices = vendor.packages
        .map(p => (typeof p?.price === 'number' ? p.price : parsePrice(p?.price)))
        .filter(n => typeof n === 'number' && isFinite(n) && n > 0);
      if (prices.length > 0) return Math.min(...prices);
    }
    return Number.POSITIVE_INFINITY;
  };

  const getVendorPrice = (vendor) => {
    if (!vendor) return 0;

    // Direct numeric price fields
    if (typeof vendor === 'number') return vendor;
    if (typeof vendor.price === 'number') return vendor.price;
    if (vendor.cost && typeof vendor.cost === 'number') return vendor.cost;

    const numericCandidates = [
      vendor.startingPrice,
      vendor.minPrice,
      vendor.maxPrice,
      vendor.packagePrice,
      vendor.averageCost,
      vendor.pricing?.amount,
      vendor.pricing?.startingPrice,
    ];
    for (const candidate of numericCandidates) {
      if (typeof candidate === 'number') return candidate;
    }

    const stringCandidates = [
      vendor.pricing?.price,
      vendor.pricing?.startingPrice,
      vendor.price,
      vendor.priceRange,
      vendor.startingPrice,
      vendor.packagePrice,
      vendor.averageCost,
      vendor.minPrice,
      vendor.maxPrice,
    ];

    for (const candidate of stringCandidates) {
      if (typeof candidate === 'string') {
        const parsed = parsePrice(candidate);
        if (parsed) return parsed;
      }
    }

    return 0;
  };

  const getVendorName = (vendor) => {
    if (!vendor) return '';
    return (
      vendor.name ||
      vendor.businessName ||
      vendor.title ||
      vendor.vendorName ||
      'Selected Vendor'
    );
  };

  /* =========================
     30% OFFER - HELPER
     ========================= */
  const getDiscountedDisplay = (price) => {
    const numeric = Number(price);
    if (!numeric || isNaN(numeric)) return null;

    return {
      original: Math.round(numeric / 0.7), // 30% OFF illusion
      discounted: numeric
    };
  };

  // Helper function to render vendor cards matching marketplace format
  const renderVendorCard = (vendor, selectedKey, onSelect, label = 'Select Vendor') => {
    const selectedVendorKey = packageData[selectedKey]?._id || packageData[selectedKey]?.id;
    const vendorKey = vendor._id || vendor.id;
    const isSelected = Boolean(selectedVendorKey && vendorKey && selectedVendorKey === vendorKey);
    // 🛡️ Safe Rating Parsing (Handle string "4.5" from backend)
    const rawRating = vendor.rating || vendor.averageRating || 0;
    const rating = Number(rawRating) || 0; // Convert to number, default to 0 if NaN

    const rawReviewCount = vendor.reviews || vendor.totalReviews || 0;
    let reviewCount = 0;
    if (Array.isArray(rawReviewCount)) {
      reviewCount = rawReviewCount.length;
    } else {
      reviewCount = Number(rawReviewCount) || 0;
    }

    const vendorName = typeof vendor.name === 'string' ? vendor.name : 'Vendor Name';
    const vendorLocation = typeof vendor.location === 'string' ? vendor.location : 'Location';

    return (
      <div
        key={vendorKey}
        onClick={() => onSelect(vendor)}
        className={`group bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer border ${isSelected ? 'border-[#0B71B9] ring-2 ring-blue-200' : 'border-blue-100 hover:border-blue-300'} transform hover:-translate-y-1`}
      >
        <div className="relative overflow-hidden h-64">
          {getVendorImageUrl(vendor) ? (
            <img
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              src={getVendorImageUrl(vendor)}
              alt={vendorName}
              onError={e => { e.target.style.display = 'none'; }}
              loading="lazy"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-70"></div>
          {/* Verified Badge */}
          {(vendor.verified || vendor.status === 'approved') && (
            <div className="absolute top-3 right-3 bg-gradient-to-r from-green-500 to-emerald-500 px-3 py-1.5 rounded-full shadow-xl flex items-center gap-1.5 z-10 backdrop-blur-sm border border-white/20">
              <FaCheckCircle className="text-white text-xs" />
              <span className="text-xs font-bold text-white">Verified</span>
            </div>
          )}
          {isSelected && (
            <div className="absolute top-3 left-3 bg-[#0B71B9] text-white px-3 py-1.5 rounded-full shadow-md z-10 flex items-center gap-1.5">
              <FiCheck className="w-4 h-4" />
              <span className="text-xs font-semibold">Selected</span>
            </div>
          )}
          <div className="absolute bottom-3 left-3 bg-white/90 text-[#0B71B9] px-3 py-1.5 rounded-full text-xs font-medium shadow-md z-10 flex items-center gap-1.5">
            <FaMapMarkerAlt className="text-[#0B71B9]" />
            {vendorLocation}
          </div>
          <h5 className="absolute bottom-12 left-3 text-white text-xl font-bold z-10 drop-shadow-md">
            {vendorName}
          </h5>
        </div>
        <div className="p-5">
          <div className="flex items-center gap-1.5 text-sm mb-3">
            {Array(5).fill(0).map((_, i) => (
              <FaStar
                key={i}
                className={`w-4 h-4 ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}
              />
            ))}
            <span className="font-medium text-gray-700">
              {rating} ({reviewCount} reviews)
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {Array.isArray(vendor.services) && vendor.services.slice(0, 3).map((service, index) => (
              <span key={index} className="bg-blue-100 text-[#0B71B9] text-xs font-medium px-3 py-1.5 rounded-full">
                {typeof service === 'string' ? service : 'Service'}
              </span>
            ))}
            {Array.isArray(vendor.services) && vendor.services.length > 3 && (
              <span className="bg-blue-100 text-[#0B71B9] text-xs font-medium px-3 py-1.5 rounded-full">
                +{vendor.services.length - 3} more
              </span>
            )}
          </div>
          <div className="bg-blue-100 text-[#0B71B9] px-4 py-3 rounded-lg mb-4">
            <span className="block text-sm font-medium mb-1">Starting from:</span>

            {(() => {
              const price = getVendorPrice(vendor);
              if (!price) {
                return <span className="text-base font-semibold">Contact for pricing</span>;
              }

              const display = getDiscountedDisplay(price);

              return display ? (
                <>
                  <p className="text-xs text-gray-400 line-through">
                    ₹{display.original.toLocaleString()}
                  </p>
                  <p className="text-lg font-bold text-[#0B71B9]">
                    ₹{display.discounted.toLocaleString()}
                  </p>
                  <span className="inline-block mt-1 text-[10px] bg-blue-200 text-[#001B44] px-2 py-0.5 rounded-full font-semibold">
                    30% OFF
                  </span>
                </>
              ) : (
                <span className="text-lg font-bold text-[#0B71B9]">₹{price.toLocaleString()}</span>
              );
            })()}
          </div>

          <div className="pt-3 border-t border-blue-100 flex items-center justify-between gap-3">
            <button className={`flex-1 text-white py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg ${isSelected ? 'bg-green-500 hover:bg-green-600' : 'bg-[#0B71B9] hover:bg-[#001B44]'
              }`} onClick={(e) => { e.stopPropagation(); onSelect(vendor); }}>
              {isSelected ? 'Selected' : label}
            </button>
            <button
              className="px-4 py-3 border-2 border-[#0B71B9] text-[#0B71B9] rounded-lg font-medium hover:bg-blue-50/50"
              onClick={(e) => { e.stopPropagation(); goToVendorDetails(vendor); }}
            >
              View Details
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Determine vendor category for routing (normalize common aliases)
  const getVendorCategory = (vendor) => {
    const raw = vendor?.category || vendor?.type || '';
    const normalized = String(raw).toLowerCase();
    const map = {
      caterer: 'catering',
      catering: 'catering',
      decor: 'decor',
      decorator: 'decor',
      photography: 'photography',
      photographer: 'photography',
      mehndi: 'mehndi',
      mehndiartist: 'mehndi',
      makeup: 'makeup',
      makeupartist: 'makeup',
      dj: 'dj',
      band: 'bands',
      bands: 'bands',
      artist: 'artists',
      artists: 'artists',
      invites: 'invites',
      gifts: 'invites',
      fashion: 'fashion',
      entertainer: 'entertainer'
    };
    return map[normalized] || normalized;
  };

  // Navigate to vendor details page
  const goToVendorDetails = (vendor) => {
    if (!vendor) return;

    // 🔹 Save current state before navigating
    localStorage.setItem(
      CUSTOM_PACKAGE_STORAGE_KEY,
      JSON.stringify({
        currentStep,
        packageData,
      })
    );

    const id = vendor._id || vendor.id;
    const category = getVendorCategory(vendor);
    if (id && category) navigate(`/vendors/${category}/${id}`);
  };

  // Navigate to venue details page
  const goToVenueDetails = (venue) => {
    // 🔹 Save current state before navigating
    localStorage.setItem(
      CUSTOM_PACKAGE_STORAGE_KEY,
      JSON.stringify({
        currentStep,
        packageData,
      })
    );

    const id = venue?._id || venue?.id;
    if (id) navigate(`/event-venue/${id}`);
  };

  const handleCustomRequestSubmit = async (e) => {
    e.preventDefault();
    if (!customRequestForm.requirements) {
      toast.error("Please provide your requirements");
      return;
    }

    try {
      setSubmittingCustomRequest(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/custom-package-request`,
        {
          userId: user?._id || user?.id || null,
          name: user?.name || user?.fullName || "User",
          phone: packageData.clientPhone || user?.phone || "0000000000",
          email: user?.email || "",
          eventType: customRequestForm.eventType || packageData.eventType,
          eventDate: customRequestForm.eventDate || packageData.eventDate,
          guestCount: parseInt(customRequestForm.guestCount) || packageData.guestCount,
          budget: customRequestForm.budget,
          requirements: customRequestForm.requirements
        }
      );

      if (response.data.success) {
        toast.success("Detailed custom requirement submitted! Our team will contact you.");
        setShowCustomRequestModal(false);
        setCustomRequestForm({
          eventType: '',
          eventDate: '',
          guestCount: '',
          budget: '',
          requirements: ''
        });
      }
    } catch (error) {
      console.error("Error submitting custom request:", error);
      toast.error("Failed to submit requirements. Please try again.");
    } finally {
      setSubmittingCustomRequest(false);
    }
  };

  const handleVendorRequestSubmit = async (e) => {
    e.preventDefault();
    if (!vendorRequestForm.phone || !vendorRequestForm.requirements || vendorRequestForm.cities.length === 0) {
      toast.error("Please fill in phone, requirements and select at least one city");
      return;
    }

    try {
      setSubmittingCustomRequest(true);
      const payload = {
        name: vendorRequestForm.name || user?.name || user?.fullName || "User",
        phone: vendorRequestForm.phone,
        email: vendorRequestForm.email || user?.email || "",
        eventType: vendorRequestForm.category.charAt(0).toUpperCase() + vendorRequestForm.category.slice(1),
        eventDate: vendorRequestForm.date || packageData.eventDate,
        guestCount: packageData.guestCount,
        budget: vendorRequestForm.budget || "Not specified",
        cities: vendorRequestForm.cities,
        requirements: vendorRequestForm.requirements,
        userId: user?._id || user?.id || null
      };

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/custom-package-request`,
        payload
      );

      if (response.data.success) {
        toast.success(`${vendorRequestForm.category.charAt(0).toUpperCase() + vendorRequestForm.category.slice(1)} request submitted successfully!`);
        setShowVendorRequestModal(false);
        setVendorRequestForm({
          name: '',
          phone: '',
          email: '',
          category: '',
          cities: [],
          date: '',
          requirements: ''
        });
      }
    } catch (error) {
      console.error("Error submitting vendor request:", error);
      toast.error("Failed to submit request. Please try again.");
    } finally {
      setSubmittingCustomRequest(false);
    }
  };

  const openVendorRequestModal = (category) => {
    setVendorRequestForm({
      name: user?.name || user?.fullName || '',
      phone: packageData.clientPhone || user?.phone || '',
      email: user?.email || '',
      category: category,
      cities: [],
      date: packageData.eventDate || '',
      requirements: ''
    });
    setShowVendorRequestModal(true);
  };

  // Navigate to marketplace category page
  const goToVendorCategoryPage = (category) => {
    if (!category) return;
    navigate(`/vendors/${category}`);
  };

  const formatCurrency = (value) => `₹${(value || 0).toLocaleString()}`;

  // Budget dropdown options (max thresholds)
  const BUDGET_MAX_OPTIONS = [
    { label: 'Any Budget', value: '' },
    { label: 'Up to ₹50,000', value: 50000 },
    { label: 'Up to ₹1,00,000', value: 100000 },
    { label: 'Up to ₹2,00,000', value: 200000 },
    { label: 'Up to ₹5,00,000', value: 500000 },
  ];

  const formatBudgetMaxLabel = (val) => {
    if (!val) return 'Any Budget';
    const num = typeof val === 'number' ? val : parseInt(val);
    return `Up to ₹${(num || 0).toLocaleString()}`;
  };


  // State for all selections
  const [packageData, setPackageData] = useState({
    // Step 1: Event Basics
    eventName: '',
    eventType: '',
    customEventType: '',
    serviceRequirement: 'both',
    venueDetails: '',

    eventDate: '',
    startTime: '',
    endTime: '',
    location: '',
    locality: '',
    clientPhone: '',
    guestCount: 100,

    // Step 2: Vendor Services
    venueBudget: '',
    cateringBudget: '',
    decorBudget: '',
    photographyBudget: '',
    mehndiBudget: '',
    makeupBudget: '',
    djBudget: '',
    artistBudget: '',

    // Venue
    selectedVenue: null,

    // Photography
    selectedPhotographer: null,
    photographyPackage: null,
    photographyAddOns: [],

    // Mehndi Artist
    selectedMehndiArtist: null,

    // Makeup Artist
    selectedMakeupArtist: null,

    // Catering
    selectedCaterer: null,
    menuType: '',
    cuisineType: '',
    numberOfPlates: 100,
    cateringAddOns: [],

    // DJs
    selectedDJ: null,

    // Artist Section
    artistType: [],
    selectedAnchor: null,
    selectedChoreographer: null,
    selectedMusicBand: null,

    // Decor
    selectedDecorator: null,
    decorStyle: null,
    decorElements: {
      backdrop: null,
      entrance: null,
      centerpieces: null,
      lighting: [],
      photoBooth: null,
    },

    // Other Services (Task 3)
    otherServices: [],
    otherServiceInput: '',

    // Coordination Step (Task 5)
    coordinationType: '',
    termsAccepted: false,
  });

  // T&C collapsible state (Task 5)
  const [showTerms, setShowTerms] = useState(false);
  // 🔹 Restore saved custom package from localStorage (SAFE)
  useEffect(() => {
    const saved = localStorage.getItem(CUSTOM_PACKAGE_STORAGE_KEY);
    if (!saved) return;

    try {
      const parsed = JSON.parse(saved);

      if (parsed.packageData) {
        setPackageData(prev => ({ ...prev, ...parsed.packageData }));
      }

      if (parsed.currentStep) {
        setCurrentStep(parsed.currentStep);
      }
    } catch (err) {
      console.error("Failed to restore custom package from localStorage", err);
    }
  }, []);

  // --- Calculations ---
  const hasVenuePlatePricing = () => {
    const v = packageData.selectedVenue;
    if (!v) return false;
    const veg = v.price?.veg;
    const nonVeg = v.price?.nonVeg;
    return (veg && veg !== 'NA') || (nonVeg && nonVeg !== 'NA');
  };

  const toNumber = (raw) => {
    return typeof raw === 'number' ? raw : parseInt(String(raw).replace(/[^0-9]/g, '')) || 0;
  };

  const getVenueCost = () => {
    const v = packageData.selectedVenue;
    if (!v) return 0;
    const rent = toNumber(v.rentPrice);
    if (hasVenuePlatePricing()) {
      const cuisine = packageData.cuisineType === 'nonveg' ? 'nonveg' : 'veg';
      const perPlateRaw = cuisine === 'nonveg' ? (v.price?.nonVeg) : (v.price?.veg || v.price);
      const perPlate = toNumber(perPlateRaw);
      const plates = packageData.numberOfPlates || packageData.guestCount || 0;
      return rent + (perPlate * plates);
    }
    const base = toNumber(v.price?.veg || v.price);
    return rent ? rent + base : base;
  };

  const calculateTotal = () => {
    let total = 0;

    // Venue
    if (packageData.selectedVenue) {
      total += getVenueCost();
    }

    // Catering
    if (packageData.cuisineType && !hasVenuePlatePricing()) {
      const cuisine = CATERING_OPTIONS.cuisineTypes.find(c => c.id === packageData.cuisineType);
      if (cuisine) total += cuisine.pricePerPlate * packageData.numberOfPlates;
    }
    packageData.cateringAddOns.forEach(id => {
      const addon = CATERING_OPTIONS.addOns.find(a => a.id === id);
      if (addon) total += addon.price;
    });

    // Décor
    if (packageData.decorStyle) total += packageData.decorStyle.price;
    Object.entries(packageData.decorElements).forEach(([key, val]) => {
      if (key === 'lighting' && Array.isArray(val)) {
        val.forEach(lId => {
          const item = DECOR_ELEMENTS.lighting.find(l => l.id === lId);
          if (item) total += item.price;
        });
      } else if (val) {
        const item = DECOR_ELEMENTS[key]?.find(i => i.id === val);
        if (item) total += item.price;
      }
    });

    // Photography
    if (packageData.photographyPackage) total += packageData.photographyPackage.price;
    packageData.photographyAddOns.forEach(id => {
      const addon = PHOTOGRAPHY_ADDONS.find(a => a.id === id);
      if (addon) total += addon.price;
    });

    // // Entertainment
    // packageData.entertainment.forEach(id => {
    //   const item = ENTERTAINMENT_OPTIONS.find(e => e.id === id);
    //   if (item) total += item.price;
    // });

    // Vendor selections (non-venue)
    const vendorSelections = [
      packageData.selectedCaterer,
      packageData.selectedDecorator,
      packageData.selectedPhotographer,
      packageData.selectedDJ,
      packageData.selectedMehndiArtist,
      packageData.selectedMakeupArtist,
      packageData.selectedAnchor,
      packageData.selectedChoreographer,
      packageData.selectedMusicBand,
    ];

    vendorSelections.forEach(vendor => {
      total += getVendorPrice(vendor);
    });

    return total;
  };

  const isEventBasicsValid = () => {
    const e = {};
    if (!packageData.eventName || String(packageData.eventName).trim() === '') e.eventName = 'Required';
    if (!packageData.eventType) e.eventType = 'Required';
    if (packageData.eventType === 'Other' && (!packageData.customEventType || packageData.customEventType.trim() === '')) e.customEventType = 'Please specify your event type';
    if (!packageData.eventDate) e.eventDate = 'Required';
    if (!packageData.location) e.location = 'Required';
    if (!packageData.guestCount || Number(packageData.guestCount) <= 0) e.guestCount = 'Enter guests';
    if (!packageData.clientPhone || String(packageData.clientPhone).trim() === '') e.clientPhone = 'Required';
    if (packageData.serviceRequirement === 'vendors' && (!packageData.venueDetails || packageData.venueDetails.trim() === '')) {
      e.venueDetails = 'Venue details are required when choosing Vendors Only';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const isVendorServicesValid = () => {
    const e = {};
    if (packageData.otherServiceInput && packageData.otherServiceInput.trim() !== '') {
      e.otherServiceInput = 'Please add or clear the service before proceeding';
    }
    setErrors(prev => ({ ...prev, ...e }));
    return Object.keys(e).length === 0;
  };

  const isCoordinationValid = () => {
    const e = {};
    if (!packageData.coordinationType) e.coordinationType = 'Please select a coordination option';
    if (!packageData.termsAccepted) e.termsAccepted = 'You must accept the Terms and Conditions';
    setErrors(prev => ({ ...prev, ...e }));
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (currentStep === 1 && !isEventBasicsValid()) return;
    if (currentStep === 2 && !isVendorServicesValid()) return;
    if (currentStep === 3 && !isCoordinationValid()) return;

    const nextStep = currentStep < 5 ? currentStep + 1 : currentStep;

    localStorage.setItem(
      CUSTOM_PACKAGE_STORAGE_KEY,
      JSON.stringify({
        currentStep: nextStep,
        packageData,
      })
    );

    if (currentStep < 5) setCurrentStep(nextStep);
  };


  const navigateBackSmart = () => {
    const from = location.state?.from;
    if (from) {
      navigate(from);
      return;
    }
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate('/pricingplans');
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      navigateBackSmart();
    }
  };

  const handlePayment = async () => {
    if (!user) {
      alert('Please login to proceed with booking.');
      navigate('/userlogin', { state: { from: location } });
      return;
    }

    if (!packageData.eventDate) {
      alert('Please select an event date before booking.');
      return;
    }

    const eventDate = new Date(packageData.eventDate);
    if (Number.isNaN(eventDate.getTime())) {
      alert('Invalid event date. Please pick a valid date.');
      return;
    }
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const eventDay = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate());
    const diffDays = (eventDay - startOfToday) / (1000 * 60 * 60 * 24);
    if (diffDays < MIN_ADVANCE_DAYS) {
      alert(`Bookings must be made at least ${MIN_ADVANCE_DAYS} days before the event date.`);
      return;
    }

    // Reverted to original flow as requested
    localStorage.removeItem(CUSTOM_PACKAGE_STORAGE_KEY);
    navigate('/booking-confirmation', { state: { packageData, total: calculateTotal() } });
    return;

    // 🔹 BYPASS RAZORPAY (Disabled)
    try {
      const totalAmount = calculateTotal();

      // Prepare unified booking data
      const bookingData = {
        userId: user._id,
        name: user.name || user.username || user.fullName || packageData.eventName,
        email: user.email,
        phone: packageData.clientPhone || user.phoneNumber || '0000000000',
        bookingType: 'custom_package',
        city: packageData.location,
        locality: packageData.locality,
        eventType: packageData.eventType === 'Other' ? packageData.customEventType : packageData.eventType,
        selectedServices: [
          packageData.selectedVenue?.name,
          packageData.selectedPhotographer?.name,
          packageData.selectedCaterer?.name,
          packageData.selectedDecorator?.name,
          packageData.selectedDJ?.name,
          packageData.selectedMehndiArtist?.name,
          packageData.selectedMakeupArtist?.name,
          packageData.selectedAnchor?.name,
          packageData.selectedChoreographer?.name,
          packageData.selectedMusicBand?.name,
          ...packageData.otherServices
        ].filter(Boolean),
        otherService: packageData.otherServices.join(', '),
        dreamEventsCoordination: packageData.coordinationType === 'full_management',
        price: totalAmount.toString(),
        notes: `Guest Count: ${packageData.guestCount}, Event Date: ${packageData.eventDate}`,
        serviceDetails: {
          packageData,
          venueName: packageData.selectedVenue?.name,
          vendors: {
            photographer: packageData.selectedPhotographer?.name,
            caterer: packageData.selectedCaterer?.name,
            decorator: packageData.selectedDecorator?.name,
            dj: packageData.selectedDJ?.name,
            mehndi: packageData.selectedMehndiArtist?.name,
            makeup: packageData.selectedMakeupArtist?.name,
            anchor: packageData.selectedAnchor?.name,
            choreographer: packageData.selectedChoreographer?.name,
            musicBand: packageData.selectedMusicBand?.name,
          }
        },
        status: 'pending'
      };

      console.log('Submitting unified booking:', bookingData);

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/bookings/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(bookingData),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        localStorage.removeItem(CUSTOM_PACKAGE_STORAGE_KEY);
        alert('✅ Booking request submitted successfully! Our team will contact you soon.');
        navigate('/user-dashboard', {
          state: {
            bookingSuccess: true,
            bookingId: result.booking._id
          }
        });
      } else {
        throw new Error(result.message || 'Failed to submit booking');
      }
    } catch (error) {
      console.error('Error submitting booking:', error);
      alert('❌ Failed to submit booking: ' + error.message);
    }
  };

  // --- Render Helpers ---

  const renderStepIndicator = () => (
    <div className="flex justify-center items-center mb-8 w-full px-1 max-w-full overflow-hidden">
      {[
        { num: 1, label: 'Event Basics' },
        { num: 2, label: 'Vendor Services' },
        { num: 3, label: 'Coordination' },
        { num: 4, label: 'Review' },
        { num: 5, label: 'Payment' },
      ].map((step, index) => (
        <div key={step.num} className="flex items-center">
          <div className={`flex flex-col items-center z-10 ${currentStep >= step.num ? 'text-[#0B71B9]' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center font-bold border-2 transition-all text-sm md:text-base shadow-sm ${currentStep >= step.num ? 'bg-[#0B71B9] text-white border-[#0B71B9]' : 'bg-white border-gray-300'
              }`}>
              {step.num}
            </div>
            <span className="text-[10px] md:text-xs mt-1 font-medium text-center whitespace-nowrap min-w-[60px] md:min-w-0">{step.label}</span>
          </div>
          {index < 4 && (
            <div className={`h-0.5 md:h-1 w-4 sm:w-8 md:w-12 mx-0.5 md:mx-2 rounded transition-all duration-300 ${currentStep > step.num ? 'bg-[#0B71B9]' : 'bg-gray-200'}`} />
          )}
        </div>
      ))}
    </div>
  );

  // --- Step 1: Event Basics ---
  const renderEventBasics = () => (
    <div className="space-y-6 animate-fadeIn">
      <h2 className="text-2xl font-bold text-black mb-4">Tell us about your event</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-black mb-2">Event Name</label>
          <input
            type="text"
            placeholder="e.g. Rahul's Wedding"
            value={packageData.eventName}
            onChange={(e) => setPackageData({ ...packageData, eventName: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] text-black placeholder-gray-500"
          />
          {errors.eventName && (<p className="text-xs text-red-500 mt-1">{errors.eventName}</p>)}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Event Type</label>
          <select
            value={packageData.eventType}
            onChange={(e) => setPackageData({ ...packageData, eventType: e.target.value, customEventType: e.target.value !== 'Other' ? '' : packageData.customEventType })}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:border-[#001B44] focus:ring-1 focus:ring-[#001B44] outline-none text-black"
          >
            <option value="">Select Event Type</option>
            {['Birthday', 'Wedding', 'Corporate Event', 'Anniversary', 'Engagement', 'Baby Shower', 'House Party', 'Festival Celebration', 'Concert', 'Conference', 'Other'].map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          {errors.eventType && (<p className="text-red-500 text-xs mt-1">{errors.eventType}</p>)}
          {packageData.eventType === 'Other' && (
            <div className="mt-3">
              <input
                type="text"
                placeholder="Please specify your event type"
                value={packageData.customEventType}
                onChange={(e) => setPackageData({ ...packageData, customEventType: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:border-[#001B44] focus:ring-1 focus:ring-[#001B44] outline-none text-black placeholder-gray-500"
              />
              {errors.customEventType && (<p className="text-red-500 text-xs mt-1">{errors.customEventType}</p>)}
            </div>
          )}
        </div>

        {/* New Service Requirement Selection */}
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-black mb-2">What services do you need?</label>
          <div className="flex gap-4">
            <label className={`flex-1 p-4 border rounded-lg cursor-pointer transition-all ${packageData.serviceRequirement === 'both' ? 'border-[#0B71B9] bg-blue-50/50' : 'border-gray-200'}`}>
              <input
                type="radio"
                name="serviceRequirement"
                value="both"
                checked={packageData.serviceRequirement === 'both'}
                onChange={() => setPackageData({ ...packageData, serviceRequirement: 'both' })}
                className="hidden"
              />
              <div className="font-semibold text-black">Venue & Vendors</div>
              <div className="text-sm text-gray-600">I need both a venue and services</div>
            </label>
            <label className={`flex-1 p-4 border rounded-lg cursor-pointer transition-all ${packageData.serviceRequirement === 'vendors' ? 'border-[#0B71B9] bg-blue-50/50' : 'border-gray-200'}`}>
              <input
                type="radio"
                name="serviceRequirement"
                value="vendors"
                checked={packageData.serviceRequirement === 'vendors'}
                onChange={() => setPackageData({ ...packageData, serviceRequirement: 'vendors' })}
                className="hidden"
              />
              <div className="font-semibold text-black">Vendors Only</div>
              <div className="text-sm text-gray-600">I already have a venue, I just need services</div>
            </label>
          </div>
        </div>

        {/* Conditionally show Venue Details form if Vendors Only is selected */}
        {packageData.serviceRequirement === 'vendors' && (
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-black mb-2">Existing Venue Details</label>
            <textarea
              placeholder="Please enter the name and address of your venue..."
              value={packageData.venueDetails}
              onChange={(e) => setPackageData({ ...packageData, venueDetails: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] text-black placeholder-gray-500 min-h-[100px]"
            />
            {errors.venueDetails && (<p className="text-xs text-red-500 mt-1">{errors.venueDetails}</p>)}
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-black mb-2">Event Date</label>
          <input
            type="date"
            value={packageData.eventDate}
            min={minBookingDate}
            onChange={(e) => setPackageData({ ...packageData, eventDate: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] text-black"
          />
          <p className="text-xs text-gray-500 mt-1">
            Bookings must be scheduled at least {MIN_ADVANCE_DAYS} days in advance.
          </p>
          {errors.eventDate && (<p className="text-xs text-red-500 mt-1">{errors.eventDate}</p>)}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Start Time */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-black">Start Time</label>
            <div className="flex gap-2">
              <select
                value={to12HourDisplay(packageData.startTime).time}
                onChange={(e) => {
                  const current = to12HourDisplay(packageData.startTime);
                  const newTime = to24HourFromDisplay(e.target.value, current.period);
                  setPackageData({ ...packageData, startTime: newTime });
                }}
                className="flex-[2] p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] text-black bg-white"
              >
                <option value="">Select Time</option>
                {timeOptions.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
              <select
                value={to12HourDisplay(packageData.startTime).period}
                onChange={(e) => {
                  const current = to12HourDisplay(packageData.startTime);
                  const newTime = to24HourFromDisplay(current.time, e.target.value);
                  setPackageData({ ...packageData, startTime: newTime });
                }}
                className="flex-[1] p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] text-black bg-white"
              >
                {periods.map(period => (
                  <option key={period} value={period}>{period}</option>
                ))}
              </select>
            </div>
          </div>
          {/* End Time */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-black">End Time</label>
            <div className="flex gap-2">
              <select
                value={to12HourDisplay(packageData.endTime).time}
                onChange={(e) => {
                  const current = to12HourDisplay(packageData.endTime);
                  const newTime = to24HourFromDisplay(e.target.value, current.period);
                  setPackageData({ ...packageData, endTime: newTime });
                }}
                className="flex-[2] p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] text-black bg-white"
              >
                <option value="">Select Time</option>
                {timeOptions.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
              <select
                value={to12HourDisplay(packageData.endTime).period}
                onChange={(e) => {
                  const current = to12HourDisplay(packageData.endTime);
                  const newTime = to24HourFromDisplay(current.time, e.target.value);
                  setPackageData({ ...packageData, endTime: newTime });
                }}
                className="flex-[1] p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] text-black bg-white"
              >
                {periods.map(period => (
                  <option key={period} value={period}>{period}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">City/Area</label>

          <select
            value={packageData.location}
            onChange={(e) => setPackageData({ ...packageData, location: e.target.value, locality: '' })}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:border-[#001B44] focus:ring-1 focus:ring-[#001B44] outline-none text-black"
          >
            <option value="">Select Location</option>
            {[
              "Mumbai", "Navi Mumbai", "Thane", "Pune", "Nashik", "Kalyan",
              "Delhi", "New Delhi", "Noida", "Greater Noida", "Gurgaon", "Gurugram", "Faridabad",
              "Bangalore", "Bengaluru", "Hyderabad", "Chennai", "Kolkata",
              "Ahmedabad", "Surat", "Vadodara", "Rajkot",
              "Jaipur", "Jodhpur", "Udaipur", "Kota",
              "Lucknow", "Kanpur", "Agra", "Varanasi", "Allahabad", "Prayagraj",
              "Bhopal", "Indore", "Gwalior",
              "Chandigarh", "Ludhiana", "Amritsar",
              "Patna", "Ranchi", "Bhubaneswar",
              "Kochi", "Thiruvananthapuram",
              "Coimbatore", "Madurai",
              "Visakhapatnam", "Vijayawada",
              "Goa", "Panaji",
              "Mysuru", "Mysore",
              "Raipur",
            ].map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
          {errors.location && (<p className="text-red-500 text-xs mt-1">{errors.location}</p>)}
        </div>

        {packageData.location && (
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Locality</label>
            <select
              value={packageData.locality}
              onChange={(e) => setPackageData({ ...packageData, locality: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:border-[#001B44] focus:ring-1 focus:ring-[#001B44] outline-none text-black"
            >
              <option value="">Select Locality</option>
              {(LOCALITY_PROXIMITY[packageData.location] || []).length > 0
                ? (LOCALITY_PROXIMITY[packageData.location] || []).map(loc => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))
                : (<option value="" disabled>No localities available</option>)
              }
            </select>
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-black mb-2">Guest Count</label>
          <input
            type="number"
            min="1"
            value={packageData.guestCount}
            onChange={(e) => setPackageData({ ...packageData, guestCount: parseInt(e.target.value) || 0, numberOfPlates: parseInt(e.target.value) || 0 })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] text-black placeholder-gray-500"
          />
          {errors.guestCount && (<p className="text-xs text-red-500 mt-1">{errors.guestCount}</p>)}
        </div>

        <div>
          <label className="block text-sm font-semibold text-black mb-2">Phone Number</label>
          <input
            type="text"
            inputMode="tel"
            placeholder="Enter 10-digit number"
            maxLength={10}
            value={packageData.clientPhone}
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9]/g, '');
              setPackageData({ ...packageData, clientPhone: val });
            }}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] text-black placeholder-gray-500"
          />
          {errors.clientPhone && (<p className="text-xs text-red-500 mt-1">{errors.clientPhone}</p>)}
        </div>
      </div>
    </div>
  );

  // --- Step 2: Vendor Services ---
  const renderVendorServices = () => {
    let tabs = [
      { id: 'venue', label: 'Venue', icon: <FiMapPin /> },
      { id: 'photography', label: 'Photography', icon: <FiCamera /> },
      { id: 'artist', label: 'Artist', icon: <FiUser /> }, // New Artist tab
      { id: 'mehndi', label: 'Mehndi Artist', icon: '🎨' },
      { id: 'makeup', label: 'Makeup Artist', icon: '💄' },
      { id: 'catering', label: 'Caterers', icon: '🍽️' },
      { id: 'dj', label: 'DJs', icon: '🎵' },
      { id: 'decor', label: 'Decorators', icon: '✨' },
    ];

    // Filter tabs based on service requirement
    if (packageData.serviceRequirement === 'vendors') {
      tabs = tabs.filter(tab => tab.id !== 'venue');
      // If active tab was venue, switch to first available tab
      if (activeVendorTab === 'venue' && tabs.length > 0) {
        setActiveVendorTab(tabs[0].id);
      }
    }

    return (
      <>
        <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveVendorTab(tab.id)}
              className={`flex items-center px-4 py-2 rounded-full text-sm font-medium transition-all ${activeVendorTab === tab.id
                ? 'bg-[#0B71B9] text-white shadow-md'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Venue Tab */}
        {activeVendorTab === 'venue' && packageData.serviceRequirement !== 'vendors' && (
          <div>
            {/* ========== VENUE HERO + FILTERS ========== */}
            <div className="mb-6 bg-gradient-to-r from-blue-50/50 to-blue-50 rounded-xl p-4 border border-blue-200">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 mb-3">
                <div>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-black">
                    Planning your {packageData.eventName || 'event'} in {packageData.location || 'your location'}?
                  </h2>
                  <p className="mt-1 text-sm md:text-base text-[#0B71B9] font-semibold">
                    We found {getFilteredVenues(packageData.location ? venues.filter(v => extractCity(v.location) === packageData.location) : venues).length} venues
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowVenueFilters(!showVenueFilters)}
                    className="px-4 py-2 rounded-lg bg-white text-[#0B71B9] font-medium border border-blue-200"
                  >
                    {showVenueFilters ? 'Hide Filters' : 'Show Filters'}
                  </button>
                  {getActiveVenueFilterCount() > 0 && (
                    <button
                      onClick={clearVenueFilters}
                      className="text-sm text-[#0B71B9] hover:text-[#001B44] font-medium"
                    >
                      Clear Filters ({getActiveVenueFilterCount()})
                    </button>
                  )}
                </div>
              </div>

              {showVenueFilters && (
                <div className="space-y-4">
                  {/* Venue Type Filter */}
                  <div>
                    <h4 className="text-sm font-semibold text-black mb-2">Venue Type</h4>
                    <div className="flex flex-wrap gap-2">
                      {VENUE_TYPE_FILTERS.map(type => (
                        <button
                          key={type.id}
                          onClick={() => handleVenueFilterChange('venueTypes', type.id)}
                          className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${venueFilters.venueTypes.includes(type.id)
                            ? 'bg-[#0B71B9] text-white shadow-md'
                            : 'bg-white text-gray-700 border border-gray-200 hover:border-blue-300'
                            }`}
                        >
                          <span>{type.icon}</span>
                          {type.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Active Filter Chips */}
              {getActiveVenueFilterCount() > 0 && !showVenueFilters && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {venueFilters.venueTypes.map(type => {
                    const typeData = VENUE_TYPE_FILTERS.find(t => t.id === type);
                    return (
                      <span key={type} className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-[#0B71B9] rounded-full text-sm">
                        {typeData?.icon} {typeData?.label}
                        <button onClick={() => handleVenueFilterChange('venueTypes', type)} className="ml-1 hover:text-[#001B44]">✕</button>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Global Spotlight for Venue Cards - Merged with Brand Blue */}
            <div ref={gridRef} className="relative group/spotlight">
              <GlobalSpotlight gridRef={gridRef} />

              <h3 className="text-xl font-bold text-black mb-4">
                Select Venue in {packageData.location}
                {getActiveVenueFilterCount() > 0 && (
                  <span className="ml-2 text-sm font-normal text-[#0B71B9]">
                    ({getActiveVenueFilterCount()} filter{getActiveVenueFilterCount() > 1 ? 's' : ''} active)
                  </span>
                )}
              </h3>

              {loading ? (
                <div className="text-center py-10">Loading venues...</div>
              ) : error ? (
                <div className="text-center py-10 text-red-500">{error}</div>
              ) : (
                <>
                  {(() => {
                    // Fuzzy city matching: venue location must contain at least one word from the selected city
                    const cityWords = (packageData.location || '').toLowerCase().split(' ').filter(Boolean);
                    const venueMatchesCity = (v) => {
                      if (!packageData.location) return true;
                      const loc = (v.location || v.city || '').toLowerCase();
                      return cityWords.some(word => loc.includes(word));
                    };
                    const allFiltered = getFilteredVenues(venues);
                    const matched = allFiltered.filter(venueMatchesCity);
                    const sortedMatched = sortByLocalityPriority(matched, packageData.locality);
                    const totalMatched = sortedMatched.length;
                    const displayed = showMoreVenues ? sortedMatched : sortedMatched.slice(0, 3);

                    if (totalMatched === 0) {
                      return (
                        <div className="text-center py-16 bg-blue-50/50 rounded-3xl border-2 border-dashed border-blue-200 animate-fadeIn">
                          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <FiMapPin className="w-10 h-10 text-[#0B71B9]" />
                          </div>
                          <h3 className="text-2xl font-bold text-gray-900 mb-3">No Venues Found</h3>
                          <p className="text-gray-600 max-w-md mx-auto mb-8 text-lg">
                            {getActiveVenueFilterCount() > 0
                              ? "No venues match your selected filters. Try clearing them or request a custom quote!"
                              : `We couldn't find any venues in ${packageData.location}. Don't worry, our team can find the perfect one for you!`}
                          </p>
                          <div className="flex flex-wrap justify-center gap-4">
                            {getActiveVenueFilterCount() > 0 && (
                              <button
                                onClick={clearVenueFilters}
                                className="px-8 py-4 bg-white border-2 border-[#0B71B9] text-[#0B71B9] font-bold rounded-full hover:bg-blue-50 transition-all"
                              >
                                Clear All Filters
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openVendorRequestModal('venue')}
                              className="px-10 py-4 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white font-bold rounded-full shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all flex items-center gap-3"
                            >
                              <FiMessageSquare className="text-xl" />
                              Request Custom Venue
                            </button>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                          {displayed.map((venue) => (
                            (() => {
                              const selectedVenueKey = packageData.selectedVenue?._id || packageData.selectedVenue?.id;
                              const venueKey = venue._id || venue.id;
                              const isVenueSelected = Boolean(selectedVenueKey && venueKey && selectedVenueKey === venueKey);

                              return (
                            <ParticleCard
                              key={venueKey}
                              className={`flex flex-col h-full w-full bg-white rounded-2xl border shadow-md overflow-hidden cursor-default transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                                isVenueSelected
                                  ? 'border-[#0B71B9] ring-2 ring-[#0B71B9]/20'
                                  : 'border-gray-100'
                              }`}
                              clickEffect={true}
                            >
                              <div className="relative h-56 overflow-hidden">
                                {(venue.coverImgSrc || venue.CoverImage || venue.image) ? (
                                  <img
                                    src={venue.coverImgSrc || venue.CoverImage || venue.image}
                                    alt={venue.name}
                                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                                    onError={(e) => { e.target.style.display = 'none'; }}
                                  />
                                ) : (
                                  <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">
                                    <span className="text-4xl">🏛️</span>
                                  </div>
                                )}

                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div>

                                {/* Verified Badge */}
                                {(venue.verified || venue.status === 'approved') && (
                                  <div className="absolute top-3 right-3 bg-white/20 backdrop-blur-md px-2 py-1 rounded-full border border-white/30 flex items-center gap-1 shadow-sm">
                                    <FaCheckCircle className="text-green-400 text-xs" />
                                    <span className="text-xs font-bold text-white">Recommended</span>
                                  </div>
                                )}

                                {/* Rating Display */}
                                <div className="absolute bottom-3 right-3 bg-white/95 px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
                                  <FaStar className="text-yellow-500 text-xs" />
                                  <span className="text-xs font-bold text-gray-800">
                                    {Number(reviews[venue._id]?.averageRating) || Number(venue.averageRating) || 0}
                                  </span>
                                </div>
                              </div>

                              <div className="p-5 flex flex-col flex-1">
                                <h5 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1 leading-tight">
                                  {venue.name}
                                </h5>

                                <div className="flex items-center gap-1.5 text-gray-500 mb-4 text-xs">
                                  <FaMapMarkerAlt className="text-[#0B71B9] flex-shrink-0" />
                                  <span className="line-clamp-1">{venue.location}</span>
                                </div>

                                <div className="mt-auto pt-4 border-t border-gray-100">
                                  {/* Side-by-Side Centered Pricing - Horizontal Labels */}
                                  <div className="flex justify-center items-center gap-8 mt-2">
                                    {(venue.price?.veg && venue.price.veg !== "NA" && venue.price.veg !== "N/A") && (
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-xs font-bold text-green-600 uppercase tracking-tight">Veg</span>
                                        <span className="text-base font-bold text-gray-900">
                                          ₹{Number(venue.price.veg).toLocaleString()}
                                        </span>
                                      </div>
                                    )}

                                    {(venue.price?.nonVeg && venue.price.nonVeg !== "NA" && venue.price.nonVeg !== "N/A") && (
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-xs font-bold text-[#D97706] uppercase tracking-tight">Non-Veg</span>
                                        <span className="text-base font-bold text-gray-900">
                                          ₹{Number(venue.price.nonVeg).toLocaleString()}
                                        </span>
                                      </div>
                                    )}

                                    {/* Fallback if no pricing data */}
                                    {!(venue.price?.veg && venue.price.veg !== "NA" && venue.price.veg !== "N/A") &&
                                      !(venue.price?.nonVeg && venue.price.nonVeg !== "NA" && venue.price.nonVeg !== "N/A") && (
                                        <div className="text-center text-xs font-medium text-gray-400 italic">
                                          Pricing on request
                                        </div>
                                      )}
                                  </div>
                                </div>

                                {/* Buttons */}
                                <div className="mt-5 flex gap-2">
                                  <button
                                    className="flex-[2] py-2.5 px-3 bg-[#0B71B9] text-white rounded-xl font-bold text-sm hover:bg-[#001B44] transition-all shadow-md hover:shadow-lg active:scale-95 flex items-center justify-center gap-2 group"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const handleRequestQuote = async () => {
                                        if (!user) {
                                          toast.error("Please login to request a quote");
                                          return;
                                        }
                                        try {
                                          await axios.post(
                                            `${process.env.NEXT_PUBLIC_BACKEND_URL}/quote-request`,
                                            {
                                              userId: user._id || user.id,
                                              venueId: venue._id || venue.id,
                                              eventDetails: {
                                                eventType: packageData.eventType,
                                                guestCount: packageData.guestCount,
                                                eventDate: packageData.eventDate,
                                                functions: packageData.functions,
                                                location: packageData.location
                                              }
                                            },
                                            { withCredentials: true }
                                          );
                                          toast.success("Quote request sent successfully!");
                                        } catch (error) {
                                          console.error("Quote request error:", error);
                                          toast.error(error.response?.data?.message || "Failed to send request");
                                        }
                                      };
                                      handleRequestQuote();
                                    }}
                                  >
                                    <FiMessageSquare className="text-base group-hover:scale-110 transition-transform" />
                                    Request Quote
                                  </button>

                                  <button
                                    className={`flex-1 px-3 py-2.5 rounded-xl font-semibold text-sm transition-all active:scale-95 ${
                                      isVenueSelected
                                        ? 'bg-green-600 text-white hover:bg-green-700'
                                        : 'border border-green-200 text-green-700 hover:bg-green-50'
                                    }`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setPackageData((prev) => ({
                                        ...prev,
                                        selectedVenue: venue,
                                      }));
                                      toast.success(`${venue.name} selected`);
                                    }}
                                  >
                                    {isVenueSelected
                                      ? 'Selected'
                                      : 'Select Venue'}
                                  </button>

                                  <button
                                    className="flex-1 px-3 py-2.5 border border-gray-200 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-all active:scale-95"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      goToVenueDetails(venue);
                                    }}
                                  >
                                    Details
                                  </button>
                                </div>
                              </div>
                            </ParticleCard>
                              );
                            })()
                          ))}
                        </div>

                        {/* Expansion Buttons */}
                        {!showMoreVenues && totalMatched > 3 && (
                          <button
                            onClick={() => setShowMoreVenues(true)}
                            className="mt-8 w-full py-3 bg-white border border-gray-200 text-[#0B71B9] font-semibold rounded-xl hover:bg-gray-50 shadow-sm transition-all"
                          >
                            Show All Venues ({totalMatched})
                          </button>
                        )}
                        {showMoreVenues && totalMatched > 3 && (
                          <button
                            onClick={() => setShowMoreVenues(false)}
                            className="mt-8 w-full py-3 bg-white border border-gray-200 text-[#0B71B9] font-semibold rounded-xl hover:bg-gray-50 shadow-sm transition-all"
                          >
                            Show Less
                          </button>
                        )}
                      </>
                    );
                  })()}
                </>
              )}
            </div>
          </div>
        )
        }

        {/* Catering Tab */}
        {
          activeVendorTab === 'catering' && (
            <div>
              <div className="mb-6 space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <label className="block text-sm font-semibold text-black mb-2">Per Plate Budget</label>
                  <select
                    value={packageData.cateringBudget}
                    onChange={(e) => setPackageData({ ...packageData, cateringBudget: e.target.value ? parseInt(e.target.value) : '' })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                  >
                    {CATERING_BUDGETS.map(opt => (
                      <option key={opt.label} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  {packageData.cateringBudget && (
                    <p className="text-sm text-gray-600 mt-2">Showing caterers under ₹{parseInt(packageData.cateringBudget).toLocaleString()}/plate</p>
                  )}
                </div>

                <div className="bg-green-50 p-4 rounded-lg border border-green-200 flex items-center justify-between">
                  <div>
                    <label className="block text-sm font-semibold text-black">Food Preference</label>
                    <p className="text-xs text-gray-500">Filter caterers by cuisine type</p>
                  </div>
                  <div className="flex bg-white rounded-lg border border-gray-200 p-1">
                    <button
                      onClick={() => setPackageData({ ...packageData, cuisineType: 'veg' })}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${packageData.cuisineType === 'veg' ? 'bg-green-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
                    >
                      Vegetarian
                    </button>
                    <button
                      onClick={() => setPackageData({ ...packageData, cuisineType: 'nonveg' })}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${packageData.cuisineType === 'nonveg' ? 'bg-red-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
                    >
                      Non-Vegetarian
                    </button>
                  </div>
                </div>
              </div>

              <h3 className="text-xl font-bold text-black mb-4">Select Caterer</h3>
              {vendorsLoading ? (
                <div className="text-center py-10">Loading caterers...</div>
              ) : vendorsError ? (
                <div className="text-center py-10 text-red-500">{vendorsError}</div>
              ) : (
                <>
                  {vendors
                    .filter(v => v.category === 'catering' || v.category === 'caterer' || v.type === 'catering')
                    .filter(v => !packageData.cateringBudget || getFilterPrice(v) <= parseInt(packageData.cateringBudget))
                    .length === 0 ? (
                    <div className="text-center py-16 bg-blue-50/50 rounded-3xl border-2 border-dashed border-blue-200 animate-fadeIn">
                      <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <GiKnifeFork className="w-10 h-10 text-[#0B71B9]" />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-3">No Caterers Found</h3>
                      <p className="text-gray-600 max-w-md mx-auto mb-8 text-lg">
                        {packageData.cateringBudget
                          ? `No caterers match your budget of ₹${parseInt(packageData.cateringBudget).toLocaleString()}. Try increasing your budget or request a custom quote!`
                          : "We couldn't find any caterers for your selection. Don't worry, our team can source the best menu for you!"}
                      </p>
                      <button
                        type="button"
                        onClick={() => openVendorRequestModal('catering')}
                        className="px-10 py-4 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white font-bold rounded-full shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all flex items-center gap-3 mx-auto"
                      >
                        <FiMessageSquare className="text-xl" />
                        Request Custom Catering
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {(() => {
                        let filteredCaterers = vendors.filter(v => v.category === 'catering' || v.category === 'caterer' || v.type === 'catering');
                        if (packageData.cateringBudget) {
                          filteredCaterers = filteredCaterers.filter(v => getFilterPrice(v) <= parseInt(packageData.cateringBudget));
                        }
                        filteredCaterers = sortByLocalityPriority(filteredCaterers, packageData.locality);
                        const displayedCaterers = showMoreCaterers ? filteredCaterers : filteredCaterers.slice(0, 3);

                        return displayedCaterers.map((caterer) => (
                          renderVendorCard(
                            caterer,
                            'selectedCaterer',
                            (v) => setPackageData(prev => ({
                              ...prev,
                              selectedCaterer: (prev.selectedCaterer && ((v._id && prev.selectedCaterer._id === v._id) || (v.id && prev.selectedCaterer.id === v.id))) ? null : v
                            })),
                            'Select Caterer'
                          )
                        ));
                      })()}
                    </div>
                  )}
                  {!showMoreCaterers && vendors.filter(v => v.category === 'catering' || v.category === 'caterer' || v.type === 'catering').filter(v => !packageData.cateringBudget || getFilterPrice(v) <= parseInt(packageData.cateringBudget)).length > 3 && (
                    <button
                      onClick={() => setShowMoreCaterers(true)}
                      className="mt-6 w-full py-3 border-2 border-[#0B71B9] text-[#0B71B9] font-bold rounded-lg hover:bg-blue-50/50"
                    >
                      Browse More Caterers
                    </button>
                  )}
                  {showMoreCaterers && vendors.filter(v => v.category === 'catering' || v.category === 'caterer' || v.type === 'catering').filter(v => !packageData.cateringBudget || getFilterPrice(v) <= parseInt(packageData.cateringBudget)).length > 3 && (
                    <button
                      onClick={() => setShowMoreCaterers(false)}
                      className="mt-6 w-full py-3 border-2 border-[#0B71B9] text-[#0B71B9] font-bold rounded-lg hover:bg-blue-50/50"
                    >
                      Show Less Caterers
                    </button>
                  )}
                </>
              )}
            </div>
          )
        }

        {/* Décor Tab */}
        {
          activeVendorTab === 'decor' && (
            <div>
              <div className="mb-6 bg-blue-50 p-4 rounded-lg border border-blue-200">
                <label className="block text-sm font-semibold text-black mb-2">Your Budget for Décor</label>
                <select
                  value={packageData.decorBudget}
                  onChange={(e) => setPackageData({ ...packageData, decorBudget: e.target.value ? parseInt(e.target.value) : '' })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent text-black"
                >
                  {DECOR_BUDGETS.map(opt => (
                    <option key={opt.label} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <p className="text-sm text-gray-600 mt-2">{formatBudgetMaxLabel(packageData.decorBudget)}</p>
              </div>

              <h3 className="text-xl font-bold text-black mb-4">Select Decorator</h3>
              {vendorsLoading ? (
                <div className="text-center py-10">Loading decorators...</div>
              ) : vendorsError ? (
                <div className="text-center py-10 text-red-500">{vendorsError}</div>
              ) : (
                <>
                  {vendors
                    .filter(v => v.category === 'decor' || v.category === 'decoration' || v.type === 'decor' || v.type === 'decoration')
                    .filter(v => !packageData.decorBudget || getFilterPrice(v) <= parseInt(packageData.decorBudget))
                    .length === 0 ? (
                    <div className="text-center py-16 bg-blue-50/50 rounded-3xl border-2 border-dashed border-blue-200 animate-fadeIn">
                      <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <GiFlowerPot className="w-10 h-10 text-[#0B71B9]" />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-3">No Decorators Found</h3>
                      <p className="text-gray-600 max-w-md mx-auto mb-8 text-lg">
                        No decorators match your budget. Request a custom quote and our team will help you find the best value!
                      </p>
                      <button
                        type="button"
                        onClick={() => openVendorRequestModal('decor')}
                        className="px-10 py-4 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white font-bold rounded-full shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all flex items-center gap-3 mx-auto"
                      >
                        <FiMessageSquare className="text-xl" />
                        Request Custom Decor
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {(() => {
                        let filteredDecorators = vendors.filter(v => v.category === 'decor' || v.category === 'decoration' || v.type === 'decor' || v.type === 'decoration');
                        if (packageData.decorBudget) {
                          filteredDecorators = filteredDecorators.filter(v => !packageData.decorBudget || getFilterPrice(v) <= parseInt(packageData.decorBudget));
                        }
                        filteredDecorators = sortByLocalityPriority(filteredDecorators, packageData.locality);
                        const displayedDecorators = showMoreDecorators ? filteredDecorators : filteredDecorators.slice(0, 3);

                        return displayedDecorators.map((decorator) => (
                          renderVendorCard(
                            decorator,
                            'selectedDecorator',
                            (v) => setPackageData(prev => ({
                              ...prev,
                              selectedDecorator: (prev.selectedDecorator && ((v._id && prev.selectedDecorator._id === v._id) || (v.id && prev.selectedDecorator.id === v.id))) ? null : v
                            })),
                            'Select Decorator'
                          )
                        ));
                      })()}
                    </div>
                  )}
                  {!showMoreDecorators && vendors.filter(v => v.category === 'decor' || v.category === 'decoration' || v.type === 'decor' || v.type === 'decoration').filter(v => !packageData.decorBudget || getFilterPrice(v) <= parseInt(packageData.decorBudget)).length > 3 && (
                    <button
                      onClick={() => setShowMoreDecorators(true)}
                      className="mt-6 w-full py-3 border-2 border-[#0B71B9] text-[#0B71B9] font-bold rounded-lg hover:bg-blue-50/50"
                    >
                      Browse More Decorators
                    </button>
                  )}
                  {showMoreDecorators && vendors.filter(v => v.category === 'decor' || v.category === 'decoration' || v.type === 'decor' || v.type === 'decoration').filter(v => !packageData.decorBudget || getFilterPrice(v) <= parseInt(packageData.decorBudget)).length > 3 && (
                    <button
                      onClick={() => setShowMoreDecorators(false)}
                      className="mt-6 w-full py-3 border-2 border-[#0B71B9] text-[#0B71B9] font-bold rounded-lg hover:bg-blue-50/50"
                    >
                      Show Less Decorators
                    </button>
                  )}
                </>
              )}
            </div>
          )
        }

        {/* Photography Tab */}
        {
          activeVendorTab === 'photography' && (
            <div>
              <div className="mb-6 bg-blue-50 p-4 rounded-lg border border-blue-200">
                <label className="block text-sm font-semibold text-black mb-2">Your Budget for Photography</label>
                <select
                  value={packageData.photographyBudget}
                  onChange={(e) => setPackageData({ ...packageData, photographyBudget: e.target.value ? parseInt(e.target.value) : '' })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent text-black"
                >
                  {PHOTOGRAPHY_BUDGETS.map(opt => (
                    <option key={opt.label} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <p className="text-sm text-gray-600 mt-2">{formatBudgetMaxLabel(packageData.photographyBudget)}</p>
              </div>

              {/* Photography Category Filter */}
              <div className="mb-6 bg-gradient-to-r from-purple-50 to-blue-50/50 rounded-xl p-4 border border-purple-200">
                <h4 className="text-sm font-semibold text-black mb-3 flex items-center gap-2">
                  <span>📸</span> Photography Style
                </h4>
                <div className="flex flex-wrap gap-2">
                  {PHOTOGRAPHY_STYLES.map(style => (
                    <button
                      key={style.id}
                      onClick={() => handlePhotographyStyleChange(style.id)}
                      className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${photographyStyle.includes(style.id)
                        ? 'bg-purple-500 text-white shadow-md'
                        : 'bg-white text-gray-700 border border-gray-200 hover:border-purple-300'
                        }`}
                    >
                      <span>{style.icon}</span>
                      {style.label}
                    </button>
                  ))}
                </div>
                {photographyStyle.length > 0 && (
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-xs text-gray-500">Active filters:</span>
                    <div className="flex flex-wrap gap-1">
                      {photographyStyle.map(style => (
                        <span key={style} className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs">
                          {style}
                          <button onClick={() => handlePhotographyStyleChange(style)} className="hover:text-purple-900">×</button>
                        </span>
                      ))}
                    </div>
                    <button
                      onClick={() => setPhotographyStyle([])}
                      className="text-xs text-red-500 hover:text-red-700 mt-3"
                    >
                      Clear all
                    </button>
                  </div>
                )}
              </div>

              <h3 className="text-xl font-bold text-black mb-4">Select Photographer</h3>
              {vendorsLoading ? (
                <div className="text-center py-10">Loading photographers...</div>
              ) : vendorsError ? (
                <div className="text-center py-10 text-red-500">{vendorsError}</div>
              ) : (
                <>
                  {(() => {
                    // First filter by category (photographer)
                    let filteredPhotographers = vendors.filter(v =>
                      v.category === 'photography' || v.category === 'photographer' ||
                      v.type === 'photography' || v.type === 'photographer'
                    );

                    // Then filter by budget
                    if (packageData.photographyBudget) {
                      filteredPhotographers = filteredPhotographers.filter(v =>
                        getFilterPrice(v) <= parseInt(packageData.photographyBudget)
                      );
                    }

                    // Then filter by style using getFilteredVendors
                    if (photographyStyle.length > 0) {
                      filteredPhotographers = getFilteredVendors(filteredPhotographers, 'photography', photographyStyle);
                    }

                    filteredPhotographers = sortByLocalityPriority(filteredPhotographers, packageData.locality);

                    if (filteredPhotographers.length === 0) {
                      return (
                        <div className="text-center py-16 bg-blue-50/50 rounded-3xl border-2 border-dashed border-blue-200 animate-fadeIn">
                          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <FiCamera className="w-10 h-10 text-[#0B71B9]" />
                          </div>
                          <h3 className="text-2xl font-bold text-gray-900 mb-3">No Photographers Found</h3>
                          <p className="text-gray-600 max-w-md mx-auto mb-8 text-lg">
                            No photographers match your criteria. Request a custom quote and we'll capture your perfect moments!
                          </p>
                          <button
                            type="button"
                            onClick={() => openVendorRequestModal('photography')}
                            className="px-10 py-4 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white font-bold rounded-full shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all flex items-center gap-3 mx-auto"
                          >
                            <FiMessageSquare className="text-xl" />
                            Request Custom Photography
                          </button>
                        </div>
                      );
                    }

                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {(showMorePhotographers ? filteredPhotographers : filteredPhotographers.slice(0, 3)).map((photographer) => (
                          renderVendorCard(
                            photographer,
                            'selectedPhotographer',
                            (v) => setPackageData(prev => ({
                              ...prev,
                              selectedPhotographer: (prev.selectedPhotographer && ((v._id && prev.selectedPhotographer._id === v._id) || (v.id && prev.selectedPhotographer.id === v.id))) ? null : v
                            })),
                            'Select Photographer'
                          )
                        ))}
                      </div>
                    );
                  })()}
                  {(() => {
                    // Calculate filtered count for the "Browse More" button
                    let filteredPhotographers = vendors.filter(v =>
                      v.category === 'photography' || v.category === 'photographer' ||
                      v.type === 'photography' || v.type === 'photographer'
                    );
                    if (packageData.photographyBudget) {
                      filteredPhotographers = filteredPhotographers.filter(v =>
                        getFilterPrice(v) <= parseInt(packageData.photographyBudget)
                      );
                    }
                    if (photographyStyle.length > 0) {
                      filteredPhotographers = getFilteredVendors(filteredPhotographers, 'photography', photographyStyle);
                    }

                    if (filteredPhotographers.length > 3) {
                      return !showMorePhotographers ? (
                        <button
                          onClick={() => setShowMorePhotographers(true)}
                          className="mt-6 w-full py-3 border-2 border-[#0B71B9] text-[#0B71B9] font-bold rounded-lg hover:bg-blue-50/50"
                        >
                          Browse More Photographers ({filteredPhotographers.length - 3} more)
                        </button>
                      ) : (
                        <button
                          onClick={() => setShowMorePhotographers(false)}
                          className="mt-6 w-full py-3 border-2 border-[#0B71B9] text-[#0B71B9] font-bold rounded-lg hover:bg-blue-50/50"
                        >
                          Show Less Photographers
                        </button>
                      );
                    }
                    return null;
                  })()}
                </>
              )}
            </div>
          )
        }

        {/* Artist Tab (New) */}
        {
          activeVendorTab === 'artist' && (
            <div>
              <div className="mb-6 bg-purple-50 p-4 rounded-lg border border-purple-200">
                <label className="block text-sm font-semibold text-black mb-2">Your Budget for Artist</label>
                <select
                  value={packageData.artistBudget}
                  onChange={(e) => setPackageData({ ...packageData, artistBudget: e.target.value ? parseInt(e.target.value) : '' })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                >
                  {ARTIST_BUDGETS.map(opt => (
                    <option key={opt.label} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <p className="text-sm text-gray-600 mt-2">{formatBudgetMaxLabel(packageData.artistBudget)}</p>
              </div>

              {/* Artist Type Filter */}
              <div className="mb-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-200">
                <h4 className="text-sm font-semibold text-black mb-3 flex items-center gap-2">
                  <span>🎭</span> Artist Type
                </h4>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'anchor', label: 'Anchor/Emcee', icon: '🎤' },
                    { id: 'choreographer', label: 'Choreographer', icon: '💃' },
                    { id: 'music_band', label: 'Music Band', icon: '🎸' }
                  ].map(type => (
                    <button
                      key={type.id}
                      onClick={() => {
                        const newTypes = packageData.artistType.includes(type.id)
                          ? packageData.artistType.filter(t => t !== type.id)
                          : [...packageData.artistType, type.id];
                        setPackageData({ ...packageData, artistType: newTypes });
                      }}
                      className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${packageData.artistType.includes(type.id)
                        ? 'bg-indigo-500 text-white shadow-md'
                        : 'bg-white text-gray-700 border border-gray-200 hover:border-indigo-300'
                        }`}
                    >
                      <span>{type.icon}</span>
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              <h3 className="text-xl font-bold text-black mb-4">Select Artist</h3>
              {vendorsLoading ? (
                <div className="text-center py-10">Loading artists...</div>
              ) : vendorsError ? (
                <div className="text-center py-10 text-red-500">{vendorsError}</div>
              ) : (
                <>
                  {(() => {
                    // 1. Initial Filtering by Category/Type (Supporting both old and new keywords)
                    let filteredArtists = vendors.filter(v => {
                      const vCategory = (v.category || '').toLowerCase();
                      const vType = (v.type || '').toLowerCase();
                      return (
                        vCategory === 'artist' ||
                        vCategory === 'anchor' || vType.includes('anchor') ||
                        vCategory === 'choreographer' || vType.includes('choreographer') ||
                        vCategory === 'band' || vType.includes('band') ||
                        vCategory === 'music_band' || vType.includes('music') ||
                        vCategory === 'entertainment' || vType.includes('entertainer')
                      );
                    });

                    // 2. Filter by Artist Budget (using Mayuresh's artistBudget state key)
                    if (packageData.artistBudget) {
                      filteredArtists = filteredArtists.filter(v => getFilterPrice(v) <= parseInt(packageData.artistBudget));
                    }

                    // 3. Role-Specific Filtering Logic (Mayuresh's Type Toggles)
                    if (packageData.artistType.length > 0) {
                      filteredArtists = filteredArtists.filter(v => {
                        const vType = (v.type || v.category || '').toLowerCase();
                        const vName = (v.name || '').toLowerCase();

                        const isAnchor = (vType.includes('anchor') || vType.includes('emcee')) && packageData.artistType.includes('anchor');
                        const isChoreo = (vType.includes('choreographer') || vType.includes('dance')) && packageData.artistType.includes('choreographer');
                        const isBand = (vType.includes('band') || vType.includes('music') || vName.includes('band')) && packageData.artistType.includes('music_band');

                        return isAnchor || isChoreo || isBand;
                      });
                    }

                    if (filteredArtists.length === 0) {
                      return (
                        <div className="text-center py-16 bg-blue-50/50 rounded-3xl border-2 border-dashed border-blue-200 animate-fadeIn">
                          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <GiMicrophone className="w-10 h-10 text-[#0B71B9]" />
                          </div>
                          <h3 className="text-2xl font-bold text-gray-900 mb-3">No Artists Found</h3>
                          <p className="text-gray-600 max-w-md mx-auto mb-8 text-lg">
                            No artists match your criteria. Request a custom quote and we'll find the perfect entertainment!
                          </p>
                          <button
                            type="button"
                            onClick={() => openVendorRequestModal('artist')}
                            className="px-10 py-4 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white font-bold rounded-full shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all flex items-center gap-3 mx-auto"
                          >
                            <FiMessageSquare className="text-xl" />
                            Request Custom Artist
                          </button>
                        </div>
                      );
                    }

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {sortByLocalityPriority(filteredArtists, packageData.locality).map(artist => {
                          // Determine which slot this artist belongs to for selection tracking
                          let selectionKey = 'selectedAnchor';
                          const vType = (artist.type || artist.category || '').toLowerCase();

                          if (vType.includes('choreographer') || vType.includes('dance')) selectionKey = 'selectedChoreographer';
                          else if (vType.includes('band') || vType.includes('music')) selectionKey = 'selectedMusicBand';
                          else if (vType.includes('anchor') || vType.includes('emcee')) selectionKey = 'selectedAnchor';

                          return renderVendorCard(
                            artist,
                            selectionKey,
                            (v) => setPackageData(prev => {
                              const currentSelected = prev[selectionKey];
                              const isCurrentlySelected = (currentSelected?._id && currentSelected._id === v._id) || (currentSelected?.id && currentSelected.id === v.id);

                              return {
                                ...prev,
                                [selectionKey]: isCurrentlySelected ? null : v
                              };
                            }),
                            'Select Artist'
                          );
                        })}
                      </div>
                    );
                  })()}
                </>
              )}
            </div>
          )
        }

        {/* Mehndi Artist Tab */}
        {
          activeVendorTab === 'mehndi' && (
            <div>
              <div className="mb-6 bg-blue-50 p-4 rounded-lg border border-blue-200">
                <label className="block text-sm font-semibold text-black mb-2">Your Budget for Mehndi Artist</label>
                <select
                  value={packageData.mehndiBudget}
                  onChange={(e) => setPackageData({ ...packageData, mehndiBudget: e.target.value ? parseInt(e.target.value) : '' })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent text-black"
                >
                  {MEHNDI_BUDGETS.map(opt => (
                    <option key={opt.label} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <p className="text-sm text-gray-600 mt-2">{formatBudgetMaxLabel(packageData.mehndiBudget)}</p>
              </div>

              {/* Mehndi Style Filter */}
              <div className="mb-6 bg-gradient-to-r from-orange-50 to-blue-50/50 rounded-xl p-4 border border-orange-200">
                <h4 className="text-sm font-semibold text-black mb-3 flex items-center gap-2">
                  <span>🎨</span> Mehndi Style
                </h4>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'bridal', label: 'Bridal', icon: '👰' },
                    { id: 'arabic', label: 'Arabic', icon: '🌙' },
                    { id: 'indian', label: 'Indian Traditional', icon: '🪷' },
                    { id: 'indo-arabic', label: 'Indo-Arabic', icon: '✨' },
                    { id: 'portrait', label: 'Portrait', icon: '🖼️' },
                    { id: 'glitter', label: 'Glitter/Stone', icon: '💎' }
                  ].map(style => (
                    <button
                      key={style.id}
                      onClick={() => handleMehndiStyleChange(style.id)}
                      className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${mehndiStyle.includes(style.id)
                        ? 'bg-orange-500 text-white shadow-md'
                        : 'bg-white text-gray-700 border border-gray-200 hover:border-orange-300 hover:bg-orange-50'
                        }`}
                    >
                      <span>{style.icon}</span>
                      {style.label}
                    </button>
                  ))}
                </div>
                {mehndiStyle.length > 0 && (
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-xs text-gray-500">Active filters:</span>
                    <div className="flex flex-wrap gap-1">
                      {mehndiStyle.map(style => (
                        <span key={style} className="inline-flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs">
                          {style}
                          <button onClick={() => handleMehndiStyleChange(style)} className="hover:text-orange-900">×</button>
                        </span>
                      ))}
                    </div>
                    <button
                      onClick={() => setMehndiStyle([])}
                      className="text-xs text-red-500 hover:text-red-700 mt-3"
                    >
                      Clear all
                    </button>
                  </div>
                )}
              </div>

              <h3 className="text-xl font-bold text-black mb-4">Select Mehndi Artist</h3>
              {vendorsLoading ? (
                <div className="text-center py-10">Loading mehndi artists...</div>
              ) : vendorsError ? (
                <div className="text-center py-10 text-red-500">{vendorsError}</div>
              ) : (
                <>
                  {(() => {
                    // First filter by category (mehndi)
                    let filteredMehndiArtists = vendors.filter(v =>
                      v.category === 'mehndi' || v.type === 'mehndi'
                    );

                    // Then filter by budget
                    if (packageData.mehndiBudget) {
                      filteredMehndiArtists = filteredMehndiArtists.filter(v =>
                        getFilterPrice(v) <= parseInt(packageData.mehndiBudget)
                      );
                    }

                    // Then filter by style using getFilteredVendors
                    if (mehndiStyle.length > 0) {
                      filteredMehndiArtists = getFilteredVendors(filteredMehndiArtists, 'mehndi', mehndiStyle);
                    }

                    if (filteredMehndiArtists.length === 0) {
                      return (
                        <div className="text-center py-16 bg-blue-50/50 rounded-3xl border-2 border-dashed border-blue-200 animate-fadeIn">
                          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            {/* <GiHenna className="w-10 h-10 text-[#0B71B9]" /> */}
                          </div>
                          <h3 className="text-2xl font-bold text-gray-900 mb-3">No Mehndi Artists Found</h3>
                          <p className="text-gray-600 max-w-md mx-auto mb-8 text-lg">
                            No mehndi artists match your criteria. Request a custom quote and we'll find the perfect artist for you!
                          </p>
                          <button
                            type="button"
                            onClick={() => openVendorRequestModal('mehndi')}
                            className="px-10 py-4 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white font-bold rounded-full shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all flex items-center gap-3 mx-auto"
                          >
                            <FiMessageSquare className="text-xl" />
                            Request Custom Mehndi Artist
                          </button>
                        </div>
                      );
                    }

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {(() => {
                          const sortedMehndi = sortByLocalityPriority(filteredMehndiArtists, packageData.locality);
                          return (showMoreMehndi ? sortedMehndi : sortedMehndi.slice(0, 3)).map((artist) => (
                            renderVendorCard(
                              artist,
                              'selectedMehndiArtist',
                              (v) => setPackageData(prev => {
                                const currentSelectedKey = prev.selectedMehndiArtist?._id || prev.selectedMehndiArtist?.id;
                                const clickedArtistKey = v._id || v.id;
                                const isCurrentlySelected = Boolean(
                                  currentSelectedKey && clickedArtistKey && currentSelectedKey === clickedArtistKey
                                );

                                return {
                                  ...prev,
                                  selectedMehndiArtist: isCurrentlySelected ? null : v,
                                };
                              }),
                              'Select Mehndi Artist'
                            )
                          ));
                        })()}
                      </div>
                    );
                  })()}
                  {(() => {
                    // Calculate filtered count for the "Browse More" button
                    let filteredMehndiArtists = vendors.filter(v =>
                      v.category === 'mehndi' || v.type === 'mehndi'
                    );
                    if (packageData.mehndiBudget) {
                      filteredMehndiArtists = filteredMehndiArtists.filter(v =>
                        getFilterPrice(v) <= parseInt(packageData.mehndiBudget)
                      );
                    }
                    if (mehndiStyle.length > 0) {
                      filteredMehndiArtists = getFilteredVendors(filteredMehndiArtists, 'mehndi', mehndiStyle);
                    }

                    if (filteredMehndiArtists.length > 3) {
                      return !showMoreMehndi ? (
                        <button
                          onClick={() => setShowMoreMehndi(true)}
                          className="mt-6 w-full py-3 border-2 border-[#0B71B9] text-[#0B71B9] font-bold rounded-lg hover:bg-blue-50/50"
                        >
                          Browse More Mehndi Artists ({filteredMehndiArtists.length - 3} more)
                        </button>
                      ) : (
                        <button
                          onClick={() => setShowMoreMehndi(false)}
                          className="mt-6 w-full py-3 border-2 border-[#0B71B9] text-[#0B71B9] font-bold rounded-lg hover:bg-blue-50/50"
                        >
                          Show Less Mehndi Artists
                        </button>
                      );
                    }
                    return null;
                  })()}
                </>
              )}
            </div>
          )
        }

        {/* Makeup Artist Tab */}
        {
          activeVendorTab === 'makeup' && (
            <div>
              <div className="mb-6 bg-blue-50 p-4 rounded-lg border border-blue-200">
                <label className="block text-sm font-semibold text-black mb-2">Your Budget for Makeup Artist</label>
                <select
                  value={packageData.makeupBudget}
                  onChange={(e) => setPackageData({ ...packageData, makeupBudget: e.target.value ? parseInt(e.target.value) : '' })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent text-black"
                >
                  {MAKEUP_BUDGETS.map(opt => (
                    <option key={opt.label} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <p className="text-sm text-gray-600 mt-2">{formatBudgetMaxLabel(packageData.makeupBudget)}</p>
              </div>

              {/* Makeup Style Filter */}
              <div className="mb-6 bg-gradient-to-r from-blue-50/50 to-blue-50 rounded-xl p-4 border border-blue-200">
                <h4 className="text-sm font-semibold text-black mb-3 flex items-center gap-2">
                  <span>💄</span> Makeup Style
                </h4>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'bridal', label: 'Bridal', icon: '👰' },
                    { id: 'hd', label: 'HD Makeup', icon: '✨' },
                    { id: 'airbrush', label: 'Airbrush', icon: '💨' },
                    { id: 'natural', label: 'Natural', icon: '🌸' },
                    { id: 'party', label: 'Party', icon: '🎉' },
                    { id: 'engagement', label: 'Engagement', icon: '💍' }
                  ].map(style => (
                    <button
                      key={style.id}
                      onClick={() => handleMakeupStyleChange(style.id)}
                      className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${makeupStyle.includes(style.id)
                        ? 'bg-[#0B71B9] text-white shadow-md'
                        : 'bg-white text-gray-700 border border-gray-200 hover:border-blue-300 hover:bg-blue-50/50'
                        }`}
                    >
                      <span>{style.icon}</span>
                      {style.label}
                    </button>
                  ))}
                </div>
                {makeupStyle.length > 0 && (
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-xs text-gray-500">Active filters:</span>
                    <div className="flex flex-wrap gap-1">
                      {makeupStyle.map(style => (
                        <span key={style} className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-[#0B71B9] rounded-full text-xs">
                          {style}
                          <button onClick={() => handleMakeupStyleChange(style)} className="hover:text-[#001B44]">×</button>
                        </span>
                      ))}
                    </div>
                    <button
                      onClick={() => setMakeupStyle([])}
                      className="text-xs text-red-500 hover:text-red-700 mt-3"
                    >
                      Clear all
                    </button>
                  </div>
                )}
              </div>

              <h3 className="text-xl font-bold text-black mb-4">Select Makeup Artist</h3>
              {vendorsLoading ? (
                <div className="text-center py-10">Loading makeup artists...</div>
              ) : vendorsError ? (
                <div className="text-center py-10 text-red-500">{vendorsError}</div>
              ) : (
                <>
                  {(() => {
                    // First filter by category (makeup)
                    let filteredMakeupArtists = vendors.filter(v =>
                      v.category === 'makeup' || v.type === 'makeup'
                    );

                    // Then filter by budget
                    if (packageData.makeupBudget) {
                      filteredMakeupArtists = filteredMakeupArtists.filter(v =>
                        getFilterPrice(v) <= parseInt(packageData.makeupBudget)
                      );
                    }

                    // Then filter by style using getFilteredVendors
                    if (makeupStyle.length > 0) {
                      filteredMakeupArtists = getFilteredVendors(filteredMakeupArtists, 'makeup', makeupStyle);
                    }

                    if (filteredMakeupArtists.length === 0) {
                      return (
                        <div className="text-center py-16 bg-blue-50/50 rounded-3xl border-2 border-dashed border-blue-200 animate-fadeIn">
                          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <GiLipstick className="w-10 h-10 text-[#0B71B9]" />
                          </div>
                          <h3 className="text-2xl font-bold text-gray-900 mb-3">No Makeup Artists Found</h3>
                          <p className="text-gray-600 max-w-md mx-auto mb-8 text-lg">
                            No makeup artists match your criteria. Request a custom quote and we'll find the perfect artist for you!
                          </p>
                          <button
                            type="button"
                            onClick={() => openVendorRequestModal('makeup')}
                            className="px-10 py-4 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white font-bold rounded-full shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all flex items-center gap-3 mx-auto"
                          >
                            <FiMessageSquare className="text-xl" />
                            Request Custom Makeup Artist
                          </button>
                        </div>
                      );
                    }

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {(() => {
                          const sortedMakeup = sortByLocalityPriority(filteredMakeupArtists, packageData.locality);
                          return (showMoreMakeup ? sortedMakeup : sortedMakeup.slice(0, 3)).map((artist) => (
                            renderVendorCard(
                              artist,
                              'selectedMakeupArtist',
                              (v) => setPackageData(prev => {
                                const currentSelectedKey = prev.selectedMakeupArtist?._id || prev.selectedMakeupArtist?.id;
                                const clickedArtistKey = v._id || v.id;
                                const isCurrentlySelected = Boolean(
                                  currentSelectedKey && clickedArtistKey && currentSelectedKey === clickedArtistKey
                                );

                                return {
                                  ...prev,
                                  selectedMakeupArtist: isCurrentlySelected ? null : v,
                                };
                              }),
                              'Select Makeup Artist'
                            )
                          ));
                        })()}
                      </div>
                    );
                  })()}
                  {(() => {
                    // Calculate filtered count for the "Browse More" button
                    let filteredMakeupArtists = vendors.filter(v =>
                      v.category === 'makeup' || v.type === 'makeup'
                    );
                    if (packageData.makeupBudget) {
                      filteredMakeupArtists = filteredMakeupArtists.filter(v =>
                        getFilterPrice(v) <= parseInt(packageData.makeupBudget)
                      );
                    }
                    if (makeupStyle.length > 0) {
                      filteredMakeupArtists = getFilteredVendors(filteredMakeupArtists, 'makeup', makeupStyle);
                    }

                    if (filteredMakeupArtists.length > 3) {
                      return !showMoreMakeup ? (
                        <button
                          onClick={() => setShowMoreMakeup(true)}
                          className="mt-6 w-full py-3 border-2 border-[#0B71B9] text-[#0B71B9] font-bold rounded-lg hover:bg-blue-50/50"
                        >
                          Browse More Makeup Artists ({filteredMakeupArtists.length - 3} more)
                        </button>
                      ) : (
                        <button
                          onClick={() => setShowMoreMakeup(false)}
                          className="mt-6 w-full py-3 border-2 border-[#0B71B9] text-[#0B71B9] font-bold rounded-lg hover:bg-blue-50/50"
                        >
                          Show Less Makeup Artists
                        </button>
                      );
                    }
                    return null;
                  })()}
                </>
              )}
            </div>
          )
        }

        {/* DJs Tab */}
        {
          activeVendorTab === 'dj' && (
            <div>
              <div className="mb-6 bg-blue-50 p-4 rounded-lg border border-blue-200">
                <label className="block text-sm font-semibold text-black mb-2">Your Budget for DJ</label>
                <select
                  value={packageData.djBudget}
                  onChange={(e) => setPackageData({ ...packageData, djBudget: e.target.value ? parseInt(e.target.value) : '' })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent text-black"
                >
                  {DJ_BUDGETS.map(opt => (
                    <option key={opt.label} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <p className="text-sm text-gray-600 mt-2">{formatBudgetMaxLabel(packageData.djBudget)}</p>
              </div>

              <h3 className="text-xl font-bold text-black mb-4">Select DJ</h3>
              {vendorsLoading ? (
                <div className="text-center py-10">Loading DJs...</div>
              ) : vendorsError ? (
                <div className="text-center py-10 text-red-500">{vendorsError}</div>
              ) : (
                <>
                  {vendors
                    .filter(v => v.category === 'dj' || v.type === 'dj')
                    .filter(v => !packageData.djBudget || getFilterPrice(v) <= parseInt(packageData.djBudget))
                    .length === 0 ? (
                    <div className="text-center py-16 bg-blue-50/50 rounded-3xl border-2 border-dashed border-blue-200 animate-fadeIn">
                      <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <GiMusicSpell className="w-10 h-10 text-[#0B71B9]" />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-3">No DJs Found</h3>
                      <p className="text-gray-600 max-w-md mx-auto mb-8 text-lg">
                        No DJs found in this budget range. Request a custom DJ and we'll find the perfect beat for your event!
                      </p>
                      <button
                        type="button"
                        onClick={() => openVendorRequestModal('dj')}
                        className="px-10 py-4 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white font-bold rounded-full shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all flex items-center gap-3 mx-auto"
                      >
                        <FiMessageSquare className="text-xl" />
                        Request Custom DJ
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {(() => {
                        let filteredDJs = vendors.filter(v => v.category === 'dj' || v.type === 'dj');
                        if (packageData.djBudget) {
                          filteredDJs = filteredDJs.filter(v => getFilterPrice(v) <= parseInt(packageData.djBudget));
                        }
                        filteredDJs = sortByLocalityPriority(filteredDJs, packageData.locality);
                        const displayedDJs = showMoreDJs ? filteredDJs : filteredDJs.slice(0, 3);

                        return displayedDJs.map((dj) => (
                          renderVendorCard(
                            dj,
                            'selectedDJ',
                            (v) => setPackageData(prev => ({
                              ...prev,
                              selectedDJ: (prev.selectedDJ && ((v._id && prev.selectedDJ._id === v._id) || (v.id && prev.selectedDJ.id === v.id))) ? null : v
                            })),
                            'Select DJ'
                          )
                        ));
                      })()}
                    </div>
                  )}
                  {!showMoreDJs && vendors.filter(v => v.category === 'dj' || v.type === 'dj').filter(v => !packageData.djBudget || getFilterPrice(v) <= parseInt(packageData.djBudget)).length > 3 && (
                    <button
                      onClick={() => setShowMoreDJs(true)}
                      className="mt-6 w-full py-3 border-2 border-[#0B71B9] text-[#0B71B9] font-bold rounded-lg hover:bg-blue-50/50"
                    >
                      Browse More DJs
                    </button>
                  )}
                  {showMoreDJs && vendors.filter(v => v.category === 'dj' || v.type === 'dj').filter(v => !packageData.djBudget || getFilterPrice(v) <= parseInt(packageData.djBudget)).length > 3 && (
                    <button
                      onClick={() => setShowMoreDJs(false)}
                      className="mt-6 w-full py-3 border-2 border-[#0B71B9] text-[#0B71B9] font-bold rounded-lg hover:bg-blue-50/50"
                    >
                      Show Less DJs
                    </button>
                  )}
                </>
              )}
            </div>
          )
        }

      {/* Other Services Section (Task 3) */}
      <div className="mt-10 pt-6 border-t border-gray-200">
        <h3 className="text-xl font-bold text-black mb-2">Other Services</h3>
        <p className="text-sm text-gray-600 mb-4">Need a service not listed above? Add custom services below.</p>

        <div className="flex items-center gap-2 mb-4">
          <input
            type="text"
            placeholder="Type a service name and press Enter or click Add"
            value={packageData.otherServiceInput}
            onChange={(e) => setPackageData({ ...packageData, otherServiceInput: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                const val = packageData.otherServiceInput.trim();
                if (val && !packageData.otherServices.includes(val)) {
                  setPackageData(prev => ({
                    ...prev,
                    otherServices: [...prev.otherServices, val],
                    otherServiceInput: ''
                  }));
                  setErrors(prev => { const ne = { ...prev }; delete ne.otherServiceInput; return ne; });
                }
              }
            }}
            className="flex-1 border border-gray-300 rounded-lg px-4 py-3 text-sm focus:border-[#001B44] focus:ring-1 focus:ring-[#001B44] outline-none text-black placeholder-gray-500"
          />
          <button
            type="button"
            onClick={() => {
              const val = packageData.otherServiceInput.trim();
              if (val && !packageData.otherServices.includes(val)) {
                setPackageData(prev => ({
                  ...prev,
                  otherServices: [...prev.otherServices, val],
                  otherServiceInput: ''
                }));
                setErrors(prev => { const ne = { ...prev }; delete ne.otherServiceInput; return ne; });
              }
            }}
            className="bg-[#001B44] text-white font-bold rounded-lg hover:bg-[#0B71B9] transition-all px-5 py-3 flex items-center gap-2 text-sm"
          >
            <FiPlus className="text-base" />
            Add
          </button>
        </div>

        {errors.otherServiceInput && (
          <p className="text-red-500 text-xs mt-1 mb-2">{errors.otherServiceInput}</p>
        )}

        {packageData.otherServices.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {packageData.otherServices.map(service => (
              <span
                key={service}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#001B44]/5 border border-[#001B44]/20 text-[#001B44] rounded-full text-sm font-medium"
              >
                {service}
                <button
                  type="button"
                  onClick={() => {
                    setPackageData(prev => ({
                      ...prev,
                      otherServices: prev.otherServices.filter(s => s !== service)
                    }));
                  }}
                  className="ml-1 text-gray-500 hover:text-red-500 transition-colors"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      </>
    );
  };

  // --- Step 3: Dream Events Coordination ---
  const renderCoordination = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Dream Events Coordination</h2>
        <p className="text-gray-600">Let our expert team handle your event from start to finish</p>
      </div>

      {/* Coordination Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Full Management Card */}
        <div
          onClick={() => setPackageData({ ...packageData, coordinationType: 'full_management' })}
          className={`border-2 rounded-xl p-5 cursor-pointer transition-all ${
            packageData.coordinationType === 'full_management'
              ? 'border-[#001B44] bg-[#001B44]/5'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex items-start gap-3">
            <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 mt-1 flex items-center justify-center ${
              packageData.coordinationType === 'full_management' ? 'border-[#001B44]' : 'border-gray-300'
            }`}>
              {packageData.coordinationType === 'full_management' && (
                <div className="w-3 h-3 rounded-full bg-[#001B44]" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Full Management</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Yes, I want Dream Events to manage and coordinate my entire event. This includes vendor coordination, timeline management, on-site supervision, and complete event execution.
              </p>
            </div>
          </div>
        </div>

        {/* Self Managed Card */}
        <div
          onClick={() => setPackageData({ ...packageData, coordinationType: 'self_managed' })}
          className={`border-2 rounded-xl p-5 cursor-pointer transition-all ${
            packageData.coordinationType === 'self_managed'
              ? 'border-[#001B44] bg-[#001B44]/5'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex items-start gap-3">
            <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 mt-1 flex items-center justify-center ${
              packageData.coordinationType === 'self_managed' ? 'border-[#001B44]' : 'border-gray-300'
            }`}>
              {packageData.coordinationType === 'self_managed' && (
                <div className="w-3 h-3 rounded-full bg-[#001B44]" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Self Managed</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                No, I will manage my event independently. I only require the vendors and services I have selected.
              </p>
            </div>
          </div>
        </div>
      </div>

      {errors.coordinationType && (
        <p className="text-red-500 text-xs mt-1">{errors.coordinationType}</p>
      )}

      {/* Terms and Conditions */}
      <div className="mt-8 border border-gray-200 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowTerms(!showTerms)}
          className="w-full flex items-center justify-between px-5 py-4 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
        >
          <span className="text-sm font-bold text-gray-900">Terms and Conditions</span>
          {showTerms ? <FaChevronUp className="text-gray-500 text-sm" /> : <FaChevronDown className="text-gray-500 text-sm" />}
        </button>

        {showTerms && (
          <div className="px-5 py-4 text-sm text-gray-600 leading-relaxed space-y-4 max-h-96 overflow-y-auto">
            <div>
              <h4 className="font-bold text-gray-800 mb-1">1. Service Agreement</h4>
              <p>By proceeding, you agree to Dream Events' terms of service. All bookings are subject to vendor availability and confirmation.</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-800 mb-1">2. Payment Terms</h4>
              <p>A booking deposit of 25% is required to confirm your event. The remaining balance is due 7 days before the event date. All payments are non-refundable after vendor confirmation.</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-800 mb-1">3. Cancellation Policy</h4>
              <p>Cancellations made 30 or more days before the event: 75% refund of deposit. Cancellations made 15-29 days before: 50% refund. Cancellations made less than 14 days before: No refund.</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-800 mb-1">4. Coordination Services</h4>
              <p>If Full Management is selected, Dream Events will assign a dedicated event coordinator. The coordinator will contact you within 24 hours of booking confirmation.</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-800 mb-1">5. Vendor Responsibility</h4>
              <p>Dream Events acts as a marketplace connecting clients with vendors. While we verify all vendors, we are not liable for individual vendor performance beyond our mediation services.</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-800 mb-1">6. Force Majeure</h4>
              <p>Dream Events is not liable for cancellations or disruptions due to circumstances beyond our control including natural disasters, government restrictions, or public health emergencies.</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-800 mb-1">7. Privacy Policy</h4>
              <p>Your personal information is collected solely for event planning purposes and will not be shared with third parties without your consent.</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-800 mb-1">8. Dispute Resolution</h4>
              <p>Any disputes shall first be resolved through mediation by Dream Events. If unresolved, disputes shall be subject to jurisdiction of Mumbai courts.</p>
            </div>
          </div>
        )}
      </div>

      {/* T&C Checkbox */}
      <label className="flex items-start gap-3 cursor-pointer mt-4">
        <input
          type="checkbox"
          checked={packageData.termsAccepted}
          onChange={(e) => setPackageData({ ...packageData, termsAccepted: e.target.checked })}
          className="w-5 h-5 rounded border-gray-300 text-[#001B44] focus:ring-[#001B44] mt-0.5 flex-shrink-0"
        />
        <span className="text-sm text-gray-700">I have read and agree to the Terms and Conditions</span>
      </label>
      {errors.termsAccepted && (
        <p className="text-red-500 text-xs mt-1">{errors.termsAccepted}</p>
      )}
    </div>
  );

  // --- Step 4: Review ---
  const renderReview = () => (
    <div className="space-y-6 animate-fadeIn">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Review Your Package</h2>

      <div className="bg-gray-50 p-6 rounded-xl space-y-4">
        <div className="flex justify-between border-b pb-2">
          <span className="font-bold text-gray-700">Event Details</span>
          <div className="text-right">
            <p className="font-semibold text-[#0B71B9]">{packageData.eventName}</p>
            <p className="text-sm text-gray-600 font-medium">{packageData.eventType === 'Other' ? packageData.customEventType : packageData.eventType} on {packageData.eventDate}</p>
            <p className="text-sm text-gray-500">{packageData.startTime} - {packageData.endTime}</p>
            <p className="text-sm text-gray-500 mt-1">Location: <span className="font-semibold text-gray-800">{packageData.location}{packageData.locality ? `, ${packageData.locality}` : ''}</span></p>
            <p className="text-sm text-gray-500 mt-1">Guests: <span className="font-semibold text-gray-800">{packageData.guestCount}</span></p>
          </div>
        </div>

        <div className="flex justify-between border-b pb-2">
          <span className="font-bold text-gray-700">Contact Phone</span>
          <div className="text-right">
            <p className="text-sm text-gray-600 font-bold">{packageData.clientPhone}</p>
          </div>
        </div>

        {packageData.serviceRequirement === 'vendors' && packageData.venueDetails && (
          <div className="flex justify-between border-b pb-2">
            <span className="font-bold text-gray-700">Venue Details</span>
            <div className="text-right max-w-[60%]">
              <p className="text-sm text-gray-600">{packageData.venueDetails}</p>
            </div>
          </div>
        )}

        {packageData.selectedVenue && (
          <div className="flex justify-between border-b pb-2">
            <span className="font-bold text-gray-700">Venue</span>
            <div className="text-right">
              <p>{packageData.selectedVenue.name}</p>

              {/* --- UPDATED: Venue Review Pricing Logic --- */}
              {(() => {
                const cost = getVenueCost();
                const display = getDiscountedDisplay(cost);
                return display ? (
                  <>
                    <p className="text-xs text-gray-400 line-through">₹{display.original.toLocaleString()}</p>
                    <p className="text-sm font-semibold text-[#0B71B9]">₹{display.discounted.toLocaleString()}</p>
                    <span className="inline-block mt-0.5 text-[10px] bg-blue-100 text-[#0B71B9] px-2 py-0.5 rounded-full font-semibold">30% OFF</span>
                  </>
                ) : (
                  <p className="text-sm text-gray-500">₹{cost.toLocaleString()}</p>
                );
              })()}
            </div>
          </div>
        )}

        {packageData.cuisineType && !hasVenuePlatePricing() && (
          <div className="flex justify-between border-b pb-2">
            <span className="font-bold text-gray-700">Catering</span>
            <div className="text-right">
              <p>{CATERING_OPTIONS.cuisineTypes.find(c => c.id === packageData.cuisineType)?.name} ({packageData.numberOfPlates} plates)</p>
              <p className="text-sm text-gray-500">
                ₹{(CATERING_OPTIONS.cuisineTypes.find(c => c.id === packageData.cuisineType)?.pricePerPlate * packageData.numberOfPlates).toLocaleString()}
              </p>
            </div>
          </div>
        )}

        {packageData.decorStyle && (
          <div className="flex justify-between border-b pb-2">
            <span className="font-bold text-gray-700">Décor</span>
            <div className="text-right">
              <p>{packageData.decorStyle.name}</p>
              <p className="text-sm text-gray-500">₹{packageData.decorStyle.price.toLocaleString()}</p>
            </div>
          </div>
        )}

        {[
          { key: 'selectedCaterer', label: 'Caterer' },
          { key: 'selectedDecorator', label: 'Decorator' },
          { key: 'selectedPhotographer', label: 'Photographer' },
          { key: 'selectedDJ', label: 'DJ' },
          { key: 'selectedMehndiArtist', label: 'Mehndi Artist' },
          { key: 'selectedMakeupArtist', label: 'Makeup Artist' },
          { key: 'selectedAnchor', label: 'Anchor/Emcee' },
          { key: 'selectedChoreographer', label: 'Choreographer' },
          { key: 'selectedMusicBand', label: 'Music Band' },
        ].map(({ key, label }) => {
          const vendor = packageData[key];
          if (!vendor) return null;
          const price = getVendorPrice(vendor);
          return (
            <div className="flex justify-between border-b pb-2" key={key}>
              <span className="font-bold text-gray-700">{label}</span>
              <div className="text-right">
                <p>{getVendorName(vendor)}</p>
                {price ? (() => {
                  const display = getDiscountedDisplay(price);
                  return display ? (
                    <div className="text-right">
                      <p className="text-xs text-gray-400 line-through">
                        ₹{display.original.toLocaleString()}
                      </p>
                      <p className="text-sm font-semibold text-gray-700">
                        ₹{display.discounted.toLocaleString()}
                      </p>
                      <span className="inline-block mt-0.5 text-[10px] bg-blue-100 text-[#0B71B9] px-2 py-0.5 rounded-full font-semibold">
                        30% OFF
                      </span>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">₹{price.toLocaleString()}</p>
                  );
                })() : (
                  <p className="text-sm text-gray-500">Pricing to be confirmed</p>
                )}

              </div>
            </div>
          );
        })}

        <div className="flex justify-between pt-2">
          <span className="text-xl font-bold text-gray-800">Total Estimated Cost</span>
          <span className="text-xl font-bold text-[#0B71B9]">₹{calculateTotal().toLocaleString()}</span>
        </div>

        {/* Coordination Info */}
        {packageData.coordinationType && (
          <div className="flex justify-between border-t pt-2">
            <span className="font-bold text-gray-700">Coordination</span>
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">
                {packageData.coordinationType === 'full_management' ? 'Full Management by Dream Events' : 'Self Managed'}
              </p>
            </div>
          </div>
        )}

        {/* Other Services */}
        {packageData.otherServices.length > 0 && (
          <div className="flex justify-between border-t pt-2">
            <span className="font-bold text-gray-700">Other Services</span>
            <div className="text-right">
              <div className="flex flex-wrap gap-1 justify-end">
                {packageData.otherServices.map(s => (
                  <span key={s} className="text-xs bg-blue-100 text-[#0B71B9] px-2 py-1 rounded-full font-medium">{s}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // --- Step 5: Payment ---
  const handleAddToWishlist = async () => {
    if (!user) {
      alert('Please login to add items to wishlist.');
      navigate('/userlogin', { state: { from: location } });
      return;
    }

    const wishlistItem = {
      itemType: 'customPackage',
      itemDetails: {
        name: `Custom Package - ${packageData.eventType || 'Event'}`,
        image: '',
        price: calculateTotal(),
        category: 'Custom Package',
        description: `Custom package with ${packageData.guestCount || 0} guests`,
        location: packageData.venue?.location || '',
      },
      customPackageConfig: {
        venues: packageData.venue ? [packageData.venue] : [],
        vendors: packageData.vendors || [],
        totalPrice: calculateTotal(),
        eventDate: packageData.eventDate,
        guestCount: packageData.guestCount,
      },
      notes: `Custom package for ${packageData.guestCount} guests`,
    };

    try {
      await addToWishlist(wishlistItem);
    } catch (error) {
      console.error('Failed to add to wishlist:', error);
    }
  };

  const renderPayment = () => (
    <div className="text-center space-y-6 animate-fadeIn py-10">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
        <FiCheck className="w-10 h-10 text-green-600" />
      </div>
      <h2 className="text-3xl font-bold text-gray-800">Ready to Book!</h2>
      <p className="text-gray-600 max-w-md mx-auto">
        Your custom package is ready. The total amount is <span className="font-bold text-gray-900">₹{calculateTotal().toLocaleString()}</span>.
        What would you like to do?
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
        <button
          onClick={handlePayment}
          className="px-8 py-4 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white font-bold rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
        >
          Proceed to Payment
        </button>
        <button
          onClick={handleAddToWishlist}
          className="px-8 py-4 bg-white border-2 border-[#0B71B9] text-[#0B71B9] font-bold rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all hover:bg-blue-50/50 flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          Add to Wishlist
        </button>
      </div>
      <p className="text-sm text-gray-500">
        Save to wishlist to compare or book later!
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          {user && (user.photoURL || user.image || user.avatar || user.picture) && (
            <div className="flex justify-center mb-4">
              <img
                src={user.photoURL || user.image || user.avatar || user.picture}
                alt={user.name || "User"}
                className="w-16 h-16 rounded-full border-2 border-pink-500 shadow-md object-cover"
                onError={(e) => e.target.style.display = 'none'}
              />
            </div>
          )}
          <h1 className="text-4xl font-extrabold text-gray-900 mb-2">Customize Your Package</h1>
          <p className="text-lg text-gray-600">Create your perfect event in 5 simple steps</p>
        </div>

        {renderStepIndicator()}

        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-10">
          {currentStep === 1 && renderEventBasics()}
          {currentStep === 2 && renderVendorServices()}
          {currentStep === 3 && renderCoordination()}
          {currentStep === 4 && renderReview()}
          {currentStep === 5 && renderPayment()}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
            {currentStep > 1 && (
              <button
                type="button"
                onClick={handleBack}
                className="px-6 py-2 rounded-lg font-semibold text-gray-600 hover:bg-gray-100"
              >
                Back
              </button>
            )}

            {currentStep < 5 && (
              <button
                type="button"
                onClick={handleNext}
                className="px-8 py-3 bg-[#0B71B9] text-white rounded-lg font-bold hover:bg-[#001B44] transition-colors shadow-md ml-auto"
              >
                Next Step
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Custom Requirement Modal */}
      {showCustomRequestModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowCustomRequestModal(false)}
          />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden transform transition-all animate-fadeIn">
            <div className="bg-gradient-to-r from-[#0B71B9] to-blue-500 px-6 py-4 flex items-center justify-between text-white">
              <h3 className="text-xl font-bold flex items-center gap-2 text-white">
                <FiMessageSquare /> Submit Custom Requirements
              </h3>
              <button
                onClick={() => setShowCustomRequestModal(false)}
                className="text-white hover:text-blue-100 text-2xl transition-colors"
                type="button"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCustomRequestSubmit} className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
              <p className="text-sm text-gray-600">
                Tell us exactly what you need for your perfect event. Our planning team will review your requirements and get back to you within 24 hours.
              </p>

              <div className="space-y-4">
                <h4 className="text-sm font-bold text-[#001B44] border-l-4 border-[#0B71B9] pl-2">Event Details</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Event Name</label>
                    <input
                      type="text"
                      readOnly
                      value={packageData.eventName}
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-500 cursor-not-allowed text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Event Date</label>
                    <input
                      type="date"
                      value={customRequestForm.eventDate || packageData.eventDate}
                      onChange={(e) => setCustomRequestForm({ ...customRequestForm, eventDate: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Guest Count</label>
                    <input
                      type="number"
                      value={customRequestForm.guestCount || packageData.guestCount}
                      onChange={(e) => setCustomRequestForm({ ...customRequestForm, guestCount: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent outline-none transition-all text-sm"
                      placeholder="e.g. 200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Budget (Approx)</label>
                    <input
                      type="text"
                      value={customRequestForm.budget}
                      onChange={(e) => setCustomRequestForm({ ...customRequestForm, budget: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent outline-none transition-all text-sm"
                      placeholder="e.g. ₹5,00,000"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h4 className="text-sm font-bold text-[#001B44] border-l-4 border-[#0B71B9] pl-2">Requirements</h4>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Requirements & Special Notes *</label>
                  <textarea
                    required
                    rows={4}
                    value={customRequestForm.requirements}
                    onChange={(e) => setCustomRequestForm({ ...customRequestForm, requirements: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent outline-none transition-all text-sm resize-none"
                    placeholder="Tell us about specific themes, cuisines, services, or anything else you have in mind..."
                  />
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={submittingCustomRequest}
                  className={`w-full bg-[#0B71B9] hover:bg-[#001B44] text-white py-4 rounded-xl font-bold shadow-lg transition-all transform active:scale-95 flex justify-center items-center gap-2 ${submittingCustomRequest ? "opacity-70 cursor-not-allowed" : ""
                    }`}
                >
                  {submittingCustomRequest ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Submitting...
                    </>
                  ) : (
                    "Submit My Requirements"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vendor Request Modal (When no results found) */}
      {showVendorRequestModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowVendorRequestModal(false)}
          />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden transform transition-all animate-fadeIn">
            <div className="bg-gradient-to-r from-[#0B71B9] to-blue-500 px-6 py-4 flex items-center justify-between text-white">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <FiMessageSquare /> Request {vendorRequestForm.category.charAt(0).toUpperCase() + vendorRequestForm.category.slice(1)}
              </h3>
              <button
                type="button"
                onClick={() => setShowVendorRequestModal(false)}
                className="text-white hover:text-blue-100 text-2xl transition-colors"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleVendorRequestSubmit} className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
              <p className="text-sm text-gray-600">
                Found nothing? Let us source the best options for you. Tell us your requirements and we'll help you find the perfect match.
              </p>

              <div className="space-y-4">
                <h4 className="text-sm font-bold text-[#001B44] border-l-4 border-[#0B71B9] pl-2">Personal Details</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={vendorRequestForm.name}
                      onChange={(e) => setVendorRequestForm({ ...vendorRequestForm, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent outline-none transition-all text-sm"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={vendorRequestForm.phone}
                      onChange={(e) => setVendorRequestForm({ ...vendorRequestForm, phone: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent outline-none transition-all text-sm"
                      placeholder="+91 1234567890"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Email Address</label>
                  <input
                    type="email"
                    value={vendorRequestForm.email}
                    onChange={(e) => setVendorRequestForm({ ...vendorRequestForm, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent outline-none transition-all text-sm"
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h4 className="text-sm font-bold text-[#001B44] border-l-4 border-[#0B71B9] pl-2">Service Requirements</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Category</label>
                    <input
                      type="text"
                      readOnly
                      value={vendorRequestForm.category.charAt(0).toUpperCase() + vendorRequestForm.category.slice(1)}
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-500 cursor-not-allowed text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Event Date</label>
                    <input
                      type="date"
                      required
                      value={vendorRequestForm.date}
                      onChange={(e) => setVendorRequestForm({ ...vendorRequestForm, date: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">Approximate Budget</label>
                    <input
                      type="text"
                      value={vendorRequestForm.budget}
                      onChange={(e) => setVendorRequestForm({ ...vendorRequestForm, budget: e.target.value })}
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
                    value={MAHARASHTRA_CITIES.filter(c => vendorRequestForm.cities.includes(c)).map(c => ({ value: c, label: c }))}
                    onChange={(selected) => setVendorRequestForm({
                      ...vendorRequestForm,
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
                    value={vendorRequestForm.requirements}
                    onChange={(e) => setVendorRequestForm({ ...vendorRequestForm, requirements: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent outline-none transition-all text-sm resize-none"
                    placeholder="e.g. Budget roughly 50k..."
                  />
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={submittingCustomRequest}
                  className={`w-full bg-[#0B71B9] hover:bg-[#001B44] text-white py-4 rounded-xl font-bold shadow-lg transition-all transform active:scale-95 flex justify-center items-center gap-2 ${submittingCustomRequest ? "opacity-70 cursor-not-allowed" : ""
                    }`}
                >
                  {submittingCustomRequest ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Sending...
                    </>
                  ) : (
                    "Send Request"
                  )}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}
