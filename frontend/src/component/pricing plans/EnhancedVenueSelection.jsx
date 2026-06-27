import React, { useState, useEffect } from 'react';
import { FiHome, FiMapPin, FiUsers, FiClock, FiDollarSign, FiCheck, FiStar, FiWifi, FiSquare, FiDroplet, FiFilm, FiZap, FiCoffee, FiChevronRight, FiChevronLeft, FiSearch, FiFilter } from 'react-icons/fi';

// Mock venue data with detailed information
const VENUE_DATA = {
  mumbai: [
    {
      id: 'taj-mumbai',
      name: 'Taj Mumbai',
      type: 'hotel',
      area: 'South Mumbai',
      address: 'Apollo Bunder, Colaba, Mumbai',
      capacity: 500,
      pricePerHour: 75000,
      amenities: ['ac', 'parking', 'wifi', 'stage', 'lighting', 'kitchen'],
      rating: 4.8,
      reviews: 324,
      images: ['/images/venues/taj-mumbai-1.jpg', '/images/venues/taj-mumbai-2.jpg'],
      description: 'Iconic luxury hotel with world-class facilities and stunning sea views',
      features: ['Beach view', 'Grand ballroom', 'Valet parking', 'Concierge service'],
      cateringInclusive: true,
      minSpend: 200000,
      availability: ['2024-12-15', '2024-12-20', '2024-12-25']
    },
    {
      id: 'leela-palace-mumbai',
      name: 'The Leela Palace',
      type: 'hotel',
      area: 'Central Mumbai',
      address: 'Sahar, Andheri East, Mumbai',
      capacity: 800,
      pricePerHour: 95000,
      amenities: ['ac', 'parking', 'wifi', 'stage', 'lighting', 'kitchen'],
      rating: 4.9,
      reviews: 456,
      images: ['/images/venues/leela-palace-1.jpg', '/images/venues/leela-palace-2.jpg'],
      description: 'Palatial luxury with unmatched grandeur and royal treatment',
      features: ['Palace architecture', 'Royal treatment', 'Premium services'],
      cateringInclusive: true,
      minSpend: 250000,
      availability: ['2024-12-18', '2024-12-22', '2024-12-28']
    },
    {
      id: 'royal-garden-resort',
      name: 'Royal Garden Resort',
      type: 'lawn',
      area: 'Navi Mumbai',
      address: 'Palm Beach Road, Navi Mumbai',
      capacity: 350,
      pricePerHour: 60000,
      amenities: ['parking', 'wifi', 'stage', 'lighting'],
      rating: 4.6,
      reviews: 189,
      images: ['/images/venues/royal-garden-1.jpg', '/images/venues/royal-garden-2.jpg'],
      description: 'Beautiful outdoor venue with lush gardens and natural ambiance',
      features: ['Garden setting', 'Natural lighting', 'Outdoor space'],
      cateringInclusive: false,
      minSpend: 0,
      availability: ['2024-12-16', '2024-12-21', '2024-12-26']
    }
  ],
  delhi: [
    {
      id: 'itc-maurya',
      name: 'ITC Maurya',
      type: 'hotel',
      area: 'Central Delhi',
      address: 'Sardar Patel Marg, New Delhi',
      capacity: 600,
      pricePerHour: 80000,
      amenities: ['ac', 'parking', 'wifi', 'stage', 'lighting', 'kitchen'],
      rating: 4.7,
      reviews: 298,
      images: ['/images/venues/itc-maurya-1.jpg', '/images/venues/itc-maurya-2.jpg'],
      description: 'Luxury hotel with elegant ballrooms and premium amenities',
      features: ['Elegant ballrooms', 'Premium amenities', 'Central location'],
      cateringInclusive: true,
      minSpend: 180000,
      availability: ['2024-12-17', '2024-12-23', '2024-12-29']
    }
  ]
};

