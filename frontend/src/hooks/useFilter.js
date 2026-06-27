import { useState, useMemo, useCallback } from 'react';
import {
  normalizeVendorType,
  getCapacityCategory,
  extractVenuePolicies,
  VENUE_CAPACITY_CATEGORIES,
  BUDGET_RANGES
} from '../utils/categoryConstants';

/**
 * Custom hook for filtering vendors and venues
 * 
 * @param {Array} items - Array of vendors or venues to filter
 * @param {string} type - 'vendor' or 'venue'
 * @returns {Object} Filter state and methods
 */
export const useFilter = (items = [], type = 'vendor') => {
  // Filter state
  const [filters, setFilters] = useState({
    categories: [],
    venueTypes: [],
    budgetRange: '',
    locations: [],
    capacityRange: '',
    foodCategories: [],
    facilities: [],
    advancedFilters: [],
    searchQuery: '',
    sortBy: 'rating', // rating, price-low, price-high, name
    sortOrder: 'desc'
  });

  // Update filters
  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters
    }));
  }, []);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setFilters({
      categories: [],
      venueTypes: [],
      budgetRange: '',
      locations: [],
      capacityRange: '',
      foodCategories: [],
      facilities: [],
      advancedFilters: [],
      searchQuery: '',
      sortBy: 'rating',
      sortOrder: 'desc'
    });
  }, []);

  // Clear specific filter
  const clearFilter = useCallback((filterKey) => {
    setFilters(prev => ({
      ...prev,
      [filterKey]: Array.isArray(prev[filterKey]) ? [] : ''
    }));
  }, []);

  // Check if item matches budget filter
  const matchesBudget = useCallback((item, budgetRange) => {
    if (!budgetRange) return true;
    
    const budgetConfig = BUDGET_RANGES[type]?.find(b => b.id === budgetRange);
    if (!budgetConfig) return true;

    let price = 0;
    if (type === 'vendor') {
      price = item.pricing?.price || item.price || 0;
    } else {
      // For venues, use veg price as default
      price = item.price?.veg || item.rentPrice || 0;
    }

    return price >= budgetConfig.min && price <= budgetConfig.max;
  }, [type]);

  // Check if venue matches capacity filter
  const matchesCapacity = useCallback((venue, capacityRange) => {
    if (!capacityRange) return true;
    
    const capacityConfig = VENUE_CAPACITY_CATEGORIES.find(c => c.id === capacityRange);
    if (!capacityConfig) return true;

    const maxCapacity = venue.capacity?.maxCapacity || venue.capacity?.seating || 0;
    return maxCapacity >= capacityConfig.min && maxCapacity <= capacityConfig.max;
  }, []);

  // Check if venue has required facilities
  const matchesFacilities = useCallback((venue, requiredFacilities) => {
    if (!requiredFacilities || requiredFacilities.length === 0) return true;

    const venueFlags = extractVenuePolicies(venue);
    
    return requiredFacilities.every(facility => {
      switch (facility) {
        case 'parking':
          return venueFlags.hasParking;
        case 'ac':
          return venueFlags.isAC;
        case 'pool':
        case 'swimming_pool':
          return venueFlags.hasPool;
        case 'alcohol':
        case 'alcohol_allowed':
          return venueFlags.alcoholAllowed;
        case 'outside_decor':
          return venueFlags.outsideDecorAllowed;
        case 'dj':
        case 'dj_allowed':
          return venueFlags.djAllowed;
        case 'outdoor':
          return venueFlags.hasOutdoorSpace;
        case 'valet':
          return venueFlags.hasValet;
        case 'lawn':
          return venueFlags.hasLawn;
        case 'stage':
          return venueFlags.hasStage;
        case 'changing_room':
          return venue.services?.includes('Changing Rooms') || 
                 venue.facilities?.includes('Changing Room');
        case 'generator':
          return venue.services?.includes('Generator') || 
                 venue.facilities?.includes('Generator');
        default:
          return true;
      }
    });
  }, []);

  // Check if venue matches food categories
  const matchesFoodCategories = useCallback((venue, foodCategories) => {
    if (!foodCategories || foodCategories.length === 0) return true;

    const policies = extractVenuePolicies(venue);
    
    return foodCategories.some(food => {
      switch (food) {
        case 'pure_veg':
        case 'vegetarian':
          return policies.isPureVeg;
        case 'non_veg':
          return !policies.isPureVeg;
        case 'outside_catering':
          return policies.outsideCateringAllowed;
        case 'in_house_catering':
          return venue.services?.includes('In-house Catering') ||
                 venue.inHouseCatering;
        case 'halal':
          return venue.foodType?.includes('Halal') ||
                 venue.services?.includes('Halal Food');
        case 'jain':
          return venue.foodType?.includes('Jain') ||
                 venue.services?.includes('Jain Food');
        default:
          return true;
      }
    });
  }, []);

  // Check if vendor matches advanced filters
  const matchesVendorAdvanced = useCallback((vendor, advancedFilters) => {
    if (!advancedFilters || advancedFilters.length === 0) return true;

    return advancedFilters.every(filter => {
      switch (filter) {
        case 'top_rated':
          return (vendor.rating || 0) >= 4.5;
        case 'verified':
          return vendor.verified === true;
        case 'experience_5plus':
          return (vendor.experience || 0) >= 5;
        case 'travel_nationwide':
          return vendor.willTravel === true || 
                 vendor.travelInfo?.includes('nationwide');
        case 'portfolio_available':
          return vendor.portfolio?.length > 0 || 
                 vendor.photos?.length > 0;
        case 'instant_booking':
          return vendor.instantBooking === true;
        case 'featured':
          return vendor.featured === true || vendor.isFeatured === true;
        default:
          return true;
      }
    });
  }, []);

  // Check if venue matches advanced filters
  const matchesVenueAdvanced = useCallback((venue, advancedFilters) => {
    if (!advancedFilters || advancedFilters.length === 0) return true;

    return advancedFilters.every(filter => {
      switch (filter) {
        case 'top_rated':
          return (venue.rating || 0) >= 4.5;
        case 'verified':
          return venue.verified === true;
        case 'instant_booking':
          return venue.instantBooking === true;
        case 'multiple_events_day':
          return venue.multipleEventsPerDay === true;
        case 'weekend_available':
          return venue.weekendAvailable !== false;
        case 'featured':
          return venue.featured === true || venue.isFeatured === true;
        default:
          return true;
      }
    });
  }, []);

  // Main filter function
  const filteredItems = useMemo(() => {
    if (!items || items.length === 0) return [];

    return items.filter(item => {
      // Search query filter
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const name = (item.name || '').toLowerCase();
        const location = (item.location || item.area || '').toLowerCase();
        const description = (item.description || '').toLowerCase();
        
        if (!name.includes(query) && !location.includes(query) && !description.includes(query)) {
          return false;
        }
      }

      // Category filter (for vendors)
      if (type === 'vendor' && filters.categories.length > 0) {
        const normalizedType = normalizeVendorType(item.type || item.category);
        if (!filters.categories.includes(normalizedType)) {
          return false;
        }
      }

      // Venue type filter
      if (type === 'venue' && filters.venueTypes.length > 0) {
        const venueCategories = item.categories || [item.type] || [];
        const hasMatchingType = venueCategories.some(cat => {
          const normalizedCat = cat?.toLowerCase().replace(/[^a-z0-9]/g, '_');
          return filters.venueTypes.includes(normalizedCat);
        });
        if (!hasMatchingType) {
          return false;
        }
      }

      // Budget filter
      if (filters.budgetRange && !matchesBudget(item, filters.budgetRange)) {
        return false;
      }

      // Location filter
      if (filters.locations.length > 0) {
        const itemLocation = (item.location || item.city || item.area || '').toLowerCase();
        const matchesLocation = filters.locations.some(loc => 
          itemLocation.includes(loc.toLowerCase())
        );
        if (!matchesLocation) {
          return false;
        }
      }

      // Venue-specific filters
      if (type === 'venue') {
        // Capacity filter
        if (filters.capacityRange && !matchesCapacity(item, filters.capacityRange)) {
          return false;
        }

        // Food categories filter
        if (filters.foodCategories.length > 0 && !matchesFoodCategories(item, filters.foodCategories)) {
          return false;
        }

        // Facilities filter
        if (filters.facilities.length > 0 && !matchesFacilities(item, filters.facilities)) {
          return false;
        }

        // Advanced filters for venues
        if (filters.advancedFilters.length > 0 && !matchesVenueAdvanced(item, filters.advancedFilters)) {
          return false;
        }
      }

      // Vendor-specific advanced filters
      if (type === 'vendor' && filters.advancedFilters.length > 0) {
        if (!matchesVendorAdvanced(item, filters.advancedFilters)) {
          return false;
        }
      }

      return true;
    });
  }, [
    items,
    type,
    filters,
    matchesBudget,
    matchesCapacity,
    matchesFacilities,
    matchesFoodCategories,
    matchesVendorAdvanced,
    matchesVenueAdvanced
  ]);

  // Sort filtered items
  const sortedItems = useMemo(() => {
    const sorted = [...filteredItems];
    
    sorted.sort((a, b) => {
      let comparison = 0;
      
      switch (filters.sortBy) {
        case 'rating':
          comparison = (b.rating || 0) - (a.rating || 0);
          break;
        case 'price-low':
          const priceA = type === 'vendor' 
            ? (a.pricing?.price || a.price || 0)
            : (a.price?.veg || a.rentPrice || 0);
          const priceB = type === 'vendor'
            ? (b.pricing?.price || b.price || 0)
            : (b.price?.veg || b.rentPrice || 0);
          comparison = priceA - priceB;
          break;
        case 'price-high':
          const priceA2 = type === 'vendor' 
            ? (a.pricing?.price || a.price || 0)
            : (a.price?.veg || a.rentPrice || 0);
          const priceB2 = type === 'vendor'
            ? (b.pricing?.price || b.price || 0)
            : (b.price?.veg || b.rentPrice || 0);
          comparison = priceB2 - priceA2;
          break;
        case 'name':
          comparison = (a.name || '').localeCompare(b.name || '');
          break;
        case 'reviews':
          comparison = (b.reviewCount || 0) - (a.reviewCount || 0);
          break;
        default:
          comparison = 0;
      }
      
      return filters.sortOrder === 'asc' ? -comparison : comparison;
    });
    
    return sorted;
  }, [filteredItems, filters.sortBy, filters.sortOrder, type]);

  // Get filter summary
  const getFilterSummary = useCallback(() => {
    const summary = [];
    
    if (filters.categories.length > 0) {
      summary.push(`${filters.categories.length} categories`);
    }
    if (filters.venueTypes.length > 0) {
      summary.push(`${filters.venueTypes.length} venue types`);
    }
    if (filters.budgetRange) {
      summary.push('budget selected');
    }
    if (filters.locations.length > 0) {
      summary.push(`${filters.locations.length} locations`);
    }
    if (filters.capacityRange) {
      summary.push('capacity selected');
    }
    if (filters.facilities.length > 0) {
      summary.push(`${filters.facilities.length} facilities`);
    }
    if (filters.foodCategories.length > 0) {
      summary.push(`${filters.foodCategories.length} food options`);
    }
    if (filters.advancedFilters.length > 0) {
      summary.push(`${filters.advancedFilters.length} advanced filters`);
    }
    
    return summary.join(', ');
  }, [filters]);

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return (
      filters.categories.length > 0 ||
      filters.venueTypes.length > 0 ||
      filters.budgetRange !== '' ||
      filters.locations.length > 0 ||
      filters.capacityRange !== '' ||
      filters.foodCategories.length > 0 ||
      filters.facilities.length > 0 ||
      filters.advancedFilters.length > 0 ||
      filters.searchQuery !== ''
    );
  }, [filters]);

  return {
    // State
    filters,
    filteredItems: sortedItems,
    totalCount: items.length,
    filteredCount: sortedItems.length,
    hasActiveFilters,
    
    // Methods
    updateFilters,
    clearFilters,
    clearFilter,
    getFilterSummary,
    
    // Convenience methods
    setSearchQuery: (query) => updateFilters({ searchQuery: query }),
    setSortBy: (sortBy) => updateFilters({ sortBy }),
    setSortOrder: (order) => updateFilters({ sortOrder: order }),
    toggleCategory: (category) => {
      const key = type === 'vendor' ? 'categories' : 'venueTypes';
      const current = filters[key];
      const newValue = current.includes(category)
        ? current.filter(c => c !== category)
        : [...current, category];
      updateFilters({ [key]: newValue });
    }
  };
};

export default useFilter;
