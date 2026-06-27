import { useState, useEffect, useRef } from 'react';

const EVENT_TYPES = [
  { value: 'wedding', label: 'Wedding' },
  { value: 'birthday', label: 'Birthday' },
  { value: 'corporate', label: 'Corporate' },
  { value: 'engagement', label: 'Engagement' },
  { value: 'baby_shower', label: 'Baby Shower' },
  { value: 'festival', label: 'Festival' },
  { value: 'other', label: 'Other' },
];

export default function FilterBar({ onFilterChange }) {
  const [selectedType, setSelectedType] = useState('');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [location, setLocation] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [expanded, setExpanded] = useState(false);

  const timerRef = useRef(null);
  const cbRef = useRef(onFilterChange);
  useEffect(() => { cbRef.current = onFilterChange; }, [onFilterChange]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      cbRef.current({
        type: selectedType || undefined,
        budget_min: budgetMin !== '' ? Number(budgetMin) : undefined,
        budget_max: budgetMax !== '' ? Number(budgetMax) : undefined,
        location: location || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
      });
    }, 400);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [selectedType, budgetMin, budgetMax, location, dateFrom, dateTo]);

  const clearAll = () => {
    setSelectedType('');
    setBudgetMin('');
    setBudgetMax('');
    setLocation('');
    setDateFrom('');
    setDateTo('');
  };

  const hasFilters = selectedType || budgetMin || budgetMax || location || dateFrom || dateTo;

  return (
    <div className="bg-white border border-gray-200 rounded-xl mb-6 sticky top-20 z-10 shadow-sm">
      {/* Type chips row */}
      <div className="px-6 py-5">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest px-1 border-l-2 border-[#0B71B9]">
            Filter by Category
          </span>
          <div className="flex items-center gap-4">
            {hasFilters && (
              <button
                onClick={clearAll}
                className="text-xs font-bold text-[#0B71B9] hover:text-[#001B44] transition-colors flex items-center gap-1"
              >
                Reset All
              </button>
            )}
            <button
              onClick={() => setExpanded(e => !e)}
              className="text-xs font-bold text-gray-600 hover:text-[#001B44] flex items-center gap-1.5 transition-colors bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100"
            >
              Advanced Search
              <svg
                className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedType('')}
            className={`px-4 py-2 text-sm font-bold rounded-lg border transition-all ${
              !selectedType
                ? 'bg-[#001B44] text-white border-[#001B44] shadow-md'
                : 'bg-white text-gray-600 border-gray-200 hover:border-[#001B44] hover:text-[#001B44]'
            }`}
          >
            All Events
          </button>
          {EVENT_TYPES.map(t => (
            <button
              key={t.value}
              onClick={() => setSelectedType(prev => prev === t.value ? '' : t.value)}
              className={`px-4 py-2 text-sm font-bold rounded-lg border transition-all ${
                selectedType === t.value
                  ? 'bg-[#001B44] text-white border-[#001B44] shadow-md'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-[#001B44] hover:text-[#001B44]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Expanded filters */}
      {expanded && (
        <div className="px-6 py-6 border-t border-gray-50 bg-gray-50/30 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
              Location / City
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search area..."
                value={location}
                onChange={e => setLocation(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#001B44] focus:ring-1 focus:ring-[#001B44] transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
              Budget Range
            </label>
            <div className="flex gap-2 items-center">
              <input
                type="number"
                placeholder="Min"
                value={budgetMin}
                min={0}
                onChange={e => setBudgetMin(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#001B44] transition-all"
              />
              <span className="text-gray-400 text-xs font-bold">to</span>
              <input
                type="number"
                placeholder="Max"
                value={budgetMax}
                min={0}
                onChange={e => setBudgetMax(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#001B44] transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
              From Date
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={e => setDateFrom(e.target.value)}
              className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#001B44] transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
              To Date
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={e => setDateTo(e.target.value)}
              className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#001B44] transition-all"
            />
          </div>
        </div>
      )}
    </div>
  );
}
