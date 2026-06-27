import React, { useState } from "react";
import { FiChevronRight, FiMapPin, FiCheckCircle, FiShield } from "react-icons/fi";

// Dummy data for sidebar filters
const cities = ["Mumbai", "Navi Mumbai", "Thane"];
const eventTypes = ["Proposals", "College", "Religious", "Birthdays"];
const services = ["Venue", "Catering", "Photography", "Decor", "DJ", "Invitations"];

function SidebarFilters({ filters, setFilters }) {
  return (
    <aside className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-xs mb-8 lg:mb-0">
      <h3 className="text-xl font-bold mb-4 text-gray-900">Filter Packages</h3>
      {/* City */}
      <div className="mb-4">
        <label className="block font-medium mb-2">📍 City</label>
        <select
          className="w-full border rounded-lg p-2"
          value={filters.city}
          onChange={e => setFilters(f => ({ ...f, city: e.target.value }))}
        >
          <option value="">All Cities</option>
          {cities.map(city => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>
      </div>
      {/* Budget Slider */}
      <div className="mb-4">
        <label className="block font-medium mb-2">💸 Budget (₹)</label>
        <input
          type="range"
          min={5000}
          max={100000}
          step={1000}
          value={filters.budget}
          onChange={e => setFilters(f => ({ ...f, budget: e.target.value }))}
          className="w-full"
        />
        <div className="text-sm text-gray-600 mt-1">Up to ₹{filters.budget}</div>
      </div>
      {/* Event Type */}
      <div className="mb-4">
        <label className="block font-medium mb-2">🎉 Event Type</label>
        <select
          className="w-full border rounded-lg p-2"
          value={filters.eventType}
          onChange={e => setFilters(f => ({ ...f, eventType: e.target.value }))}
        >
          <option value="">All Types</option>
          {eventTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>
      {/* Guest Count */}
      <div className="mb-4">
        <label className="block font-medium mb-2">👥 Guest Count</label>
        <input
          type="number"
          min={1}
          max={1000}
          value={filters.guests}
          onChange={e => setFilters(f => ({ ...f, guests: e.target.value }))}
          className="w-full border rounded-lg p-2"
        />
      </div>
      {/* Services Included */}
      <div className="mb-4">
        <label className="block font-medium mb-2">✅ Services Included</label>
        <div className="flex flex-wrap gap-2">
          {services.map(service => (
            <label key={service} className="flex items-center gap-1 text-sm">
              <input
                type="checkbox"
                checked={filters.services.includes(service)}
                onChange={() => setFilters(f => ({
                  ...f,
                  services: f.services.includes(service)
                    ? f.services.filter(s => s !== service)
                    : [...f.services, service]
                }))}
              />
              {service}
            </label>
          ))}
        </div>
      </div>
      {/* Date Selector */}
      <div className="mb-2">
        <label className="block font-medium mb-2">📆 Date</label>
        <input
          type="date"
          value={filters.date}
          onChange={e => setFilters(f => ({ ...f, date: e.target.value }))}
          className="w-full border rounded-lg p-2"
        />
      </div>
    </aside>
  );
}

function ImageCarousel({ images }) {
  const [idx, setIdx] = useState(0);
  if (!images || images.length === 0) return null;
  return (
    <div className="relative h-48 w-full overflow-hidden rounded-t-2xl">
      <img src={images[idx]} alt="Event" className="w-full h-full object-cover transition-all duration-300" />
      {images.length > 1 && (
        <>
          <button onClick={() => setIdx((idx - 1 + images.length) % images.length)} className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/70 rounded-full p-1"><FiChevronRight className="rotate-180" /></button>
          <button onClick={() => setIdx((idx + 1) % images.length)} className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/70 rounded-full p-1"><FiChevronRight /></button>
        </>
      )}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
        {images.map((_, i) => (
          <span key={i} className={`w-2 h-2 rounded-full ${i === idx ? 'bg-pink-500' : 'bg-white/60'}`}></span>
        ))}
      </div>
    </div>
  );
}

function PackageCard({ pkg, onViewDetails, onCustomize }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden group transition-all duration-300 relative">
      <ImageCarousel images={pkg.images} />
      <div className="p-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-lg font-bold text-gray-900">{pkg.name}</span>
          <span className="text-pink-600 font-bold text-xl">₹{pkg.price}</span>
        </div>
        <div className="flex items-center gap-2 mb-2">
          <FiMapPin className="text-gray-400" />
          <span className="text-sm text-gray-600">{pkg.location}</span>
        </div>
        <div className="flex items-center gap-2 mb-2">
          <FiCheckCircle className="text-green-500" />
          <span className="text-xs text-green-700 font-medium">Trusted Vendor</span>
          <FiShield className="text-blue-500 ml-2" />
          <span className="text-xs text-blue-700 font-medium">Verified</span>
        </div>
        {/* Package Includes Tags */}
        {pkg.packageIncludes && pkg.packageIncludes.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {pkg.packageIncludes.slice(0, 3).map((tag, i) => (
              <span key={i} className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-medium">
                ✓ {tag}
              </span>
            ))}
            {pkg.packageIncludes.length > 3 && (
              <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-medium">
                +{pkg.packageIncludes.length - 3} services
              </span>
            )}
          </div>
        )}
        <div className="flex flex-wrap gap-2 mb-4">
          {pkg.services.map(s => (
            <span key={s} className="bg-pink-100 text-pink-600 px-2 py-1 rounded text-xs font-medium">{s}</span>
          ))}
        </div>
        {/* Hover Actions */}
        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
          <button onClick={() => onViewDetails(pkg)} className="mb-2 px-6 py-2 bg-white text-pink-600 rounded-lg font-bold shadow hover:bg-pink-50">View Details</button>
          <button onClick={() => onCustomize(pkg)} className="px-6 py-2 bg-pink-600 text-white rounded-lg font-bold shadow hover:bg-pink-700">Customize</button>
        </div>
      </div>
    </div>
  );
}

const PackagesGallery = ({ packages, onViewDetails, onCustomize, filters, setFilters, activeTab, setActiveTab, categoryTabs }) => {
  // Filtering logic (simplified for demo)
  const filtered = packages.filter(pkg => {
    if (filters.city && pkg.location !== filters.city) return false;
    if (filters.budget && pkg.price > filters.budget) return false;
    if (filters.eventType && pkg.eventType !== filters.eventType) return false;
    if (filters.guests && pkg.guests < filters.guests) return false;
    if (filters.services.length && !filters.services.every(s => pkg.services.includes(s))) return false;
    if (filters.date && pkg.date !== filters.date) return false;
    if (activeTab !== 'All' && pkg.category !== activeTab) return false;
    return true;
  });
  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <SidebarFilters filters={filters} setFilters={setFilters} />
      <div className="flex-1">
        {/* Category Tabs */}
        <div className="flex gap-2 mb-6">
          {categoryTabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full font-medium transition-all ${activeTab === tab ? 'bg-pink-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              {tab}
            </button>
          ))}
        </div>
        {/* Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {filtered.map(pkg => (
            <PackageCard key={pkg.id} pkg={pkg} onViewDetails={onViewDetails} onCustomize={onCustomize} />
          ))}
          {filtered.length === 0 && <div className="col-span-full text-center text-gray-500">No packages found for selected filters.</div>}
        </div>
      </div>
    </div>
  );
};

export default PackagesGallery; 