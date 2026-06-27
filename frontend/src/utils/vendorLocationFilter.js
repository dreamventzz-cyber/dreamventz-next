// Vendor location data - parsed from CSV
const VENDOR_LOCATIONS = {
  'catering_indian_basic_1': {
    vendor_name: 'Home Style Caterers',
    service_type: 'catering',
    category: 'indian',
    tier: 'basic',
    locations_served: ['Mumbai', 'Navi Mumbai', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Mumbai'
  },
  'catering_indian_basic_2': {
    vendor_name: 'Simple Bites',
    service_type: 'catering',
    category: 'indian',
    tier: 'basic',
    locations_served: ['Pune', 'Central Mumbai', 'Navi Mumbai'],
    primary_location: 'Pune'
  },
  'catering_indian_standard_1': {
    vendor_name: 'Taste of India',
    service_type: 'catering',
    category: 'indian',
    tier: 'standard',
    locations_served: ['Mumbai', 'South Mumbai', 'Central Mumbai', 'Navi Mumbai'],
    primary_location: 'Mumbai'
  },
  'catering_indian_standard_2': {
    vendor_name: 'Royal Caterers',
    service_type: 'catering',
    category: 'indian',
    tier: 'standard',
    locations_served: ['Delhi', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Delhi'
  },
  'catering_indian_premium_1': {
    vendor_name: 'Elite Catering Co.',
    service_type: 'catering',
    category: 'indian',
    tier: 'premium',
    locations_served: ['Mumbai', 'South Mumbai', 'Central Mumbai', 'Navi Mumbai'],
    primary_location: 'Mumbai'
  },
  'catering_indian_premium_2': {
    vendor_name: 'Fine Dining Express',
    service_type: 'catering',
    category: 'indian',
    tier: 'premium',
    locations_served: ['Bangalore', 'South Mumbai', 'Central Mumbai'],
    primary_location: 'Bangalore'
  },
  'catering_continental_basic_1': {
    vendor_name: 'Continental Bites',
    service_type: 'catering',
    category: 'continental',
    tier: 'basic',
    locations_served: ['Mumbai', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Mumbai'
  },
  'catering_continental_standard_1': {
    vendor_name: 'Global Cuisine',
    service_type: 'catering',
    category: 'continental',
    tier: 'standard',
    locations_served: ['Delhi', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Delhi'
  },
  'catering_continental_premium_1': {
    vendor_name: 'Luxury Continental',
    service_type: 'catering',
    category: 'continental',
    tier: 'premium',
    locations_served: ['Bangalore', 'South Mumbai', 'Central Mumbai'],
    primary_location: 'Bangalore'
  },
  'decor_traditional_basic_1': {
    vendor_name: 'Traditional Touch',
    service_type: 'decor',
    category: 'traditional',
    tier: 'basic',
    locations_served: ['Mumbai', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Mumbai'
  },
  'decor_traditional_standard_1': {
    vendor_name: 'Cultural Decor',
    service_type: 'decor',
    category: 'traditional',
    tier: 'standard',
    locations_served: ['Delhi', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Delhi'
  },
  'decor_traditional_premium_1': {
    vendor_name: 'Luxury Traditional',
    service_type: 'decor',
    category: 'traditional',
    tier: 'premium',
    locations_served: ['Chennai', 'South Mumbai', 'Central Mumbai'],
    primary_location: 'Chennai'
  },
  'decor_modern_basic_1': {
    vendor_name: 'Simple Modern',
    service_type: 'decor',
    category: 'modern',
    tier: 'basic',
    locations_served: ['Mumbai', 'Central Mumbai', 'Navi Mumbai'],
    primary_location: 'Mumbai'
  },
  'decor_modern_standard_1': {
    vendor_name: 'Modern Elegance',
    service_type: 'decor',
    category: 'modern',
    tier: 'standard',
    locations_served: ['Delhi', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Delhi'
  },
  'decor_modern_premium_1': {
    vendor_name: 'Luxury Modern',
    service_type: 'decor',
    category: 'modern',
    tier: 'premium',
    locations_served: ['Bangalore', 'South Mumbai', 'Central Mumbai'],
    primary_location: 'Bangalore'
  },
  'photo_wedding_basic_1': {
    vendor_name: 'Wedding Clicks',
    service_type: 'photography',
    category: 'wedding',
    tier: 'basic',
    locations_served: ['Mumbai', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Mumbai'
  },
  'photo_wedding_standard_1': {
    vendor_name: 'Wedding Moments',
    service_type: 'photography',
    category: 'wedding',
    tier: 'standard',
    locations_served: ['Delhi', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Delhi'
  },
  'photo_wedding_premium_1': {
    vendor_name: 'Luxury Wedding Pro',
    service_type: 'photography',
    category: 'wedding',
    tier: 'premium',
    locations_served: ['Mumbai', 'South Mumbai', 'Central Mumbai', 'Navi Mumbai'],
    primary_location: 'Mumbai'
  },
  'photo_event_basic_1': {
    vendor_name: 'Event Clicks',
    service_type: 'photography',
    category: 'event',
    tier: 'basic',
    locations_served: ['Pune', 'Central Mumbai', 'Navi Mumbai'],
    primary_location: 'Pune'
  },
  'photo_event_standard_1': {
    vendor_name: 'Capture Moments',
    service_type: 'photography',
    category: 'event',
    tier: 'standard',
    locations_served: ['Delhi', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Delhi'
  },
  'photo_event_premium_1': {
    vendor_name: 'Studio Pro',
    service_type: 'photography',
    category: 'event',
    tier: 'premium',
    locations_served: ['Bangalore', 'South Mumbai', 'Central Mumbai'],
    primary_location: 'Bangalore'
  },
  'entertainment_dj_basic_1': {
    vendor_name: 'Local DJ',
    service_type: 'entertainment',
    category: 'dj',
    tier: 'basic',
    locations_served: ['Mumbai', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Mumbai'
  },
  'entertainment_dj_standard_1': {
    vendor_name: 'Rhythm & Beats',
    service_type: 'entertainment',
    category: 'dj',
    tier: 'standard',
    locations_served: ['Delhi', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Delhi'
  },
  'entertainment_dj_premium_1': {
    vendor_name: 'Elite DJ Pro',
    service_type: 'entertainment',
    category: 'dj',
    tier: 'premium',
    locations_served: ['Mumbai', 'South Mumbai', 'Central Mumbai', 'Navi Mumbai'],
    primary_location: 'Mumbai'
  },
  'entertainment_liveband_basic_1': {
    vendor_name: 'Simple Sounds',
    service_type: 'entertainment',
    category: 'liveband',
    tier: 'basic',
    locations_served: ['Pune', 'Central Mumbai', 'Navi Mumbai'],
    primary_location: 'Pune'
  },
  'entertainment_liveband_standard_1': {
    vendor_name: 'Melody Makers',
    service_type: 'entertainment',
    category: 'liveband',
    tier: 'standard',
    locations_served: ['Delhi', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Delhi'
  },
  'entertainment_liveband_premium_1': {
    vendor_name: 'Live Band Express',
    service_type: 'entertainment',
    category: 'liveband',
    tier: 'premium',
    locations_served: ['Mumbai', 'South Mumbai', 'Central Mumbai', 'Navi Mumbai'],
    primary_location: 'Mumbai'
  },
  'other_makeup_basic_1': {
    vendor_name: 'Basic Makeup',
    service_type: 'other',
    category: 'makeup',
    tier: 'basic',
    locations_served: ['Mumbai', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Mumbai'
  },
  'other_makeup_standard_1': {
    vendor_name: 'Glamour Studio',
    service_type: 'other',
    category: 'makeup',
    tier: 'standard',
    locations_served: ['Delhi', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Delhi'
  },
  'other_makeup_premium_1': {
    vendor_name: 'Luxury Makeup',
    service_type: 'other',
    category: 'makeup',
    tier: 'premium',
    locations_served: ['Mumbai', 'South Mumbai', 'Central Mumbai', 'Navi Mumbai'],
    primary_location: 'Mumbai'
  },
  'other_mehndi_basic_1': {
    vendor_name: 'Simple Mehndi',
    service_type: 'other',
    category: 'mehndi',
    tier: 'basic',
    locations_served: ['Mumbai', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Mumbai'
  },
  'other_mehndi_standard_1': {
    vendor_name: 'Artistic Mehndi',
    service_type: 'other',
    category: 'mehndi',
    tier: 'standard',
    locations_served: ['Delhi', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Delhi'
  },
  'other_mehndi_premium_1': {
    vendor_name: 'Luxury Mehndi Art',
    service_type: 'other',
    category: 'mehndi',
    tier: 'premium',
    locations_served: ['Mumbai', 'South Mumbai', 'Central Mumbai', 'Navi Mumbai'],
    primary_location: 'Mumbai'
  },
  'other_transport_basic_1': {
    vendor_name: 'Simple Transport',
    service_type: 'other',
    category: 'transport',
    tier: 'basic',
    locations_served: ['Mumbai', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Mumbai'
  },
  'other_transport_standard_1': {
    vendor_name: 'Comfort Transport',
    service_type: 'other',
    category: 'transport',
    tier: 'standard',
    locations_served: ['Delhi', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Delhi'
  },
  'other_transport_premium_1': {
    vendor_name: 'Luxury Transport',
    service_type: 'other',
    category: 'transport',
    tier: 'premium',
    locations_served: ['Mumbai', 'South Mumbai', 'Central Mumbai', 'Navi Mumbai'],
    primary_location: 'Mumbai'
  },
  'other_security_basic_1': {
    vendor_name: 'Basic Security',
    service_type: 'other',
    category: 'security',
    tier: 'basic',
    locations_served: ['Mumbai', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Mumbai'
  },
  'other_security_standard_1': {
    vendor_name: 'Professional Security',
    service_type: 'other',
    category: 'security',
    tier: 'standard',
    locations_served: ['Delhi', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Delhi'
  },
  'other_security_premium_1': {
    vendor_name: 'Elite Security',
    service_type: 'other',
    category: 'security',
    tier: 'premium',
    locations_served: ['Mumbai', 'South Mumbai', 'Central Mumbai', 'Navi Mumbai'],
    primary_location: 'Mumbai'
  },
  'other_planning_basic_1': {
    vendor_name: 'Basic Planning',
    service_type: 'other',
    category: 'planning',
    tier: 'basic',
    locations_served: ['Mumbai', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Mumbai'
  },
  'other_planning_standard_1': {
    vendor_name: 'Professional Planning',
    service_type: 'other',
    category: 'planning',
    tier: 'standard',
    locations_served: ['Delhi', 'Central Mumbai', 'South Mumbai'],
    primary_location: 'Delhi'
  },
  'other_planning_premium_1': {
    vendor_name: 'Luxury Planning',
    service_type: 'other',
    category: 'planning',
    tier: 'premium',
    locations_served: ['Mumbai', 'South Mumbai', 'Central Mumbai', 'Navi Mumbai'],
    primary_location: 'Mumbai'
  }
};

// Available locations for filtering
export const AVAILABLE_LOCATIONS = [
  'Central Mumbai',
  'South Mumbai',
  'Navi Mumbai',
  'Thane',
  'Kalyan',
  'Dombivli'
];

// Location mapping for better UX
export const LOCATION_MAPPING = {
  'Central Mumbai': 'Central Mumbai',
  'South Mumbai': 'South Mumbai',
  'Navi Mumbai': 'Navi Mumbai',
  'Thane': 'Thane',
  'Kalyan': 'Kalyan',
  'Dombivli': 'Dombivli'
};

/**
 * Check if a vendor serves a specific location
 * @param {string} vendorId - The vendor ID
 * @param {string} location - The location to check
 * @returns {boolean} - True if vendor serves the location
 */
export const vendorServesLocation = (vendorId, location) => {
  const vendorData = VENDOR_LOCATIONS[vendorId];
  if (!vendorData) return false;
  
  return vendorData.locations_served.includes(location);
};

/**
 * Get all vendors that serve a specific location
 * @param {string} location - The location to filter by
 * @returns {Array} - Array of vendor IDs that serve the location
 */
export const getVendorsForLocation = (location) => {
  return Object.keys(VENDOR_LOCATIONS).filter(vendorId => 
    vendorServesLocation(vendorId, location)
  );
};

/**
 * Filter vendors by location
 * @param {Array} vendors - Array of vendor objects
 * @param {string} location - The location to filter by
 * @returns {Array} - Filtered array of vendors
 */
export const filterVendorsByLocation = (vendors, location) => {
  if (!location) return vendors;
  
  return vendors.filter(vendor => 
    vendorServesLocation(vendor.id, location)
  );
};

/**
 * Get vendor location data
 * @param {string} vendorId - The vendor ID
 * @returns {Object|null} - Vendor location data or null if not found
 */
export const getVendorLocationData = (vendorId) => {
  return VENDOR_LOCATIONS[vendorId] || null;
};

/**
 * Get all locations served by a vendor
 * @param {string} vendorId - The vendor ID
 * @returns {Array} - Array of locations served by the vendor
 */
export const getVendorLocations = (vendorId) => {
  const vendorData = VENDOR_LOCATIONS[vendorId];
  return vendorData ? vendorData.locations_served : [];
};

/**
 * Get vendors grouped by service type and location
 * @param {string} location - The location to filter by
 * @returns {Object} - Vendors grouped by service type
 */
export const getVendorsByServiceAndLocation = (location) => {
  const filteredVendors = getVendorsForLocation(location);
  const grouped = {};
  
  filteredVendors.forEach(vendorId => {
    const vendorData = VENDOR_LOCATIONS[vendorId];
    if (!grouped[vendorData.service_type]) {
      grouped[vendorData.service_type] = {};
    }
    if (!grouped[vendorData.service_type][vendorData.category]) {
      grouped[vendorData.service_type][vendorData.category] = {};
    }
    if (!grouped[vendorData.service_type][vendorData.category][vendorData.tier]) {
      grouped[vendorData.service_type][vendorData.category][vendorData.tier] = [];
    }
    grouped[vendorData.service_type][vendorData.category][vendorData.tier].push(vendorId);
  });
  
  return grouped;
};

export default VENDOR_LOCATIONS; 