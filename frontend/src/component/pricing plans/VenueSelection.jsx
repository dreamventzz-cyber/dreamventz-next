// import { useState, useEffect, useMemo } from 'react';
// import { FiHome, FiDroplet, FiSquare, FiWifi, FiFilm, FiZap, FiCoffee, FiArrowRight, FiArrowLeft, FiCheck, FiStar, FiCalendar, FiDollarSign, FiUsers, FiInfo, FiX, FiFilter, FiChevronDown, FiChevronUp, FiMapPin } from 'react-icons/fi';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';
// // Custom styles for date picker
// import './datepicker-custom.css';

// // Venue Category Constants
// const VENUE_TYPES = [
//   { id: 'banquet', label: 'Banquet Hall', icon: '🏛️' },
//   { id: 'lawn', label: 'Lawn/Garden', icon: '🌳' },
//   { id: 'hotel', label: 'Hotel Ballroom', icon: '🏨' },
//   { id: 'beach', label: 'Beach Venue', icon: '🏖️' },
//   { id: 'farmhouse', label: 'Farm House', icon: '🏡' },
//   { id: 'resort', label: 'Resort', icon: '🌴' },
//   { id: 'palace', label: 'Palace/Heritage', icon: '🏰' },
//   { id: 'terrace', label: 'Terrace/Rooftop', icon: '🌆' }
// ];

// const CAPACITY_CATEGORIES = [
//   { id: 'small', label: 'Small (Up to 100)', min: 0, max: 100, icon: '👥' },
//   { id: 'medium', label: 'Medium (100-300)', min: 100, max: 300, icon: '👥👥' },
//   { id: 'large', label: 'Large (300-500)', min: 300, max: 500, icon: '👥👥👥' },
//   { id: 'grand', label: 'Grand (500+)', min: 500, max: 10000, icon: '🎉' }
// ];

// const FOOD_CATEGORIES = [
//   { id: 'pure_veg', label: 'Pure Veg Venue', icon: '🥬' },
//   { id: 'non_veg', label: 'Non-Veg Allowed', icon: '🍗' },
//   { id: 'outside_catering', label: 'Outside Catering Allowed', icon: '🚚' },
//   { id: 'in_house', label: 'In-House Catering', icon: '👨‍🍳' }
// ];

// const FACILITY_FILTERS = [
//   { id: 'parking', label: 'Parking Available', icon: '🅿️' },
//   { id: 'ac', label: 'Air Conditioned', icon: '❄️' },
//   { id: 'outdoor', label: 'Outdoor Space', icon: '🌿' },
//   { id: 'pool', label: 'Swimming Pool', icon: '🏊' },
//   { id: 'dj_allowed', label: 'DJ Allowed', icon: '🎧' },
//   { id: 'alcohol_allowed', label: 'Alcohol Allowed', icon: '🍷' },
//   { id: 'decor_allowed', label: 'Outside Decor Allowed', icon: '🎨' },
//   { id: 'stage', label: 'Stage Available', icon: '🎭' },
//   { id: 'changing_room', label: 'Changing Rooms', icon: '👗' }
// ];

// const BUDGET_RANGES = [
//   { id: 'budget', label: 'Budget (Under ₹50K)', min: 0, max: 50000 },
//   { id: 'moderate', label: 'Moderate (₹50K - ₹1L)', min: 50000, max: 100000 },
//   { id: 'premium', label: 'Premium (₹1L - ₹2L)', min: 100000, max: 200000 },
//   { id: 'luxury', label: 'Luxury (₹2L+)', min: 200000, max: 10000000 }
// ];

// const CITIES = [
//   { id: 'mumbai', label: 'Mumbai' },
//   { id: 'delhi', label: 'Delhi' },
//   { id: 'bangalore', label: 'Bangalore' },
//   { id: 'chennai', label: 'Chennai' },
//   { id: 'hyderabad', label: 'Hyderabad' },
//   { id: 'pune', label: 'Pune' },
//   { id: 'kolkata', label: 'Kolkata' },
//   { id: 'goa', label: 'Goa' },
//   { id: 'jaipur', label: 'Jaipur' },
//   { id: 'udaipur', label: 'Udaipur' }
// ];

// export default function VenueSelection({ formData = {}, onChange = () => {}, onVenueSelect, nextStep, prevStep, isMobile }) {
//   const venueDetails = formData.venueDetails || {};
  
//   const [selectedVenueType, setSelectedVenueType] = useState(venueDetails.type || formData.venueType || '');
//   const [selectedAmenities, setSelectedAmenities] = useState(venueDetails.amenities || []);
//   const [selectedVenue, setSelectedVenue] = useState(venueDetails.venue || null);
//   const [selectedDate, setSelectedDate] = useState(venueDetails.date || formData.date || '');
//   const [isPeakDate, setIsPeakDate] = useState(false);
//   const [showCalendar, setShowCalendar] = useState(false);
//   const [cateringOption, setCateringOption] = useState(venueDetails.cateringOption || 'default');
  
//   // NEW: Filter states
//   const [showFilters, setShowFilters] = useState(true); // Default to showing filters
//   const [filters, setFilters] = useState({
//     venueTypes: [],
//     capacity: '',
//     budget: '',
//     locations: [],
//     foodCategories: [],
//     facilities: []
//   });
//   const [expandedFilterSections, setExpandedFilterSections] = useState({
//     venueType: true,
//     capacity: false,
//     budget: false,
//     location: false,
//     food: false,
//     facilities: false
//   });

//   // Toggle filter section
//   const toggleFilterSection = (section) => {
//     setExpandedFilterSections(prev => ({
//       ...prev,
//       [section]: !prev[section]
//     }));
//   };

//   // Handle multi-select filter
//   const handleMultiFilter = (filterKey, value) => {
//     setFilters(prev => {
//       const current = prev[filterKey] || [];
//       const newValues = current.includes(value)
//         ? current.filter(v => v !== value)
//         : [...current, value];
//       return { ...prev, [filterKey]: newValues };
//     });
//   };

//   // Handle single-select filter
//   const handleSingleFilter = (filterKey, value) => {
//     setFilters(prev => ({
//       ...prev,
//       [filterKey]: prev[filterKey] === value ? '' : value
//     }));
//   };

//   // Clear all filters
//   const clearAllFilters = () => {
//     setFilters({
//       venueTypes: [],
//       capacity: '',
//       budget: '',
//       locations: [],
//       foodCategories: [],
//       facilities: []
//     });
//   };

//   // Count active filters
//   const activeFilterCount = useMemo(() => {
//     let count = 0;
//     Object.entries(filters).forEach(([key, value]) => {
//       if (Array.isArray(value)) count += value.length;
//       else if (value) count += 1;
//     });
//     return count;
//   }, [filters]);

//   // Check if selected date is a peak date (weekends or holidays)
//   useEffect(() => {
//     if (selectedDate) {
//       const date = new Date(selectedDate);
//       const day = date.getDay();
//       // Consider weekends as peak dates
//       const isWeekend = day === 0 || day === 6;
      
//       // Example holidays (simplified)
//       const month = date.getMonth() + 1;
//       const dayOfMonth = date.getDate();
//       const isHoliday = (
//         (month === 1 && dayOfMonth === 1) || // New Year
//         (month === 12 && dayOfMonth === 25) || // Christmas
//         (month === 10 && dayOfMonth === 31) || // Halloween
//         (month === 12 && (dayOfMonth >= 22 && dayOfMonth <= 31)) // Christmas week
//       );
      
//       setIsPeakDate(isWeekend || isHoliday);
//     }
//   }, [selectedDate]);
  
//   // Format date for display
//   const formatDate = (date) => {
//     if (!date) return '';
//     const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
//     return new Date(date).toLocaleDateString('en-US', options);
//   };
  
//   // Handle date selection
//   const handleDateSelect = (date) => {
//     setSelectedDate(date);
//     setShowCalendar(false);
//   };
  
//   // Check if date is available (example function)
//   const isDateUnavailable = (date) => {
//     // Example unavailable dates (past dates and some random dates)
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);
    
//     if (date < today) return true;
    
//     // Example: Some random dates are unavailable
//     const unavailableDates = [
//       new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2),
//       new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5),
//       new Date(today.getFullYear(), today.getMonth(), today.getDate() + 10),
//       new Date(today.getFullYear(), today.getMonth(), today.getDate() + 15),
//     ];
    
//     return unavailableDates.some(unavailableDate => 
//       date.getDate() === unavailableDate.getDate() && 
//       date.getMonth() === unavailableDate.getMonth() && 
//       date.getFullYear() === unavailableDate.getFullYear()
//     );
//   };

//   const handleNext = () => {
//     // Get the selected venue details
//     const selectedVenueData = venues.find(venue => venue.id === selectedVenue);
    
//     // Calculate venue pricing based on pricing model
//     let venueCost = 0;
//     let cateringIncluded = false;
    
//     if (selectedVenueData) {
//       const peakMultiplier = isPeakDate ? selectedVenueData.peakMultiplier : 1;
      
//       if (selectedVenueData.pricingModel === 'rent_only') {
//         venueCost = selectedVenueData.rent * peakMultiplier;
//         cateringIncluded = false;
//       } else if (selectedVenueData.pricingModel === 'catering_inclusive') {
//         venueCost = selectedVenueData.perPlatePrice * (formData.guests || 50) * peakMultiplier;
//         cateringIncluded = true;
//       } else if (selectedVenueData.pricingModel === 'hybrid') {
//         venueCost = selectedVenueData.rent * peakMultiplier;
        
//         if (cateringOption === 'in_house') {
//           venueCost += selectedVenueData.perPlatePrice * (formData.guests || 50);
//           cateringIncluded = true;
//         } else {
//           cateringIncluded = false;
//         }
//       }
//     }
    
//     // Update all venue-related fields
//     onChange('venueType', selectedVenueType);
//     onChange('venueDetails', {
//       type: selectedVenueType,
//       amenities: selectedAmenities,
//       venue: selectedVenue,
//       venueName: selectedVenueData?.name || '',
//       venueLocation: selectedVenueData?.location || '',
//       venuePricingModel: selectedVenueData?.pricingModel || '',
//       venueCost: venueCost,
//       date: selectedDate,
//       isPeakDate,
//       cateringIncluded: cateringIncluded,
//       cateringOption,
//       minSpend: selectedVenueData?.minSpend || 0
//     });
    
//     // Call the venue selection callback if provided
//     if (onVenueSelect && selectedVenueData) {
//       onVenueSelect(selectedVenueData);
//     }
    
//     nextStep();
//   };

//   const isFormValid = selectedVenueType !== '' && selectedVenue !== null;

