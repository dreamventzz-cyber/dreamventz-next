import React, { useState, useMemo } from 'react';
import { 
  FiFilter, 
  FiX, 
  FiChevronDown, 
  FiChevronUp,
  FiSearch,
  FiUsers,
  FiDollarSign,
  FiMapPin,
  FiCheck,
  FiStar,
  FiCalendar
} from 'react-icons/fi';
import {
  VENUE_TYPES,
  VENUE_CAPACITY_CATEGORIES,
  VENUE_FOOD_CATEGORIES,
  VENUE_FACILITIES,
  BUDGET_RANGES,
  CITIES
} from '../../utils/categoryConstants';

/**
 * VenueFilter Component
 * Specialized filter component for venue selection
 * 
 * @param {Object} props
 * @param {Object} props.filters - Current filter state
 * @param {Function} props.onFilterChange - Callback when filters change
 * @param {Function} props.onClearFilters - Callback to clear all filters
 * @param {number} props.totalCount - Total number of venues
 * @param {number} props.filteredCount - Number of filtered venues
 */
const VenueFilter = ({
  filters = {},
  onFilterChange,
  onClearFilters,
  totalCount = 0,
  filteredCount = 0,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    availability: true,
    type: true,
    capacity: false,
    budget: false,
    location: false,
    food: false,
    facilities: false
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleFilterChange = (filterKey, value) => {
    if (onFilterChange) {
      onFilterChange({
        ...filters,
        [filterKey]: value
      });
    }
  };

  const handleMultiSelect = (filterKey, value) => {
    const currentValues = filters[filterKey] || [];
    const newValues = currentValues.includes(value)
      ? currentValues.filter(v => v !== value)
      : [...currentValues, value];
    handleFilterChange(filterKey, newValues);
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    Object.entries(filters).forEach(([key, value]) => {
      if (Array.isArray(value) && value.length > 0) {
        count += value.length;
      } else if (value && typeof value === 'string' && value !== '' && key !== 'search') {
        count += 1;
      }
    });
    return count;
  }, [filters]);

  // Section Header Component
  const SectionHeader = ({ title, section, icon: Icon, badge }) => (
    <button
      onClick={() => toggleSection(section)}
      className="w-full flex items-center justify-between py-3 px-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
    >
      <div className="flex items-center gap-2">
        {Icon && <Icon className="w-4 h-4 text-[#0B71B9]" />}
        <span className="font-medium text-gray-700">{title}</span>
        {badge > 0 && (
          <span className="bg-[#0B71B9] text-white text-xs px-2 py-0.5 rounded-full">
            {badge}
          </span>
        )}
      </div>
      {expandedSections[section] ? (
        <FiChevronUp className="w-4 h-4 text-gray-500" />
      ) : (
        <FiChevronDown className="w-4 h-4 text-gray-500" />
      )}
    </button>
  );

  // Checkbox Option Component
  const CheckboxOption = ({ id, label, icon, filterKey, checked }) => (
    <label
      className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all ${
        checked 
          ? 'bg-blue-50/50 border border-blue-200' 
          : 'hover:bg-gray-50 border border-transparent'
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={() => handleMultiSelect(filterKey, id)}
        className="w-4 h-4 text-[#0B71B9] border-gray-300 rounded focus:ring-[#0B71B9]"
      />
      {icon && <span className="text-lg">{icon}</span>}
      <span className={`text-sm ${checked ? 'text-[#0B71B9] font-medium' : 'text-gray-600'}`}>
        {label}
      </span>
    </label>
  );

  // Radio Option Component
  const RadioOption = ({ id, label, filterKey, currentValue }) => (
    <label
      className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all ${
        currentValue === id 
          ? 'bg-blue-50/50 border border-blue-200' 
          : 'hover:bg-gray-50 border border-transparent'
      }`}
    >
      <input
        type="radio"
        name={filterKey}
        checked={currentValue === id}
        onChange={() => handleFilterChange(filterKey, id)}
        className="w-4 h-4 text-[#0B71B9] border-gray-300 focus:ring-[#0B71B9]"
      />
      <span className={`text-sm ${currentValue === id ? 'text-[#0B71B9] font-medium' : 'text-gray-600'}`}>
        {label}
      </span>
    </label>
  );

  // Filter Content
  const FilterContent = () => (
    <div className="space-y-3">
      {/* Results Summary */}
      <div className="px-2 py-2 bg-gradient-to-r from-blue-50/50 to-blue-50 rounded-lg">
        <p className="text-sm text-gray-700">
          Showing <span className="font-semibold text-[#0B71B9]">{filteredCount}</span> of{' '}
          <span className="font-semibold">{totalCount}</span> venues
        </p>
      </div>

      {/* Availability Date Filter */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <SectionHeader 
          title="Availability Date" 
          section="availability" 
          icon={FiCalendar}
          badge={filters.availabilityDate ? 1 : 0}
        />
        {expandedSections.availability && (
          <div className="p-3 space-y-2">
            <p className="text-xs text-gray-500 mb-2">
              Filter venues available on a specific date. Venues without availability data will be shown.
            </p>
            <input
              type="date"
              value={filters.availabilityDate || ''}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => handleFilterChange('availabilityDate', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0B71B9] bg-white"
            />
            {filters.availabilityDate && (
              <button
                onClick={() => handleFilterChange('availabilityDate', '')}
                className="w-full text-sm text-red-500 hover:text-red-700 font-medium px-2 py-1 rounded border border-red-300 hover:bg-red-50 transition"
              >
                Clear Date
              </button>
            )}
          </div>
        )}
      </div>

      {/* Venue Type */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <SectionHeader 
          title="Venue Type" 
          section="type" 
          icon={FiStar}
          badge={(filters.venueTypes || []).length}
        />
        {expandedSections.type && (
          <div className="p-3 grid grid-cols-1 gap-1 max-h-64 overflow-y-auto">
            {VENUE_TYPES.map((type) => (
              <CheckboxOption
                key={type.id}
                id={type.id}
                label={type.label}
                icon={type.icon}
                filterKey="venueTypes"
                checked={(filters.venueTypes || []).includes(type.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Guest Capacity */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <SectionHeader 
          title="Guest Capacity" 
          section="capacity" 
          icon={FiUsers}
          badge={filters.capacityRange ? 1 : 0}
        />
        {expandedSections.capacity && (
          <div className="p-3 space-y-1">
            <RadioOption
              id=""
              label="Any Capacity"
              filterKey="capacityRange"
              currentValue={filters.capacityRange || ''}
            />
            {VENUE_CAPACITY_CATEGORIES.map((cap) => (
              <RadioOption
                key={cap.id}
                id={cap.id}
                label={`${cap.label} (${cap.min}-${cap.max === Infinity ? '1000+' : cap.max} guests)`}
                filterKey="capacityRange"
                currentValue={filters.capacityRange || ''}
              />
            ))}
          </div>
        )}
      </div>

      {/* Budget Range */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <SectionHeader 
          title="Budget Range" 
          section="budget" 
          icon={FiDollarSign}
          badge={filters.budgetRange ? 1 : 0}
        />
        {expandedSections.budget && (
          <div className="p-3 space-y-1">
            <RadioOption
              id=""
              label="Any Budget"
              filterKey="budgetRange"
              currentValue={filters.budgetRange || ''}
            />
            {BUDGET_RANGES.venue.map((range) => (
              <RadioOption
                key={range.id}
                id={range.id}
                label={range.label}
                filterKey="budgetRange"
                currentValue={filters.budgetRange || ''}
              />
            ))}
          </div>
        )}
      </div>

      {/* Location */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <SectionHeader 
          title="Location" 
          section="location" 
          icon={FiMapPin}
          badge={(filters.locations || []).length}
        />
        {expandedSections.location && (
          <div className="p-3 grid grid-cols-2 gap-1 max-h-48 overflow-y-auto">
            {CITIES.map((city) => (
              <CheckboxOption
                key={city.id}
                id={city.id}
                label={city.label}
                icon="📍"
                filterKey="locations"
                checked={(filters.locations || []).includes(city.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Food & Catering */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <SectionHeader 
          title="Food & Catering" 
          section="food" 
          icon={FiCheck}
          badge={(filters.foodCategories || []).length}
        />
        {expandedSections.food && (
          <div className="p-3 grid grid-cols-1 gap-1">
            {VENUE_FOOD_CATEGORIES.map((food) => (
              <CheckboxOption
                key={food.id}
                id={food.id}
                label={food.label}
                icon={food.icon}
                filterKey="foodCategories"
                checked={(filters.foodCategories || []).includes(food.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Facilities */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <SectionHeader 
          title="Facilities & Amenities" 
          section="facilities" 
          icon={FiCheck}
          badge={(filters.facilities || []).length}
        />
        {expandedSections.facilities && (
          <div className="p-3 grid grid-cols-1 gap-1 max-h-48 overflow-y-auto">
            {VENUE_FACILITIES.map((facility) => (
              <CheckboxOption
                key={facility.id}
                id={facility.id}
                label={facility.label}
                icon={facility.icon}
                filterKey="facilities"
                checked={(filters.facilities || []).includes(facility.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed bottom-4 right-4 z-40 flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white rounded-full shadow-lg hover:shadow-xl transition-all"
      >
        <FiFilter className="w-5 h-5" />
        <span className="font-medium">Filters</span>
        {activeFilterCount > 0 && (
          <span className="bg-white text-[#0B71B9] text-xs font-bold px-2 py-0.5 rounded-full">
            {activeFilterCount}
          </span>
        )}
      </button>

      {/* Mobile Filter Drawer */}
      <div
        className={`lg:hidden fixed inset-0 z-50 transition-all duration-300 ${
          isOpen ? 'visible' : 'invisible'
        }`}
      >
        {/* Overlay */}
        <div
          className={`absolute inset-0 bg-black transition-opacity duration-300 ${
            isOpen ? 'opacity-50' : 'opacity-0'
          }`}
          onClick={() => setIsOpen(false)}
        />
        
        {/* Drawer */}
        <div
          className={`absolute right-0 top-0 h-full w-full max-w-sm bg-white shadow-xl transform transition-transform duration-300 ${
            isOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-2">
              <FiFilter className="w-5 h-5 text-[#0B71B9]" />
              <h2 className="font-semibold text-gray-800">Filter Venues</h2>
              {activeFilterCount > 0 && (
                <span className="bg-blue-100 text-[#0B71B9] text-xs font-bold px-2 py-0.5 rounded-full">
                  {activeFilterCount} active
                </span>
              )}
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <FiX className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Filter Content */}
          <div className="p-4 overflow-y-auto h-[calc(100%-8rem)]">
            <FilterContent />
          </div>

          {/* Footer */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t flex gap-3">
            <button
              onClick={() => {
                if (onClearFilters) onClearFilters();
              }}
              className="flex-1 py-2 px-4 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Clear All
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="flex-1 py-2 px-4 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white rounded-lg hover:shadow-md transition-all"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div className={`hidden lg:block ${className}`}>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sticky top-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FiFilter className="w-5 h-5 text-[#0B71B9]" />
              <h2 className="font-semibold text-gray-800">Filter Venues</h2>
            </div>
            {activeFilterCount > 0 && (
              <button
                onClick={() => {
                  if (onClearFilters) onClearFilters();
                }}
                className="text-sm text-[#0B71B9] hover:text-[#0B71B9] font-medium"
              >
                Clear ({activeFilterCount})
              </button>
            )}
          </div>

          {/* Filter Content */}
          <FilterContent />
        </div>
      </div>
    </>
  );
};

export default VenueFilter;
