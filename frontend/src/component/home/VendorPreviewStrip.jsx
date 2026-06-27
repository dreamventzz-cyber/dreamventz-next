// PATH: client/src/component/home/VendorPreviewStrip.jsx
// Phase 2 REVISED — Cinematic Vendor Marketplace Strip
// Strict adherence to Blue/Gold palette, cinematic images, and dark mode support.

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  FaMapMarkerAlt,
  FaArrowRight,
  FaCheckCircle,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

// ─── CATEGORY FALLBACK ─────────────────────────────────────────────────────────
const CATEGORIES = [
  { icon: '📸', label: 'Photographer', route: '/vendors/photographer' },
  { icon: '🌿', label: 'Mehndi',       route: '/vendors/mehndi'       },
  { icon: '💄', label: 'Makeup',       route: '/vendors/makeup'       },
  { icon: '🍲', label: 'Catering',     route: '/vendors/caterers'     },
  { icon: '🎶', label: 'DJ & Music',   route: '/vendors/dj'           },
  { icon: '✨', label: 'Decoration',   route: '/vendors/decorators'   },
  { icon: '🎤', label: 'Artists',      route: '/vendors/artists'      },
  { icon: '🏛️', label: 'Venues',       route: '/event-venues'         },
];

// ─── HELPERS ───────────────────────────────────────────────────────────────────
const formatPrice = (price) => {
  if (!price) return 'Contact for pricing';
  if (typeof price === 'string') {
    const n = price.replace(/[^\d]/g, '');
    return n ? `₹${parseInt(n, 10).toLocaleString()}` : price;
  }
  if (typeof price === 'number') return `₹${price.toLocaleString()}`;
  return 'Contact for pricing';
};

// ─── SKELETON CARD ─────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-[#1e293b] rounded-xl overflow-hidden border border-gray-100 dark:border-[#334155] animate-pulse">
      <div className="h-48 bg-gray-200 dark:bg-gray-700/50" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-gray-200 dark:bg-gray-700/50 rounded w-3/4" />
        <div className="h-3 bg-gray-200 dark:bg-gray-700/50 rounded w-1/2" />
        <div className="h-3 bg-gray-200 dark:bg-gray-700/50 rounded w-full" />
        <div className="h-3 bg-gray-200 dark:bg-gray-700/50 rounded w-4/5" />
        <div className="h-10 bg-gray-200 dark:bg-gray-700/50 rounded-lg mt-5" />
      </div>
    </div>
  );
}

