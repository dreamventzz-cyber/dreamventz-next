/**
 * Category Constants for Vendor and Venue Filtering System
 * This file contains all categories, subcategories, and filter options
 * for both vendors and venues in the DreamVentz application.
 */

// ==================== VENDOR CATEGORIES ====================

/**
 * Main Vendor Category Types
 */
export const VENDOR_TYPES = {
  PHOTOGRAPHER: 'photographer',
  VIDEOGRAPHER: 'videographer',
  CINEMATOGRAPHER: 'cinematographer',
  MEHNDI: 'mehndi',
  MAKEUP: 'makeup',
  CATERER: 'catering',
  DECORATOR: 'decor',
  DJ: 'dj',
  BAND: 'bands',
  ARTISTS: 'artists',
  INVITES: 'invites',
  FASHION: 'fashion',
  ENTERTAINER: 'entertainer'
};

/**
 * Photography & Videography Sub-categories
 */
export const PHOTOGRAPHY_SUBCATEGORIES = [
  { id: 'wedding_photographer', label: 'Wedding Photographer', icon: '📸' },
  { id: 'candid_photographer', label: 'Candid Photographer', icon: '📷' },
  { id: 'pre_wedding_photographer', label: 'Pre-Wedding Photographer', icon: '💑' },
  { id: 'cinematographer', label: 'Cinematographer', icon: '🎬' },
  { id: 'videographer', label: 'Videographer', icon: '🎥' },
  { id: 'photo_video_editor', label: 'Photo/Video Editing Services', icon: '✂️' }
];

/**
 * Mehndi (Henna) Artists Sub-categories
 */
export const MEHNDI_SUBCATEGORIES = [
  { id: 'bridal_mehndi', label: 'Bridal Mehndi', icon: '👰' },
  { id: 'arabic_mehndi', label: 'Arabic Mehndi', icon: '🌿' },
  { id: 'traditional_mehndi', label: 'Traditional Mehndi', icon: '🎨' },
  { id: 'tattoo_mehndi', label: 'Tattoo Mehndi', icon: '✍️' },
  { id: 'home_service_mehndi', label: 'Home Service Mehndi', icon: '🏠' }
];

/**
 * Makeup Artists Sub-categories
 */
export const MAKEUP_SUBCATEGORIES = [
  { id: 'bridal_makeup', label: 'Bridal Makeup', icon: '💄' },
  { id: 'glam_makeup', label: 'Glam Makeup', icon: '✨' },
  { id: 'natural_bridal_makeup', label: 'Natural Bridal Makeup', icon: '🌸' },
  { id: 'certified_mua', label: 'Certified Makeup Artists (MUA)', icon: '🎓' },
  { id: 'party_makeup', label: 'Party Makeup', icon: '🎉' },
  { id: 'hd_makeup', label: 'HD Makeup', icon: '📺' }
];

/**
 * All Vendor Categories with metadata
 */
