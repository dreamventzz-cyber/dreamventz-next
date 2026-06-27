import React, { useState, useMemo } from 'react';
import { 
  FiChevronDown, 
  FiChevronUp, 
  FiX, 
  FiFilter, 
  FiCheck,
  FiSearch,
  FiStar,
  FiDollarSign,
  FiMapPin,
  FiUsers
} from 'react-icons/fi';
import {
  VENDOR_CATEGORIES,
  VENUE_TYPES,
  VENUE_CAPACITY_CATEGORIES,
  VENUE_FOOD_CATEGORIES,
  VENUE_FACILITIES,
  VENDOR_ADVANCED_FILTERS,
  VENUE_ADVANCED_FILTERS,
  BUDGET_RANGES,
  CITIES
} from '../../utils/categoryConstants';

/**
 * CategoryFilter Component
 * A comprehensive filter component for vendors and venues
 * 
 * @param {Object} props
 * @param {string} props.type - 'vendor' or 'venue'
 * @param {Object} props.filters - Current filter state
 * @param {Function} props.onFilterChange - Callback when filters change
 * @param {Function} props.onClearFilters - Callback to clear all filters
 * @param {boolean} props.showMobileToggle - Show mobile filter toggle
 * @param {string} props.className - Additional CSS classes
 */
const CategoryFilter = ({
  type = 'vendor',
  filters = {},
  onFilterChange,
  onClearFilters,
  showMobileToggle = true,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    category: true,
    budget: false,
    location: false,
    capacity: false,
    facilities: false,
    advanced: false
  });
  const [searchQuery, setSearchQuery] = useState('');

  // Toggle section expansion
  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Handle filter change
  const handleFilterChange = (filterKey, value) => {
    if (onFilterChange) {
      onFilterChange({
        ...filters,
        [filterKey]: value
      });
    }
  };

  // Handle multi-select filter (for arrays)
  const handleMultiSelect = (filterKey, value) => {
    const currentValues = filters[filterKey] || [];
    const newValues = currentValues.includes(value)
      ? currentValues.filter(v => v !== value)
      : [...currentValues, value];
    handleFilterChange(filterKey, newValues);
  };

  // Count active filters
  const activeFilterCount = useMemo(() => {
    let count = 0;
    Object.entries(filters).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        count += value.length;
      } else if (value) {
        count += 1;
      }
    });
    return count;
  }, [filters]);

  // Filter categories based on search
  const filteredCategories = useMemo(() => {
    if (!searchQuery) return type === 'vendor' ? VENDOR_CATEGORIES : VENUE_TYPES;
    
    const query = searchQuery.toLowerCase();
    const categories = type === 'vendor' ? VENDOR_CATEGORIES : VENUE_TYPES;
    
    return categories.filter(cat => 
      cat.label.toLowerCase().includes(query) ||
      cat.id.toLowerCase().includes(query)
    );
  }, [type, searchQuery]);

  // Render filter section header
  const SectionHeader = ({ title, section, icon: Icon }) => (
    <button
      onClick={() => toggleSection(section)}
      className="w-full flex items-center justify-between py-3 px-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
    >
      <div className="flex items-center gap-2">
        {Icon && <Icon className="w-4 h-4 text-[#0B71B9]" />}
        <span className="font-medium text-gray-700">{title}</span>
      </div>
      {expandedSections[section] ? (
        <FiChevronUp className="w-4 h-4 text-gray-500" />
      ) : (
        <FiChevronDown className="w-4 h-4 text-gray-500" />
      )}
    </button>
  );

  // Render checkbox option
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
      <span className="text-lg">{icon}</span>
      <span className={`text-sm ${checked ? 'text-[#0B71B9] font-medium' : 'text-gray-600'}`}>
        {label}
      </span>
    </label>
  );

  // Render radio option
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

  // Filter content
  const FilterContent = () => (
    <div className="space-y-4">
      {/* Search within categories */}
      <div className="relative">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input
          type="text"
          placeholder={`Search ${type === 'vendor' ? 'vendors' : 'venues'}...`}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#0B71B9] focus:border-transparent text-sm"
        />
      </div>

      {/* Category/Type Section */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <SectionHeader 
          title={type === 'vendor' ? 'Vendor Category' : 'Venue Type'} 
          section="category" 
          icon={FiFilter}
        />
        {expandedSections.category && (
          <div className="p-3 grid grid-cols-1 gap-1 max-h-64 overflow-y-auto">
            {filteredCategories.map((cat) => (
              <CheckboxOption
                key={cat.id}
                id={cat.id}
                label={cat.label}
                icon={cat.icon}
                filterKey={type === 'vendor' ? 'categories' : 'venueTypes'}
                checked={(filters[type === 'vendor' ? 'categories' : 'venueTypes'] || []).includes(cat.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Budget Section */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <SectionHeader title="Budget Range" section="budget" icon={FiDollarSign} />
        {expandedSections.budget && (
          <div className="p-3 space-y-1">
            <RadioOption
              id=""
              label="Any Budget"
              filterKey="budgetRange"
              currentValue={filters.budgetRange || ''}
            />
            {BUDGET_RANGES[type].map((range) => (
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

      {/* Location Section */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <SectionHeader title="Location" section="location" icon={FiMapPin} />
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

      {/* Venue-specific: Capacity Section */}
      {type === 'venue' && (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <SectionHeader title="Guest Capacity" section="capacity" icon={FiUsers} />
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
                  label={cap.label}
                  filterKey="capacityRange"
                  currentValue={filters.capacityRange || ''}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Venue-specific: Facilities Section */}
      {type === 'venue' && (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <SectionHeader title="Facilities & Policies" section="facilities" icon={FiCheck} />
          {expandedSections.facilities && (
            <div className="p-3 space-y-2">
              <p className="text-xs text-gray-500 mb-2">Food & Catering</p>
              <div className="grid grid-cols-1 gap-1">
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
              <p className="text-xs text-gray-500 mt-4 mb-2">Facilities</p>
              <div className="grid grid-cols-1 gap-1 max-h-48 overflow-y-auto">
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
            </div>
          )}
        </div>
      )}

      {/* Advanced Filters Section */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <SectionHeader title="Advanced Filters" section="advanced" icon={FiStar} />
        {expandedSections.advanced && (
          <div className="p-3 grid grid-cols-1 gap-1">
            {(type === 'vendor' ? VENDOR_ADVANCED_FILTERS : VENUE_ADVANCED_FILTERS).map((filter) => (
              <CheckboxOption
                key={filter.id}
                id={filter.id}
                label={filter.label}
                icon={filter.icon}
                filterKey="advancedFilters"
                checked={(filters.advancedFilters || []).includes(filter.id)}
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
      {showMobileToggle && (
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
      )}

      {/* Mobile Filter Drawer */}
      {showMobileToggle && (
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
                <h2 className="font-semibold text-gray-800">Filters</h2>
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
      )}

      {/* Desktop Sidebar */}
      <div className={`hidden lg:block ${className}`}>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sticky top-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FiFilter className="w-5 h-5 text-[#0B71B9]" />
              <h2 className="font-semibold text-gray-800">Filters</h2>
            </div>
            {activeFilterCount > 0 && (
              <button
                onClick={() => {
                  if (onClearFilters) onClearFilters();
                }}
                className="text-sm text-[#0B71B9] hover:text-[#0B71B9] font-medium"
              >
                Clear All ({activeFilterCount})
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

export default CategoryFilter;
