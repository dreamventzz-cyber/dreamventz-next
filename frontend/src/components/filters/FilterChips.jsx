import React from 'react';
import { FiX } from 'react-icons/fi';

/**
 * FilterChips Component
 * Displays active filters as removable chips
 * 
 * @param {Object} props
 * @param {Object} props.activeFilters - Currently active filters
 * @param {Object} props.filterLabels - Labels for filter values
 * @param {Function} props.onRemove - Callback when a chip is removed
 * @param {Function} props.onClearAll - Callback to clear all filters
 * @param {string} props.className - Additional CSS classes
 */
const FilterChips = ({
  activeFilters = {},
  filterLabels = {},
  onRemove,
  onClearAll,
  className = ''
}) => {
  // Collect all active filter chips
  const chips = [];
  
  Object.entries(activeFilters).forEach(([filterKey, value]) => {
    if (Array.isArray(value) && value.length > 0) {
      value.forEach(v => {
        const label = filterLabels[filterKey]?.[v] || v;
        chips.push({
          key: `${filterKey}-${v}`,
          filterKey,
          value: v,
          label
        });
      });
    } else if (value && typeof value === 'string' && value !== '') {
      const label = filterLabels[filterKey]?.[value] || value;
      chips.push({
        key: `${filterKey}-${value}`,
        filterKey,
        value,
        label
      });
    }
  });

  if (chips.length === 0) return null;

  const handleRemove = (filterKey, value) => {
    if (onRemove) {
      const currentValue = activeFilters[filterKey];
      if (Array.isArray(currentValue)) {
        onRemove(filterKey, currentValue.filter(v => v !== value));
      } else {
        onRemove(filterKey, '');
      }
    }
  };

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="text-sm text-gray-500">Active filters:</span>
      
      {chips.map((chip) => (
        <button
          key={chip.key}
          onClick={() => handleRemove(chip.filterKey, chip.value)}
          className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-100 text-[#0B71B9] rounded-full text-sm font-medium hover:bg-blue-200 transition-colors group"
        >
          <span>{chip.label}</span>
          <FiX className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
        </button>
      ))}
      
      {chips.length > 1 && (
        <button
          onClick={onClearAll}
          className="inline-flex items-center gap-1 px-3 py-1 text-gray-500 hover:text-gray-700 text-sm font-medium transition-colors"
        >
          Clear all
        </button>
      )}
    </div>
  );
};

export default FilterChips;