//   // Venue data with pricing models and filter properties
//   const venues = [
//     { 
//       id: 'grand_banquet', 
//       name: 'Grand Banquet Hall', 
//       type: 'banquet',
//       icon: <FiHome />, 
//       capacity: 500,
//       location: 'mumbai',
//       locationDisplay: 'Mumbai',
//       pricingModel: 'rent_only',
//       rent: 75000,
//       perPlatePrice: null,
//       minSpend: 100000,
//       peakMultiplier: 1.5,
//       description: 'Elegant indoor venue with spacious halls',
//       image: '/public/hall.png',
//       inclusions: ['Basic lighting', 'Chairs and tables', 'Parking'],
//       popular: true,
//       // Filter properties
//       foodType: ['non_veg', 'in_house'],
//       facilities: ['parking', 'ac', 'stage', 'changing_room'],
//       rating: 4.5
//     },
//     { 
//       id: 'royal_garden', 
//       name: 'Royal Garden', 
//       type: 'lawn',
//       icon: <FiHome />, 
//       capacity: 300,
//       location: 'delhi',
//       locationDisplay: 'Delhi',
//       pricingModel: 'catering_inclusive',
//       rent: null,
//       perPlatePrice: 2500,
//       minSpend: 150000,
//       peakMultiplier: 1.3,
//       description: 'Beautiful outdoor garden setting with catering included',
//       image: '/public/hall2.jpg',
//       inclusions: ['Premium catering', 'Basic decor', 'Valet parking', 'Sound system'],
//       popular: false,
//       foodType: ['non_veg', 'in_house'],
//       facilities: ['parking', 'outdoor', 'dj_allowed', 'alcohol_allowed', 'decor_allowed'],
//       rating: 4.7
//     },
//     { 
//       id: 'luxury_hotel', 
//       name: 'Luxury Hotel Ballroom', 
//       type: 'hotel',
//       icon: <FiHome />, 
//       capacity: 400,
//       location: 'bangalore',
//       locationDisplay: 'Bangalore',
//       pricingModel: 'hybrid',
//       rent: 50000,
//       perPlatePrice: 1800,
//       minSpend: 200000,
//       peakMultiplier: 1.4,
//       description: 'Luxury hotel venue with flexible catering options',
//       image: '/public/hall3.webp',
//       inclusions: ['Premium setup', 'Basic decor', 'Sound system', 'Projector'],
//       popular: true,
//       foodType: ['non_veg', 'in_house', 'outside_catering'],
//       facilities: ['parking', 'ac', 'pool', 'stage', 'changing_room', 'dj_allowed'],
//       rating: 4.8
//     },
//     { 
//       id: 'sunset_beach', 
//       name: 'Sunset Beach Resort', 
//       type: 'beach',
//       icon: <FiHome />, 
//       capacity: 200,
//       location: 'goa',
//       locationDisplay: 'Goa',
//       pricingModel: 'rent_only',
//       rent: 100000,
//       perPlatePrice: null,
//       minSpend: 150000,
//       peakMultiplier: 1.8,
//       description: 'Scenic beachfront location for memorable events',
//       image: '/public/beach.jpg',
//       inclusions: ['Beach setup', 'Basic lighting', 'Chairs and tables'],
//       popular: false,
//       foodType: ['non_veg', 'outside_catering'],
//       facilities: ['parking', 'outdoor', 'alcohol_allowed', 'dj_allowed'],
//       rating: 4.6
//     },
//     {
//       id: 'heritage_palace',
//       name: 'Royal Heritage Palace',
//       type: 'palace',
//       icon: <FiHome />,
//       capacity: 800,
//       location: 'jaipur',
//       locationDisplay: 'Jaipur',
//       pricingModel: 'rent_only',
//       rent: 250000,
//       perPlatePrice: null,
//       minSpend: 300000,
//       peakMultiplier: 1.6,
//       description: 'Majestic palace venue with royal ambiance',
//       image: '/public/palace.jpg',
//       inclusions: ['Royal decor', 'Valet parking', 'Heritage setup'],
//       popular: true,
//       foodType: ['non_veg', 'outside_catering', 'in_house'],
//       facilities: ['parking', 'outdoor', 'stage', 'changing_room', 'dj_allowed', 'alcohol_allowed', 'decor_allowed'],
//       rating: 4.9
//     },
//     {
//       id: 'green_farmhouse',
//       name: 'Green Valley Farmhouse',
//       type: 'farmhouse',
//       icon: <FiHome />,
//       capacity: 150,
//       location: 'pune',
//       locationDisplay: 'Pune',
//       pricingModel: 'rent_only',
//       rent: 35000,
//       perPlatePrice: null,
//       minSpend: 50000,
//       peakMultiplier: 1.3,
//       description: 'Rustic farmhouse with natural surroundings',
//       image: '/public/farmhouse.jpg',
//       inclusions: ['Basic setup', 'Parking', 'Garden area'],
//       popular: false,
//       foodType: ['pure_veg', 'outside_catering'],
//       facilities: ['parking', 'outdoor', 'dj_allowed', 'decor_allowed'],
//       rating: 4.3
//     },
//     {
//       id: 'city_terrace',
//       name: 'Skyline Terrace',
//       type: 'terrace',
//       icon: <FiHome />,
//       capacity: 100,
//       location: 'mumbai',
//       locationDisplay: 'Mumbai',
//       pricingModel: 'rent_only',
//       rent: 45000,
//       perPlatePrice: null,
//       minSpend: 60000,
//       peakMultiplier: 1.4,
//       description: 'Stunning rooftop venue with city views',
//       image: '/public/terrace.jpg',
//       inclusions: ['City view', 'Basic lighting', 'Sound system'],
//       popular: true,
//       foodType: ['non_veg', 'outside_catering'],
//       facilities: ['parking', 'outdoor', 'dj_allowed', 'alcohol_allowed'],
//       rating: 4.4
//     },
//     {
//       id: 'lakeside_resort',
//       name: 'Lakeside Paradise Resort',
//       type: 'resort',
//       icon: <FiHome />,
//       capacity: 350,
//       location: 'udaipur',
//       locationDisplay: 'Udaipur',
//       pricingModel: 'hybrid',
//       rent: 120000,
//       perPlatePrice: 2000,
//       minSpend: 180000,
//       peakMultiplier: 1.5,
//       description: 'Beautiful lakeside resort with stunning views',
//       image: '/public/resort.jpg',
//       inclusions: ['Lake view', 'Premium decor', 'Valet parking'],
//       popular: true,
//       foodType: ['non_veg', 'in_house'],
//       facilities: ['parking', 'outdoor', 'pool', 'stage', 'changing_room', 'dj_allowed', 'alcohol_allowed'],
//       rating: 4.8
//     },
//     {
//       id: 'temple_lawn',
//       name: 'Temple Gardens',
//       type: 'lawn',
//       icon: <FiHome />,
//       capacity: 250,
//       location: 'chennai',
//       locationDisplay: 'Chennai',
//       pricingModel: 'rent_only',
//       rent: 55000,
//       perPlatePrice: null,
//       minSpend: 80000,
//       peakMultiplier: 1.3,
//       description: 'Traditional garden venue near temple',
//       image: '/public/temple_garden.jpg',
//       inclusions: ['Traditional setup', 'Parking', 'Lawn area'],
//       popular: false,
//       foodType: ['pure_veg', 'in_house'],
//       facilities: ['parking', 'outdoor', 'stage'],
//       rating: 4.2
//     }
//   ];

//   // Helper function to match venue type using keywords
//   const matchesVenueType = (venue, typeIds) => {
//     if (!typeIds || typeIds.length === 0) return true;
    
//     const venueName = (venue.name || '').toLowerCase();
//     const venueType = (venue.type || venue.venueType || venue.category || '').toLowerCase();
//     const venueDescription = (venue.description || '').toLowerCase();
//     const venueFeatures = (venue.features || venue.amenities || []).join(' ').toLowerCase();
//     const searchString = `${venueName} ${venueType} ${venueDescription} ${venueFeatures}`;
    
//     const typeKeywords = {
//       'banquet': ['banquet', 'hall', 'ballroom', 'convention'],
//       'lawn': ['lawn', 'garden', 'outdoor', 'open air', 'green'],
//       'hotel': ['hotel', 'inn', 'lodge'],
//       'resort': ['resort', 'spa', 'retreat'],
//       'farmhouse': ['farm', 'farmhouse', 'villa', 'country'],
//       'terrace': ['rooftop', 'terrace', 'skyline', 'top floor'],
//       'beach': ['beach', 'seaside', 'coastal', 'waterfront'],
//       'palace': ['palace', 'heritage', 'haveli', 'royal', 'fort', 'mahal']
//     };
    
//     return typeIds.some(typeId => {
//       const keywords = typeKeywords[typeId] || [typeId];
//       return keywords.some(keyword => searchString.includes(keyword));
//     });
//   };

//   // Filter venues based on selected filters
//   const filteredVenues = useMemo(() => {
//     return venues.filter(venue => {
//       // Venue type filter - use keyword matching
//       if (filters.venueTypes.length > 0 && !matchesVenueType(venue, filters.venueTypes)) {
//         return false;
//       }
      
//       // Also filter by selected venue type from main selection
//       if (selectedVenueType && !matchesVenueType(venue, [selectedVenueType])) {
//         return false;
//       }
      
//       // Capacity filter
//       if (filters.capacity) {
//         const capacityCat = CAPACITY_CATEGORIES.find(c => c.id === filters.capacity);
//         if (capacityCat) {
//           // Try to extract capacity from various fields
//           let venueCapacity = venue.capacity?.maxCapacity || venue.capacity || venue.pax || venue.guests || 0;
//           if (typeof venueCapacity === 'string') {
//             const match = venueCapacity.match(/(\d+)/g);
//             venueCapacity = match ? Math.max(...match.map(Number)) : 0;
//           }
//           if (venueCapacity < capacityCat.min || venueCapacity > capacityCat.max) {
//             return false;
//           }
//         }
//       }
      
//       // Budget filter
//       if (filters.budget) {
//         const budgetRange = BUDGET_RANGES.find(b => b.id === filters.budget);
//         const venuePrice = venue.rent || venue.rentPrice || venue.price?.veg || venue.price || (venue.perPlatePrice * (formData.guests || 100)) || 0;
//         const priceNum = typeof venuePrice === 'number' ? venuePrice : parseInt(String(venuePrice).replace(/[^0-9]/g, '')) || 0;
//         if (budgetRange && (priceNum < budgetRange.min || priceNum > budgetRange.max)) {
//           return false;
//         }
//       }
      
//       // Location filter
//       if (filters.locations.length > 0) {
//         const venueLocation = (venue.location || '').toLowerCase();
//         const matchesLocation = filters.locations.some(loc => venueLocation.includes(loc.toLowerCase()));
//         if (!matchesLocation) return false;
//       }
      
//       // Food category filter
//       if (filters.foodCategories.length > 0) {
//         const hasPureVeg = venue.price?.veg && venue.price.veg !== 'NA';
//         const hasNonVeg = venue.price?.nonVeg && venue.price.nonVeg !== 'NA';
//         const venueFeatures = (venue.features || venue.amenities || []).join(' ').toLowerCase();
        
//         const hasMatchingFood = filters.foodCategories.some(cat => {
//           if (cat === 'pure_veg') return hasPureVeg || venueFeatures.includes('veg');
//           if (cat === 'non_veg') return hasNonVeg || venueFeatures.includes('non-veg');
//           if (cat === 'outside_catering') return venueFeatures.includes('outside') || venueFeatures.includes('catering');
//           if (cat === 'in_house') return venueFeatures.includes('in-house') || venueFeatures.includes('inhouse');
//           return venue.foodType?.includes(cat);
//         });
//         if (!hasMatchingFood) return false;
//       }
      
//       // Facilities filter
//       if (filters.facilities.length > 0) {
//         const venueFeatures = (venue.features || venue.amenities || venue.extras || []).map(f => 
//           typeof f === 'string' ? f.toLowerCase() : ''
//         );
//         const venueName = (venue.name || '').toLowerCase();
//         const allText = [...venueFeatures, venueName].join(' ');
        
//         const facilityKeywords = {
//           'parking': ['parking', 'valet', 'car park'],
//           'ac': ['ac', 'air condition', 'climate', 'cooling'],
//           'outdoor': ['outdoor', 'open air', 'lawn', 'garden'],
//           'pool': ['pool', 'swimming'],
//           'dj_allowed': ['dj', 'music', 'sound'],
//           'alcohol_allowed': ['alcohol', 'bar', 'liquor'],
//           'decor_allowed': ['decor', 'decoration'],
//           'stage': ['stage'],
//           'changing_room': ['changing', 'dressing']
//         };
        
//         const hasAllFacilities = filters.facilities.every(fac => {
//           const keywords = facilityKeywords[fac] || [fac.replace('_', ' ')];
//           return keywords.some(keyword => allText.includes(keyword));
//         });
//         if (!hasAllFacilities) return false;
//       }
      
//       return true;
//     });
//   }, [venues, filters, selectedVenueType, formData.guests]);
  
