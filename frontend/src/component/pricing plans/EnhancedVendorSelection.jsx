import React, { useState, useEffect } from 'react';
import { FiCoffee, FiDroplet, FiCamera, FiMusic, FiUsers, FiStar, FiDollarSign, FiCheck, FiChevronRight, FiChevronLeft, FiFilter, FiSearch } from 'react-icons/fi';

const VENDOR_CATEGORIES = {
  catering: {
    name: 'Catering',
    icon: <FiCoffee className="w-5 h-5" />,
    description: 'Delicious food and beverages for your event',
    color: 'orange'
  },
  decor: {
    name: 'Decoration',
    icon: <FiDroplet className="w-5 h-5" />,
    description: 'Beautiful decorations to make your event memorable',
    color: 'pink'
  },
  photography: {
    name: 'Photography',
    icon: <FiCamera className="w-5 h-5" />,
    description: 'Capture precious moments with professional photography',
    color: 'blue'
  },
  entertainment: {
    name: 'Entertainment',
    icon: <FiMusic className="w-5 h-5" />,
    description: 'Music, performances, and entertainment for your guests',
    color: 'purple'
  }
};

const VENDOR_TIERS = {
  basic: { 
    name: 'Basic', 
    color: 'green', 
    description: 'Essential services with good quality',
    icon: '⭐'
  },
  standard: { 
    name: 'Standard', 
    color: 'blue', 
    description: 'Quality services with professional touch',
    icon: '⭐⭐'
  },
  premium: { 
    name: 'Premium', 
    color: 'purple', 
    description: 'High-end services with luxury experience',
    icon: '⭐⭐⭐'
  },
  luxury: { 
    name: 'Luxury', 
    color: 'gold', 
    description: 'Exclusive services with premium quality',
    icon: '⭐⭐⭐⭐'
  }
};

// Mock vendor data
const VENDOR_DATA = {
  catering: {
    basic: [
      {
        id: 'catering-basic-1',
        name: 'Home Style Caterers',
        description: 'Traditional home-style catering with authentic flavors',
        price: 300,
        priceType: 'per_plate',
        rating: 4.2,
        reviews: 89,
        location: 'Mumbai',
        specialties: ['North Indian', 'South Indian', 'Vegetarian'],
        minOrder: 50,
        maxOrder: 200,
        images: ['/images/catering/basic-1.jpg']
      }
    ],
    standard: [
      {
        id: 'catering-standard-1',
        name: 'Taste of India',
        description: 'Authentic Indian cuisine with modern presentation',
        price: 600,
        priceType: 'per_plate',
        rating: 4.6,
        reviews: 156,
        location: 'Mumbai',
        specialties: ['Mughlai', 'Rajasthani', 'Gujarati'],
        minOrder: 100,
        maxOrder: 500,
        images: ['/images/catering/standard-1.jpg']
      }
    ],
    premium: [
      {
        id: 'catering-premium-1',
        name: 'Royal Cuisine',
        description: 'Gourmet dining experience with premium ingredients',
        price: 1200,
        priceType: 'per_plate',
        rating: 4.8,
        reviews: 234,
        location: 'Mumbai',
        specialties: ['Continental', 'Fusion', 'Live Counters'],
        minOrder: 150,
        maxOrder: 800,
        images: ['/images/catering/premium-1.jpg']
      }
    ],
    luxury: [
      {
        id: 'catering-luxury-1',
        name: 'Elite Catering',
        description: 'Fine dining with celebrity chefs and premium ingredients',
        price: 2500,
        priceType: 'per_plate',
        rating: 4.9,
        reviews: 189,
        location: 'Mumbai',
        specialties: ['International', 'Molecular Gastronomy', 'Chef Table'],
        minOrder: 200,
        maxOrder: 1000,
        images: ['/images/catering/luxury-1.jpg']
      }
    ]
  },
  decor: {
    basic: [
      {
        id: 'decor-basic-1',
        name: 'Classic Decorators',
        description: 'Simple, elegant decorations with traditional elements',
        price: 15000,
        priceType: 'fixed',
        rating: 4.3,
        reviews: 78,
        location: 'Mumbai',
        specialties: ['Traditional', 'Floral', 'Simple'],
        images: ['/images/decor/basic-1.jpg']
      }
    ],
    standard: [
      {
        id: 'decor-standard-1',
        name: 'Elegant Events',
        description: 'Beautiful themed decorations with quality materials',
        price: 35000,
        priceType: 'fixed',
        rating: 4.5,
        reviews: 124,
        location: 'Mumbai',
        specialties: ['Themed', 'Modern', 'Colorful'],
        images: ['/images/decor/standard-1.jpg']
      }
    ],
    premium: [
      {
        id: 'decor-premium-1',
        name: 'Luxury Decor',
        description: 'High-end decorations with premium materials and designs',
        price: 75000,
        priceType: 'fixed',
        rating: 4.7,
        reviews: 167,
        location: 'Mumbai',
        specialties: ['Luxury', 'Custom', 'Premium Materials'],
        images: ['/images/decor/premium-1.jpg']
      }
    ],
    luxury: [
      {
        id: 'decor-luxury-1',
        name: 'Exquisite Designs',
        description: 'Bespoke decorations with exclusive designs and materials',
        price: 150000,
        priceType: 'fixed',
        rating: 4.9,
        reviews: 98,
        location: 'Mumbai',
        specialties: ['Bespoke', 'Exclusive', 'Luxury Materials'],
        images: ['/images/decor/luxury-1.jpg']
      }
    ]
  }
};

