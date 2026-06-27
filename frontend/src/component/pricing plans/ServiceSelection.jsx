import { useState, useEffect, useMemo } from 'react';
import { FiCoffee, FiDroplet, FiCamera, FiMusic, FiPlus, FiArrowRight, FiArrowLeft, FiCheck, FiStar, FiPackage, FiPhone, FiMail, FiMapPin, FiX, FiImage, FiChevronLeft, FiChevronRight, FiFilter, FiHeart, FiDollarSign, FiSearch, FiArrowUp, FiGrid, FiList, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { filterVendorsByLocation, AVAILABLE_LOCATIONS, LOCATION_MAPPING, getVendorLocationData } from '../../utils/vendorLocationFilter';
import { fetchCSV, filterVendorsByBudget, getBudgetCategory } from '../../utils/csvUtils';

// Enhanced service categories for each service type
export const SERVICE_CATEGORIES = {
  catering: [
    { id: 'indian', name: 'Indian Cuisine', description: 'Traditional Indian dishes', icon: '🍛', popular: true },
    { id: 'continental', name: 'Continental', description: 'International cuisine', icon: '🍝', popular: true },
    { id: 'chinese', name: 'Chinese', description: 'Asian fusion dishes', icon: '🥢' },
    { id: 'italian', name: 'Italian', description: 'Mediterranean flavors', icon: '🍕' },
    { id: 'mexican', name: 'Mexican', description: 'Spicy Latin flavors', icon: '🌮' },
    { id: 'thai', name: 'Thai', description: 'Authentic Thai cuisine', icon: '🍜' },
    { id: 'japanese', name: 'Japanese', description: 'Sushi and traditional dishes', icon: '🍣' },
    { id: 'arabic', name: 'Arabic', description: 'Middle Eastern cuisine', icon: '🥙' },
    { id: 'southindian', name: 'South Indian', description: 'Traditional South Indian', icon: '🍛' },
    { id: 'northindian', name: 'North Indian', description: 'Rich North Indian flavors', icon: '🍛' }
  ],
  decor: [
    { id: 'traditional', name: 'Traditional Indian', description: 'Cultural decor themes', icon: '🏮', popular: true },
    { id: 'modern', name: 'Modern Minimalist', description: 'Contemporary designs', icon: '✨', popular: true },
    { id: 'floral', name: 'Floral Elegance', description: 'Flower-based decor', icon: '🌸', popular: true },
    { id: 'luxury', name: 'Luxury Premium', description: 'High-end decor', icon: '💎' },
    { id: 'rustic', name: 'Rustic Chic', description: 'Natural and earthy', icon: '🌾' },
    { id: 'bohemian', name: 'Bohemian', description: 'Free-spirited and colorful', icon: '🌈' },
    { id: 'vintage', name: 'Vintage Classic', description: 'Retro and timeless', icon: '📻' },
    { id: 'industrial', name: 'Industrial', description: 'Urban and edgy', icon: '⚙️' },
    { id: 'tropical', name: 'Tropical', description: 'Beach and summer vibes', icon: '🌴' },
    { id: 'royal', name: 'Royal Mughal', description: 'Regal and opulent', icon: '👑' }
  ],
  photography: [
    { id: 'wedding', name: 'Wedding Photography', description: 'Specialized wedding coverage', icon: '💒', popular: true },
    { id: 'event', name: 'Event Coverage', description: 'General event photography', icon: '📸', popular: true },
    { id: 'cinematic', name: 'Cinematic', description: 'Video production', icon: '🎬', popular: true },
    { id: 'portrait', name: 'Portrait', description: 'Professional portraits', icon: '👤' },
    { id: 'candid', name: 'Candid', description: 'Natural moment capture', icon: '📷' },
    { id: 'aerial', name: 'Aerial Photography', description: 'Drone photography', icon: '🚁' },
    { id: 'studio', name: 'Studio Photography', description: 'Professional studio shots', icon: '🎭' },
    { id: 'documentary', name: 'Documentary', description: 'Story-telling photography', icon: '📖' },
    { id: 'fashion', name: 'Fashion Photography', description: 'Style and glamour', icon: '👗' },
    { id: 'macro', name: 'Macro Photography', description: 'Close-up details', icon: '🔍' }
  ],
  entertainment: [
    { id: 'dj', name: 'DJ Services', description: 'Professional DJs', icon: '🎧', popular: true },
    { id: 'liveband', name: 'Live Band', description: 'Live music performances', icon: '🎸', popular: true },
    { id: 'classical', name: 'Classical Music', description: 'Traditional music', icon: '🎻', popular: true },
    { id: 'dance', name: 'Dance Performances', description: 'Cultural dance shows', icon: '💃' },
    { id: 'magician', name: 'Magic Shows', description: 'Magical entertainment', icon: '🎩' },
    { id: 'standup', name: 'Stand-up Comedy', description: 'Comedy performances', icon: '🎤' },
    { id: 'karaoke', name: 'Karaoke', description: 'Interactive singing', icon: '🎵' },
    { id: 'acoustic', name: 'Acoustic Music', description: 'Intimate music sessions', icon: '🎸' },
    { id: 'bollywood', name: 'Bollywood Dance', description: 'Bollywood performances', icon: '🎭' },
    { id: 'folk', name: 'Folk Performances', description: 'Traditional folk shows', icon: '🥁' },
    { id: 'fire', name: 'Fire Performances', description: 'Fire dancing and shows', icon: '🔥' },
    { id: 'circus', name: 'Circus Acts', description: 'Acrobatics and circus', icon: '🎪' }
  ],
  other: [
    { id: 'makeup', name: 'Makeup & Styling', description: 'Beauty services', icon: '💄', popular: true },
    { id: 'mehndi', name: 'Mehndi Artist', description: 'Traditional henna designs', icon: '🎨', popular: true },
    { id: 'transport', name: 'Transport', description: 'Guest transportation', icon: '🚗', popular: true },
    { id: 'security', name: 'Security', description: 'Event security', icon: '🛡️' },
    { id: 'planning', name: 'Event Planning', description: 'Coordination services', icon: '📋' },
    { id: 'invitations', name: 'Invitations', description: 'Custom invitation design', icon: '📧' },
    { id: 'gifts', name: 'Gift Favors', description: 'Custom gift items', icon: '🎁' },
    { id: 'flowers', name: 'Floral Arrangements', description: 'Fresh flower arrangements', icon: '🌹' },
    { id: 'lighting', name: 'Lighting Setup', description: 'Professional lighting', icon: '💡' },
    { id: 'sound', name: 'Sound System', description: 'Audio equipment rental', icon: '🔊' },
    { id: 'furniture', name: 'Furniture Rental', description: 'Event furniture', icon: '🪑' },
    { id: 'catering', name: 'Catering Equipment', description: 'Kitchen equipment', icon: '🍽️' },
    { id: 'tent', name: 'Tent & Canopy', description: 'Outdoor shelter', icon: '⛺' },
    { id: 'generator', name: 'Power Generator', description: 'Backup power supply', icon: '⚡' },
    { id: 'cleaning', name: 'Cleaning Services', description: 'Post-event cleanup', icon: '🧹' }
  ]
};

// Vendor Category Filters for quick selection
export const VENDOR_CATEGORY_FILTERS = {
  photographer: {
    id: 'photographer',
    label: 'Photographer',
    icon: '📸',
    subcategories: [
      { id: 'wedding', label: 'Wedding Photography', icon: '💒' },
      { id: 'candid', label: 'Candid Photography', icon: '📷' },
      { id: 'pre_wedding', label: 'Pre-Wedding Shoot', icon: '💑' },
      { id: 'cinematic', label: 'Cinematic Video', icon: '🎬' },
      { id: 'aerial', label: 'Drone/Aerial', icon: '🚁' }
    ]
  },
  mehndi: {
    id: 'mehndi',
    label: 'Mehndi Artist',
    icon: '🎨',
    subcategories: [
      { id: 'bridal', label: 'Bridal Mehndi', icon: '👰' },
      { id: 'arabic', label: 'Arabic Style', icon: '✨' },
      { id: 'traditional', label: 'Traditional', icon: '🌸' },
      { id: 'fusion', label: 'Fusion/Modern', icon: '💫' }
    ]
  },
  makeup: {
    id: 'makeup',
    label: 'Makeup Artist',
    icon: '💄',
    subcategories: [
      { id: 'bridal', label: 'Bridal Makeup', icon: '👰' },
      { id: 'hd', label: 'HD Makeup', icon: '✨' },
      { id: 'airbrush', label: 'Airbrush Makeup', icon: '🎨' },
      { id: 'natural', label: 'Natural Look', icon: '🌿' }
    ]
  },
  catering: {
    id: 'catering',
    label: 'Catering',
    icon: '🍽️',
    subcategories: [
      { id: 'veg', label: 'Pure Vegetarian', icon: '🥬' },
      { id: 'non_veg', label: 'Non-Vegetarian', icon: '🍗' },
      { id: 'multi_cuisine', label: 'Multi-Cuisine', icon: '🍛' },
      { id: 'live_counter', label: 'Live Counters', icon: '👨‍🍳' }
    ]
  },
  decor: {
    id: 'decor',
    label: 'Decorator',
    icon: '🎊',
    subcategories: [
      { id: 'floral', label: 'Floral Decor', icon: '🌸' },
      { id: 'traditional', label: 'Traditional', icon: '🏮' },
      { id: 'modern', label: 'Modern/Minimal', icon: '✨' },
      { id: 'theme', label: 'Theme Based', icon: '🎭' }
    ]
  },
  dj: {
    id: 'dj',
    label: 'DJ & Music',
    icon: '🎧',
    subcategories: [
      { id: 'dj', label: 'DJ Services', icon: '🎧' },
      { id: 'live_band', label: 'Live Band', icon: '🎸' },
      { id: 'dhol', label: 'Dhol/Nagada', icon: '🥁' },
      { id: 'classical', label: 'Classical Music', icon: '🎻' }
    ]
  }
};

// Predefined vendor data organized by service type, category, and tiers
export const VENDOR_DATA = {
  catering: {
    indian: {
      basic: [
        {
          id: 'catering_indian_basic_1',
          name: 'Home Style Caterers',
          image: '/public/catering_basic1.jpg',
          rating: 4.2,
          reviews: 89,
          price: 300,
          priceType: 'per_plate',
          location: 'Mumbai',
          description: 'Traditional home-style catering',
          images: [
            '/images/catering/indian_basic_1_1.jpg',
            '/images/catering/indian_basic_1_2.jpg',
            '/images/catering/indian_basic_1_3.jpg'
          ]
        },
        {
          id: 'catering_indian_basic_2',
          name: 'Simple Bites',
          image: '/public/catering_basic2.jpg',
          rating: 4.1,
          reviews: 67,
          price: 350,
          priceType: 'per_plate',
          location: 'Pune',
          description: 'Simple and delicious meals',
          images: [
            '/images/catering/indian_basic_2_1.jpg',
            '/images/catering/indian_basic_2_2.jpg',
            '/images/catering/indian_basic_2_3.jpg'
          ]
        }
      ],
      standard: [
        {
          id: 'catering_indian_standard_1',
          name: 'Taste of India',
          image: '/public/catering_standard1.jpg',
          rating: 4.6,
          reviews: 156,
          price: 600,
          priceType: 'per_plate',
          location: 'Mumbai',
          description: 'Authentic Indian cuisine',
          images: [
            '/images/catering/indian_standard_1_1.jpg',
            '/images/catering/indian_standard_1_2.jpg',
            '/images/catering/indian_standard_1_3.jpg'
          ]
        },
        {
          id: 'catering_indian_standard_2',
          name: 'Royal Caterers',
          image: '/public/catering_standard2.jpg',
          rating: 4.5,
          reviews: 134,
          price: 550,
          priceType: 'per_plate',
          location: 'Delhi',
          description: 'Quality catering services',
          images: [
            '/images/catering/indian_standard_2_1.jpg',
            '/images/catering/indian_standard_2_2.jpg',
            '/images/catering/indian_standard_2_3.jpg'
          ]
        }
      ],
      premium: [
        {
          id: 'catering_indian_premium_1',
          name: 'Elite Catering Co.',
          image: '/public/catering_premium1.jpg',
          rating: 4.9,
          reviews: 203,
          price: 800,
          priceType: 'per_plate',
          location: 'Mumbai',
          description: 'Luxury catering experience',
          images: [
            '/images/catering/indian_premium_1_1.jpg',
            '/images/catering/indian_premium_1_2.jpg',
            '/images/catering/indian_premium_1_3.jpg'
          ]
        },
        {
          id: 'catering_indian_premium_2',
          name: 'Fine Dining Express',
          image: '/public/catering_premium2.jpg',
          rating: 4.8,
          reviews: 178,
          price: 900,
          priceType: 'per_plate',
          location: 'Bangalore',
          description: 'Premium international cuisine',
          images: [
            '/images/catering/indian_premium_2_1.jpg',
            '/images/catering/indian_premium_2_2.jpg',
            '/images/catering/indian_premium_2_3.jpg'
          ]
        }
      ]
    },
    continental: {
      basic: [
        {
          id: 'catering_continental_basic_1',
          name: 'Continental Bites',
          image: '/public/catering_basic1.jpg',
          rating: 4.1,
          reviews: 45,
          price: 400,
          priceType: 'per_plate',
          location: 'Mumbai',
          description: 'Basic continental cuisine',
          images: [
            '/images/catering/continental_basic_1_1.jpg',
            '/images/catering/continental_basic_1_2.jpg',
            '/images/catering/continental_basic_1_3.jpg'
          ]
        },
        {
          id: 'catering_continental_basic_2',
          name: 'Global Flavors',
          image: '/public/catering_basic2.jpg',
          rating: 4.0,
          reviews: 38,
          price: 450,
          priceType: 'per_plate',
          location: 'Delhi',
          description: 'International dishes with local touch',
          images: [
            '/images/catering/continental_basic_2_1.jpg',
            '/images/catering/continental_basic_2_2.jpg',
            '/images/catering/continental_basic_2_3.jpg'
          ]
        }
      ],
      standard: [
        {
          id: 'catering_continental_standard_1',
          name: 'Global Cuisine',
          image: '/public/catering_standard1.jpg',
          rating: 4.5,
          reviews: 89,
          price: 700,
          priceType: 'per_plate',
          location: 'Delhi',
          description: 'Quality continental food',
          images: [
            '/images/catering/continental_standard_1_1.jpg',
            '/images/catering/continental_standard_1_2.jpg',
            '/images/catering/continental_standard_1_3.jpg'
          ]
        }
      ],
      premium: [
        {
          id: 'catering_continental_premium_1',
          name: 'Luxury Continental',
          image: '/public/catering_premium1.jpg',
          rating: 4.8,
          reviews: 145,
          price: 1000,
          priceType: 'per_plate',
          location: 'Bangalore',
          description: 'Premium continental dining',
          images: [
            '/images/catering/continental_premium_1_1.jpg',
            '/images/catering/continental_premium_1_2.jpg',
            '/images/catering/continental_premium_1_3.jpg'
          ]
        }
      ]
    },
    chinese: {
      basic: [
        {
          id: 'catering_chinese_basic_1',
          name: 'Dragon Kitchen',
          image: '/public/catering_chinese1.jpg',
          rating: 4.2,
          reviews: 67,
          price: 350,
          priceType: 'per_plate',
          location: 'Mumbai',
          description: 'Authentic Chinese cuisine',
          images: [
            '/images/catering/chinese_basic_1_1.jpg',
            '/images/catering/chinese_basic_1_2.jpg',
            '/images/catering/chinese_basic_1_3.jpg'
          ]
        }
      ],
      standard: [
        {
          id: 'catering_chinese_standard_1',
          name: 'Golden Wok',
          image: '/public/catering_chinese2.jpg',
          rating: 4.5,
          reviews: 89,
          price: 550,
          priceType: 'per_plate',
          location: 'Delhi',
          description: 'Premium Chinese dining',
          images: [
            '/images/catering/chinese_standard_1_1.jpg',
            '/images/catering/chinese_standard_1_2.jpg',
            '/images/catering/chinese_standard_1_3.jpg'
          ]
        }
      ],
      premium: [
        {
          id: 'catering_chinese_premium_1',
          name: 'Imperial Chinese',
          image: '/public/catering_chinese3.jpg',
          rating: 4.8,
          reviews: 145,
          price: 850,
          priceType: 'per_plate',
          location: 'Bangalore',
          description: 'Luxury Chinese fine dining',
          images: [
            '/images/catering/chinese_premium_1_1.jpg',
            '/images/catering/chinese_premium_1_2.jpg',
            '/images/catering/chinese_premium_1_3.jpg'
          ]
        }
      ]
    },
    italian: {
      basic: [
        {
          id: 'catering_italian_basic_1',
          name: 'Bella Italia',
          image: '/public/catering_italian1.jpg',
          rating: 4.1,
          reviews: 56,
          price: 450,
          priceType: 'per_plate',
          location: 'Mumbai',
          description: 'Traditional Italian flavors',
          images: [
            '/images/catering/italian_basic_1_1.jpg',
            '/images/catering/italian_basic_1_2.jpg',
            '/images/catering/italian_basic_1_3.jpg'
          ]
        }
      ],
      standard: [
        {
          id: 'catering_italian_standard_1',
          name: 'Casa Italiana',
          image: '/public/catering_italian2.jpg',
          rating: 4.6,
          reviews: 98,
          price: 650,
          priceType: 'per_plate',
          location: 'Delhi',
          description: 'Authentic Italian dining',
          images: [
            '/images/catering/italian_standard_1_1.jpg',
            '/images/catering/italian_standard_1_2.jpg',
            '/images/catering/italian_standard_1_3.jpg'
          ]
        }
      ],
      premium: [
        {
          id: 'catering_italian_premium_1',
          name: 'Ristorante Romano',
          image: '/public/catering_italian3.jpg',
          rating: 4.9,
          reviews: 167,
          price: 950,
          priceType: 'per_plate',
          location: 'Chennai',
          description: 'Luxury Italian fine dining',
          images: [
            '/images/catering/italian_premium_1_1.jpg',
            '/images/catering/italian_premium_1_2.jpg',
            '/images/catering/italian_premium_1_3.jpg'
          ]
        }
      ]
    }
  },
  decor: {
    traditional: {
      basic: [
        {
          id: 'decor_traditional_basic_1',
          name: 'Traditional Touch',
          image: '/public/decor_basic1.jpg',
          rating: 4.1,
          reviews: 45,
          price: 12000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Basic traditional decor',
          images: [
            '/images/decor/traditional_basic_1_1.jpg',
            '/images/decor/traditional_basic_1_2.jpg',
            '/images/decor/traditional_basic_1_3.jpg'
          ]
        }
      ],
      standard: [
        {
          id: 'decor_traditional_standard_1',
          name: 'Cultural Decor',
          image: '/public/decor_standard1.jpg',
          rating: 4.5,
          reviews: 89,
          price: 20000,
          priceType: 'fixed',
          location: 'Delhi',
          description: 'Quality traditional decor',
          images: [
            '/images/decor/traditional_standard_1_1.jpg',
            '/images/decor/traditional_standard_1_2.jpg',
            '/images/decor/traditional_standard_1_3.jpg'
          ]
        }
      ],
      premium: [
        {
          id: 'decor_traditional_premium_1',
          name: 'Luxury Traditional',
          image: '/public/decor_premium1.jpg',
          rating: 4.8,
          reviews: 145,
          price: 35000,
          priceType: 'fixed',
          location: 'Chennai',
          description: 'Premium traditional decor',
          images: [
            '/images/decor/traditional_premium_1_1.jpg',
            '/images/decor/traditional_premium_1_2.jpg',
            '/images/decor/traditional_premium_1_3.jpg'
          ]
        }
      ]
    },
    modern: {
      basic: [
        {
          id: 'decor_modern_basic_1',
          name: 'Simple Modern',
          image: '/public/decor_basic2.jpg',
          rating: 4.0,
          reviews: 38,
          price: 10000,
          priceType: 'fixed',
          location: 'Pune',
          description: 'Basic modern decor',
          images: [
            '/images/decor/modern_basic_1_1.jpg',
            '/images/decor/modern_basic_1_2.jpg',
            '/images/decor/modern_basic_1_3.jpg'
          ]
        }
      ],
      standard: [
        {
          id: 'decor_modern_standard_1',
          name: 'Modern Elegance',
          image: '/public/decor_standard2.jpg',
          rating: 4.6,
          reviews: 112,
          price: 18000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Contemporary decor designs',
          images: [
            '/images/decor/modern_standard_1_1.jpg',
            '/images/decor/modern_standard_1_2.jpg',
            '/images/decor/modern_standard_1_3.jpg'
          ]
        }
      ],
      premium: [
        {
          id: 'decor_modern_premium_1',
          name: 'Luxury Modern',
          image: '/public/decor_premium2.jpg',
          rating: 4.7,
          reviews: 156,
          price: 30000,
          priceType: 'fixed',
          location: 'Delhi',
          description: 'Premium modern decor',
          images: [
            '/images/decor/modern_premium_1_1.jpg',
            '/images/decor/modern_premium_1_2.jpg',
            '/images/decor/modern_premium_1_3.jpg'
          ]
        }
      ]
    }
  },
  photography: {
    wedding: {
      basic: [
        {
          id: 'photo_wedding_basic_1',
          name: 'Wedding Clicks',
          image: '/public/photo_basic1.jpg',
          rating: 4.2,
          reviews: 67,
          price: 8000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Basic wedding photography',
          images: [
            '/images/photography/wedding_basic_1_1.jpg',
            '/images/photography/wedding_basic_1_2.jpg',
            '/images/photography/wedding_basic_1_3.jpg'
          ]
        }
      ],
      standard: [
        {
          id: 'photo_wedding_standard_1',
          name: 'Wedding Moments',
          image: '/public/photo_standard1.jpg',
          rating: 4.6,
          reviews: 134,
          price: 18000,
          priceType: 'fixed',
          location: 'Delhi',
          description: 'Quality wedding photography',
          images: [
            '/images/photography/wedding_standard_1_1.jpg',
            '/images/photography/wedding_standard_1_2.jpg',
            '/images/photography/wedding_standard_1_3.jpg'
          ]
        }
      ],
      premium: [
        {
          id: 'photo_wedding_premium_1',
          name: 'Luxury Wedding Pro',
          image: '/public/photo_premium1.jpg',
          rating: 4.9,
          reviews: 234,
          price: 35000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Premium wedding photography',
          images: [
            '/images/photography/wedding_premium_1_1.jpg',
            '/images/photography/wedding_premium_1_2.jpg',
            '/images/photography/wedding_premium_1_3.jpg'
          ]
        }
      ]
    },
    event: {
      basic: [
        {
          id: 'photo_event_basic_1',
          name: 'Event Clicks',
          image: '/public/photo_basic2.jpg',
          rating: 4.1,
          reviews: 56,
          price: 7500,
          priceType: 'fixed',
          location: 'Pune',
          description: 'Basic event photography',
          images: [
            '/images/photography/event_basic_1_1.jpg',
            '/images/photography/event_basic_1_2.jpg',
            '/images/photography/event_basic_1_3.jpg'
          ]
        }
      ],
      standard: [
        {
          id: 'photo_event_standard_1',
          name: 'Capture Moments',
          image: '/public/photo_standard2.jpg',
          rating: 4.5,
          reviews: 98,
          price: 20000,
          priceType: 'fixed',
          location: 'Delhi',
          description: 'Quality event photography',
          images: [
            '/images/photography/event_standard_1_1.jpg',
            '/images/photography/event_standard_1_2.jpg',
            '/images/photography/event_standard_1_3.jpg'
          ]
        }
      ],
      premium: [
        {
          id: 'photo_event_premium_1',
          name: 'Studio Pro',
          image: '/public/photo_premium2.jpg',
          rating: 4.8,
          reviews: 167,
          price: 40000,
          priceType: 'fixed',
          location: 'Bangalore',
          description: 'Premium event photography',
          images: [
            '/images/photography/event_premium_1_1.jpg',
            '/images/photography/event_premium_1_2.jpg',
            '/images/photography/event_premium_1_3.jpg'
          ]
        }
      ]
    }
  },
  entertainment: {
    dj: {
      basic: [
        {
          id: 'entertainment_dj_basic_1',
          name: 'Local DJ',
          image: '/public/dj_basic1.jpg',
          rating: 4.0,
          reviews: 45,
          price: 8000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Basic DJ services',
          images: [
            '/images/entertainment/dj_basic_1_1.jpg',
            '/images/entertainment/dj_basic_1_2.jpg',
            '/images/entertainment/dj_basic_1_3.jpg'
          ]
        }
      ],
      standard: [
        {
          id: 'entertainment_dj_standard_1',
          name: 'Rhythm & Beats',
          image: '/public/dj_standard1.jpg',
          rating: 4.4,
          reviews: 89,
          price: 15000,
          priceType: 'fixed',
          location: 'Delhi',
          description: 'Quality DJ services',
          images: [
            '/images/entertainment/dj_standard_1_1.jpg',
            '/images/entertainment/dj_standard_1_2.jpg',
            '/images/entertainment/dj_standard_1_3.jpg'
          ]
        }
      ],
      premium: [
        {
          id: 'entertainment_dj_premium_1',
          name: 'Elite DJ Pro',
          image: '/public/dj_premium1.jpg',
          rating: 4.7,
          reviews: 145,
          price: 25000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Premium DJ services',
          images: [
            '/images/entertainment/dj_premium_1_1.jpg',
            '/images/entertainment/dj_premium_1_2.jpg',
            '/images/entertainment/dj_premium_1_3.jpg'
          ]
        }
      ]
    },
    liveband: {
      basic: [
        {
          id: 'entertainment_liveband_basic_1',
          name: 'Simple Sounds',
          image: '/public/band_basic1.jpg',
          rating: 4.1,
          reviews: 34,
          price: 7500,
          priceType: 'fixed',
          location: 'Pune',
          description: 'Basic live band',
          images: [
            '/images/entertainment/liveband_basic_1_1.jpg',
            '/images/entertainment/liveband_basic_1_2.jpg',
            '/images/entertainment/liveband_basic_1_3.jpg'
          ]
        }
      ],
      standard: [
        {
          id: 'entertainment_liveband_standard_1',
          name: 'Melody Makers',
          image: '/public/band_standard1.jpg',
          rating: 4.5,
          reviews: 78,
          price: 14000,
          priceType: 'fixed',
          location: 'Delhi',
          description: 'Quality live band',
          images: [
            '/images/entertainment/liveband_standard_1_1.jpg',
            '/images/entertainment/liveband_standard_1_2.jpg',
            '/images/entertainment/liveband_standard_1_3.jpg'
          ]
        }
      ],
      premium: [
        {
          id: 'entertainment_liveband_premium_1',
          name: 'Live Band Express',
          image: '/public/band_premium1.jpg',
          rating: 4.6,
          reviews: 123,
          price: 22000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Premium live band',
          images: [
            '/images/entertainment/liveband_premium_1_1.jpg',
            '/images/entertainment/liveband_premium_1_2.jpg',
            '/images/entertainment/liveband_premium_1_3.jpg'
          ]
        }
      ]
    }
  },
  other: {
    makeup: {
      basic: [
        {
          id: 'other_makeup_basic_1',
          name: 'Basic Makeup',
          image: '/public/makeup_basic1.jpg',
          rating: 4.0,
          reviews: 45,
          price: 5000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Basic makeup services',
          images: [
            '/images/other/makeup_basic_1_1.jpg',
            '/images/other/makeup_basic_1_2.jpg',
            '/images/other/makeup_basic_1_3.jpg'
          ]
        }
      ],
      standard: [
        {
          id: 'other_makeup_standard_1',
          name: 'Glamour Studio',
          image: '/public/makeup_standard1.jpg',
          rating: 4.5,
          reviews: 89,
          price: 12000,
          priceType: 'fixed',
          location: 'Delhi',
          description: 'Quality makeup services',
          images: [
            '/images/other/makeup_standard_1_1.jpg',
            '/images/other/makeup_standard_1_2.jpg',
            '/images/other/makeup_standard_1_3.jpg'
          ]
        }
      ],
      premium: [
        {
          id: 'other_makeup_premium_1',
          name: 'Luxury Makeup',
          image: '/public/makeup_premium1.jpg',
          rating: 4.8,
          reviews: 145,
          price: 20000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Premium makeup services',
          images: [
            '/images/other/makeup_premium_1_1.jpg',
            '/images/other/makeup_premium_1_2.jpg',
            '/images/other/makeup_premium_1_3.jpg'
          ]
        }
      ]
    },
    mehndi: {
      basic: [
        {
          id: 'other_mehndi_basic_1',
          name: 'Simple Mehndi',
          image: '/public/mehndi_basic1.jpg',
          rating: 4.2,
          reviews: 67,
          price: 3000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Basic mehndi designs',
          images: [
            '/images/other/mehndi_basic_1_1.jpg',
            '/images/other/mehndi_basic_1_2.jpg',
            '/images/other/mehndi_basic_1_3.jpg'
          ]
        }
      ],
      standard: [
        {
          id: 'other_mehndi_standard_1',
          name: 'Artistic Mehndi',
          image: '/public/mehndi_standard1.jpg',
          rating: 4.6,
          reviews: 123,
          price: 6000,
          priceType: 'fixed',
          location: 'Delhi',
          description: 'Quality mehndi designs',
          images: [
            '/images/other/mehndi_standard_1_1.jpg',
            '/images/other/mehndi_standard_1_2.jpg',
            '/images/other/mehndi_standard_1_3.jpg'
          ]
        }
      ],
      premium: [
        {
          id: 'other_mehndi_premium_1',
          name: 'Luxury Mehndi Art',
          image: '/public/mehndi_premium1.jpg',
          rating: 4.9,
          reviews: 234,
          price: 12000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Premium mehndi designs',
          images: [
            '/images/other/mehndi_premium_1_1.jpg',
            '/images/other/mehndi_premium_1_2.jpg',
            '/images/other/mehndi_premium_1_3.jpg'
          ]
        }
      ]
    },
    transport: {
      basic: [
        {
          id: 'other_transport_basic_1',
          name: 'Simple Transport',
          image: '/public/transport_basic1.jpg',
          rating: 4.1,
          reviews: 34,
          price: 8000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Basic transport services',
          images: [
            '/images/other/transport_basic_1_1.jpg',
            '/images/other/transport_basic_1_2.jpg',
            '/images/other/transport_basic_1_3.jpg'
          ]
        }
      ],
      standard: [
        {
          id: 'other_transport_standard_1',
          name: 'Comfort Transport',
          image: '/public/transport_standard1.jpg',
          rating: 4.4,
          reviews: 78,
          price: 15000,
          priceType: 'fixed',
          location: 'Delhi',
          description: 'Quality transport services',
          images: [
            '/images/other/transport_standard_1_1.jpg',
            '/images/other/transport_standard_1_2.jpg',
            '/images/other/transport_standard_1_3.jpg'
          ]
        }
      ],
      premium: [
        {
          id: 'other_transport_premium_1',
          name: 'Luxury Transport',
          image: '/public/transport_premium1.jpg',
          rating: 4.7,
          reviews: 123,
          price: 25000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Premium transport services',
          images: [
            '/images/other/transport_premium_1_1.jpg',
            '/images/other/transport_premium_1_2.jpg',
            '/images/other/transport_premium_1_3.jpg'
          ]
        }
      ]
    },
    security: {
      basic: [
        {
          id: 'other_security_basic_1',
          name: 'Basic Security',
          image: '/public/security_basic1.jpg',
          rating: 4.0,
          reviews: 23,
          price: 5000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Basic security services',
          images: [
            '/images/other/security_basic_1_1.jpg',
            '/images/other/security_basic_1_2.jpg',
            '/images/other/security_basic_1_3.jpg'
          ]
        }
      ],
      standard: [
        {
          id: 'other_security_standard_1',
          name: 'Professional Security',
          image: '/public/security_standard1.jpg',
          rating: 4.3,
          reviews: 56,
          price: 10000,
          priceType: 'fixed',
          location: 'Delhi',
          description: 'Quality security services',
          images: [
            '/images/other/security_standard_1_1.jpg',
            '/images/other/security_standard_1_2.jpg',
            '/images/other/security_standard_1_3.jpg'
          ]
        }
      ],
      premium: [
        {
          id: 'other_security_premium_1',
          name: 'Elite Security',
          image: '/public/security_premium1.jpg',
          rating: 4.6,
          reviews: 89,
          price: 18000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Premium security services',
          images: [
            '/images/other/security_premium_1_1.jpg',
            '/images/other/security_premium_1_2.jpg',
            '/images/other/security_premium_1_3.jpg'
          ]
        }
      ]
    },
    planning: {
      basic: [
        {
          id: 'other_planning_basic_1',
          name: 'Basic Planning',
          image: '/public/planning_basic1.jpg',
          rating: 4.2,
          reviews: 45,
          price: 15000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Basic event planning',
          images: [
            '/images/other/planning_basic_1_1.jpg',
            '/images/other/planning_basic_1_2.jpg',
            '/images/other/planning_basic_1_3.jpg'
          ]
        }
      ],
      standard: [
        {
          id: 'other_planning_standard_1',
          name: 'Professional Planning',
          image: '/public/planning_standard1.jpg',
          rating: 4.5,
          reviews: 89,
          price: 25000,
          priceType: 'fixed',
          location: 'Delhi',
          description: 'Quality event planning',
          images: [
            '/images/other/planning_standard_1_1.jpg',
            '/images/other/planning_standard_1_2.jpg',
            '/images/other/planning_standard_1_3.jpg'
          ]
        }
      ],
      premium: [
        {
          id: 'other_planning_premium_1',
          name: 'Luxury Planning',
          image: '/public/planning_premium1.jpg',
          rating: 4.8,
          reviews: 145,
          price: 40000,
          priceType: 'fixed',
          location: 'Mumbai',
          description: 'Premium event planning',
          images: [
            '/images/other/planning_premium_1_1.jpg',
            '/images/other/planning_premium_1_2.jpg',
            '/images/other/planning_premium_1_3.jpg'
          ]
        }
      ]
    }
  }
};

export default function ServiceSelection({ formData = {}, onChange = () => {}, onServiceSelect, nextStep, prevStep, CONFIG, isMobile, selectedLocation: initialLocation }) {
  const [selectedServices, setSelectedServices] = useState(formData.selectedServices || {
    catering: { notes: '' },
    decor: { notes: '' },
    photography: { notes: '' },
    entertainment: { ids: [], notes: '' },
    other: { ids: [], notes: '' }
  });
  const [activeTab, setActiveTab] = useState('budget'); // Start with budget selection
  const [selectedVendors, setSelectedVendors] = useState(formData.selectedVendors || {
    catering: null,
    decor: null,
    photography: null,
    entertainment: [],
    other: []
  });
  const [selectedCategories, setSelectedCategories] = useState({
    catering: '',
    decor: '',
    photography: '',
    entertainment: '',
    other: ''
  });
  const [selectedTiers, setSelectedTiers] = useState({
    catering: '',
    decor: '',
    photography: '',
    entertainment: '',
    other: ''
  });
  const [globalBudgetTier, setGlobalBudgetTier] = useState(''); // New state for global budget tier
  
  // Image gallery modal state
  const [showGallery, setShowGallery] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [galleryVendor, setGalleryVendor] = useState(null);
  
  // Location filtering state
  const [selectedLocation, setSelectedLocation] = useState(initialLocation || formData.location || '');
  const [showLocationFilter, setShowLocationFilter] = useState(false);
  
  // Budget filtering state
  const [csvVendors, setCsvVendors] = useState([]);
  const [budgetCategory, setBudgetCategory] = useState('');
  const [showBudgetFilter, setShowBudgetFilter] = useState(false);
  
  // Search and sorting state
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('rating'); // rating, price, name
  const [viewMode, setViewMode] = useState('grid'); // grid, list
  const [showPopularOnly, setShowPopularOnly] = useState(false);
  
  // Vendor type filter state
  const [selectedVendorTypes, setSelectedVendorTypes] = useState([]);
  const [showVendorTypeFilter, setShowVendorTypeFilter] = useState(true); // Default to showing filters
  
  // NEW: Advanced vendor category filters
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [vendorFilters, setVendorFilters] = useState({
    vendorTypes: [],
    subcategories: [],
    priceRange: '',
    minRating: 0
  });
  const [expandedFilterSections, setExpandedFilterSections] = useState({
    vendorType: true,
    subcategory: false,
    price: false,
    rating: false
  });

  // Toggle filter section
  const toggleFilterSection = (section) => {
    setExpandedFilterSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Handle multi-select vendor filter
  const handleVendorMultiFilter = (filterKey, value) => {
    setVendorFilters(prev => {
      const current = prev[filterKey] || [];
      const newValues = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value];
      return { ...prev, [filterKey]: newValues };
    });
  };

  // Handle single-select vendor filter
  const handleVendorSingleFilter = (filterKey, value) => {
    setVendorFilters(prev => ({
      ...prev,
      [filterKey]: prev[filterKey] === value ? '' : value
    }));
  };

  // Clear all vendor filters
  const clearVendorFilters = () => {
    setVendorFilters({
      vendorTypes: [],
      subcategories: [],
      priceRange: '',
      minRating: 0
    });
  };

  // Count active vendor filters
  const activeVendorFilterCount = useMemo(() => {
    let count = 0;
    Object.entries(vendorFilters).forEach(([key, value]) => {
      if (Array.isArray(value)) count += value.length;
      else if (value && value !== 0) count += 1;
    });
    return count;
  }, [vendorFilters]);

  // Load CSV data
  useEffect(() => {
    const loadVendorData = async () => {
      try {
        const vendors = await fetchCSV('/src/data/vendors.csv');
        setCsvVendors(vendors);
        
        // Set budget category based on formData budget
        if (formData.budget) {
          const category = getBudgetCategory(formData.budget);
          setBudgetCategory(category);
        }
      } catch (error) {
        console.error('Error loading vendor data:', error);
      }
    };
    
    loadVendorData();
  }, [formData.budget]);

  const handleNext = () => {
    // Update formData using onChange
    onChange('selectedServices', selectedServices);
    onChange('selectedVendors', selectedVendors);
    nextStep();
  };

  const updateService = (serviceType, field, value) => {
    setSelectedServices(prev => ({
      ...prev,
      [serviceType]: {
        ...prev[serviceType],
        [field]: value
      }
    }));
  };

  const selectCategory = (serviceType, category) => {
    setSelectedCategories(prev => ({
      ...prev,
      [serviceType]: selectedCategories[serviceType] === category ? '' : category
    }));
    // Clear tier and vendor selections when category changes
    setSelectedTiers(prev => ({
      ...prev,
      [serviceType]: ''
    }));
    setSelectedVendors(prev => ({
      ...prev,
      [serviceType]: serviceType === 'entertainment' || serviceType === 'other' ? [] : null
    }));
  };

  const selectTier = (serviceType, tier) => {
    setSelectedTiers(prev => ({
      ...prev,
      [serviceType]: selectedTiers[serviceType] === tier ? '' : tier
    }));
    // Clear vendor selection when tier changes
    setSelectedVendors(prev => ({
      ...prev,
      [serviceType]: serviceType === 'entertainment' || serviceType === 'other' ? [] : null
    }));
  };

  const selectVendor = (serviceType, vendorId) => {
    if (serviceType === 'entertainment' || serviceType === 'other') {
      const currentVendors = selectedVendors[serviceType] || [];
      const newVendors = currentVendors.includes(vendorId)
        ? currentVendors.filter(id => id !== vendorId)
        : [...currentVendors, vendorId];
      setSelectedVendors(prev => ({
        ...prev,
        [serviceType]: newVendors
      }));
    } else {
      setSelectedVendors(prev => ({
        ...prev,
        [serviceType]: selectedVendors[serviceType] === vendorId ? null : vendorId
      }));
    }
  };

  const toggleEntertainmentService = (serviceId) => {
    const currentIds = selectedServices.entertainment.ids || [];
    const newIds = currentIds.includes(serviceId)
      ? currentIds.filter(id => id !== serviceId)
      : [...currentIds, serviceId];
    
    updateService('entertainment', 'ids', newIds);
  };

  const toggleOtherService = (serviceId) => {
    const currentIds = selectedServices.other.ids || [];
    const newIds = currentIds.includes(serviceId)
      ? currentIds.filter(id => id !== serviceId)
      : [...currentIds, serviceId];
    
    updateService('other', 'ids', newIds);
  };

  // Gallery functions
  const openGallery = (vendor, e) => {
    e.stopPropagation(); // Prevent vendor selection when clicking gallery button
    if (vendor.images && vendor.images.length > 0) {
      setGalleryImages(vendor.images);
      setCurrentImageIndex(0);
      setGalleryVendor(vendor);
      setShowGallery(true);
    }
  };

  const closeGallery = () => {
    setShowGallery(false);
    setGalleryImages([]);
    setCurrentImageIndex(0);
    setGalleryVendor(null);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % galleryImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  // Keyboard navigation for gallery
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!showGallery) return;
      
      switch (e.key) {
        case 'Escape':
          closeGallery();
          break;
        case 'ArrowRight':
          nextImage();
          break;
        case 'ArrowLeft':
          prevImage();
          break;
        default:
          break;
      }
    };

    if (showGallery) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [showGallery, galleryImages.length]);

  const serviceTabs = [
    { id: 'budget', name: 'Budget Tier', icon: <FiDollarSign />, color: 'text-pink-600' },
    { id: 'catering', name: 'Catering', icon: <FiCoffee />, color: 'text-pink-600' },
    { id: 'decor', name: 'Decor', icon: <FiDroplet />, color: 'text-pink-600' },
    { id: 'photography', name: 'Photography', icon: <FiCamera />, color: 'text-pink-600' },
    { id: 'entertainment', name: 'Entertainment', icon: <FiMusic />, color: 'text-pink-600' },
    { id: 'other', name: 'Additional Services', icon: <FiPackage />, color: 'text-pink-600' }
  ];

  const renderVendorCard = (vendor, serviceType) => {
    const isSelected = serviceType === 'entertainment' || serviceType === 'other' 
      ? selectedVendors[serviceType]?.includes(vendor.id)
      : selectedVendors[serviceType] === vendor.id;

    const displayPrice = vendor.priceType === 'per_plate' 
      ? `₹${vendor.price}/plate (₹${(vendor.price * (formData.guests || 50)).toLocaleString()} total)`
      : `₹${vendor.price.toLocaleString()}`;

    // Get vendor location data
    const vendorLocationData = getVendorLocationData(vendor.id);
    const locationsServed = vendorLocationData?.locations_served || [];
    const primaryLocation = vendorLocationData?.primary_location || vendor.location;
    
    // Service-specific colors and icons
    const serviceColors = {
      catering: 'from-orange-500 to-orange-600',
      decor: 'from-pink-500 to-pink-600',
      photography: 'from-blue-500 to-blue-600',
      entertainment: 'from-purple-500 to-purple-600',
      other: 'from-green-500 to-green-600'
    };

    // Tier badge colors
    const tierColors = {
      basic: 'bg-green-100 text-green-800 border-green-200',
      standard: 'bg-blue-100 text-blue-800 border-blue-200',
      premium: 'bg-purple-100 text-purple-800 border-purple-200'
    };

    return (
      <div
        key={vendor.id}
        className={`border-2 rounded-xl overflow-hidden transition-all duration-300 hover:scale-105 cursor-pointer ${
          isSelected
            ? 'border-orange-500 bg-orange-50 shadow-lg'
            : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
        } ${viewMode === 'list' ? 'flex' : ''}`}
        onClick={() => selectVendor(serviceType, vendor.id)}
      >
        {/* Vendor Image with Overlay */}
        <div className={`relative overflow-hidden ${viewMode === 'list' ? 'w-48 h-32 flex-shrink-0' : 'h-48'}`}>
          {vendor.images && vendor.images.length > 0 ? (
            <img 
              src={vendor.images[0]} 
              alt={vendor.name} 
              className="w-full h-full object-cover transition-transform duration-500 ease-in-out hover:scale-110"
            />
          ) : (
            <div className={`w-full h-full bg-gradient-to-r ${serviceColors[serviceType]} flex items-center justify-center`}>
              <div className="text-white text-4xl">
                {serviceType === 'catering' && <FiCoffee />}
                {serviceType === 'decor' && <FiDroplet />}
                {serviceType === 'photography' && <FiCamera />}
                {serviceType === 'entertainment' && <FiMusic />}
                {serviceType === 'other' && <FiPackage />}
              </div>
            </div>
          )}
          
          {/* Overlay with gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-60"></div>
          
          {/* Tier badge */}
          <div className={`absolute top-3 left-3 px-3 py-1 rounded-full shadow-md text-xs font-medium z-10 ${tierColors[vendor.tier] || 'bg-white'}`}>
            <div className="flex items-center gap-1">
              <span className="capitalize">{vendor.tierName || vendor.tier}</span>
              {budgetCategory && vendor.tier === budgetCategory && (
                <span className="ml-1 text-xs bg-yellow-400 text-yellow-800 px-1 rounded-sm">Recommended</span>
              )}
            </div>
          </div>
          
          {/* Selection indicator */}
          {isSelected && (
            <div className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg z-10">
              <FiCheck className="w-5 h-5 text-orange-500" />
            </div>
          )}
          
          {/* Gallery button */}
          {vendor.images && vendor.images.length > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                openGallery(vendor, e);
              }}
              className="absolute bottom-3 right-3 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-lg p-2 shadow-md transition-all duration-200 hover:scale-110 z-10"
              title="View Gallery"
            >
              <FiImage className="w-4 h-4 text-gray-600" />
              <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                {vendor.images.length}
              </span>
            </button>
          )}
          
          {/* Rating badge */}
          <div className="absolute bottom-3 left-3 bg-white rounded-full px-2 py-1 flex items-center gap-1 shadow-md z-10">
            <FiStar className="w-3 h-3 text-yellow-500 fill-current" />
            <span className="text-xs font-bold">{vendor.rating}</span>
            <span className="text-xs text-gray-500">({vendor.reviews})</span>
          </div>
        </div>

        {/* Vendor Info */}
        <div className={`p-4 space-y-2 ${viewMode === 'list' ? 'flex-1' : ''}`}>
          <div className="flex justify-between items-start">
            <h3 className="font-bold text-gray-900">{vendor.name}</h3>
            <div className="px-2 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold">
              {displayPrice}
            </div>
          </div>
          
          <p className="text-xs text-gray-600 line-clamp-2">{vendor.description}</p>

          {/* Location */}
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <FiMapPin className="w-3 h-3 flex-shrink-0" />
            <span>{primaryLocation}</span>
            {locationsServed.length > 1 && (
              <span className="text-xs text-blue-600 ml-1">
                +{locationsServed.length - 1} more areas
              </span>
            )}
          </div>
          
          {/* Quick action buttons */}
          <div className="flex justify-between pt-2">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                // Add to wishlist functionality could be added here
                alert(`${vendor.name} added to wishlist`);
              }}
              className="text-xs flex items-center gap-1 text-gray-500 hover:text-red-500 transition-colors duration-200"
            >
              <FiHeart className="w-3 h-3" /> Save
            </button>
            
            <button 
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200 ${
                isSelected 
                  ? 'bg-orange-500 text-white' 
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
              onClick={(e) => {
                e.stopPropagation();
                selectVendor(serviceType, vendor.id);
              }}
            >
              {isSelected ? (
                <>
                  <FiCheck className="w-3 h-3 inline mr-1" /> Selected
                </>
              ) : (
                <>
                  <FiPlus className="w-3 h-3 inline mr-1" /> Select
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Location filter component
  const renderLocationFilter = () => {
    return (
      <div className="bg-pink-50 rounded-lg p-4 mb-6 border border-pink-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <FiMapPin className="w-5 h-5 text-pink-500" />
            Location Filter
          </h3>
          {selectedLocation && (
            <button
              onClick={() => setSelectedLocation('')}
              className="text-sm text-pink-500 hover:text-pink-700 underline"
            >
              Clear filter
            </button>
          )}
        </div>
        
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_LOCATIONS.map((location) => (
              <button
                key={location}
                onClick={() => setSelectedLocation(selectedLocation === location ? '' : location)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  selectedLocation === location
                    ? 'bg-pink-500 text-white shadow-md'
                    : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300 hover:shadow-sm'
                }`}
              >
                {LOCATION_MAPPING[location] || location}
              </button>
            ))}
          </div>
          
          {selectedLocation && (
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <FiMapPin className="w-4 h-4 text-pink-500" />
              <span>Showing vendors available in <strong className="text-pink-600">{selectedLocation}</strong></span>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Vendor Type/Category Filter
  const renderVendorTypeFilter = () => {
    const toggleVendorType = (typeId) => {
      setSelectedVendorTypes(prev => 
        prev.includes(typeId) 
          ? prev.filter(t => t !== typeId)
          : [...prev, typeId]
      );
    };

    return (
      <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg p-4 mb-6 border border-pink-100">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => setShowVendorTypeFilter(!showVendorTypeFilter)}
            className="flex items-center gap-2"
          >
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <FiFilter className="w-5 h-5 text-pink-500" />
              Filter by Vendor Type
            </h3>
            {showVendorTypeFilter ? (
              <FiChevronUp className="w-5 h-5 text-gray-500" />
            ) : (
              <FiChevronDown className="w-5 h-5 text-gray-500" />
            )}
          </button>
          {selectedVendorTypes.length > 0 && (
            <button
              onClick={() => setSelectedVendorTypes([])}
              className="text-sm text-pink-500 hover:text-pink-700 underline"
            >
              Clear all ({selectedVendorTypes.length})
            </button>
          )}
        </div>
        
        {showVendorTypeFilter && (
          <div className="space-y-4">
            {/* Vendor Type Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {VENDOR_CATEGORY_FILTERS.map((vendorType) => {
                const isSelected = selectedVendorTypes.includes(vendorType.id);
                return (
                  <button
                    key={vendorType.id}
                    onClick={() => toggleVendorType(vendorType.id)}
                    className={`flex flex-col items-center p-3 rounded-xl text-center transition-all duration-200 ${
                      isSelected
                        ? 'bg-pink-500 text-white shadow-lg scale-105'
                        : 'bg-white text-gray-700 border border-gray-200 hover:border-pink-300 hover:shadow-md'
                    }`}
                  >
                    <span className="text-2xl mb-1">{vendorType.icon}</span>
                    <span className="text-sm font-medium">{vendorType.name}</span>
                  </button>
                );
              })}
            </div>
            
            {/* Selected Types Summary */}
            {selectedVendorTypes.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-pink-200">
                <span className="text-sm text-gray-600">Active filters:</span>
                {selectedVendorTypes.map(typeId => {
                  const vendorType = VENDOR_CATEGORY_FILTERS.find(v => v.id === typeId);
                  return vendorType ? (
                    <span
                      key={typeId}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-pink-100 text-pink-700 rounded-full text-sm"
                    >
                      {vendorType.icon} {vendorType.name}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleVendorType(typeId);
                        }}
                        className="ml-1 hover:text-pink-900"
                      >
                        <FiX className="w-3 h-3" />
                      </button>
                    </span>
                  ) : null;
                })}
              </div>
            )}
          </div>
        )}
        
        {/* Quick filter summary when collapsed */}
        {!showVendorTypeFilter && selectedVendorTypes.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <span>Showing:</span>
            <span className="font-medium text-pink-600">
              {selectedVendorTypes.map(typeId => {
                const vendorType = VENDOR_CATEGORY_FILTERS.find(v => v.id === typeId);
                return vendorType?.name;
              }).filter(Boolean).join(', ')}
            </span>
          </div>
        )}
      </div>
    );
  };
  
  // Search and Sort Controls component
  const renderSearchAndSortControls = () => {
    return (
      <div className="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-200">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          {/* Search Bar */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search vendors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <FiX className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
          
          {/* Controls */}
          <div className="flex items-center gap-4">
            {/* Popular Filter */}
            <button
              onClick={() => setShowPopularOnly(!showPopularOnly)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                showPopularOnly
                  ? 'bg-pink-500 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:border-gray-400'
              }`}
            >
              <FiStar className="w-4 h-4" />
              Popular Only
            </button>
            
            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            >
              <option value="rating">Sort by Rating</option>
              <option value="price">Sort by Price</option>
              <option value="name">Sort by Name</option>
            </select>
            
            {/* View Mode Toggle */}
            <div className="flex items-center bg-white border border-gray-300 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-pink-500 text-white' : 'text-gray-600'}`}
              >
                <FiGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded ${viewMode === 'list' ? 'bg-pink-500 text-white' : 'text-gray-600'}`}
              >
                <FiList className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        
        {/* Active Filters Display */}
        {(searchQuery || showPopularOnly || budgetCategory || selectedLocation) && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex flex-wrap gap-2">
              <span className="text-sm text-gray-600">Active filters:</span>
              {searchQuery && (
                <span className="px-2 py-1 bg-pink-100 text-pink-800 rounded-full text-xs">
                  Search: "{searchQuery}"
                </span>
              )}
              {showPopularOnly && (
                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">
                  Popular Only
                </span>
              )}
              {budgetCategory && (
                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                  {budgetCategory.charAt(0).toUpperCase() + budgetCategory.slice(1)} Tier
                </span>
              )}
              {selectedLocation && (
                <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                  {selectedLocation}
                </span>
              )}
              <button
                onClick={() => {
                  setSearchQuery('');
                  setShowPopularOnly(false);
                  setBudgetCategory('');
                  setSelectedLocation('');
                }}
                className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs hover:bg-gray-200"
              >
                Clear All
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };
  
  // Budget filter component
  const renderBudgetFilter = () => {
    // Always show budget filter now that we have global budget tier
    const budgetTiers = [
      { id: 'basic', name: 'Economy', color: 'bg-pink-400' },
      { id: 'standard', name: 'Standard', color: 'bg-pink-500' },
      { id: 'premium', name: 'Premium', color: 'bg-pink-600' }
    ];
    
    return (
      <div className="bg-pink-50 rounded-lg p-4 mb-6 border border-pink-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <FiDollarSign className="w-5 h-5 text-pink-500" />
            Budget Tier
          </h3>
          {budgetCategory && budgetCategory !== globalBudgetTier && (
            <button
              onClick={() => setBudgetCategory(globalBudgetTier)}
              className="text-sm text-pink-500 hover:text-pink-700 underline"
            >
              Reset to {globalBudgetTier.charAt(0).toUpperCase() + globalBudgetTier.slice(1)}
            </button>
          )}
        </div>
        
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {budgetTiers.map((tier) => (
              <button
                key={tier.id}
                onClick={() => setBudgetCategory(budgetCategory === tier.id ? '' : tier.id)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  budgetCategory === tier.id
                    ? `${tier.color} text-white shadow-md`
                    : tier.id === globalBudgetTier
                      ? 'bg-white text-pink-600 border-2 border-pink-300 hover:border-pink-400 hover:shadow-sm'
                      : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300 hover:shadow-sm'
                }`}
              >
                {tier.name}
                {tier.id === globalBudgetTier && budgetCategory !== tier.id && (
                  <span className="ml-1 text-xs">(Selected)</span>
                )}
              </button>
            ))}
          </div>
          
          {budgetCategory && (
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <FiDollarSign className="w-4 h-4 text-pink-500" />
              <span>Showing <strong className="text-pink-600 capitalize">{budgetCategory}</strong> tier vendors</span>
            </div>
          )}
          
          {!budgetCategory && (
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <FiDollarSign className="w-4 h-4 text-pink-500" />
              <span>Your selected tier: <strong className="text-pink-600 capitalize">{globalBudgetTier}</strong> - Click a tier to filter vendors</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderCategorySelection = (serviceType) => {
    const categories = SERVICE_CATEGORIES[serviceType];
    if (!categories) return null;

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Select {serviceType === 'catering' ? 'Cuisine Type' : serviceType === 'decor' ? 'Decor Style' : serviceType === 'photography' ? 'Photography Type' : serviceType === 'entertainment' ? 'Entertainment Type' : 'Service Type'}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => selectCategory(serviceType, category.id)}
              className={`p-4 rounded-xl border-2 transition-all duration-200 hover:scale-105 ${
                selectedCategories[serviceType] === category.id
                  ? 'bg-gradient-to-br from-blue-100 to-indigo-100 border-blue-500 shadow-lg'
                  : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-md'
              }`}
            >
              <div className="text-center space-y-2">
                <div className="text-2xl">{category.icon}</div>
                <div className="font-bold text-gray-900">{category.name}</div>
                <div className="text-sm text-gray-600">{category.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const renderTierSelection = (serviceType) => {
    const tiers = [
      { id: 'basic', name: 'Basic', color: 'bg-green-100 text-green-700 border-green-300' },
      { id: 'standard', name: 'Standard', color: 'bg-blue-100 text-blue-700 border-blue-300' },
      { id: 'premium', name: 'Premium', color: 'bg-purple-100 text-purple-700 border-purple-300' }
    ];

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Select Service Tier</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {tiers.map((tier) => (
            <button
              key={tier.id}
              onClick={() => selectTier(serviceType, tier.id)}
              className={`p-4 rounded-xl border-2 transition-all duration-200 hover:scale-105 ${
                selectedTiers[serviceType] === tier.id
                  ? `${tier.color} shadow-lg`
                  : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-md'
              }`}
            >
              <div className="text-center space-y-2">
                <div className="font-bold text-lg">{tier.name}</div>
                <div className="text-sm text-gray-600">
                  {tier.id === 'basic' && 'Affordable options'}
                  {tier.id === 'standard' && 'Quality services'}
                  {tier.id === 'premium' && 'Luxury experience'}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  // Get all vendors for a service type, organized by category and tier
  const getAllVendorsForServiceType = (serviceType) => {
    const result = [];
    const categories = SERVICE_CATEGORIES[serviceType] || [];
    
    // Check if we should use CSV data for budget filtering
    if (csvVendors.length > 0 && formData.budget) {
      // Filter CSV vendors by service type, budget category, and location
      const filteredVendors = filterVendorsByBudget(
        csvVendors,
        formData.budget,
        serviceType,
        selectedLocation || formData.location
      );
      
      // Process filtered vendors
      filteredVendors.forEach(vendor => {
        // Find the category for this vendor
        const category = categories.find(cat => cat.id === vendor.category);
        if (category) {
          result.push({
            id: vendor.id,
            name: vendor.name,
            image: vendor.image || '',
            rating: parseFloat(vendor.rating) || 4.0,
            reviews: parseInt(vendor.reviews) || 50,
            price: parseFloat(vendor.price) || 0,
            priceType: vendor.priceType || 'fixed',
            location: vendor.location,
            description: vendor.description,
            images: vendor.images ? vendor.images.split(',') : [],
            categoryId: vendor.category,
            categoryName: category.name,
            categoryIcon: category.icon,
            tier: vendor.budgetCategory,
            tierName: vendor.budgetCategory.charAt(0).toUpperCase() + vendor.budgetCategory.slice(1)
          });
        }
      });
      
      // If we have results from CSV data, return them
      if (result.length > 0) {
        return result;
      }
    }
    
    // Fallback to hardcoded data if CSV data is not available or no results
    categories.forEach(category => {
      const categoryId = category.id;
      const categoryData = VENDOR_DATA[serviceType]?.[categoryId];
      
      if (categoryData) {
        // For each tier (basic, standard, premium)
        Object.entries(categoryData).forEach(([tier, vendors]) => {
          // Skip tiers that don't match budget category if budget is set
          if (budgetCategory && tier !== budgetCategory) {
            return;
          }
          
          // Filter vendors by location if a location is selected
          const filteredVendors = selectedLocation 
            ? filterVendorsByLocation(vendors, selectedLocation)
            : vendors;
          
          // Add each vendor with its category and tier info
          filteredVendors.forEach(vendor => {
            result.push({
              ...vendor,
              categoryId,
              categoryName: category.name,
              categoryIcon: category.icon,
              tier,
              tierName: tier.charAt(0).toUpperCase() + tier.slice(1)
            });
          });
        });
      }
    });
    
    return result;
  };

  const renderVendorOptions = (serviceType) => {
    // Get all vendors for this service type
    let allVendors = getAllVendorsForServiceType(serviceType);
    
    // Apply search filter
    if (searchQuery) {
      allVendors = allVendors.filter(vendor => 
        vendor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        vendor.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        vendor.categoryName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply vendor type filter
    if (selectedVendorTypes.length > 0) {
      allVendors = allVendors.filter(vendor => {
        // Match against vendor's category ID or name
        const vendorCategoryLower = (vendor.categoryId || vendor.categoryName || '').toLowerCase();
        return selectedVendorTypes.some(typeId => {
          const vendorType = VENDOR_CATEGORY_FILTERS.find(v => v.id === typeId);
          if (!vendorType) return false;
          // Check if vendor category matches the selected type
          if (vendorCategoryLower.includes(typeId)) return true;
          // Check against subcategories
          return vendorType.subcategories.some(sub => 
            vendorCategoryLower.includes(sub.toLowerCase())
          );
        });
      });
    }
    
    // Apply popular filter
    if (showPopularOnly) {
      const popularCategories = SERVICE_CATEGORIES[serviceType]
        ?.filter(cat => cat.popular)
        ?.map(cat => cat.id) || [];
      allVendors = allVendors.filter(vendor => 
        popularCategories.includes(vendor.categoryId)
      );
    }
    
    // Apply sorting
    allVendors.sort((a, b) => {
      switch (sortBy) {
        case 'price':
          return a.price - b.price;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'rating':
        default:
          return b.rating - a.rating;
      }
    });
    
    // Show message if no vendors available for selected location
    if (selectedLocation && allVendors.length === 0) {
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              Available Vendors
              <span className="text-sm font-normal text-gray-600 ml-2">
                in {selectedLocation}
              </span>
            </h3>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <FiMapPin className="w-5 h-5 text-yellow-600" />
              <div>
                <h4 className="font-medium text-yellow-800">No vendors available in {selectedLocation}</h4>
                <p className="text-sm text-yellow-700 mt-1">
                  Try selecting a different location or contact us for custom arrangements.
                </p>
              </div>
            </div>
            <button
              onClick={() => setSelectedLocation('')}
              className="mt-3 text-sm text-yellow-800 underline hover:text-yellow-900"
            >
              View all vendors
            </button>
          </div>
        </div>
      );
    }
    
    // Group vendors by category
    const vendorsByCategory = {};
    allVendors.forEach(vendor => {
      if (!vendorsByCategory[vendor.categoryId]) {
        vendorsByCategory[vendor.categoryId] = {
          name: vendor.categoryName,
          icon: vendor.categoryIcon,
          vendors: []
        };
      }
      vendorsByCategory[vendor.categoryId].vendors.push(vendor);
    });
    
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            Available Vendors
            {selectedLocation && (
              <span className="text-sm font-normal text-gray-600 ml-2">
                in {selectedLocation}
              </span>
            )}
          </h3>
          {selectedLocation && (
            <span className="text-sm text-gray-500">
              {allVendors.length} vendor{allVendors.length !== 1 ? 's' : ''} available
            </span>
          )}
        </div>
        
        {/* Render each category section */}
        {Object.entries(vendorsByCategory).map(([categoryId, category]) => (
          <div key={categoryId} className="space-y-4 pb-6 border-b border-gray-200 last:border-0">
            <div className="flex items-center gap-2">
              <div className="text-xl">{category.icon}</div>
              <h4 className="text-lg font-semibold text-gray-900">{category.name}</h4>
            </div>
            <div className={`${viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4'}`}>
              {category.vendors.map(vendor => renderVendorCard(vendor, serviceType))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  // New Budget Selection Component
  const renderBudgetTierSelection = () => {
    const budgetTiers = [
      { 
        id: 'basic', 
        name: 'Economy', 
        description: 'Affordable options for budget-conscious events',
        color: 'from-pink-300 to-pink-400',
        borderColor: 'border-pink-400',
        icon: '💰',
        priceRange: 'Lower price range'
      },
      { 
        id: 'standard', 
        name: 'Standard', 
        description: 'Quality services with good value for money',
        color: 'from-pink-400 to-pink-500',
        borderColor: 'border-pink-500',
        icon: '💎',
        priceRange: 'Mid-range pricing'
      },
      { 
        id: 'premium', 
        name: 'Premium', 
        description: 'Luxury experience with premium services',
        color: 'from-pink-500 to-pink-600',
        borderColor: 'border-pink-600',
        icon: '👑',
        priceRange: 'Higher price range'
      }
    ];

    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900 flex items-center justify-center gap-2">
            <FiDollarSign className="w-6 h-6 text-pink-500" />
            Select Your Budget Tier
          </h2>
          <p className="text-gray-600 mt-2">Choose a budget tier to help us recommend the right vendors for your event</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          {budgetTiers.map((tier) => (
            <button
              key={tier.id}
              onClick={() => {
                setGlobalBudgetTier(tier.id);
                setBudgetCategory(tier.id);
                // Auto advance to first service tab after selecting budget
                setActiveTab('catering');
              }}
              className={`relative overflow-hidden rounded-xl border-2 transition-all duration-300 hover:scale-105 hover:shadow-xl ${
                globalBudgetTier === tier.id
                  ? `${tier.borderColor} shadow-lg`
                  : 'border-gray-200'
              }`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${tier.color} opacity-${globalBudgetTier === tier.id ? '20' : '10'}`}></div>
              <div className="relative p-6 text-center space-y-4">
                <div className="text-4xl mb-2">{tier.icon}</div>
                <h3 className="text-xl font-bold text-gray-900">{tier.name}</h3>
                <p className="text-gray-600 text-sm">{tier.description}</p>
                <div className="pt-4 mt-4 border-t border-gray-200">
                  <span className="text-sm font-medium text-pink-600">{tier.priceRange}</span>
                </div>
                {globalBudgetTier === tier.id && (
                  <div className="absolute top-3 right-3 bg-pink-500 text-white rounded-full p-1">
                    <FiCheck className="w-4 h-4" />
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
        
        {globalBudgetTier && (
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-600 mb-4">
              You've selected the <span className="font-medium text-pink-600 capitalize">{globalBudgetTier}</span> tier. 
              We'll recommend vendors that match this budget preference.
            </p>
            <button
              onClick={() => setActiveTab('catering')}
              className="px-6 py-2 bg-pink-500 text-white rounded-lg font-medium hover:bg-pink-600 transition-colors duration-200"
            >
              Continue to Services <FiArrowRight className="inline ml-1" />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
          Choose Your Services & Vendors
        </h1>
        <p className="text-gray-600 text-sm md:text-base">
          Select your budget tier first, then browse our curated vendors
        </p>
      </div>

      {/* Service Tabs */}
      <div className="flex items-center justify-between">
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 overflow-x-auto">
          {serviceTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                // Only allow navigation to services if budget is selected
                if (tab.id !== 'budget' && !globalBudgetTier) {
                  alert('Please select a budget tier first');
                  return;
                }
                setActiveTab(tab.id);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              } ${tab.id !== 'budget' && !globalBudgetTier ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.name}</span>
              {tab.id === 'budget' && globalBudgetTier && (
                <span className="ml-1 w-2 h-2 bg-pink-500 rounded-full"></span>
              )}
            </button>
          ))}
        </div>
        <span className="text-sm text-gray-500">3 of 4</span>
      </div>

      {/* Service Content */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {/* Budget Selection Tab */}
        {activeTab === 'budget' && renderBudgetTierSelection()}
        
        {/* Only show these filters on service tabs */}
        {activeTab !== 'budget' && (
          <>
            {/* Vendor Type/Category Filter */}
            {renderVendorTypeFilter()}
            
            {/* Location Filter */}
            {renderLocationFilter()}
            
            {/* Budget Filter - only show if not on budget tab */}
            {renderBudgetFilter()}
            
            {/* Search and Sort Controls */}
            {renderSearchAndSortControls()}
          </>
        )}

        {/* Catering Tab */}
        {activeTab === 'catering' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-900 flex items-center justify-center gap-2">
                <FiCoffee className="w-6 h-6 text-orange-500" />
                Catering Services
              </h2>
              <p className="text-gray-600 mt-2">Browse and select from our curated catering vendors</p>
            </div>
            
            {/* Vendor Selection */}
            {renderVendorOptions('catering')}
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Special Requests</label>
              <textarea
                value={selectedServices.catering.notes}
                onChange={(e) => updateService('catering', 'notes', e.target.value)}
                placeholder="Any dietary restrictions or special requests?"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
                rows="2"
              />
            </div>
          </div>
        )}

        {/* Decor Tab */}
        {activeTab === 'decor' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-900 flex items-center justify-center gap-2">
                <FiDroplet className="w-6 h-6 text-pink-500" />
                Decor & Styling
              </h2>
              <p className="text-gray-600 mt-2">Browse and select from our curated decor vendors</p>
            </div>
            
            {/* Vendor Selection */}
            {renderVendorOptions('decor')}
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Decor Notes</label>
              <textarea
                value={selectedServices.decor.notes}
                onChange={(e) => updateService('decor', 'notes', e.target.value)}
                placeholder="Any specific decor preferences or themes?"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
                rows="2"
              />
            </div>
          </div>
        )}

        {/* Photography Tab */}
        {activeTab === 'photography' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-900 flex items-center justify-center gap-2">
                <FiCamera className="w-6 h-6 text-blue-500" />
                Photography & Videography
              </h2>
              <p className="text-gray-600 mt-2">Browse and select from our curated photography vendors</p>
            </div>
            
            {/* Vendor Selection */}
            {renderVendorOptions('photography')}
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Photography Notes</label>
              <textarea
                value={selectedServices.photography.notes}
                onChange={(e) => updateService('photography', 'notes', e.target.value)}
                placeholder="Any specific photography requirements?"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows="2"
              />
            </div>
          </div>
        )}

        {/* Entertainment Tab */}
        {activeTab === 'entertainment' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-900 flex items-center justify-center gap-2">
                <FiMusic className="w-6 h-6 text-purple-500" />
                Entertainment
              </h2>
              <p className="text-gray-600 mt-2">Browse and select from our curated entertainment vendors</p>
            </div>
            
            {/* Vendor Selection */}
            {renderVendorOptions('entertainment')}
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Entertainment Notes</label>
              <textarea
                value={selectedServices.entertainment.notes}
                onChange={(e) => updateService('entertainment', 'notes', e.target.value)}
                placeholder="Any specific entertainment requirements?"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                rows="2"
              />
            </div>
          </div>
        )}

        {/* Other Services Tab */}
        {activeTab === 'other' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-900 flex items-center justify-center gap-2">
                <FiPackage className="w-6 h-6 text-green-500" />
                Additional Services
              </h2>
              <p className="text-gray-600 mt-2">Browse and select from our curated additional service vendors</p>
            </div>
            
            {/* Vendor Selection */}
            {renderVendorOptions('other')}
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Additional Notes</label>
              <textarea
                value={selectedServices.other.notes}
                onChange={(e) => updateService('other', 'notes', e.target.value)}
                placeholder="Any additional requirements or special requests?"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                rows="2"
              />
            </div>
          </div>
        )}
      </div>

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
          className="flex-1 sm:flex-none py-4 px-6 rounded-xl font-semibold text-lg bg-gradient-to-r from-pink-500 to-purple-600 text-white hover:shadow-lg hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2"
        >
          Continue to Review
          <FiArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* Image Gallery Modal */}
      {showGallery && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4"
          onClick={closeGallery}
        >
          <div 
            className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{galleryVendor?.name}</h3>
                <p className="text-sm text-gray-600">{galleryVendor?.description}</p>
              </div>
              <button
                onClick={closeGallery}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>

            {/* Image Display */}
            <div className="relative flex-1">
              <div className="relative h-96 md:h-[500px] bg-gray-100">
                {galleryImages.length > 0 && (
                  <img
                    src={galleryImages[currentImageIndex]}
                    alt={`${galleryVendor?.name} - Image ${currentImageIndex + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/600x400?text=Image+Not+Available';
                    }}
                  />
                )}
                
                {/* Navigation Arrows */}
                {galleryImages.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-90 hover:bg-opacity-100 p-2 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                    >
                      <FiChevronLeft className="w-6 h-6 text-gray-700" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-90 hover:bg-opacity-100 p-2 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                    >
                      <FiChevronRight className="w-6 h-6 text-gray-700" />
                    </button>
                  </>
                )}
              </div>

              {/* Image Counter */}
              {galleryImages.length > 1 && (
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-70 text-white px-3 py-1 rounded-full text-sm">
                  {currentImageIndex + 1} / {galleryImages.length}
                </div>
              )}
            </div>

            {/* Thumbnail Navigation */}
            {galleryImages.length > 1 && (
              <div className="p-4 border-t border-gray-200">
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {galleryImages.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                        index === currentImageIndex
                          ? 'border-orange-500 shadow-lg'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <img
                        src={image}
                        alt={`Thumbnail ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/64x64?text=Image';
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}