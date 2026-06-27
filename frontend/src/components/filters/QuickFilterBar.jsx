import React, { useState } from 'react';
import { FiFilter, FiX, FiCheck, FiChevronDown } from 'react-icons/fi';

/**
 * QuickFilterBar Component
 * A compact horizontal filter bar for quick filtering
 * 
 * @param {Object} props
 * @param {Array} props.filters - Array of filter options
 * @param {Object} props.activeFilters - Currently active filters
 * @param {Function} props.onFilterChange - Callback when filters change
 * @param {Function} props.onClearAll - Callback to clear all filters
 * @param {string} props.className - Additional CSS classes
 */
const QuickFilterBar = ({
  filters = [],
  activeFilters = {},
  onFilterChange,
  onClearAll,
  className = ''
}) => {
  const [openDropdown, setOpenDropdown] = useState(null);

  const handleFilterSelect = (filterId, value) => {
    if (onFilterChange) {
      const currentValues = activeFilters[filterId] || [];
      const newValues = currentValues.includes(value)
        ? currentValues.filter(v => v !== value)
        : [...currentValues, value];
      
      onFilterChange({
        ...activeFilters,
        [filterId]: newValues
      });
    }
  };

  const handleSingleSelect = (filterId, value) => {
    if (onFilterChange) {
      onFilterChange({
        ...activeFilters,
        [filterId]: value
      });
    }
    setOpenDropdown(null);
  };

  const getActiveCount = (filterId) => {
    const value = activeFilters[filterId];
    if (Array.isArray(value)) return value.length;
    if (value) return 1;
    return 0;
  };

  const getTotalActiveCount = () => {
    return Object.values(activeFilters).reduce((count, value) => {
      if (Array.isArray(value)) return count + value.length;
      if (value) return count + 1;
      return count;
    }, 0);
  };

  const totalActive = getTotalActiveCount();

  return (
    <div className={`flex flex-wrap items-center gap-2 p-3 bg-white border border-gray-200 rounded-xl ${className}`}>
      {/* Filter Icon */}
      <div className="flex items-center gap-2 px-3 py-1.5 text-gray-600">
        <FiFilter className="w-4 h-4" />
        <span className="text-sm font-medium hidden sm:inline">Filters:</span>
      </div>

      {/* Filter Buttons */}
      {filters.map((filter) => {
        const activeCount = getActiveCount(filter.id);
        const isOpen = openDropdown === filter.id;

        return (
          <div key={filter.id} className="relative">
            <button
              onClick={() => setOpenDropdown(isOpen ? null : filter.id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeCount > 0
                  ? 'bg-blue-100 text-[#0B71B9] border border-blue-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-transparent'
              }`}
            >
              {filter.icon && <span>{filter.icon}</span>}
              <span>{filter.label}</span>
              {activeCount > 0 && (
                <span className="bg-[#0B71B9] text-white text-xs px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                  {activeCount}
                </span>
              )}
              <FiChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown */}
            {isOpen && (
              <>
                {/* Backdrop */}
                <div 
                  className="fixed inset-0 z-40"
                  onClick={() => setOpenDropdown(null)}
                />
                
                {/* Dropdown Content */}
                <div className="absolute top-full left-0 mt-1 z-50 min-w-[200px] max-h-64 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg">
                  {filter.type === 'multiselect' ? (
                    <div className="p-2 space-y-1">
                      {filter.options.map((option) => {
                        const isSelected = (activeFilters[filter.id] || []).includes(option.value);
                        return (
                          <label
                            key={option.value}
                            className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all ${
                              isSelected ? 'bg-blue-50/50' : 'hover:bg-gray-50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleFilterSelect(filter.id, option.value)}
                              className="w-4 h-4 text-[#0B71B9] border-gray-300 rounded focus:ring-[#0B71B9]"
                            />
                            {option.icon && <span className="text-base">{option.icon}</span>}
                            <span className={`text-sm ${isSelected ? 'text-[#0B71B9] font-medium' : 'text-gray-700'}`}>
                              {option.label}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-2 space-y-1">
                      <button
                        onClick={() => handleSingleSelect(filter.id, '')}
                        className={`w-full flex items-center gap-2 p-2 rounded-lg text-left transition-all ${
                          !activeFilters[filter.id] ? 'bg-blue-50/50' : 'hover:bg-gray-50'
                        }`}
                      >
                        {!activeFilters[filter.id] && <FiCheck className="w-4 h-4 text-[#0B71B9]" />}
                        <span className={`text-sm ${!activeFilters[filter.id] ? 'text-[#0B71B9] font-medium' : 'text-gray-700'}`}>
                          Any
                        </span>
                      </button>
                      {filter.options.map((option) => {
                        const isSelected = activeFilters[filter.id] === option.value;
                        return (
                          <button
                            key={option.value}
                            onClick={() => handleSingleSelect(filter.id, option.value)}
                            className={`w-full flex items-center gap-2 p-2 rounded-lg text-left transition-all ${
                              isSelected ? 'bg-blue-50/50' : 'hover:bg-gray-50'
                            }`}
                          >
                            {isSelected && <FiCheck className="w-4 h-4 text-[#0B71B9]" />}
                            {option.icon && <span className="text-base">{option.icon}</span>}
                            <span className={`text-sm ${isSelected ? 'text-[#0B71B9] font-medium' : 'text-gray-700'}`}>
                              {option.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        );
      })}

      {/* Clear All Button */}
      {totalActive > 0 && (
        <button
          onClick={onClearAll}
          className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
        >
          <FiX className="w-4 h-4" />
          <span>Clear all ({totalActive})</span>
        </button>
      )}
    </div>
  );
};

export default QuickFilterBar;