export default function EnhancedVenueSelection({ form, setForm, nextStep, prevStep, isMobile }) {
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [filteredVenues, setFilteredVenues] = useState([]);
  const [filters, setFilters] = useState({
    type: '',
    area: '',
    capacity: '',
    priceRange: { min: 0, max: 500000 }
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (form.location) {
      const venues = VENUE_DATA[form.location] || [];
      setFilteredVenues(venues);
    }
  }, [form.location]);

  useEffect(() => {
    let filtered = VENUE_DATA[form.location] || [];
    
    if (filters.type) {
      filtered = filtered.filter(venue => venue.type === filters.type);
    }
    
    if (filters.area) {
      filtered = filtered.filter(venue => venue.area === filters.area);
    }
    
    if (filters.capacity) {
      const capacity = parseInt(filters.capacity);
      filtered = filtered.filter(venue => venue.capacity >= capacity);
    }
    
    filtered = filtered.filter(venue => 
      venue.pricePerHour >= filters.priceRange.min && 
      venue.pricePerHour <= filters.priceRange.max
    );
    
    setFilteredVenues(filtered);
  }, [filters, form.location]);

  const handleVenueSelect = (venue) => {
    setSelectedVenue(venue);
    setForm(prev => ({
      ...prev,
      venueDetails: {
        ...prev.venueDetails,
        selectedVenue: venue,
        type: venue.type,
        capacity: venue.capacity,
        priceRange: { min: venue.pricePerHour, max: venue.pricePerHour * 1.5 }
      }
    }));
  };

  const handleNext = () => {
    if (selectedVenue) {
      nextStep();
    }
  };

  const getAmenityIcon = (amenity) => {
    const icons = {
      ac: <FiDroplet className="w-4 h-4" />,
      parking: <FiSquare className="w-4 h-4" />,
      wifi: <FiWifi className="w-4 h-4" />,
      stage: <FiFilm className="w-4 h-4" />,
      lighting: <FiZap className="w-4 h-4" />,
      kitchen: <FiCoffee className="w-4 h-4" />
    };
    return icons[amenity] || <FiCheck className="w-4 h-4" />;
  };

  const getVenueTypeIcon = (type) => {
    const icons = {
      hotel: <FiHome className="w-5 h-5" />,
      lawn: <FiHome className="w-5 h-5" />,
      banquet: <FiHome className="w-5 h-5" />,
      beach: <FiHome className="w-5 h-5" />,
      rooftop: <FiHome className="w-5 h-5" />,
      farmhouse: <FiHome className="w-5 h-5" />
    };
    return icons[type] || <FiHome className="w-5 h-5" />;
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
          Choose Your Perfect Venue
        </h2>
        <p className="text-gray-600">
          Select from our curated list of premium venues in {form.location}
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Filter Venues</h3>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center text-pink-600 hover:text-pink-700"
          >
            <FiFilter className="w-4 h-4 mr-1" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Venue Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Venue Type</label>
              <select
                value={filters.type}
                onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              >
                <option value="">All Types</option>
                <option value="hotel">Hotel</option>
                <option value="lawn">Lawn/Garden</option>
                <option value="banquet">Banquet Hall</option>
                <option value="beach">Beach</option>
                <option value="rooftop">Rooftop</option>
                <option value="farmhouse">Farmhouse</option>
              </select>
            </div>

            {/* Area Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Area</label>
              <select
                value={filters.area}
                onChange={(e) => setFilters(prev => ({ ...prev, area: e.target.value }))}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              >
                <option value="">All Areas</option>
                {form.location && CONFIG.locations.find(l => l.id === form.location)?.areas.map(area => (
                  <option key={area} value={area}>{area}</option>
                ))}
              </select>
            </div>

            {/* Capacity Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Min Capacity</label>
              <select
                value={filters.capacity}
                onChange={(e) => setFilters(prev => ({ ...prev, capacity: e.target.value }))}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              >
                <option value="">Any Capacity</option>
                <option value="50">50+ guests</option>
                <option value="100">100+ guests</option>
                <option value="200">200+ guests</option>
                <option value="500">500+ guests</option>
              </select>
            </div>

            {/* Price Range Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
              <select
                value={filters.priceRange.max}
                onChange={(e) => setFilters(prev => ({ 
                  ...prev, 
                  priceRange: { ...prev.priceRange, max: parseInt(e.target.value) }
                }))}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              >
                <option value="500000">Any Price</option>
                <option value="50000">Under ₹50,000/hr</option>
                <option value="100000">Under ₹1,00,000/hr</option>
                <option value="200000">Under ₹2,00,000/hr</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Venues Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVenues.map((venue) => (
          <div
            key={venue.id}
            onClick={() => handleVenueSelect(venue)}
            className={`bg-white rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-lg ${
              selectedVenue?.id === venue.id
                ? 'border-pink-500 shadow-lg'
                : 'border-gray-200 hover:border-pink-300'
            }`}
          >
            {/* Venue Image */}
            <div className="aspect-video bg-gray-100 rounded-t-lg overflow-hidden">
              <img
                src={venue.images[0]}
                alt={venue.name}
                className="w-full h-full object-cover"
              />
              {selectedVenue?.id === venue.id && (
                <div className="absolute top-2 right-2">
                  <div className="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center">
                    <FiCheck className="w-5 h-5 text-white" />
                  </div>
                </div>
              )}
            </div>

            {/* Venue Details */}
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-2">
                  {getVenueTypeIcon(venue.type)}
                  <h3 className="text-lg font-semibold text-gray-900">{venue.name}</h3>
                </div>
                <div className="flex items-center space-x-1">
                  <FiStar className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm text-gray-600">{venue.rating}</span>
                </div>
              </div>

              <div className="space-y-2 mb-3">
                <div className="flex items-center text-sm text-gray-600">
                  <FiMapPin className="w-4 h-4 mr-1" />
                  {venue.area}, {venue.address}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <FiUsers className="w-4 h-4 mr-1" />
                  Up to {venue.capacity} guests
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <FiDollarSign className="w-4 h-4 mr-1" />
                  {formatPrice(venue.pricePerHour)}/hour
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-3">{venue.description}</p>

              {/* Amenities */}
              <div className="flex flex-wrap gap-2 mb-3">
                {venue.amenities.slice(0, 4).map((amenity) => (
                  <div key={amenity} className="flex items-center space-x-1 text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
                    {getAmenityIcon(amenity)}
                    <span className="capitalize">{amenity}</span>
                  </div>
                ))}
                {venue.amenities.length > 4 && (
                  <div className="text-xs text-gray-500">
                    +{venue.amenities.length - 4} more
                  </div>
                )}
              </div>

              {/* Special Features */}
              {venue.features.length > 0 && (
                <div className="mb-3">
                  <div className="text-xs font-medium text-gray-700 mb-1">Special Features:</div>
                  <div className="flex flex-wrap gap-1">
                    {venue.features.slice(0, 2).map((feature, index) => (
                      <span key={index} className="text-xs bg-pink-100 text-pink-700 px-2 py-1 rounded">
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Catering Info */}
              {venue.cateringInclusive && (
                <div className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                  ✓ Catering included (Min spend: {formatPrice(venue.minSpend)})
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* No Venues Found */}
      {filteredVenues.length === 0 && (
        <div className="text-center py-12">
          <FiHome className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No venues found</h3>
          <p className="text-gray-600">Try adjusting your filters to see more options</p>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between items-center pt-6">
        <button
          onClick={prevStep}
          className="flex items-center px-6 py-3 text-gray-600 hover:text-gray-800 transition-colors"
        >
          <FiChevronLeft className="w-5 h-5 mr-2" />
          Back
        </button>

        <button
          onClick={handleNext}
          disabled={!selectedVenue}
          className={`flex items-center px-6 py-3 rounded-lg font-medium transition-colors ${
            selectedVenue
              ? 'bg-pink-600 text-white hover:bg-pink-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Continue
          <FiChevronRight className="w-5 h-5 ml-2" />
        </button>
      </div>
    </div>
  );
}