export const VENDOR_CATEGORIES = [
  {
    id: 'photographer',
    label: 'Photographer',
    icon: '📸',
    description: 'Professional wedding and event photographers',
    subcategories: PHOTOGRAPHY_SUBCATEGORIES.filter(s => s.id.includes('photographer'))
  },
  {
    id: 'videographer',
    label: 'Videographer',
    icon: '🎥',
    description: 'Professional video coverage for events',
    subcategories: PHOTOGRAPHY_SUBCATEGORIES.filter(s => s.id.includes('video'))
  },
  {
    id: 'cinematographer',
    label: 'Cinematographer',
    icon: '🎬',
    description: 'Cinematic wedding film makers',
    subcategories: []
  },
  {
    id: 'mehndi',
    label: 'Mehndi Artist',
    icon: '🌿',
    description: 'Traditional and modern mehndi designs',
    subcategories: MEHNDI_SUBCATEGORIES
  },
  {
    id: 'makeup',
    label: 'Makeup Artist',
    icon: '💄',
    description: 'Professional bridal and party makeup',
    subcategories: MAKEUP_SUBCATEGORIES
  },
  {
    id: 'catering',
    label: 'Caterer',
    icon: '🍽️',
    description: 'Food and beverage services',
    subcategories: []
  },
  {
    id: 'decor',
    label: 'Decorator',
    icon: '🎊',
    description: 'Event decoration and styling',
    subcategories: []
  },
  {
    id: 'dj',
    label: 'DJ',
    icon: '🎧',
    description: 'Music and entertainment',
    subcategories: []
  },
  {
    id: 'bands',
    label: 'Band',
    icon: '🎺',
    description: 'Live music and bands',
    subcategories: []
  },
  {
    id: 'Artists',
    label: 'Artist',
    icon: '🎤',
    description: 'Live stage performers',
    subcategories: []
  },
  {
    id: 'invites',
    label: 'Invitations & Gifts',
    icon: '💌',
    description: 'Wedding invitations and gift services',
    subcategories: []
  },
  {
    id: 'fashion',
    label: 'Fashion',
    icon: '👗',
    description: 'Bridal and groom fashion',
    subcategories: []
  },
  {
    id: 'entertainer',
    label: 'Entertainer',
    icon: '🎭',
    description: 'Entertainment services',
    subcategories: []
  }
];

// ==================== VENUE CATEGORIES ====================

/**
 * Venue Types
 */
export const VENUE_TYPES = [
  { id: 'banquet_hall', label: 'Banquet Hall', icon: '🏛️' },
  { id: 'wedding_venue', label: 'Wedding Venue', icon: '💒' },
  { id: 'event_venue', label: 'Event Venue', icon: '🎪' },
  { id: 'marriage_hall', label: 'Marriage Hall', icon: '🏰' },
  { id: 'lawn_banquet', label: 'Lawn + Banquet', icon: '🌳' },
  { id: 'indoor_banquet', label: 'Indoor Banquet', icon: '🏢' },
  { id: 'outdoor_venue', label: 'Outdoor Venue', icon: '☀️' },
  { id: 'farmhouse', label: 'Farmhouse', icon: '🏡' },
  { id: 'resort', label: 'Resort', icon: '🏖️' },
  { id: 'hotel', label: 'Hotel', icon: '🏨' },
  { id: 'beach', label: 'Beach Venue', icon: '🏝️' },
  { id: 'restaurant', label: 'Restaurant', icon: '🍽️' }
];

/**
 * Venue Capacity Categories
 */
export const VENUE_CAPACITY_CATEGORIES = [
  { id: 'small', label: 'Small Venue (50-200 Guests)', minCapacity: 50, maxCapacity: 200, icon: '👥' },
  { id: 'medium', label: 'Medium Venue (200-400 Guests)', minCapacity: 200, maxCapacity: 400, icon: '👨‍👩‍👧‍👦' },
  { id: 'large', label: 'Large Venue (400-700 Guests)', minCapacity: 400, maxCapacity: 700, icon: '🎭' },
  { id: 'extra_large', label: 'Extra Large Venue (700+ Guests)', minCapacity: 700, maxCapacity: Infinity, icon: '🏟️' }
];

/**
 * Food & Catering Categories for Venues
 */
export const VENUE_FOOD_CATEGORIES = [
  { id: 'veg_catering', label: 'Veg Catering', icon: '🥗' },
  { id: 'pure_veg', label: 'Pure Veg Venue', icon: '🥬' },
  { id: 'non_veg_allowed', label: 'Non-Veg Allowed', icon: '🍖' },
  { id: 'buffet_only', label: 'Buffet-Only Venue', icon: '🍽️' },
  { id: 'no_outside_catering', label: 'No Outside Catering Allowed', icon: '🚫' },
  { id: 'outside_catering_allowed', label: 'Outside Catering Allowed', icon: '✅' }
];

/**
 * Venue Facilities/Services Categories
 */