//   // Venue type categories
//   const venueTypes = [
//     { id: 'banquet', name: 'Banquet Hall', icon: <FiHome />, description: 'Elegant indoor venues' },
//     { id: 'lawn', name: 'Lawn/Garden', icon: <FiHome />, description: 'Beautiful outdoor settings' },
//     { id: 'hotel', name: 'Hotel Ballroom', icon: <FiHome />, description: 'Luxury hotel venues' },
//     { id: 'beach', name: 'Beach Venue', icon: <FiHome />, description: 'Scenic beachfront locations' },
//     { id: 'farmhouse', name: 'Farm House', icon: <FiHome />, description: 'Rustic countryside venues' },
//     { id: 'resort', name: 'Resort', icon: <FiHome />, description: 'Premium resort venues' },
//     { id: 'palace', name: 'Palace/Heritage', icon: <FiHome />, description: 'Royal heritage venues' },
//     { id: 'terrace', name: 'Terrace/Rooftop', icon: <FiHome />, description: 'Urban rooftop venues' }
//   ];

//   const amenities = [
//     { id: 'ac', name: 'Air Conditioning', icon: <FiDroplet />, description: 'Climate controlled comfort' },
//     { id: 'parking', name: 'Parking', icon: <FiSquare />, description: 'Convenient parking space' },
//     { id: 'wifi', name: 'WiFi', icon: <FiWifi />, description: 'High-speed internet access' },
//     { id: 'stage', name: 'Stage', icon: <FiFilm />, description: 'Professional stage setup' },
//     { id: 'lighting', name: 'Lighting', icon: <FiZap />, description: 'Professional lighting system' },
//     { id: 'kitchen', name: 'Kitchen', icon: <FiCoffee />, description: 'Full-service kitchen facilities' }
//   ];

//   const toggleAmenity = (amenityId) => {
//     setSelectedAmenities(prev => 
//       prev.includes(amenityId) 
//         ? prev.filter(id => id !== amenityId)
//         : [...prev, amenityId]
//     );
//   };

//   // Filter Section Component
//   const FilterSection = ({ title, section, children }) => (
//     <div className="border-b border-gray-100 pb-3">
//       <button
//         onClick={() => toggleFilterSection(section)}
//         className="w-full flex items-center justify-between py-2 text-left"
//       >
//         <span className="font-medium text-gray-700 text-sm">{title}</span>
//         {expandedFilterSections[section] ? (
//           <FiChevronUp className="w-4 h-4 text-gray-500" />
//         ) : (
//           <FiChevronDown className="w-4 h-4 text-gray-500" />
//         )}
//       </button>
//       {expandedFilterSections[section] && (
//         <div className="mt-2 space-y-1">
//           {children}
//         </div>
//       )}
//     </div>
//   );

//   // Filter Checkbox Component
//   const FilterCheckbox = ({ id, label, icon, filterKey, checked }) => (
//     <label className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all text-sm ${
//       checked ? 'bg-pink-50 text-pink-700' : 'hover:bg-gray-50 text-gray-600'
//     }`}>
//       <input
//         type="checkbox"
//         checked={checked}
//         onChange={() => handleMultiFilter(filterKey, id)}
//         className="w-4 h-4 text-pink-500 rounded border-gray-300 focus:ring-pink-500"
//       />
//       {icon && <span>{icon}</span>}
//       <span>{label}</span>
//     </label>
//   );

//   // Filter Radio Component
//   const FilterRadio = ({ id, label, filterKey, currentValue }) => (
//     <label className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all text-sm ${
//       currentValue === id ? 'bg-pink-50 text-pink-700' : 'hover:bg-gray-50 text-gray-600'
//     }`}>
//       <input
//         type="radio"
//         name={filterKey}
//         checked={currentValue === id}
//         onChange={() => handleSingleFilter(filterKey, id)}
//         className="w-4 h-4 text-pink-500 border-gray-300 focus:ring-pink-500"
//       />
//       <span>{label}</span>
//     </label>
//   );

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div className="text-center space-y-2">
//         <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
//           Choose Your Perfect Venue
//         </h1>
//         <p className="text-gray-600 text-sm md:text-base">
//           Select a venue type and amenities that match your event vision
//         </p>
//       </div>

//       {/* Filter Toggle Button (Mobile) */}
//       <div className="flex items-center justify-between">
//         <button
//           onClick={() => setShowFilters(!showFilters)}
//           className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
//         >
//           <FiFilter className="w-4 h-4 text-pink-500" />
//           <span className="font-medium text-gray-700">Filters</span>
//           {activeFilterCount > 0 && (
//             <span className="bg-pink-500 text-white text-xs px-2 py-0.5 rounded-full">
//               {activeFilterCount}
//             </span>
//           )}
//         </button>
        
//         {activeFilterCount > 0 && (
//           <button
//             onClick={clearAllFilters}
//             className="text-sm text-pink-600 hover:text-pink-700 font-medium"
//           >
//             Clear all filters
//           </button>
//         )}
//       </div>

//       {/* Filter Panel */}
//       {showFilters && (
//         <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//             {/* Venue Type Filter */}
//             <FilterSection title="Venue Type" section="venueType">
//               <div className="grid grid-cols-2 gap-1">
//                 {VENUE_TYPES.map(type => (
//                   <FilterCheckbox
//                     key={type.id}
//                     id={type.id}
//                     label={type.label}
//                     icon={type.icon}
//                     filterKey="venueTypes"
//                     checked={filters.venueTypes.includes(type.id)}
//                   />
//                 ))}
//               </div>
//             </FilterSection>

//             {/* Capacity Filter */}
//             <FilterSection title="Guest Capacity" section="capacity">
//               <FilterRadio id="" label="Any Capacity" filterKey="capacity" currentValue={filters.capacity} />
//               {CAPACITY_CATEGORIES.map(cap => (
//                 <FilterRadio
//                   key={cap.id}
//                   id={cap.id}
//                   label={`${cap.icon} ${cap.label}`}
//                   filterKey="capacity"
//                   currentValue={filters.capacity}
//                 />
//               ))}
//             </FilterSection>

//             {/* Budget Filter */}
//             <FilterSection title="Budget Range" section="budget">
//               <FilterRadio id="" label="Any Budget" filterKey="budget" currentValue={filters.budget} />
//               {BUDGET_RANGES.map(range => (
//                 <FilterRadio
//                   key={range.id}
//                   id={range.id}
//                   label={range.label}
//                   filterKey="budget"
//                   currentValue={filters.budget}
//                 />
//               ))}
//             </FilterSection>

//             {/* Location Filter */}
//             <FilterSection title="Location" section="location">
//               <div className="grid grid-cols-2 gap-1 max-h-40 overflow-y-auto">
//                 {CITIES.map(city => (
//                   <FilterCheckbox
//                     key={city.id}
//                     id={city.id}
//                     label={city.label}
//                     icon="📍"
//                     filterKey="locations"
//                     checked={filters.locations.includes(city.id)}
//                   />
//                 ))}
//               </div>
//             </FilterSection>

//             {/* Food Category Filter */}
//             <FilterSection title="Food & Catering" section="food">
//               {FOOD_CATEGORIES.map(food => (
//                 <FilterCheckbox
//                   key={food.id}
//                   id={food.id}
//                   label={food.label}
//                   icon={food.icon}
//                   filterKey="foodCategories"
//                   checked={filters.foodCategories.includes(food.id)}
//                 />
//               ))}
//             </FilterSection>

//             {/* Facilities Filter */}
//             <FilterSection title="Facilities & Amenities" section="facilities">
//               <div className="grid grid-cols-1 gap-1 max-h-40 overflow-y-auto">
//                 {FACILITY_FILTERS.map(fac => (
//                   <FilterCheckbox
//                     key={fac.id}
//                     id={fac.id}
//                     label={fac.label}
//                     icon={fac.icon}
//                     filterKey="facilities"
//                     checked={filters.facilities.includes(fac.id)}
//                   />
//                 ))}
//               </div>
//             </FilterSection>
//           </div>

//           {/* Filter Results Summary */}
//           <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
//             <p className="text-sm text-gray-600">
//               Showing <span className="font-semibold text-pink-600">{filteredVenues.length}</span> of{' '}
//               <span className="font-semibold">{venues.length}</span> venues
//             </p>
//             <button
//               onClick={() => setShowFilters(false)}
//               className="px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-sm font-medium rounded-lg hover:shadow-md transition-all"
//             >
//               Apply Filters
//             </button>
//           </div>
//         </div>
//       )}

//       {/* Active Filter Chips */}
//       {activeFilterCount > 0 && !showFilters && (
//         <div className="flex flex-wrap gap-2">
//           {filters.venueTypes.map(type => {
//             const typeData = VENUE_TYPES.find(t => t.id === type);
//             return (
//               <span key={type} className="inline-flex items-center gap-1 px-3 py-1 bg-pink-100 text-pink-700 text-sm rounded-full">
//                 {typeData?.icon} {typeData?.label}
//                 <button onClick={() => handleMultiFilter('venueTypes', type)} className="ml-1 hover:text-pink-900">
//                   <FiX className="w-3 h-3" />
//                 </button>
//               </span>
//             );
//           })}
//           {filters.capacity && (
//             <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
//               {CAPACITY_CATEGORIES.find(c => c.id === filters.capacity)?.label}
//               <button onClick={() => handleSingleFilter('capacity', '')} className="ml-1 hover:text-blue-900">
//                 <FiX className="w-3 h-3" />
//               </button>
//             </span>
//           )}
//           {filters.budget && (
//             <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
//               {BUDGET_RANGES.find(b => b.id === filters.budget)?.label}
//               <button onClick={() => handleSingleFilter('budget', '')} className="ml-1 hover:text-green-900">
//                 <FiX className="w-3 h-3" />
//               </button>
//             </span>
//           )}
//           {filters.locations.map(loc => (
//             <span key={loc} className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 text-sm rounded-full">
//               📍 {CITIES.find(c => c.id === loc)?.label}
//               <button onClick={() => handleMultiFilter('locations', loc)} className="ml-1 hover:text-purple-900">
//                 <FiX className="w-3 h-3" />
//               </button>
//             </span>
//           ))}
//           {filters.foodCategories.map(food => {
//             const foodData = FOOD_CATEGORIES.find(f => f.id === food);
//             return (
//               <span key={food} className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-700 text-sm rounded-full">
//                 {foodData?.icon} {foodData?.label}
//                 <button onClick={() => handleMultiFilter('foodCategories', food)} className="ml-1 hover:text-orange-900">
//                   <FiX className="w-3 h-3" />
//                 </button>
//               </span>
//             );
//           })}
//           {filters.facilities.map(fac => {
//             const facData = FACILITY_FILTERS.find(f => f.id === fac);
//             return (
//               <span key={fac} className="inline-flex items-center gap-1 px-3 py-1 bg-teal-100 text-teal-700 text-sm rounded-full">
//                 {facData?.icon} {facData?.label}
//                 <button onClick={() => handleMultiFilter('facilities', fac)} className="ml-1 hover:text-teal-900">
//                   <FiX className="w-3 h-3" />
//                 </button>
//               </span>
//             );
//           })}
//         </div>
//       )}

