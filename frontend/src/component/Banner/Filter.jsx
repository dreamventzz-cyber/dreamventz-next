import React, { useState, useRef, useEffect } from "react";
import Select from "react-select";
import { FaSearch } from "react-icons/fa";

const Filter = ({ filters, setFilters, cityOptions, capacityOptions, budgetOptions, venueTypes, venueNames = [], onSearch }) => {
  // Local draft state — nothing goes to parent until Search is clicked
  const [draft, setDraft] = useState({
    search: filters.search || "",
    cities: filters.cities || [],
    venueTypes: filters.venueTypes || [],
    budgets: filters.budgets || [],
    vegOnly: filters.vegOnly || false,
    nonVegOnly: filters.nonVegOnly || false,
    guestCapacity: filters.guestCapacity || null,
  });

  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);

  // Close suggestions on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // City multi-select — updates draft only
  const handleCityChange = (selectedOptions) => {
    setDraft(prev => ({
      ...prev,
      cities: selectedOptions ? selectedOptions.map(o => o.value) : []
    }));
  };

  // Venue type multi-select — updates draft only
  const handleVenueTypeChange = (selectedOptions) => {
    setDraft(prev => ({
      ...prev,
      venueTypes: selectedOptions ? selectedOptions.map(o => o.value) : []
    }));
  };

  // Budget chips — updates draft only
  const handleBudgetChange = (budget) => {
    setDraft(prev => {
      const arr = prev.budgets || [];
      return {
        ...prev,
        budgets: arr.includes(budget) ? arr.filter(b => b !== budget) : [...arr, budget]
      };
    });
  };

  // Capacity — updates draft only, stores as number for reliable comparison
  const handleCapacityChange = (e) => {
    const val = e.target.value;
    setDraft(prev => ({
      ...prev,
      guestCapacity: val ? Number(val) : null
    }));
  };

  // Food type — updates draft only, mutually exclusive
  const handleFoodTypeChange = (type) => {
    if (type === 'veg') {
      setDraft(prev => ({ ...prev, vegOnly: !prev.vegOnly, nonVegOnly: false }));
    } else {
      setDraft(prev => ({ ...prev, nonVegOnly: !prev.nonVegOnly, vegOnly: false }));
    }
  };

  // Search input change — updates draft + shows suggestions
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setDraft(prev => ({ ...prev, search: value }));
    if (value.trim().length > 0) {
      const filtered = venueNames.filter(name =>
        name.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(filtered.slice(0, 6));
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  // Select a suggestion — updates draft, does NOT trigger search
  const handleSuggestionClick = (name) => {
    setDraft(prev => ({ ...prev, search: name }));
    setSuggestions([]);
    setShowSuggestions(false);
  };

  // Commit draft to parent and trigger search
  const handleSearch = () => {
    setShowSuggestions(false);
    setFilters(draft);
    if (onSearch) onSearch(draft);
  };

  // Handle Enter key
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  // Reset both draft and parent state
  const resetFilters = () => {
    const empty = {
      cities: [],
      venueTypes: [],
      budgets: [],
      vegOnly: false,
      nonVegOnly: false,
      guestCapacity: null,
      search: "",
    };
    setDraft(empty);
    setSuggestions([]);
    setShowSuggestions(false);
    setFilters(empty);
    if (onSearch) onSearch(empty);
  };

  return (
    <aside className="bg-white border border-blue-100 shadow-xl rounded-2xl p-6 mb-8 w-full max-w-xs mx-auto md:mx-0">
      {/* Search Bar */}
      <div className="mb-6">
        <label className="block text-xs font-semibold text-[#001B44]/70 mb-1 tracking-wide uppercase">Search</label>
        <div className="relative" ref={searchRef}>
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0B71B9]"><FaSearch /></span>
          <input
            type="text"
            value={draft.search}
            onChange={handleSearchChange}
            onKeyDown={handleKeyDown}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            placeholder="Search venues..."
            className="w-full pl-10 pr-3 py-2 rounded-lg border border-gray-200 bg-blue-50/30 text-[#001B44] focus:border-[#0B71B9] focus:ring-2 focus:ring-[#0B71B9]/20 outline-none transition-all placeholder-gray-400"
          />
          {showSuggestions && suggestions.length > 0 && (
            <ul className="absolute z-50 left-0 right-0 top-full mt-1 bg-white border border-blue-100 rounded-xl shadow-lg overflow-hidden">
              {suggestions.map((name, idx) => (
                <li
                  key={idx}
                  className="px-4 py-2 text-sm text-[#001B44] hover:bg-blue-50 hover:text-[#0B71B9] cursor-pointer transition-colors flex items-center gap-2"
                  onMouseDown={() => handleSuggestionClick(name)}
                >
                  <FaSearch className="text-[#0B71B9] text-xs opacity-60" />
                  {name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-blue-100 my-4" />
      {/* City */}
      <div className="mb-5">
        <label className="block text-xs font-semibold text-[#001B44]/70 mb-1 tracking-wide uppercase">City</label>
        <Select
          isMulti
          options={cityOptions}
          value={cityOptions.filter(opt => draft.cities.includes(opt.value))}
          onChange={handleCityChange}
          placeholder="Select cities..."
          classNamePrefix="react-select"
          styles={{
            control: (base, state) => ({
              ...base,
              borderRadius: '0.75rem',
              borderColor: state.isFocused ? '#0B71B9' : '#e5e7eb',
              boxShadow: state.isFocused ? '0 0 0 2px rgba(11,113,185,0.2)' : 'none',
              minHeight: 38,
              '&:hover': { borderColor: '#0B71B9' }
            }),
            multiValue: (base) => ({ ...base, background: 'rgba(11,113,185,0.1)', borderRadius: 999 }),
            multiValueLabel: (base) => ({ ...base, color: '#001B44', fontWeight: 500 }),
            multiValueRemove: (base) => ({ ...base, color: '#0B71B9', ':hover': { background: '#0B71B9', color: 'white' } })
          }}
        />
      </div>
      {/* Venue Type */}
      <div className="mb-5">
        <label className="block text-xs font-semibold text-[#001B44]/70 mb-1 tracking-wide uppercase">Venue Type</label>
        <Select
          isMulti
          options={venueTypes.map(type => ({ value: type, label: type }))}
          value={venueTypes.filter(type => draft.venueTypes?.includes(type)).map(type => ({ value: type, label: type }))}
          onChange={handleVenueTypeChange}
          placeholder="Select types..."
          classNamePrefix="react-select"
          styles={{
            control: (base, state) => ({
              ...base,
              borderRadius: '0.75rem',
              borderColor: state.isFocused ? '#0B71B9' : '#e5e7eb',
              boxShadow: state.isFocused ? '0 0 0 2px rgba(11,113,185,0.2)' : 'none',
              minHeight: 38,
              '&:hover': { borderColor: '#0B71B9' }
            }),
            multiValue: (base) => ({ ...base, background: 'rgba(11,113,185,0.1)', borderRadius: 999 }),
            multiValueLabel: (base) => ({ ...base, color: '#001B44', fontWeight: 500 }),
            multiValueRemove: (base) => ({ ...base, color: '#0B71B9', ':hover': { background: '#0B71B9', color: 'white' } })
          }}
        />
      </div>
      {/* Capacity */}
      <div className="mb-5">
        <label className="block text-xs font-semibold text-[#001B44]/70 mb-1 tracking-wide uppercase">Capacity</label>
        <select
          className="w-full border border-gray-200 rounded-lg px-3 py-2 bg-blue-50/30 text-[#001B44] focus:border-[#0B71B9] focus:ring-2 focus:ring-[#0B71B9]/20 outline-none transition-all"
          value={draft.guestCapacity || ""}
          onChange={handleCapacityChange}
        >
          <option value="">Any</option>
          {capacityOptions.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>
      {/* Food Type */}
      <div className="mb-5 flex gap-4">
        <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-[#001B44]">
          <input type="checkbox" checked={draft.vegOnly} onChange={() => handleFoodTypeChange('veg')} className="accent-[#0B71B9] w-5 h-5 rounded focus:ring-[#0B71B9]/50" />
          Veg Only
        </label>
        <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-[#001B44]">
          <input type="checkbox" checked={draft.nonVegOnly} onChange={() => handleFoodTypeChange('nonveg')} className="accent-[#0B71B9] w-5 h-5 rounded focus:ring-[#0B71B9]/50" />
          Non-Veg Only
        </label>
      </div>

      <div className="flex justify-end gap-3">
        <button
          className="px-6 py-2 rounded-full bg-[#0B71B9] text-white font-semibold shadow hover:bg-[#001B44] transition-colors"
          onClick={handleSearch}
        >
          Search
        </button>
        <button
          className="px-6 py-2 rounded-full bg-[#0B71B9]/10 text-[#0B71B9] font-semibold shadow hover:bg-[#0B71B9]/20 transition-colors"
          onClick={resetFilters}
        >
          Clear All
        </button>
      </div>
    </aside>
  );
};

export default Filter;