export const VENUE_FACILITIES = [
  { id: 'ac_hall', label: 'AC Hall', icon: '❄️' },
  { id: 'parking_available', label: 'Parking Available', icon: '🅿️' },
  { id: 'valet_parking', label: 'Valet Parking', icon: '🚗' },
  { id: 'changing_rooms', label: 'Changing Rooms Available', icon: '🚿' },
  { id: 'decoration_provided', label: 'Decoration Provided', icon: '🎀' },
  { id: 'outside_decorator_allowed', label: 'Outside Decorator Allowed', icon: '🎨' },
  { id: 'in_house_food', label: 'In-house Food Only', icon: '👨‍🍳' },
  { id: 'alcohol_allowed', label: 'Alcohol Allowed', icon: '🍷' },
  { id: 'no_alcohol', label: 'No Alcohol', icon: '🚫🍺' },
  { id: 'dj_allowed', label: 'DJ/Music Allowed', icon: '🎵' },
  { id: 'late_night_allowed', label: 'Late Night Allowed', icon: '🌙' },
  { id: 'lodging_available', label: 'Lodging Available', icon: '🛏️' },
  { id: 'wifi_available', label: 'WiFi Available', icon: '📶' }
];

/**
 * Venue Policy Filters
 */
export const VENUE_POLICIES = [
  { id: 'no_outside_decorator', label: 'No Outside Decorator Allowed', icon: '🚫' },
  { id: 'no_outside_dj', label: 'No Outside DJ/Music Late Night', icon: '🔇' },
  { id: 'timing_specific', label: 'Timing Slot Specific', icon: '⏰' },
  { id: 'cancellable', label: 'Cancellable Booking', icon: '↩️' },
  { id: 'non_cancellable', label: 'Non-Cancellable', icon: '🔒' }
];

// ==================== ADVANCED FILTERS ====================

/**
 * Vendor Advanced Filters
 */
export const VENDOR_ADVANCED_FILTERS = [
  { id: 'featured', label: 'Featured Vendors', icon: '⭐' },
  { id: 'budget_friendly', label: 'Budget Friendly', icon: '💰' },
  { id: 'premium', label: 'Premium Vendors', icon: '👑' },
  { id: 'trending', label: 'Trending / Popular', icon: '🔥' },
  { id: 'offers_available', label: 'Offers / Packages Available', icon: '🎁' },
  { id: 'top_rated', label: 'Top Rated (4.5+)', icon: '🌟' },
  { id: 'instant_booking', label: 'Instant Booking', icon: '⚡' }
];

/**
 * Venue Advanced Filters
 */
export const VENUE_ADVANCED_FILTERS = [
  { id: 'low_rent', label: 'Low Rent Price', icon: '💵' },
  { id: 'premium_venue', label: 'High-End Premium Venues', icon: '👑' },
  { id: 'lawn_indoor_combo', label: 'Lawn + Indoor Flex Combo', icon: '🏡' },
  { id: 'strict_policies', label: 'Strict Policies Venue', icon: '📋' },
  { id: 'decor_friendly', label: 'Decor-Friendly Venues', icon: '🎊' },
  { id: 'top_rated', label: 'Top Rated (4.5+)', icon: '🌟' }
];

/**
 * Budget Ranges for filtering
 */
export const BUDGET_RANGES = {
  vendor: [
    { id: 'under_5k', label: 'Under ₹5,000', min: 0, max: 5000 },
    { id: '5k_10k', label: '₹5,000 - ₹10,000', min: 5000, max: 10000 },
    { id: '10k_20k', label: '₹10,000 - ₹20,000', min: 10000, max: 20000 },
    { id: '20k_50k', label: '₹20,000 - ₹50,000', min: 20000, max: 50000 },
    { id: 'above_50k', label: 'Above ₹50,000', min: 50000, max: Infinity }
  ],
  venue: [
    { id: 'under_50k', label: 'Under ₹50,000', min: 0, max: 50000 },
    { id: '50k_1L', label: '₹50,000 - ₹1,00,000', min: 50000, max: 100000 },
    { id: '1L_2L', label: '₹1,00,000 - ₹2,00,000', min: 100000, max: 200000 },
    { id: '2L_5L', label: '₹2,00,000 - ₹5,00,000', min: 200000, max: 500000 },
    { id: 'above_5L', label: 'Above ₹5,00,000', min: 500000, max: Infinity }
  ]
};