//       {/* Venue Type Selection */}
//       <div className="space-y-4">
//         <div className="flex items-center justify-between">
//           <h2 className="text-lg md:text-xl font-semibold text-gray-900 flex items-center gap-2">
//             <FiHome className="w-5 h-5 text-pink-500" />
//             What type of venue do you prefer?
//           </h2>
//           <span className="text-sm text-gray-500">2 of 5</span>
//         </div>
        
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           {venueTypes.map((venueType) => (
//             <button
//               key={venueType.id}
//               onClick={() => setSelectedVenueType(venueType.id)}
//               className={`relative p-4 md:p-6 rounded-xl border-2 transition-all duration-200 hover:scale-105 ${
//                 selectedVenueType === venueType.id
//                   ? 'bg-gradient-to-br from-pink-100 to-purple-100 border-pink-500 shadow-lg'
//                   : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-md'
//               }`}
//             >
//               <div className="flex items-start space-x-4">
//                 <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center text-xl md:text-2xl ${
//                   selectedVenueType === venueType.id ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-600'
//                 }`}>
//                   {venueType.icon}
//                 </div>
                
//                 <div className="flex-1 text-left">
//                   <div className="font-semibold text-gray-900 text-base md:text-lg">{venueType.name}</div>
//                   <div className="text-sm text-gray-600 mt-1">{venueType.description}</div>
//                 </div>
                
//                 {selectedVenueType === venueType.id && (
//                   <div className="w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center">
//                     <FiCheck className="w-4 h-4 text-white" />
//                   </div>
//                 )}
//               </div>
//             </button>
//           ))}
//         </div>
//       </div>
      
//       {/* Venue Selection */}
//       {(selectedVenueType || activeFilterCount > 0) && (
//         <div className="space-y-4 mt-8">
//           <div className="flex items-center justify-between">
//             <h2 className="text-lg md:text-xl font-semibold text-gray-900 flex items-center gap-2">
//               <FiHome className="w-5 h-5 text-pink-500" />
//               Select a venue
//               <span className="text-sm font-normal text-gray-500">
//                 ({filteredVenues.length} venues found)
//               </span>
//             </h2>
//           </div>
          
//           {filteredVenues.length === 0 ? (
//             <div className="text-center py-12 bg-gray-50 rounded-xl">
//               <FiFilter className="w-12 h-12 text-gray-300 mx-auto mb-4" />
//               <h3 className="text-lg font-medium text-gray-700 mb-2">No venues match your filters</h3>
//               <p className="text-gray-500 mb-4">Try adjusting your filter criteria</p>
//               <button
//                 onClick={clearAllFilters}
//                 className="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors"
//               >
//                 Clear All Filters
//               </button>
//             </div>
//           ) : (
//           <div className="grid grid-cols-1 gap-6">
//             {filteredVenues
//               .map((venue) => (
//                 <div 
//                   key={venue.id}
//                   onClick={() => setSelectedVenue(venue.id)}
//                   className={`relative p-4 md:p-6 rounded-xl border-2 transition-all duration-200 cursor-pointer hover:scale-105 ${
//                     selectedVenue === venue.id
//                       ? 'bg-gradient-to-br from-pink-100 to-purple-100 border-pink-500 shadow-lg'
//                       : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-md'
//                   }`}
//                 >
//                   {/* Badges */}
//                   <div className="flex flex-wrap gap-2 absolute top-3 right-3">
//                     {venue.popular && (
//                       <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
//                         <FiStar className="w-3 h-3" />
//                         Popular
//                       </div>
//                     )}
//                     {venue.pricingModel === 'rent_only' && (
//                       <div className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">
//                         Rent Only
//                       </div>
//                     )}
//                     {venue.pricingModel === 'catering_inclusive' && (
//                       <div className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
//                         Inclusive
//                       </div>
//                     )}
//                     {venue.pricingModel === 'hybrid' && (
//                       <div className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full">
//                         Hybrid
//                       </div>
//                     )}
//                     {isPeakDate && (
//                       <div className="bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded-full">
//                         Peak Pricing
//                       </div>
//                     )}
//                   </div>
                  
//                   <div className="flex flex-col md:flex-row gap-4">
//                     {/* Venue Image */}
//                     <div className="w-full md:w-1/3 h-48 md:h-auto rounded-lg overflow-hidden bg-gray-200">
//                       <img 
//                         src={venue.image} 
//                         alt={venue.name} 
//                         className="w-full h-full object-cover"
//                         onError={(e) => {
//                           e.target.onerror = null;
//                           e.target.src = 'https://via.placeholder.com/300x200?text=Venue+Image';
//                         }}
//                       />
//                     </div>
                    
//                     {/* Venue Details */}
//                     <div className="flex-1">
//                       <div className="flex justify-between items-start">
//                         <div>
//                           <h3 className="text-xl font-bold text-gray-900">{venue.name}</h3>
//                           <p className="text-gray-600 text-sm">{venue.location}</p>
//                         </div>
//                         {selectedVenue === venue.id && (
//                           <div className="w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center">
//                             <FiCheck className="w-4 h-4 text-white" />
//                           </div>
//                         )}
//                       </div>
                      
//                       <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
//                         <div className="flex items-center text-sm">
//                           <FiUsers className="mr-2 text-gray-500" />
//                           <span>Capacity: <strong>{venue.capacity}</strong></span>
//                         </div>
                        
//                         <div className="flex items-center text-sm relative">
//                           <FiCalendar className="mr-2 text-gray-500" />
//                           <div className="flex-1">
//                             <div 
//                               onClick={() => setShowCalendar(!showCalendar)}
//                               className="cursor-pointer flex items-center justify-between"
//                             >
//                               <span>Date: <strong>{selectedDate ? formatDate(selectedDate) : 'Select date'}</strong></span>
//                               <FiCalendar className="ml-2 text-pink-500" />
//                             </div>
                            
//                             {showCalendar && (
//                               <div className="absolute z-50 mt-2 bg-white shadow-xl rounded-lg p-2 border border-gray-200">
//                                 <div className="flex justify-between items-center mb-2">
//                                   <span className="text-sm font-medium">Select Event Date</span>
//                                   <button 
//                                     onClick={() => setShowCalendar(false)}
//                                     className="text-gray-500 hover:text-gray-700"
//                                   >
//                                     <FiX />
//                                   </button>
//                                 </div>
//                                 <DatePicker
//                                   selected={selectedDate}
//                                   onChange={handleDateSelect}
//                                   inline
//                                   minDate={new Date()}
//                                   filterDate={date => !isDateUnavailable(date)}
//                                   highlightDates={[
//                                     {
//                                       "react-datepicker__day--highlighted-custom-1": [
//                                         new Date(new Date().getFullYear(), new Date().getMonth(), 15),
//                                         new Date(new Date().getFullYear(), new Date().getMonth(), 16),
//                                         new Date(new Date().getFullYear(), new Date().getMonth(), 17),
//                                       ]
//                                     }
//                                   ]}
//                                 />
//                                 <div className="mt-2 text-xs">
//                                   <div className="flex items-center">
//                                     <div className="w-3 h-3 bg-orange-100 rounded-full mr-1"></div>
//                                     <span>Peak dates (higher pricing)</span>
//                                   </div>
//                                   <div className="flex items-center mt-1">
//                                     <div className="w-3 h-3 bg-gray-300 rounded-full mr-1"></div>
//                                     <span>Unavailable</span>
//                                   </div>
//                                 </div>
//                               </div>
//                             )}
//                           </div>
//                         </div>
                        
//                         {/* Pricing Information */}
//                         <div className="col-span-2 mt-2">
//                           <div className="flex items-center text-sm font-medium text-gray-900">
//                             <FiDollarSign className="mr-2 text-pink-500" />
//                             Pricing:
//                           </div>
                          
//                           {venue.pricingModel === 'rent_only' && (
//                             <div className="mt-1 space-y-1">
//                               <p className="text-sm">
//                                 <span className="text-gray-600">Venue Rent:</span> 
//                                 <span className="font-semibold"> ₹{isPeakDate ? (venue.rent * venue.peakMultiplier).toLocaleString() : venue.rent.toLocaleString()}</span>
//                                 {isPeakDate && <span className="text-xs text-orange-600 ml-1">(Peak pricing applied)</span>}
//                               </p>
//                               <p className="text-sm">
//                                 <span className="text-gray-600">Min. Spend:</span> 
//                                 <span className="font-semibold"> ₹{venue.minSpend.toLocaleString()}</span>
//                               </p>
//                               <p className="text-xs text-gray-500 mt-1">Catering to be selected separately</p>
//                             </div>
//                           )}
                          
//                           {venue.pricingModel === 'catering_inclusive' && (
//                             <div className="mt-1 space-y-1">
//                               <p className="text-sm">
//                                 <span className="text-gray-600">Per Plate:</span> 
//                                 <span className="font-semibold"> ₹{isPeakDate ? (venue.perPlatePrice * venue.peakMultiplier).toLocaleString() : venue.perPlatePrice.toLocaleString()}</span>
//                                 {isPeakDate && <span className="text-xs text-orange-600 ml-1">(Peak pricing applied)</span>}
//                               </p>
//                               <p className="text-sm">
//                                 <span className="text-gray-600">Total for {formData.guests || 50} guests:</span> 
//                                 <span className="font-semibold"> ₹{isPeakDate 
//                                   ? (venue.perPlatePrice * venue.peakMultiplier * (formData.guests || 50)).toLocaleString() 
//                                   : (venue.perPlatePrice * (formData.guests || 50)).toLocaleString()}</span>
//                               </p>
//                               <p className="text-sm">
//                                 <span className="text-gray-600">Min. Spend:</span> 
//                                 <span className="font-semibold"> ₹{venue.minSpend.toLocaleString()}</span>
//                               </p>
//                               <p className="text-xs text-green-600 mt-1">Catering included in price</p>
//                             </div>
//                           )}
                          
//                           {venue.pricingModel === 'hybrid' && (
//                             <div className="mt-1 space-y-1">
//                               <p className="text-sm">
//                                 <span className="text-gray-600">Venue Rent:</span> 
//                                 <span className="font-semibold"> ₹{isPeakDate ? (venue.rent * venue.peakMultiplier).toLocaleString() : venue.rent.toLocaleString()}</span>
//                                 {isPeakDate && <span className="text-xs text-orange-600 ml-1">(Peak pricing applied)</span>}
//                               </p>
                              
//                               <div className="mt-2">
//                                 <p className="text-sm font-medium">Catering Options:</p>
//                                 <div className="mt-1 space-y-2">
//                                   <label className="flex items-center">
//                                     <input 
//                                       type="radio" 
//                                       name="cateringOption" 
//                                       value="in_house" 
//                                       checked={cateringOption === 'in_house'}
//                                       onChange={() => setCateringOption('in_house')}
//                                       className="mr-2"
//                                     />
//                                     <span>
//                                       <span className="text-sm font-medium">In-house catering</span>
//                                       <span className="block text-xs text-gray-600">₹{venue.perPlatePrice.toLocaleString()} per plate (₹{(venue.perPlatePrice * (formData.guests || 50)).toLocaleString()} total)</span>
//                                     </span>
//                                   </label>
                                  
//                                   <label className="flex items-center">
//                                     <input 
//                                       type="radio" 
//                                       name="cateringOption" 
//                                       value="external" 
//                                       checked={cateringOption === 'external'}
//                                       onChange={() => setCateringOption('external')}
//                                       className="mr-2"
//                                     />
//                                     <span>
//                                       <span className="text-sm font-medium">External catering</span>
//                                       <span className="block text-xs text-gray-600">Select from vendor options in next step</span>
//                                     </span>
//                                   </label>
                                  
//                                   <label className="flex items-center">
//                                     <input 
//                                       type="radio" 
//                                       name="cateringOption" 
//                                       value="default" 
//                                       checked={cateringOption === 'default'}
//                                       onChange={() => setCateringOption('default')}
//                                       className="mr-2"
//                                     />
//                                     <span>
//                                       <span className="text-sm font-medium">Decide later</span>
//                                     </span>
//                                   </label>
//                                 </div>
//                               </div>
                              
//                               <p className="text-sm mt-2">
//                                 <span className="text-gray-600">Min. Spend:</span> 
//                                 <span className="font-semibold"> ₹{venue.minSpend.toLocaleString()}</span>
//                               </p>
//                               <p className="text-xs text-purple-600 mt-1">Flexible catering options available</p>
//                             </div>
//                           )}
//                         </div>
//                       </div>
                      
//                       {/* Inclusions */}
//                       <div className="mt-4">
//                         <h4 className="text-sm font-medium text-gray-900">Inclusions:</h4>
//                         <div className="mt-1 flex flex-wrap gap-2">
//                           {venue.inclusions.map((inclusion, index) => (
//                             <span key={index} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
//                               {inclusion}
//                             </span>
//                           ))}
//                         </div>
//                       </div>
                      
//                       {/* Description */}
//                       <p className="mt-3 text-sm text-gray-600">{venue.description}</p>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//           </div>
//           )}
//         </div>
//       )}

//       {/* Amenities Selection */}
//       {(selectedVenueType || activeFilterCount > 0) && (
//         <div className="space-y-4">
//           <h2 className="text-lg md:text-xl font-semibold text-gray-900 flex items-center gap-2">
//             <FiStar className="w-5 h-5 text-pink-500" />
//             What amenities do you need?
//           </h2>
//           <p className="text-sm text-gray-600">Select all that apply</p>
          
//           <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
//             {amenities.map((amenity) => (
//               <button
//                 key={amenity.id}
//                 onClick={() => toggleAmenity(amenity.id)}
//                 className={`p-3 md:p-4 rounded-lg border-2 transition-all duration-200 hover:scale-105 ${
//                   selectedAmenities.includes(amenity.id)
//                     ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white border-transparent shadow-lg'
//                     : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-md'
//                 }`}
//               >
//                 <div className="flex flex-col items-center text-center space-y-2">
//                   <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-lg md:text-xl ${
//                     selectedAmenities.includes(amenity.id) ? 'bg-white bg-opacity-20' : 'bg-gray-100'
//                   }`}>
//                     {amenity.icon}
//                   </div>
//                   <div>
//                     <div className="font-medium text-sm md:text-base">{amenity.name}</div>
//                     <div className="text-xs md:text-sm opacity-80 mt-1">{amenity.description}</div>
//                   </div>
//                 </div>
//               </button>
//             ))}
//           </div>
//         </div>
//       )}

//       {/* Navigation Buttons */}
//       <div className="flex flex-col sm:flex-row gap-4 pt-6">
//         <button
//           onClick={prevStep}
//           className="flex-1 sm:flex-none py-4 px-6 rounded-xl font-semibold text-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all duration-200 flex items-center justify-center gap-2"
//         >
//           <FiArrowLeft className="w-5 h-5" />
//           Back
//         </button>
        
//         <button
//           onClick={handleNext}
//           disabled={!isFormValid}
//           className={`flex-1 sm:flex-none py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-200 flex items-center justify-center gap-2 ${
//             isFormValid
//               ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white hover:shadow-lg hover:scale-105'
//               : 'bg-gray-200 text-gray-400 cursor-not-allowed'
//           }`}
//         >
//           Continue to Vendor Picks
//           <FiArrowRight className="w-5 h-5" />
//         </button>
//       </div>

//       {!isFormValid && (
//         <p className="text-sm text-gray-500 text-center">
//           {selectedVenueType ? 'Please select a venue to continue' : 'Please select a venue type to continue'}
//         </p>
//       )}
//     </div>
//   );
// }

import { useState, useEffect, useMemo } from 'react';
import { FiHome, FiDroplet, FiSquare, FiWifi, FiFilm, FiZap, FiCoffee, FiArrowRight, FiArrowLeft, FiCheck, FiStar, FiCalendar, FiDollarSign, FiUsers, FiInfo, FiX, FiFilter, FiChevronDown, FiChevronUp, FiMapPin } from 'react-icons/fi';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
// Custom styles for date picker
import './datepicker-custom.css';

// Venue Category Constants
const VENUE_TYPES = [
  { id: 'banquet', label: 'Banquet Hall', icon: '🏛️' },
  { id: 'lawn', label: 'Lawn/Garden', icon: '🌳' },
  { id: 'hotel', label: 'Hotel Ballroom', icon: '🏨' },
  { id: 'beach', label: 'Beach Venue', icon: '🏖️' },
  { id: 'farmhouse', label: 'Farm House', icon: '🏡' },
  { id: 'resort', label: 'Resort', icon: '🌴' },
  { id: 'palace', label: 'Palace/Heritage', icon: '🏰' },
  { id: 'terrace', label: 'Terrace/Rooftop', icon: '🌆' }
];

const CAPACITY_CATEGORIES = [
  { id: 'small', label: 'Small (Up to 100)', min: 0, max: 100, icon: '👥' },
  { id: 'medium', label: 'Medium (100-300)', min: 100, max: 300, icon: '👥👥' },
  { id: 'large', label: 'Large (300-500)', min: 300, max: 500, icon: '👥👥👥' },
  { id: 'grand', label: 'Grand (500+)', min: 500, max: 10000, icon: '🎉' }
];

const FOOD_CATEGORIES = [
  { id: 'pure_veg', label: 'Pure Veg Venue', icon: '🥬' },
  { id: 'non_veg', label: 'Non-Veg Allowed', icon: '🍗' },
  { id: 'outside_catering', label: 'Outside Catering Allowed', icon: '🚚' },
  { id: 'in_house', label: 'In-House Catering', icon: '👨‍🍳' }
];

const FACILITY_FILTERS = [
  { id: 'parking', label: 'Parking Available', icon: '🅿️' },
  { id: 'ac', label: 'Air Conditioned', icon: '❄️' },
  { id: 'outdoor', label: 'Outdoor Space', icon: '🌿' },
  { id: 'pool', label: 'Swimming Pool', icon: '🏊' },
  { id: 'dj_allowed', label: 'DJ Allowed', icon: '🎧' },
  { id: 'alcohol_allowed', label: 'Alcohol Allowed', icon: '🍷' },
  { id: 'decor_allowed', label: 'Outside Decor Allowed', icon: '🎨' },
  { id: 'stage', label: 'Stage Available', icon: '🎭' },
  { id: 'changing_room', label: 'Changing Rooms', icon: '👗' }
];

const BUDGET_RANGES = [
  { id: 'budget', label: 'Budget (Under ₹50K)', min: 0, max: 50000 },
  { id: 'moderate', label: 'Moderate (₹50K - ₹1L)', min: 50000, max: 100000 },
  { id: 'premium', label: 'Premium (₹1L - ₹2L)', min: 100000, max: 200000 },
  { id: 'luxury', label: 'Luxury (₹2L+)', min: 200000, max: 10000000 }
];

const CITIES = [
  { id: 'mumbai', label: 'Mumbai' },
  { id: 'delhi', label: 'Delhi' },
  { id: 'bangalore', label: 'Bangalore' },
  { id: 'chennai', label: 'Chennai' },
  { id: 'hyderabad', label: 'Hyderabad' },
  { id: 'pune', label: 'Pune' },
  { id: 'kolkata', label: 'Kolkata' },
  { id: 'goa', label: 'Goa' },
  { id: 'jaipur', label: 'Jaipur' },
  { id: 'udaipur', label: 'Udaipur' }
];

export default function VenueSelection({ formData = {}, onChange = () => {}, onVenueSelect, nextStep, prevStep, isMobile }) {
  const venueDetails = formData.venueDetails || {};
  
  const [selectedVenueType, setSelectedVenueType] = useState(venueDetails.type || formData.venueType || '');
  const [selectedAmenities, setSelectedAmenities] = useState(venueDetails.amenities || []);
  const [selectedVenue, setSelectedVenue] = useState(venueDetails.venue || null);
  const [selectedDate, setSelectedDate] = useState(venueDetails.date || formData.date || '');
  const [isPeakDate, setIsPeakDate] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [cateringOption, setCateringOption] = useState(venueDetails.cateringOption || 'default');
  
  // NEW: Filter states
  const [showFilters, setShowFilters] = useState(true); // Default to showing filters
  const [filters, setFilters] = useState({
    venueTypes: [],
    capacity: '',
    budget: '',
    locations: [],
    foodCategories: [],
    facilities: []
  });
  const [expandedFilterSections, setExpandedFilterSections] = useState({
    venueType: true,
    capacity: false,
    budget: false,
    location: false,
    food: false,
    facilities: false
  });

  // Toggle filter section
  const toggleFilterSection = (section) => {
    setExpandedFilterSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Handle multi-select filter
  const handleMultiFilter = (filterKey, value) => {
    setFilters(prev => {
      const current = prev[filterKey] || [];
      const newValues = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value];
      return { ...prev, [filterKey]: newValues };
    });
  };

  // Handle single-select filter
  const handleSingleFilter = (filterKey, value) => {
    setFilters(prev => ({
      ...prev,
      [filterKey]: prev[filterKey] === value ? '' : value
    }));
  };

  // Clear all filters
  const clearAllFilters = () => {
    setFilters({
      venueTypes: [],
      capacity: '',
      budget: '',
      locations: [],
      foodCategories: [],
      facilities: []
    });
  };

  // Count active filters
  const activeFilterCount = useMemo(() => {
    let count = 0;
    Object.entries(filters).forEach(([key, value]) => {
      if (Array.isArray(value)) count += value.length;
      else if (value) count += 1;
    });
    return count;
  }, [filters]);

  // Check if selected date is a peak date (weekends or holidays)
  useEffect(() => {
    if (selectedDate) {
      const date = new Date(selectedDate);
      const day = date.getDay();
      // Consider weekends as peak dates
      const isWeekend = day === 0 || day === 6;
      
      // Example holidays (simplified)
      const month = date.getMonth() + 1;
      const dayOfMonth = date.getDate();
      const isHoliday = (
        (month === 1 && dayOfMonth === 1) || // New Year
        (month === 12 && dayOfMonth === 25) || // Christmas
        (month === 10 && dayOfMonth === 31) || // Halloween
        (month === 12 && (dayOfMonth >= 22 && dayOfMonth <= 31)) // Christmas week
      );
      
      setIsPeakDate(isWeekend || isHoliday);
    }
  }, [selectedDate]);
  
  // Format date for display
  const formatDate = (date) => {
    if (!date) return '';
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(date).toLocaleDateString('en-US', options);
  };
  
  // Handle date selection
  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setShowCalendar(false);
  };
  
  // Check if date is available (example function)
  const isDateUnavailable = (date) => {
    // Example unavailable dates (past dates and some random dates)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (date < today) return true;
    
    // Example: Some random dates are unavailable
    const unavailableDates = [
      new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2),
      new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5),
      new Date(today.getFullYear(), today.getMonth(), today.getDate() + 10),
      new Date(today.getFullYear(), today.getMonth(), today.getDate() + 15),
    ];
    
    return unavailableDates.some(unavailableDate => 
      date.getDate() === unavailableDate.getDate() && 
      date.getMonth() === unavailableDate.getMonth() && 
      date.getFullYear() === unavailableDate.getFullYear()
    );
  };

  const handleNext = () => {
    // Get the selected venue details
    const selectedVenueData = venues.find(venue => venue.id === selectedVenue);
    
    // Calculate venue pricing based on pricing model
    let venueCost = 0;
    let cateringIncluded = false;
    
    if (selectedVenueData) {
      const peakMultiplier = isPeakDate ? selectedVenueData.peakMultiplier : 1;
      
      if (selectedVenueData.pricingModel === 'rent_only') {
        venueCost = selectedVenueData.rent * peakMultiplier;
        cateringIncluded = false;
      } else if (selectedVenueData.pricingModel === 'catering_inclusive') {
        venueCost = selectedVenueData.perPlatePrice * (formData.guests || 50) * peakMultiplier;
        cateringIncluded = true;
      } else if (selectedVenueData.pricingModel === 'hybrid') {
        venueCost = selectedVenueData.rent * peakMultiplier;
        
        if (cateringOption === 'in_house') {
          venueCost += selectedVenueData.perPlatePrice * (formData.guests || 50);
          cateringIncluded = true;
        } else {
          cateringIncluded = false;
        }
      }
    }
    
    // Update all venue-related fields
    onChange('venueType', selectedVenueType);
    onChange('venueDetails', {
      type: selectedVenueType,
      amenities: selectedAmenities,
      venue: selectedVenue,
      venueName: selectedVenueData?.name || '',
      venueLocation: selectedVenueData?.location || '',
      venuePricingModel: selectedVenueData?.pricingModel || '',
      venueCost: venueCost,
      date: selectedDate,
      isPeakDate,
      cateringIncluded: cateringIncluded,
      cateringOption,
      minSpend: selectedVenueData?.minSpend || 0
    });
    
    // Call the venue selection callback if provided
    if (onVenueSelect && selectedVenueData) {
      onVenueSelect(selectedVenueData);
    }
    
    nextStep();
  };

  const isFormValid = selectedVenueType !== '' && selectedVenue !== null;

  // Venue data with pricing models and filter properties
  const venues = [
    { 
      id: 'grand_banquet', 
      name: 'Grand Banquet Hall', 
      type: 'banquet',
      icon: <FiHome />, 
      capacity: 500,
      location: 'mumbai',
      locationDisplay: 'Mumbai',
      pricingModel: 'rent_only',
      rent: 75000,
      perPlatePrice: null,
      minSpend: 100000,
      peakMultiplier: 1.5,
      description: 'Elegant indoor venue with spacious halls',
      image: '/public/hall.png',
      inclusions: ['Basic lighting', 'Chairs and tables', 'Parking'],
      popular: true,
      // Filter properties
      foodType: ['non_veg', 'in_house'],
      facilities: ['parking', 'ac', 'stage', 'changing_room'],
      rating: 4.5
    },
    { 
      id: 'royal_garden', 
      name: 'Royal Garden', 
      type: 'lawn',
      icon: <FiHome />, 
      capacity: 300,
      location: 'delhi',
      locationDisplay: 'Delhi',
      pricingModel: 'catering_inclusive',
      rent: null,
      perPlatePrice: 2500,
      minSpend: 150000,
      peakMultiplier: 1.3,
      description: 'Beautiful outdoor garden setting with catering included',
      image: '/public/hall2.jpg',
      inclusions: ['Premium catering', 'Basic decor', 'Valet parking', 'Sound system'],
      popular: false,
      foodType: ['non_veg', 'in_house'],
      facilities: ['parking', 'outdoor', 'dj_allowed', 'alcohol_allowed', 'decor_allowed'],
      rating: 4.7
    },
    { 
      id: 'luxury_hotel', 
      name: 'Luxury Hotel Ballroom', 
      type: 'hotel',
      icon: <FiHome />, 
      capacity: 400,
      location: 'bangalore',
      locationDisplay: 'Bangalore',
      pricingModel: 'hybrid',
      rent: 50000,
      perPlatePrice: 1800,
      minSpend: 200000,
      peakMultiplier: 1.4,
      description: 'Luxury hotel venue with flexible catering options',
      image: '/public/hall3.webp',
      inclusions: ['Premium setup', 'Basic decor', 'Sound system', 'Projector'],
      popular: true,
      foodType: ['non_veg', 'in_house', 'outside_catering'],
      facilities: ['parking', 'ac', 'pool', 'stage', 'changing_room', 'dj_allowed'],
      rating: 4.8
    },
    { 
      id: 'sunset_beach', 
      name: 'Sunset Beach Resort', 
      type: 'beach',
      icon: <FiHome />, 
      capacity: 200,
      location: 'goa',
      locationDisplay: 'Goa',
      pricingModel: 'rent_only',
      rent: 100000,
      perPlatePrice: null,
      minSpend: 150000,
      peakMultiplier: 1.8,
      description: 'Scenic beachfront location for memorable events',
      image: '/public/beach.jpg',
      inclusions: ['Beach setup', 'Basic lighting', 'Chairs and tables'],
      popular: false,
      foodType: ['non_veg', 'outside_catering'],
      facilities: ['parking', 'outdoor', 'alcohol_allowed', 'dj_allowed'],
      rating: 4.6
    },
    {
      id: 'heritage_palace',
      name: 'Royal Heritage Palace',
      type: 'palace',
      icon: <FiHome />,
      capacity: 800,
      location: 'jaipur',
      locationDisplay: 'Jaipur',
      pricingModel: 'rent_only',
      rent: 250000,
      perPlatePrice: null,
      minSpend: 300000,
      peakMultiplier: 1.6,
      description: 'Majestic palace venue with royal ambiance',
      image: '/public/palace.jpg',
      inclusions: ['Royal decor', 'Valet parking', 'Heritage setup'],
      popular: true,
      foodType: ['non_veg', 'outside_catering', 'in_house'],
      facilities: ['parking', 'outdoor', 'stage', 'changing_room', 'dj_allowed', 'alcohol_allowed', 'decor_allowed'],
      rating: 4.9
    },
    {
      id: 'green_farmhouse',
      name: 'Green Valley Farmhouse',
      type: 'farmhouse',
      icon: <FiHome />,
      capacity: 150,
      location: 'pune',
      locationDisplay: 'Pune',
      pricingModel: 'rent_only',
      rent: 35000,
      perPlatePrice: null,
      minSpend: 50000,
      peakMultiplier: 1.3,
      description: 'Rustic farmhouse with natural surroundings',
      image: '/public/farmhouse.jpg',
      inclusions: ['Basic setup', 'Parking', 'Garden area'],
      popular: false,
      foodType: ['pure_veg', 'outside_catering'],
      facilities: ['parking', 'outdoor', 'dj_allowed', 'decor_allowed'],
      rating: 4.3
    },
    {
      id: 'city_terrace',
      name: 'Skyline Terrace',
      type: 'terrace',
      icon: <FiHome />,
      capacity: 100,
      location: 'mumbai',
      locationDisplay: 'Mumbai',
      pricingModel: 'rent_only',
      rent: 45000,
      perPlatePrice: null,
      minSpend: 60000,
      peakMultiplier: 1.4,
      description: 'Stunning rooftop venue with city views',
      image: '/public/terrace.jpg',
      inclusions: ['City view', 'Basic lighting', 'Sound system'],
      popular: true,
      foodType: ['non_veg', 'outside_catering'],
      facilities: ['parking', 'outdoor', 'dj_allowed', 'alcohol_allowed'],
      rating: 4.4
    },
    {
      id: 'lakeside_resort',
      name: 'Lakeside Paradise Resort',
      type: 'resort',
      icon: <FiHome />,
      capacity: 350,
      location: 'udaipur',
      locationDisplay: 'Udaipur',
      pricingModel: 'hybrid',
      rent: 120000,
      perPlatePrice: 2000,
      minSpend: 180000,
      peakMultiplier: 1.5,
      description: 'Beautiful lakeside resort with stunning views',
      image: '/public/resort.jpg',
      inclusions: ['Lake view', 'Premium decor', 'Valet parking'],
      popular: true,
      foodType: ['non_veg', 'in_house'],
      facilities: ['parking', 'outdoor', 'pool', 'stage', 'changing_room', 'dj_allowed', 'alcohol_allowed'],
      rating: 4.8
    },
    {
      id: 'temple_lawn',
      name: 'Temple Gardens',
      type: 'lawn',
      icon: <FiHome />,
      capacity: 250,
      location: 'chennai',
      locationDisplay: 'Chennai',
      pricingModel: 'rent_only',
      rent: 55000,
      perPlatePrice: null,
      minSpend: 80000,
      peakMultiplier: 1.3,
      description: 'Traditional garden venue near temple',
      image: '/public/temple_garden.jpg',
      inclusions: ['Traditional setup', 'Parking', 'Lawn area'],
      popular: false,
      foodType: ['pure_veg', 'in_house'],
      facilities: ['parking', 'outdoor', 'stage'],
      rating: 4.2
    }
  ];

  // Helper function to match venue type using keywords
  const matchesVenueType = (venue, typeIds) => {
    if (!typeIds || typeIds.length === 0) return true;
    
    const venueName = (venue.name || '').toLowerCase();
    const venueType = (venue.type || venue.venueType || venue.category || '').toLowerCase();
    const venueDescription = (venue.description || '').toLowerCase();
    const venueFeatures = (venue.features || venue.amenities || []).join(' ').toLowerCase();
    const searchString = `${venueName} ${venueType} ${venueDescription} ${venueFeatures}`;
    
    const typeKeywords = {
      'banquet': ['banquet', 'hall', 'ballroom', 'convention'],
      'lawn': ['lawn', 'garden', 'outdoor', 'open air', 'green'],
      'hotel': ['hotel', 'inn', 'lodge'],
      'resort': ['resort', 'spa', 'retreat'],
      'farmhouse': ['farm', 'farmhouse', 'villa', 'country'],
      'terrace': ['rooftop', 'terrace', 'skyline', 'top floor'],
      'beach': ['beach', 'seaside', 'coastal', 'waterfront'],
      'palace': ['palace', 'heritage', 'haveli', 'royal', 'fort', 'mahal']
    };
    
    return typeIds.some(typeId => {
      const keywords = typeKeywords[typeId] || [typeId];
      return keywords.some(keyword => searchString.includes(keyword));
    });
  };

  // Filter venues based on selected filters
  const filteredVenues = useMemo(() => {
    return venues.filter(venue => {
      // Venue type filter - use keyword matching
      if (filters.venueTypes.length > 0 && !matchesVenueType(venue, filters.venueTypes)) {
        return false;
      }
      
      // Also filter by selected venue type from main selection
      if (selectedVenueType && !matchesVenueType(venue, [selectedVenueType])) {
        return false;
      }
      
      // Capacity filter
      if (filters.capacity) {
        const capacityCat = CAPACITY_CATEGORIES.find(c => c.id === filters.capacity);
        if (capacityCat) {
          // Try to extract capacity from various fields
          let venueCapacity = venue.capacity?.maxCapacity || venue.capacity || venue.pax || venue.guests || 0;
          if (typeof venueCapacity === 'string') {
            const match = venueCapacity.match(/(\d+)/g);
            venueCapacity = match ? Math.max(...match.map(Number)) : 0;
          }
          if (venueCapacity < capacityCat.min || venueCapacity > capacityCat.max) {
            return false;
          }
        }
      }
      
      // Budget filter
      if (filters.budget) {
        const budgetRange = BUDGET_RANGES.find(b => b.id === filters.budget);
        const venuePrice = venue.rent || venue.rentPrice || venue.price?.veg || venue.price || (venue.perPlatePrice * (formData.guests || 100)) || 0;
        const priceNum = typeof venuePrice === 'number' ? venuePrice : parseInt(String(venuePrice).replace(/[^0-9]/g, '')) || 0;
        if (budgetRange && (priceNum < budgetRange.min || priceNum > budgetRange.max)) {
          return false;
        }
      }
      
      // Location filter
      if (filters.locations.length > 0) {
        const venueLocation = (venue.location || '').toLowerCase();
        const matchesLocation = filters.locations.some(loc => venueLocation.includes(loc.toLowerCase()));
        if (!matchesLocation) return false;
      }
      
      // Food category filter
      if (filters.foodCategories.length > 0) {
        const hasPureVeg = venue.price?.veg && venue.price.veg !== 'NA';
        const hasNonVeg = venue.price?.nonVeg && venue.price.nonVeg !== 'NA';
        const venueFeatures = (venue.features || venue.amenities || []).join(' ').toLowerCase();
        
        const hasMatchingFood = filters.foodCategories.some(cat => {
          if (cat === 'pure_veg') return hasPureVeg || venueFeatures.includes('veg');
          if (cat === 'non_veg') return hasNonVeg || venueFeatures.includes('non-veg');
          if (cat === 'outside_catering') return venueFeatures.includes('outside') || venueFeatures.includes('catering');
          if (cat === 'in_house') return venueFeatures.includes('in-house') || venueFeatures.includes('inhouse');
          return venue.foodType?.includes(cat);
        });
        if (!hasMatchingFood) return false;
      }
      
      // Facilities filter
      if (filters.facilities.length > 0) {
        const venueFeatures = (venue.features || venue.amenities || venue.extras || []).map(f => 
          typeof f === 'string' ? f.toLowerCase() : ''
        );
        const venueName = (venue.name || '').toLowerCase();
        const allText = [...venueFeatures, venueName].join(' ');
        
        const facilityKeywords = {
          'parking': ['parking', 'valet', 'car park'],
          'ac': ['ac', 'air condition', 'climate', 'cooling'],
          'outdoor': ['outdoor', 'open air', 'lawn', 'garden'],
          'pool': ['pool', 'swimming'],
          'dj_allowed': ['dj', 'music', 'sound'],
          'alcohol_allowed': ['alcohol', 'bar', 'liquor'],
          'decor_allowed': ['decor', 'decoration'],
          'stage': ['stage'],
          'changing_room': ['changing', 'dressing']
        };
        
        const hasAllFacilities = filters.facilities.every(fac => {
          const keywords = facilityKeywords[fac] || [fac.replace('_', ' ')];
          return keywords.some(keyword => allText.includes(keyword));
        });
        if (!hasAllFacilities) return false;
      }
      
      return true;
    });
  }, [venues, filters, selectedVenueType, formData.guests]);
  
  // Venue type categories
  const venueTypes = [
    { id: 'banquet', name: 'Banquet Hall', icon: <FiHome />, description: 'Elegant indoor venues' },
    { id: 'lawn', name: 'Lawn/Garden', icon: <FiHome />, description: 'Beautiful outdoor settings' },
    { id: 'hotel', name: 'Hotel Ballroom', icon: <FiHome />, description: 'Luxury hotel venues' },
    { id: 'beach', name: 'Beach Venue', icon: <FiHome />, description: 'Scenic beachfront locations' },
    { id: 'farmhouse', name: 'Farm House', icon: <FiHome />, description: 'Rustic countryside venues' },
    { id: 'resort', name: 'Resort', icon: <FiHome />, description: 'Premium resort venues' },
    { id: 'palace', name: 'Palace/Heritage', icon: <FiHome />, description: 'Royal heritage venues' },
    { id: 'terrace', name: 'Terrace/Rooftop', icon: <FiHome />, description: 'Urban rooftop venues' }
  ];

  const amenities = [
    { id: 'ac', name: 'Air Conditioning', icon: <FiDroplet />, description: 'Climate controlled comfort' },
    { id: 'parking', name: 'Parking', icon: <FiSquare />, description: 'Convenient parking space' },
    { id: 'wifi', name: 'WiFi', icon: <FiWifi />, description: 'High-speed internet access' },
    { id: 'stage', name: 'Stage', icon: <FiFilm />, description: 'Professional stage setup' },
    { id: 'lighting', name: 'Lighting', icon: <FiZap />, description: 'Professional lighting system' },
    { id: 'kitchen', name: 'Kitchen', icon: <FiCoffee />, description: 'Full-service kitchen facilities' }
  ];

  const toggleAmenity = (amenityId) => {
    setSelectedAmenities(prev => 
      prev.includes(amenityId) 
        ? prev.filter(id => id !== amenityId)
        : [...prev, amenityId]
    );
  };

  // Filter Section Component
  const FilterSection = ({ title, section, children }) => (
    <div className="border-b border-gray-100 pb-3">
      <button
        onClick={() => toggleFilterSection(section)}
        className="w-full flex items-center justify-between py-2 text-left"
      >
        <span className="font-medium text-gray-700 text-sm">{title}</span>
        {expandedFilterSections[section] ? (
          <FiChevronUp className="w-4 h-4 text-gray-500" />
        ) : (
          <FiChevronDown className="w-4 h-4 text-gray-500" />
        )}
      </button>
      {expandedFilterSections[section] && (
        <div className="mt-2 space-y-1">
          {children}
        </div>
      )}
    </div>
  );

  // Filter Checkbox Component
  const FilterCheckbox = ({ id, label, icon, filterKey, checked }) => (
    <label className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all text-sm ${
      checked ? 'bg-pink-50 text-pink-700' : 'hover:bg-gray-50 text-gray-600'
    }`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={() => handleMultiFilter(filterKey, id)}
        className="w-4 h-4 text-pink-500 rounded border-gray-300 focus:ring-pink-500"
      />
      {icon && <span>{icon}</span>}
      <span>{label}</span>
    </label>
  );

  // Filter Radio Component
  const FilterRadio = ({ id, label, filterKey, currentValue }) => (
    <label className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all text-sm ${
      currentValue === id ? 'bg-pink-50 text-pink-700' : 'hover:bg-gray-50 text-gray-600'
    }`}>
      <input
        type="radio"
        name={filterKey}
        checked={currentValue === id}
        onChange={() => handleSingleFilter(filterKey, id)}
        className="w-4 h-4 text-pink-500 border-gray-300 focus:ring-pink-500"
      />
      <span>{label}</span>
    </label>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
          Choose Your Perfect Venue
        </h1>
        <p className="text-gray-600 text-sm md:text-base">
          Select a venue type and amenities that match your event vision
        </p>
      </div>

      {/* Filter Toggle Button (Mobile) */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <FiFilter className="w-4 h-4 text-pink-500" />
          <span className="font-medium text-gray-700">Filters</span>
          {activeFilterCount > 0 && (
            <span className="bg-pink-500 text-white text-xs px-2 py-0.5 rounded-full">
              {activeFilterCount}
            </span>
          )}
        </button>
        
        {activeFilterCount > 0 && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-pink-600 hover:text-pink-700 font-medium"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Venue Type Filter */}
            <FilterSection title="Venue Type" section="venueType">
              <div className="grid grid-cols-2 gap-1">
                {VENUE_TYPES.map(type => (
                  <FilterCheckbox
                    key={type.id}
                    id={type.id}
                    label={type.label}
                    icon={type.icon}
                    filterKey="venueTypes"
                    checked={filters.venueTypes.includes(type.id)}
                  />
                ))}
              </div>
            </FilterSection>

            {/* Capacity Filter */}
            <FilterSection title="Guest Capacity" section="capacity">
              <FilterRadio id="" label="Any Capacity" filterKey="capacity" currentValue={filters.capacity} />
              {CAPACITY_CATEGORIES.map(cap => (
                <FilterRadio
                  key={cap.id}
                  id={cap.id}
                  label={`${cap.icon} ${cap.label}`}
                  filterKey="capacity"
                  currentValue={filters.capacity}
                />
              ))}
            </FilterSection>

            {/* Budget Filter */}
            <FilterSection title="Budget Range" section="budget">
              <FilterRadio id="" label="Any Budget" filterKey="budget" currentValue={filters.budget} />
              {BUDGET_RANGES.map(range => (
                <FilterRadio
                  key={range.id}
                  id={range.id}
                  label={range.label}
                  filterKey="budget"
                  currentValue={filters.budget}
                />
              ))}
            </FilterSection>

            {/* Location Filter */}
            <FilterSection title="Location" section="location">
              <div className="grid grid-cols-2 gap-1 max-h-40 overflow-y-auto">
                {CITIES.map(city => (
                  <FilterCheckbox
                    key={city.id}
                    id={city.id}
                    label={city.label}
                    icon="📍"
                    filterKey="locations"
                    checked={filters.locations.includes(city.id)}
                  />
                ))}
              </div>
            </FilterSection>

            {/* Food Category Filter */}
            <FilterSection title="Food & Catering" section="food">
              {FOOD_CATEGORIES.map(food => (
                <FilterCheckbox
                  key={food.id}
                  id={food.id}
                  label={food.label}
                  icon={food.icon}
                  filterKey="foodCategories"
                  checked={filters.foodCategories.includes(food.id)}
                />
              ))}
            </FilterSection>

            {/* Facilities Filter */}
            <FilterSection title="Facilities & Amenities" section="facilities">
              <div className="grid grid-cols-1 gap-1 max-h-40 overflow-y-auto">
                {FACILITY_FILTERS.map(fac => (
                  <FilterCheckbox
                    key={fac.id}
                    id={fac.id}
                    label={fac.label}
                    icon={fac.icon}
                    filterKey="facilities"
                    checked={filters.facilities.includes(fac.id)}
                  />
                ))}
              </div>
            </FilterSection>
          </div>

          {/* Filter Results Summary */}
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Showing <span className="font-semibold text-pink-600">{filteredVenues.length}</span> of{' '}
              <span className="font-semibold">{venues.length}</span> venues
            </p>
            <button
              onClick={() => setShowFilters(false)}
              className="px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-sm font-medium rounded-lg hover:shadow-md transition-all"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && !showFilters && (
        <div className="flex flex-wrap gap-2">
          {filters.venueTypes.map(type => {
            const typeData = VENUE_TYPES.find(t => t.id === type);
            return (
              <span key={type} className="inline-flex items-center gap-1 px-3 py-1 bg-pink-100 text-pink-700 text-sm rounded-full">
                {typeData?.icon} {typeData?.label}
                <button onClick={() => handleMultiFilter('venueTypes', type)} className="ml-1 hover:text-pink-900">
                  <FiX className="w-3 h-3" />
                </button>
              </span>
            );
          })}
          {filters.capacity && (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
              {CAPACITY_CATEGORIES.find(c => c.id === filters.capacity)?.label}
              <button onClick={() => handleSingleFilter('capacity', '')} className="ml-1 hover:text-blue-900">
                <FiX className="w-3 h-3" />
              </button>
            </span>
          )}
          {filters.budget && (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
              {BUDGET_RANGES.find(b => b.id === filters.budget)?.label}
              <button onClick={() => handleSingleFilter('budget', '')} className="ml-1 hover:text-green-900">
                <FiX className="w-3 h-3" />
              </button>
            </span>
          )}
          {filters.locations.map(loc => (
            <span key={loc} className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 text-sm rounded-full">
              📍 {CITIES.find(c => c.id === loc)?.label}
              <button onClick={() => handleMultiFilter('locations', loc)} className="ml-1 hover:text-purple-900">
                <FiX className="w-3 h-3" />
              </button>
            </span>
          ))}
          {filters.foodCategories.map(food => {
            const foodData = FOOD_CATEGORIES.find(f => f.id === food);
            return (
              <span key={food} className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-700 text-sm rounded-full">
                {foodData?.icon} {foodData?.label}
                <button onClick={() => handleMultiFilter('foodCategories', food)} className="ml-1 hover:text-orange-900">
                  <FiX className="w-3 h-3" />
                </button>
              </span>
            );
          })}
          {filters.facilities.map(fac => {
            const facData = FACILITY_FILTERS.find(f => f.id === fac);
            return (
              <span key={fac} className="inline-flex items-center gap-1 px-3 py-1 bg-teal-100 text-teal-700 text-sm rounded-full">
                {facData?.icon} {facData?.label}
                <button onClick={() => handleMultiFilter('facilities', fac)} className="ml-1 hover:text-teal-900">
                  <FiX className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      {/* Venue Type Selection */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FiHome className="w-5 h-5 text-pink-500" />
            What type of venue do you prefer?
          </h2>
          <span className="text-sm text-gray-500">2 of 5</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {venueTypes.map((venueType) => (
            <button
              key={venueType.id}
              onClick={() => setSelectedVenueType(venueType.id)}
              className={`relative p-4 md:p-6 rounded-xl border-2 transition-all duration-200 hover:scale-105 ${
                selectedVenueType === venueType.id
                  ? 'bg-gradient-to-br from-pink-100 to-purple-100 border-pink-500 shadow-lg'
                  : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-md'
              }`}
            >
              <div className="flex items-start space-x-4">
                <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center text-xl md:text-2xl ${
                  selectedVenueType === venueType.id ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-600'
                }`}>
                  {venueType.icon}
                </div>
                
                <div className="flex-1 text-left">
                  <div className="font-semibold text-gray-900 text-base md:text-lg">{venueType.name}</div>
                  <div className="text-sm text-gray-600 mt-1">{venueType.description}</div>
                </div>
                
                {selectedVenueType === venueType.id && (
                  <div className="w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center">
                    <FiCheck className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
      
      {/* Venue Selection */}
      {(selectedVenueType || activeFilterCount > 0) && (
        <div className="space-y-4 mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg md:text-xl font-semibold text-gray-900 flex items-center gap-2">
              <FiHome className="w-5 h-5 text-pink-500" />
              Select a venue
              <span className="text-sm font-normal text-gray-500">
                ({filteredVenues.length} venues found)
              </span>
            </h2>
          </div>
          
          {filteredVenues.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl">
              <FiFilter className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-700 mb-2">No venues match your filters</h3>
              <p className="text-gray-500 mb-4">Try adjusting your filter criteria</p>
              <button
                onClick={clearAllFilters}
                className="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
          <div className="grid grid-cols-1 gap-6">
            {filteredVenues
              .map((venue) => (
                <div 
                  key={venue.id}
                  onClick={() => setSelectedVenue(venue.id)}
                  className={`relative p-4 md:p-6 rounded-xl border-2 transition-all duration-200 cursor-pointer hover:scale-105 ${
                    selectedVenue === venue.id
                      ? 'bg-gradient-to-br from-pink-100 to-purple-100 border-pink-500 shadow-lg'
                      : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-md'
                  }`}
                >
                  {/* Badges */}
                  <div className="flex flex-wrap gap-2 absolute top-3 right-3">
                    {venue.popular && (
                      <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                        <FiStar className="w-3 h-3" />
                        Popular
                      </div>
                    )}
                    {venue.pricingModel === 'rent_only' && (
                      <div className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">
                        Rent Only
                      </div>
                    )}
                    {venue.pricingModel === 'catering_inclusive' && (
                      <div className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
                        Inclusive
                      </div>
                    )}
                    {venue.pricingModel === 'hybrid' && (
                      <div className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full">
                        Hybrid
                      </div>
                    )}
                    {isPeakDate && (
                      <div className="bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded-full">
                        Peak Pricing
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-col md:flex-row gap-4">
                    {/* Venue Image */}
                    <div className="w-full md:w-1/3 h-48 md:h-auto rounded-lg overflow-hidden bg-gray-200">
                      <img 
                        src={venue.image} 
                        alt={venue.name} 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://via.placeholder.com/300x200?text=Venue+Image';
                        }}
                      />
                    </div>
                    
                    {/* Venue Details */}
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">{venue.name}</h3>
                          <p className="text-gray-600 text-sm">{venue.location}</p>
                        </div>
                        {selectedVenue === venue.id && (
                          <div className="w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center">
                            <FiCheck className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
                        <div className="flex items-center text-sm">
                          <FiUsers className="mr-2 text-gray-500" />
                          <span>Capacity: <strong>{venue.capacity}</strong></span>
                        </div>
                        
                        <div className="flex items-center text-sm relative">
                          <FiCalendar className="mr-2 text-gray-500" />
                          <div className="flex-1">
                            <div 
                              onClick={() => setShowCalendar(!showCalendar)}
                              className="cursor-pointer flex items-center justify-between"
                            >
                              <span>Date: <strong>{selectedDate ? formatDate(selectedDate) : 'Select date'}</strong></span>
                              <FiCalendar className="ml-2 text-pink-500" />
                            </div>
                            
                            {showCalendar && (
                              <div className="absolute z-50 mt-2 bg-white shadow-xl rounded-lg p-2 border border-gray-200">
                                <div className="flex justify-between items-center mb-2">
                                  <span className="text-sm font-medium">Select Event Date</span>
                                  <button 
                                    onClick={() => setShowCalendar(false)}
                                    className="text-gray-500 hover:text-gray-700"
                                  >
                                    <FiX />
                                  </button>
                                </div>
                                <DatePicker
                                  selected={selectedDate}
                                  onChange={handleDateSelect}
                                  inline
                                  minDate={new Date()}
                                  filterDate={date => !isDateUnavailable(date)}
                                  highlightDates={[
                                    {
                                      "react-datepicker__day--highlighted-custom-1": [
                                        new Date(new Date().getFullYear(), new Date().getMonth(), 15),
                                        new Date(new Date().getFullYear(), new Date().getMonth(), 16),
                                        new Date(new Date().getFullYear(), new Date().getMonth(), 17),
                                      ]
                                    }
                                  ]}
                                />
                                <div className="mt-2 text-xs">
                                  <div className="flex items-center">
                                    <div className="w-3 h-3 bg-orange-100 rounded-full mr-1"></div>
                                    <span>Peak dates (higher pricing)</span>
                                  </div>
                                  <div className="flex items-center mt-1">
                                    <div className="w-3 h-3 bg-gray-300 rounded-full mr-1"></div>
                                    <span>Unavailable</span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Pricing Information */}
                        <div className="col-span-2 mt-2">
                          <div className="flex items-center text-sm font-medium text-gray-900">
                            <FiDollarSign className="mr-2 text-pink-500" />
                            Pricing:
                          </div>
                          
                          {venue.pricingModel === 'rent_only' && (
                            <div className="mt-1 space-y-1">
                              <p className="text-sm">
                                <span className="text-gray-600">Venue Rent:</span> 
                                <span className="font-semibold"> ₹{isPeakDate ? (venue.rent * venue.peakMultiplier).toLocaleString() : venue.rent.toLocaleString()}</span>
                                {isPeakDate && <span className="text-xs text-orange-600 ml-1">(Peak pricing applied)</span>}
                              </p>
                              <p className="text-sm">
                                <span className="text-gray-600">Min. Spend:</span> 
                                <span className="font-semibold"> ₹{venue.minSpend.toLocaleString()}</span>
                              </p>
                              <p className="text-xs text-gray-500 mt-1">Catering to be selected separately</p>
                            </div>
                          )}
                          
                          {venue.pricingModel === 'catering_inclusive' && (
                            <div className="mt-1 space-y-1">
                              <p className="text-sm">
                                <span className="text-gray-600">Per Plate:</span> 
                                <span className="font-semibold"> ₹{isPeakDate ? (venue.perPlatePrice * venue.peakMultiplier).toLocaleString() : venue.perPlatePrice.toLocaleString()}</span>
                                {isPeakDate && <span className="text-xs text-orange-600 ml-1">(Peak pricing applied)</span>}
                              </p>
                              <p className="text-sm">
                                <span className="text-gray-600">Total for {formData.guests || 50} guests:</span> 
                                <span className="font-semibold"> ₹{isPeakDate 
                                  ? (venue.perPlatePrice * venue.peakMultiplier * (formData.guests || 50)).toLocaleString() 
                                  : (venue.perPlatePrice * (formData.guests || 50)).toLocaleString()}</span>
                              </p>
                              <p className="text-sm">
                                <span className="text-gray-600">Min. Spend:</span> 
                                <span className="font-semibold"> ₹{venue.minSpend.toLocaleString()}</span>
                              </p>
                              <p className="text-xs text-green-600 mt-1">Catering included in price</p>
                            </div>
                          )}
                          
                          {venue.pricingModel === 'hybrid' && (
                            <div className="mt-1 space-y-1">
                              <p className="text-sm">
                                <span className="text-gray-600">Venue Rent:</span> 
                                <span className="font-semibold"> ₹{isPeakDate ? (venue.rent * venue.peakMultiplier).toLocaleString() : venue.rent.toLocaleString()}</span>
                                {isPeakDate && <span className="text-xs text-orange-600 ml-1">(Peak pricing applied)</span>}
                              </p>
                              
                              <div className="mt-2">
                                <p className="text-sm font-medium">Catering Options:</p>
                                <div className="mt-1 space-y-2">
                                  <label className="flex items-center">
                                    <input 
                                      type="radio" 
                                      name="cateringOption" 
                                      value="in_house" 
                                      checked={cateringOption === 'in_house'}
                                      onChange={() => setCateringOption('in_house')}
                                      className="mr-2"
                                    />
                                    <span>
                                      <span className="text-sm font-medium">In-house catering</span>
                                      <span className="block text-xs text-gray-600">₹{venue.perPlatePrice.toLocaleString()} per plate (₹{(venue.perPlatePrice * (formData.guests || 50)).toLocaleString()} total)</span>
                                    </span>
                                  </label>
                                  
                                  <label className="flex items-center">
                                    <input 
                                      type="radio" 
                                      name="cateringOption" 
                                      value="external" 
                                      checked={cateringOption === 'external'}
                                      onChange={() => setCateringOption('external')}
                                      className="mr-2"
                                    />
                                    <span>
                                      <span className="text-sm font-medium">External catering</span>
                                      <span className="block text-xs text-gray-600">Select from vendor options in next step</span>
                                    </span>
                                  </label>
                                  
                                  <label className="flex items-center">
                                    <input 
                                      type="radio" 
                                      name="cateringOption" 
                                      value="default" 
                                      checked={cateringOption === 'default'}
                                      onChange={() => setCateringOption('default')}
                                      className="mr-2"
                                    />
                                    <span>
                                      <span className="text-sm font-medium">Decide later</span>
                                    </span>
                                  </label>
                                </div>
                              </div>
                              
                              <p className="text-sm mt-2">
                                <span className="text-gray-600">Min. Spend:</span> 
                                <span className="font-semibold"> ₹{venue.minSpend.toLocaleString()}</span>
                              </p>
                              <p className="text-xs text-purple-600 mt-1">Flexible catering options available</p>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Inclusions */}
                      <div className="mt-4">
                        <h4 className="text-sm font-medium text-gray-900">Inclusions:</h4>
                        <div className="mt-1 flex flex-wrap gap-2">
                          {venue.inclusions.map((inclusion, index) => (
                            <span key={index} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                              {inclusion}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      {/* Description */}
                      <p className="mt-3 text-sm text-gray-600">{venue.description}</p>
                    </div>
                  </div>
                </div>
              ))}
          </div>
          )}
        </div>
      )}

      {/* Amenities Selection */}
      {(selectedVenueType || activeFilterCount > 0) && (
        <div className="space-y-4">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FiStar className="w-5 h-5 text-pink-500" />
            What amenities do you need?
          </h2>
          <p className="text-sm text-gray-600">Select all that apply</p>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
            {amenities.map((amenity) => (
              <button
                key={amenity.id}
                onClick={() => toggleAmenity(amenity.id)}
                className={`p-3 md:p-4 rounded-lg border-2 transition-all duration-200 hover:scale-105 ${
                  selectedAmenities.includes(amenity.id)
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white border-transparent shadow-lg'
                    : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-md'
                }`}
              >
                <div className="flex flex-col items-center text-center space-y-2">
                  <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-lg md:text-xl ${
                    selectedAmenities.includes(amenity.id) ? 'bg-white bg-opacity-20' : 'bg-gray-100'
                  }`}>
                    {amenity.icon}
                  </div>
                  <div>
                    <div className="font-medium text-sm md:text-base">{amenity.name}</div>
                    <div className="text-xs md:text-sm opacity-80 mt-1">{amenity.description}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 pt-6">
        <button
          onClick={prevStep}
          className="flex-1 sm:flex-none py-4 px-6 rounded-xl font-semibold text-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all duration-200 flex items-center justify-center gap-2"
        >
          <FiArrowLeft className="w-5 h-5" />
          Back
        </button>
        
        <button
          onClick={handleNext}
          disabled={!isFormValid}
          className={`flex-1 sm:flex-none py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-200 flex items-center justify-center gap-2 ${
            isFormValid
              ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white hover:shadow-lg hover:scale-105'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          Continue to Vendor Picks
          <FiArrowRight className="w-5 h-5" />
        </button>
      </div>

      {!isFormValid && (
        <p className="text-sm text-gray-500 text-center">
          {selectedVenueType ? 'Please select a venue to continue' : 'Please select a venue type to continue'}
        </p>
      )}
    </div>
  );
}