export default function EnhancedVendorSelection({ form, setForm, nextStep, prevStep, isMobile }) {
  const [selectedCategory, setSelectedCategory] = useState('catering');
  const [selectedTier, setSelectedTier] = useState('');
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setSelectedTier('');
    setSelectedVendor(null);
  };

  const handleTierSelect = (tier) => {
    setSelectedTier(tier);
    setSelectedVendor(null);
  };

  const handleVendorSelect = (vendor) => {
    setSelectedVendor(vendor);
    setForm(prev => ({
      ...prev,
      selectedTiers: {
        ...prev.selectedTiers,
        [selectedCategory]: selectedTier
      },
      selectedServices: {
        ...prev.selectedServices,
        [selectedCategory]: {
          ...prev.selectedServices[selectedCategory],
          tier: selectedTier,
          type: vendor.name
        }
      },
      selectedVendors: {
        ...prev.selectedVendors,
        [selectedCategory]: vendor.id
      }
    }));
  };

  const handleNext = () => {
    nextStep();
  };

  const formatPrice = (price, priceType, guests = 0) => {
    if (priceType === 'per_plate') {
      return `${new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(price)}/plate (${new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(price * guests)} total)`;
    }
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getTierColor = (tier) => {
    const colors = {
      basic: 'bg-green-100 text-green-800 border-green-200',
      standard: 'bg-blue-100 text-blue-800 border-blue-200',
      premium: 'bg-purple-100 text-purple-800 border-purple-200',
      luxury: 'bg-yellow-100 text-yellow-800 border-yellow-200'
    };
    return colors[tier] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getCategoryColor = (category) => {
    const colors = {
      catering: 'bg-orange-100 text-orange-800',
      decor: 'bg-pink-100 text-pink-800',
      photography: 'bg-blue-100 text-blue-800',
      entertainment: 'bg-purple-100 text-purple-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
          Select Your Vendors
        </h2>
        <p className="text-gray-600">
          Choose from our curated list of professional vendors
        </p>
      </div>

      {/* Category Selection */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Service Categories</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(VENDOR_CATEGORIES).map(([key, category]) => (
            <button
              key={key}
              onClick={() => handleCategorySelect(key)}
              className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                selectedCategory === key
                  ? 'border-pink-500 bg-pink-50'
                  : 'border-gray-200 hover:border-pink-300'
              }`}
            >
              <div className="flex flex-col items-center space-y-2">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getCategoryColor(key)}`}>
                  {category.icon}
                </div>
                <div className="text-center">
                  <div className="font-medium text-gray-900">{category.name}</div>
                  <div className="text-xs text-gray-600">{category.description}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Tier Selection */}
      {selectedCategory && (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Tier</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(VENDOR_TIERS).map(([key, tier]) => (
              <button
                key={key}
                onClick={() => handleTierSelect(key)}
                className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                  selectedTier === key
                    ? 'border-pink-500 bg-pink-50'
                    : 'border-gray-200 hover:border-pink-300'
                }`}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">{tier.icon}</div>
                  <div className="font-medium text-gray-900">{tier.name}</div>
                  <div className="text-xs text-gray-600">{tier.description}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Vendor Selection */}
      {selectedCategory && selectedTier && VENDOR_DATA[selectedCategory]?.[selectedTier] && (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {VENDOR_CATEGORIES[selectedCategory].name} - {VENDOR_TIERS[selectedTier].name} Tier
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {VENDOR_DATA[selectedCategory][selectedTier].map((vendor) => (
              <div
                key={vendor.id}
                onClick={() => handleVendorSelect(vendor)}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-md ${
                  selectedVendor?.id === vendor.id
                    ? 'border-pink-500 bg-pink-50'
                    : 'border-gray-200 hover:border-pink-300'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-900">{vendor.name}</h4>
                    <p className="text-sm text-gray-600">{vendor.description}</p>
                  </div>
                  {selectedVendor?.id === vendor.id && (
                    <div className="w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center">
                      <FiCheck className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>

                <div className="space-y-2 mb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Price</span>
                    <span className="font-semibold text-gray-900">
                      {formatPrice(vendor.price, vendor.priceType, form.guests)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Rating</span>
                    <div className="flex items-center space-x-1">
                      <FiStar className="w-4 h-4 text-yellow-400" />
                      <span className="text-sm text-gray-900">{vendor.rating}</span>
                      <span className="text-xs text-gray-500">({vendor.reviews} reviews)</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Location</span>
                    <span className="text-sm text-gray-900">{vendor.location}</span>
                  </div>
                </div>

                {/* Specialties */}
                {vendor.specialties && (
                  <div className="mb-3">
                    <div className="text-xs font-medium text-gray-700 mb-1">Specialties:</div>
                    <div className="flex flex-wrap gap-1">
                      {vendor.specialties.map((specialty, index) => (
                        <span key={index} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                          {specialty}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Order Limits */}
                {vendor.minOrder && vendor.maxOrder && (
                  <div className="text-xs text-gray-600">
                    Order: {vendor.minOrder} - {vendor.maxOrder} guests
                  </div>
                )}
              </div>
            ))}
          </div>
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
          className="flex items-center px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
        >
          Continue
          <FiChevronRight className="w-5 h-5 ml-2" />
        </button>
      </div>
    </div>
  );
}