/**
 * Location/City options
 */
export const CITIES = [
  { id: 'mumbai', label: 'Mumbai' },
  { id: 'delhi', label: 'Delhi' },
  { id: 'bangalore', label: 'Bangalore' },
  { id: 'pune', label: 'Pune' },
  { id: 'hyderabad', label: 'Hyderabad' },
  { id: 'chennai', label: 'Chennai' },
  { id: 'kolkata', label: 'Kolkata' },
  { id: 'thane', label: 'Thane' },
  { id: 'navi_mumbai', label: 'Navi Mumbai' },
  { id: 'kalwa', label: 'Kalwa' },
  { id: 'airoli', label: 'Airoli' },
  { id: 'mulund', label: 'Mulund' },
  { id: 'ghatkopar', label: 'Ghatkopar' },
  { id: 'dombivli', label: 'Dombivli' }
];

// ==================== FILTER HELPER FUNCTIONS ====================

/**
 * Get vendor category by ID
 * @param {string} categoryId - Category ID
 * @returns {object|undefined} Category object
 */
export const getVendorCategory = (categoryId) => {
  return VENDOR_CATEGORIES.find(cat => cat.id === categoryId);
};

/**
 * Get venue type by ID
 * @param {string} typeId - Type ID
 * @returns {object|undefined} Type object
 */
export const getVenueType = (typeId) => {
  return VENUE_TYPES.find(type => type.id === typeId);
};

/**
 * Get capacity category for a given guest count
 * @param {number} guestCount - Number of guests
 * @returns {object|undefined} Capacity category object
 */
export const getCapacityCategory = (guestCount) => {
  return VENUE_CAPACITY_CATEGORIES.find(
    cat => guestCount >= cat.minCapacity && guestCount <= cat.maxCapacity
  );
};

/**
 * Get budget range for a given price
 * @param {number} price - Price value
 * @param {string} type - 'vendor' or 'venue'
 * @returns {object|undefined} Budget range object
 */
export const getBudgetRange = (price, type = 'vendor') => {
  const ranges = BUDGET_RANGES[type] || BUDGET_RANGES.vendor;
  return ranges.find(range => price >= range.min && price <= range.max);
};

/**
 * Normalize vendor type/category for filtering
 * @param {string} type - Raw type string
 * @returns {string} Normalized category
 */
export const normalizeVendorType = (type) => {
  if (!type) return '';
  const normalized = String(type).toLowerCase().trim();
  
  const typeMap = {
    'caterer': 'catering',
    'catering': 'catering',
    'decor': 'decor',
    'decorator': 'decor',
    'photography': 'photographer',
    'photographer': 'photographer',
    'mehndi': 'mehndi',
    'mehndiartist': 'mehndi',
    'mehndi artist': 'mehndi',
    'makeup': 'makeup',
    'makeupartist': 'makeup',
    'makeup artist': 'makeup',
    'dj': 'dj',
    'band': 'bands',
    'bands': 'bands',
    'artist': 'Artists',
    'Artists': 'Artists',
    'invites': 'invites',
    'gifts': 'invites',
    'fashion': 'fashion',
    'entertainer': 'entertainer',
    'videographer': 'videographer',
    'cinematographer': 'cinematographer'
  };
  
  return typeMap[normalized] || normalized;
};

/**
 * Extract venue policies from venue data
 * @param {object} venue - Venue object
 * @returns {object} Extracted policy flags
 */