// ─── VENDOR CARD ───────────────────────────────────────────────────────────────
function VendorCard({ vendor }) {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);

  const goToVendor = () => {
    navigate(`/vendors/${vendor.type}/${vendor._id}`);
    window.scrollTo(0, 0);
  };

  return (
    <div
      className="bg-white dark:bg-[#1e293b] rounded-xl overflow-hidden flex flex-col cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-gray-100 dark:border-[#334155] group"
      onClick={goToVendor}
    >
      {/* Cinematic Cover Image */}
      <div className="relative h-48 bg-gray-100 dark:bg-[#0f172a] overflow-hidden flex-shrink-0">
        {!imgError && vendor.CoverImage ? (
          <img
            src={vendor.CoverImage}
            alt={vendor.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0B71B9]/10 to-[#001B44]/20">
            <span className="text-4xl opacity-50">✨</span>
          </div>
        )}

        {/* Subtle Overlay for Badges */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#001B44]/40 via-transparent to-transparent opacity-80" />

        {/* Verified Badge */}
        {vendor.status === 'active' && (
          <div className="absolute top-3 left-3 bg-[#0B71B9] text-white text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-md flex items-center gap-1.5 shadow-sm z-10 backdrop-blur-sm">
            <FaCheckCircle className="text-white" /> Verified
          </div>
        )}

        {/* Type Label */}
        <div className="absolute top-3 right-3 bg-[#001B44]/60 backdrop-blur-md border border-white/10 text-[#C9A84C] text-[10px] font-bold tracking-widest px-3 py-1 rounded-md shadow-sm uppercase z-10">
          {vendor.type}
        </div>
      </div>

      {/* Info Content */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-serif font-bold text-lg mb-1.5 line-clamp-1 text-[#001B44] dark:text-[#e2e8f0]">
          {vendor.name}
        </h3>

        {vendor.location && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#C9A84C] mb-3">
            <FaMapMarkerAlt className="flex-shrink-0" />
            <span className="line-clamp-1">{vendor.location}</span>
          </div>
        )}

        {vendor.description && (
          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-4 leading-relaxed flex-1 font-sans">
            {vendor.description}
          </p>
        )}

        {/* Price & Highlight Row */}
        <div className="flex items-center justify-between mt-auto mb-4 pt-4 border-t border-gray-100 dark:border-[#334155]">
          <span className="text-sm font-bold text-[#0B71B9] dark:text-[#e2e8f0]">
            {formatPrice(vendor.pricing?.price)}
          </span>
          <span className="text-[10px] uppercase tracking-wider px-2 py-1 rounded-md font-bold bg-slate-50 dark:bg-[#0f172a] text-[#C9A84C] border border-blue-50 dark:border-[#334155]">
            Smart Match
          </span>
        </div>

        {/* CTA Button */}
        <button
          className="w-full py-2.5 rounded-lg text-xs font-bold text-white bg-[#0B71B9] hover:bg-[#001B44] transition-colors duration-300 shadow-sm"
          onClick={(e) => { e.stopPropagation(); goToVendor(); }}
        >
          View Profile
        </button>
      </div>
    </div>
  );
}

// ─── CATEGORY FALLBACK GRID ────────────────────────────────────────────────────
function CategoryGrid() {
  const navigate = useNavigate();
  return (
    <div className="animate-fade-in-up">
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400 text-center mb-8 uppercase tracking-widest">
        Browse professionals by category
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
        {CATEGORIES.map(cat => (
          <button
            key={cat.label}
            onClick={() => { navigate(cat.route); window.scrollTo(0, 0); }}
            className="flex flex-col items-center justify-center p-5 bg-white dark:bg-[#1e293b] rounded-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-md border border-gray-100 dark:border-[#334155] hover:border-[#C9A84C] dark:hover:border-[#C9A84C] group"
          >
            <span className="text-2xl mb-2.5 group-hover:scale-110 transition-transform">{cat.icon}</span>
            <span className="text-xs font-bold text-[#001B44] dark:text-[#e2e8f0] text-center leading-tight">
              {cat.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN ──────────────────────────────────────────────────────────────────────
export default function VendorPreviewStrip() {
  const navigate  = useNavigate();
  const [vendors, setVendors]   = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        // 1. Try featured endpoint first
        let res  = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/featured`);
        let data = res.data?.data || res.data || [];

        // 2. Fall back to /all if featured returns empty
        if (!Array.isArray(data) || !data.length) {
          res  = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/all`);
          data = res.data?.data || res.data || [];
        }

        if (!cancelled) setVendors(data.slice(0, 4)); // max 4 cards
      } catch {
        // API error — section shows category fallback grid
        if (!cancelled) setVendors([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, []);

  return (
    <section className="py-16 sm:py-24 bg-slate-50 dark:bg-[#0f172a] border-t border-gray-100 dark:border-[#334155]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="inline-block bg-[#0B71B9]/10 dark:bg-[#C9A84C]/10 text-[#0B71B9] dark:text-[#C9A84C] text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
              Vendor Marketplace
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#001B44] dark:text-[#e2e8f0] leading-tight">
              Meet Our Verified Vendors
            </h2>
            <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 mt-4 leading-relaxed">
              Top-rated professionals across 15+ categories. Hand-picked, background checked, and ready to execute your vision.
            </p>
          </div>

          <button
            onClick={() => { navigate('/vendors'); window.scrollTo(0, 0); }}
            className="flex items-center justify-center gap-2 font-bold text-sm whitespace-nowrap px-6 py-3.5 rounded-xl transition-all duration-300 hover:scale-105 flex-shrink-0 bg-[#001B44] dark:bg-[#C9A84C] text-white dark:text-[#001B44] shadow-md"
          >
            Explore All Vendors
            <FaArrowRight style={{ fontSize: 12 }} />
          </button>
        </div>

        {/* Content Matrix */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : vendors.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {vendors.map(v => <VendorCard key={v._id} vendor={v} />)}
            </div>
            
            <div className="text-center mt-12">
              <button
                onClick={() => { navigate('/vendors'); window.scrollTo(0, 0); }}
                className="text-sm font-bold uppercase tracking-widest border-b-2 border-transparent hover:border-[#0B71B9] pb-1 transition-all"
                style={{ color: '#0B71B9' }}
              >
                View all 200+ verified professionals →
              </button>
            </div>
          </>
        ) : (
          <CategoryGrid />
        )}

      </div>
    </section>
  );
}