export const extractVenuePolicies = (venue) => {
  if (!venue?.policies) return {};
  
  const policies = venue.policies;
  
  return {
    isAC: policies.OtherPolicies?.some(p => p.toLowerCase().includes('air conditioned')),
    hasParking: policies.parking?.some(p => p.toLowerCase().includes('parking space')),
    hasValetParking: policies.parking?.some(p => p.toLowerCase().includes('valet')),
    hasChangingRooms: policies.changingRoom?.length > 0,
    decorProvided: policies.decoration?.some(p => p.toLowerCase().includes('decor provided')),
    outsideDecoratorAllowed: !policies.decoration?.some(p => p.toLowerCase().includes('no outside')),
    noOutsideFood: policies.food?.some(p => p.toLowerCase().includes('no outside food')),
    noNonVeg: policies.food?.some(p => p.toLowerCase().includes('no non-veg')),
    alcoholAllowed: !policies.Alcohol?.some(p => p.toLowerCase().includes('no alcohol')),
    lodgingAvailable: !policies.lodging?.some(p => p.toLowerCase().includes('no rooms')),
    lateMusicAllowed: !policies.OtherPolicies?.some(p => p.toLowerCase().includes('no music allowed late'))
  };
};

/**
 * Get all categories for search/filter UI
 * @returns {array} Combined vendor and venue categories
 */
export const getAllCategories = () => {
  return {
    vendors: VENDOR_CATEGORIES,
    venues: {
      types: VENUE_TYPES,
      capacity: VENUE_CAPACITY_CATEGORIES,
      food: VENUE_FOOD_CATEGORIES,
      facilities: VENUE_FACILITIES
    },
    advanced: {
      vendor: VENDOR_ADVANCED_FILTERS,
      venue: VENUE_ADVANCED_FILTERS
    },
    budget: BUDGET_RANGES,
    cities: CITIES
  };
};

/**
 * Map vendor services to subcategories
 * @param {array} services - Array of service strings
 * @returns {array} Matched subcategory IDs
 */
export const mapServicesToSubcategories = (services) => {
  if (!services || !Array.isArray(services)) return [];
  
  const serviceMap = {
    'wedding photographer': 'wedding_photographer',
    'candid photographer': 'candid_photographer',
    'pre-wedding photoshoot': 'pre_wedding_photographer',
    'pre-wedding photographer': 'pre_wedding_photographer',
    'cinematographer': 'cinematographer',
    'videographer': 'videographer',
    'videography': 'videographer',
    'editing': 'photo_video_editor',
    'photo/video editing': 'photo_video_editor',
    'bridal mehndi': 'bridal_mehndi',
    'arabic mehndi': 'arabic_mehndi',
    'traditional mehndi': 'traditional_mehndi',
    'tattoo mehndi': 'tattoo_mehndi',
    'heena artist': 'traditional_mehndi',
    'bride makeup': 'bridal_makeup',
    'bridal makeup': 'bridal_makeup',
    'glam makeup': 'glam_makeup',
    'normal makeup': 'natural_bridal_makeup',
    'hd makeup': 'hd_makeup',
    'party makeup': 'party_makeup'
  };
  
  return services
    .map(service => serviceMap[service.toLowerCase()])
    .filter(Boolean);
};

export default {
  VENDOR_TYPES,
  VENDOR_CATEGORIES,
  PHOTOGRAPHY_SUBCATEGORIES,
  MEHNDI_SUBCATEGORIES,
  MAKEUP_SUBCATEGORIES,
  VENUE_TYPES,
  VENUE_CAPACITY_CATEGORIES,
  VENUE_FOOD_CATEGORIES,
  VENUE_FACILITIES,
  VENUE_POLICIES,
  VENDOR_ADVANCED_FILTERS,
  VENUE_ADVANCED_FILTERS,
  BUDGET_RANGES,
  CITIES,
  getVendorCategory,
  getVenueType,
  getCapacityCategory,
  getBudgetRange,
  normalizeVendorType,
  extractVenuePolicies,
  getAllCategories,
  mapServicesToSubcategories
};
