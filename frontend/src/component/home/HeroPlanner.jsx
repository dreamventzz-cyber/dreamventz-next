// PATH: client/src/component/home/HeroPlanner.jsx
// ─────────────────────────────────────────────────────────────────────────
// Phase 2 REVISED — Immersive Full-Viewport Cinematic Hero
// Matches premium event planet UX: Full BG carousel, dark overlay, 
// massive typography, and a centered glassmorphism planning console.
// ─────────────────────────────────────────────────────────────────────────

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaArrowRight,
  FaCheckCircle,
  FaClock,
  FaHeart,
  FaWhatsapp,
  FaMapMarkerAlt,
  FaChevronDown,
} from 'react-icons/fa';

// ─── CONFIG ────────────────────────────────────────────────────────────────────
const WHATSAPP_NUMBER = '919137805122'; 

// ─── HERO CAROUSEL IMAGES ──────────────────────────────────────────────────────
const HERO_IMAGES = [
  { url: 'https://images.pexels.com/photos/169192/pexels-photo-169192.jpeg',    caption: 'Dream Weddings'        },
  { url: 'https://images.pexels.com/photos/1857157/pexels-photo-1857157.jpeg',  caption: 'Birthday Magic'        },
  { url: 'https://images.pexels.com/photos/35042249/pexels-photo-35042249.jpeg',caption: 'Corporate Excellence'  },
  { url: 'https://images.pexels.com/photos/1763068/pexels-photo-1763068.jpeg',  caption: 'Live Entertainment'    },
];

// Quick suggestion tags for the glass console
const QUICK_TAGS = ['Weddings', 'Corporate', 'Birthdays', 'Prom Night'];

// ─── PLANNER DATA ──────────────────────────────────────────────────────────────
const EVENT_TYPES = [
  { value: 'Wedding',             emoji: '💍' },
  { value: 'Birthday Party',      emoji: '🎂' },
  { value: 'Corporate Event',     emoji: '💼' },
  { value: 'Engagement',          emoji: '💝' },
  { value: 'College / Prom Night',emoji: '🎓' },
  { value: 'Anniversary',         emoji: '🥂' },
  { value: 'Baby Shower',         emoji: '👶' },
  { value: 'Other',               emoji: '✨' },
];

const BUDGET_RANGES = [
  { value: '50000',   label: 'Under ₹50,000',       min: 25000,  max: 50000   },
  { value: '100000',  label: '₹50K – ₹1 Lakh',      min: 50000,  max: 100000  },
  { value: '250000',  label: '₹1L – ₹2.5 Lakh',     min: 100000, max: 250000  },
  { value: '500000',  label: '₹2.5L – ₹5 Lakh',     min: 250000, max: 500000  },
  { value: '1000000', label: '₹5L – ₹10 Lakh',      min: 500000, max: 1000000 },
  { value: '1500000', label: '₹10 Lakh+',           min: 1000000,max: 1500000 },
];

const CITIES = [
  'Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Goa', 'Jaipur', 'Udaipur', 'Other'
];

const ALLOCATIONS = {
  'Wedding': [
    { label: 'Venue',           pct: 30, icon: '🏛️', color: '#0B71B9', route: '/event-venues'        },
    { label: 'Catering',        pct: 28, icon: '🍽️', color: '#f97316', route: '/vendors/caterers'    },
    { label: 'Decoration',      pct: 18, icon: '🌸', color: '#ec4899', route: '/vendors/decorators'  },
    { label: 'Photography',     pct: 12, icon: '📸', color: '#8b5cf6', route: '/vendors/photographer' },
    { label: 'Makeup & Beauty', pct: 7,  icon: '💄', color: '#f43f5e', route: '/makeup-artist'       },
    { label: 'Miscellaneous',   pct: 5,  icon: '✨', color: '#9ca3af', route: null                   },
  ],
  'Birthday Party': [
    { label: 'Venue',         pct: 30, icon: '🏠', color: '#0B71B9', route: '/event-venues'      },
    { label: 'Catering',      pct: 25, icon: '🎂', color: '#f97316', route: '/vendors/caterers'  },
    { label: 'Decoration',    pct: 22, icon: '🎈', color: '#ec4899', route: '/vendors/decorators'},
    { label: 'Entertainment', pct: 15, icon: '🎭', color: '#eab308', route: '/artists'           },
    { label: 'Miscellaneous', pct: 8,  icon: '✨', color: '#9ca3af', route: null                 },
  ],
  'Corporate Event': [
    { label: 'Venue',         pct: 38, icon: '🏢', color: '#0B71B9', route: '/event-venues'      },
    { label: 'Catering',      pct: 25, icon: '☕', color: '#f97316', route: '/vendors/caterers'  },
    { label: 'AV & Tech',     pct: 20, icon: '🎙️', color: '#6366f1', route: '/stage-and-sound'   },
    { label: 'Decoration',    pct: 12, icon: '🌿', color: '#22c55e', route: '/vendors/decorators'},
    { label: 'Miscellaneous', pct: 5,  icon: '✨', color: '#9ca3af', route: null                 },
  ],
  '_default': [
    { label: 'Venue',         pct: 35, icon: '🏛️', color: '#0B71B9', route: '/event-venues'      },
    { label: 'Catering',      pct: 28, icon: '🍽️', color: '#f97316', route: '/vendors/caterers'  },
    { label: 'Decoration',    pct: 17, icon: '🌸', color: '#ec4899', route: '/vendors/decorators'},
    { label: 'Entertainment', pct: 12, icon: '🎵', color: '#8b5cf6', route: '/artists'           },
    { label: 'Miscellaneous', pct: 8,  icon: '✨', color: '#9ca3af', route: null                 },
  ],
};

const TIMELINES = {
  'Wedding': [
    { when: '6 months before', task: 'Book venue & lock the date'               },
    { when: '4 months before', task: 'Finalize catering, decor & photography'  },
    { when: '2 months before', task: 'Book makeup artist, DJ & entertainment'  },
    { when: '1 month before',  task: 'Send invites & confirm all vendors'       },
    { when: 'Event week',      task: 'Venue walkthrough & final briefing'       },
  ],
  '_default': [
    { when: '3 months before', task: 'Book venue & confirm the date'    },
    { when: '2 months before', task: 'Finalise vendors & catering menu' },
    { when: '1 month before',  task: 'Send invites & lock decor theme'  },
    { when: '1 week before',   task: 'Confirm all bookings & logistics' },
  ],
};

// ─── HELPERS ───────────────────────────────────────────────────────────────────
const fmt = (n) => {
  if (!n) return '₹0';
  if (n >= 100000) return `₹${(n / 100000).toFixed(1).replace('.0', '')}L`;
  if (n >= 1000)   return `₹${Math.round(n / 1000)}K`;
  return `₹${n}`;
};

const midBudget = (val) => {
  const b = BUDGET_RANGES.find(x => x.value === val);
  return b ? Math.round((b.min + b.max) / 2) : 0;
};

function AllocationBar({ item, amount, animate }) {
  return (
    <div>
      <div className="flex justify-between items-center text-sm mb-1.5">
        <span className="font-medium text-gray-700">{item.icon} {item.label}</span>
        <span className="font-semibold tabular-nums" style={{ color: '#001B44' }}>
          {fmt(amount)}{' '}
          <span className="text-gray-400 font-normal text-xs">({item.pct}%)</span>
        </span>
      </div>
      <div className="h-2 rounded-full overflow-hidden bg-gray-100">
        <div
          className="h-full rounded-full"
          style={{
            width:         animate ? `${item.pct}%` : '0%',
            backgroundColor: item.color,
            transition:     'width 0.8s ease',
            transitionDelay: animate ? '150ms' : '0ms',
          }}
        />
      </div>
    </div>
  );
}

// ─── MAIN EXPORT ───────────────────────────────────────────────────────────────
export default function HeroPlanner() {
  const navigate = useNavigate();
  const [form,   setForm]   = useState({ eventType: '', budget: '', city: '' });
  // FIXED: Added email and eventDate to the state to fulfill WhatsApp message payload requirements
  const [lead,   setLead]   = useState({ name: '', phone: '', email: '', eventDate: '' });
  const [errors, setErrors] = useState({});
  const [step,   setStep]   = useState('form');  // 'form' | 'plan'
  const [bars,   setBars]   = useState(false);
  const [bgIdx,  setBgIdx]  = useState(0);
  const [loaded, setLoaded] = useState({});
  
  const planRef = useRef(null);
  const timer = useRef(null);

  // Background Auto-Slider
  useEffect(() => {
    timer.current = setInterval(() => {
      setBgIdx((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 5000);
    return () => clearInterval(timer.current);
  }, []);

  const allocation  = ALLOCATIONS[form.eventType] || ALLOCATIONS['_default'];
  const timeline    = TIMELINES[form.eventType]   || TIMELINES['_default'];
  const bMid        = midBudget(form.budget);
  const budgetLabel = BUDGET_RANGES.find(b => b.value === form.budget)?.label || '';

  const setF = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })); };
  const setL = (k, v) => { setLead(l => ({ ...l, [k]: v })); setErrors(e => ({ ...e, [k]: '' })); };

  const handleQuickTag = (tag) => {
    const match = EVENT_TYPES.find(e => e.value.includes(tag) || tag.includes(e.value.split(' ')[0]));
    if (match) setF('eventType', match.value);
  };

  const validateForm = () => {
    const e = {};
    if (!form.eventType)   e.eventType = 'Select event type';
    if (!form.budget)      e.budget    = 'Select budget';
    if (!form.city)        e.city      = 'Select city';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const validateLead = () => {
    const e = {};
    if (!lead.name.trim()) e.name = 'Enter your name';
    if (!lead.phone.trim() || lead.phone.replace(/\D/g,'').length < 10) e.phone = 'Enter a valid 10-digit number';
    if (!lead.email.trim() || !/\S+@\S+\.\S+/.test(lead.email)) e.email = 'Enter a valid email';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleGetPlan = () => {
    if (!validateForm()) return;
    setStep('plan');
    setTimeout(() => setBars(true), 350);
    setTimeout(() => planRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
  };

  const handleSendPlan = () => {
    if (!validateLead()) return;
    // FIXED: Exact string formatting requested for WhatsApp payload
    const msg = 
      `event_type: ${form.eventType}\n` +
      `event_location: Not yet decided\n` +
      `event_date: ${lead.eventDate || 'Not yet decided'}\n` +
      `full_name: ${lead.name}\n` +
      `phone_number: ${lead.phone}\n` +
      `email: ${lead.email}\n` +
      `city: ${form.city}`;

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  // Crisp Solid White/Dark Inputs for the Glass Console
  const glassInputCls = (err) =>
    `w-full rounded-xl px-4 py-3.5 text-sm font-medium text-[#001B44] dark:text-[#e2e8f0] bg-white dark:bg-[#1e293b] appearance-none shadow-sm ` +
    `border-2 ${err ? 'border-red-400' : 'border-transparent'} ` +
    `focus:outline-none focus:border-[#C9A84C] focus:ring-0 transition-all duration-300`;

  return (
    <>
      {/* ════════════════════════════════════════════════════════════════
          IMMERSIVE FULL-VIEWPORT HERO (Cinematic Glassmorphism)
      ════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full min-h-[90vh] flex flex-col justify-center items-center pt-20 pb-16 overflow-hidden bg-[#001B44]">
        
        {/* Absolute Background Image Carousel */}
        <div className="absolute inset-0 z-0">
          {HERO_IMAGES.map((img, i) => (
            <img
              key={i}
              src={img.url}
              alt={img.caption}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
                i === bgIdx ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
              }`}
              onLoad={() => setLoaded(p => ({ ...p, [i]: true }))}
              loading={i === 0 ? 'eager' : 'lazy'}
            />
          ))}
          {/* Dark Cinematic Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#001B44]/80 via-black/50 to-[#001B44]/90" />
        </div>

        {/* Foreground Content */}
        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center mt-8">
          
          {/* Accent Gold Badge */}
          <div className="mb-6 animate-fade-in-up">
            <span className="inline-flex items-center gap-1.5 rounded-full text-white text-[10px] sm:text-xs font-bold px-4 py-1.5 border border-[#C9A84C]/50 bg-[#C9A84C]/20 backdrop-blur-md uppercase tracking-widest shadow-lg">
              ✨ Stress-Free Event Planning
            </span>
          </div>

          {/* Massive Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-white mb-6 leading-tight drop-shadow-2xl animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            Where every celebration finds its <span className="text-[#C9A84C]">perfect place</span>
          </h1>
          
          <p className="text-sm sm:text-lg text-white/80 max-w-2xl mx-auto mb-10 font-sans leading-relaxed drop-shadow-md animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            From budget to booking, everything in one platform. Search top venues, vendors, and personalized packages instantly.
          </p>

          {/* ── GLASSMORPHISM PLANNING CONSOLE ── */}
          <div className="w-full max-w-5xl mx-auto bg-white/10 dark:bg-black/20 backdrop-blur-xl border border-white/20 dark:border-white/10 p-4 sm:p-6 rounded-2xl sm:rounded-[32px] shadow-[0_8px_32px_rgba(0,0,0,0.4)] animate-fade-in-up" style={{ animationDelay: '300ms' }}>
            
            <div className="flex flex-col md:flex-row gap-3 sm:gap-4 items-stretch">
              
              {/* Event Type Select */}
              <div className="flex-1 relative">
                <select
                  value={form.eventType}
                  onChange={e => setF('eventType', e.target.value)}
                  className={`${glassInputCls(errors.eventType)} pr-12 cursor-pointer truncate`}
                >
                  <option value="" disabled className="bg-white dark:bg-[#1e293b] text-[#001B44] dark:text-[#e2e8f0]">Select Event Type...</option>
                  {EVENT_TYPES.map(et => (
                    <option key={et.value} value={et.value} className="bg-white dark:bg-[#1e293b] text-[#001B44] dark:text-[#e2e8f0]">
                      {et.emoji} {et.value}
                    </option>
                  ))}
                </select>
                <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#0B71B9]" />
              </div>

              {/* Budget Select */}
              <div className="flex-1 relative">
                <select
                  value={form.budget}
                  onChange={e => setF('budget', e.target.value)}
                  className={`${glassInputCls(errors.budget)} pr-12 cursor-pointer truncate`}
                >
                  <option value="" disabled className="bg-white dark:bg-[#1e293b] text-[#001B44] dark:text-[#e2e8f0]">Select Budget Range...</option>
                  {BUDGET_RANGES.map(b => (
                    <option key={b.value} value={b.value} className="bg-white dark:bg-[#1e293b] text-[#001B44] dark:text-[#e2e8f0]">{b.label}</option>
                  ))}
                </select>
                <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#0B71B9]" />
              </div>

              {/* FIXED: City Select (Now behaves exactly like the other two fields) */}
              <div className="flex-1 relative">
                <select
                  value={form.city}
                  onChange={e => setF('city', e.target.value)}
                  className={`${glassInputCls(errors.city)} pl-10 pr-12 cursor-pointer truncate`}
                >
                  <option value="" disabled className="bg-white dark:bg-[#1e293b] text-[#001B44] dark:text-[#e2e8f0]">Select City...</option>
                  {CITIES.map(c => (
                    <option key={c} value={c} className="bg-white dark:bg-[#1e293b] text-[#001B44] dark:text-[#e2e8f0]">{c}</option>
                  ))}
                </select>
                <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#0B71B9]" />
                <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#0B71B9]" />
              </div>

              {/* Action Button */}
              <button
                onClick={handleGetPlan}
                className="md:w-auto w-full flex items-center justify-center gap-2 font-bold text-[#001B44] bg-[#C9A84C] hover:bg-white rounded-xl px-8 py-3.5 transition-all duration-300 hover:scale-[1.02] shadow-lg"
              >
                Explore <FaArrowRight />
              </button>

            </div>

            {/* Quick Tags Line */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 sm:gap-3 mt-4 sm:mt-5 px-2">
              <span className="text-white/60 text-xs uppercase tracking-wider font-semibold mr-2 hidden sm:block">Popular:</span>
              {QUICK_TAGS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => handleQuickTag(tag)}
                  className="bg-white/10 hover:bg-white/30 border border-white/10 text-white text-[11px] sm:text-xs px-3 sm:px-4 py-1.5 rounded-lg backdrop-blur-md transition-colors duration-200"
                >
                  {tag}
                </button>
              ))}
            </div>

          </div>

        </div>

      </section>

      {/* ════════════════════════════════════════════════════════════════
          SMART PLAN OUTPUT — slides in below hero after submit
      ════════════════════════════════════════════════════════════════ */}
      {step === 'plan' && (
        <section
          ref={planRef}
          className="bg-[#f8fafc] dark:bg-[#0f172a] py-16 sm:py-24 border-t-4 border-[#C9A84C]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

            {/* Plan header */}
            <div className="text-center mb-12">
              <span className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold mb-5 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                <FaCheckCircle /> Your smart plan is ready!
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold mb-3 text-[#001B44] dark:text-[#e2e8f0]">
                {form.eventType} Plan · {form.city}
              </h2>
              <p className="text-base text-gray-500 dark:text-gray-400">
                Budget: {budgetLabel} · Personalised recommendations below
              </p>
              <button
                onClick={() => {
                  setStep('form');
                  setBars(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="mt-4 text-sm underline underline-offset-4 hover:opacity-70 text-[#0B71B9] font-medium"
              >
                ← Edit my details
              </button>
            </div>

            {/* Two output cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">

              {/* Budget Breakdown */}
              <div className="bg-white dark:bg-[#1e293b] rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-[#334155]">
                <h3 className="font-serif font-bold text-xl mb-6 flex items-center gap-3 text-[#001B44] dark:text-[#e2e8f0]">
                  💰 Budget Breakdown
                </h3>
                <div className="space-y-5">
                  {allocation.map(item => (
                    <AllocationBar
                      key={item.label}
                      item={item}
                      amount={Math.round((bMid * item.pct) / 100)}
                      animate={bars}
                    />
                  ))}
                </div>
                <p className="text-xs mt-6 text-gray-400 dark:text-gray-500 italic">
                  * Estimates based on your budget range. Actual costs may vary by vendor.
                </p>
              </div>

              {/* Timeline */}
              <div className="bg-white dark:bg-[#1e293b] rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-[#334155]">
                <h3 className="font-serif font-bold text-xl mb-6 flex items-center gap-3 text-[#001B44] dark:text-[#e2e8f0]">
                  <FaClock className="text-[#0B71B9]" /> Planning Timeline
                </h3>

                {timeline.map((item, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="flex flex-col items-center flex-shrink-0">
                      <div className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center bg-[#0B71B9] shadow-md">
                        {i + 1}
                      </div>
                      {i < timeline.length - 1 && (
                        <div className="w-px flex-1 my-2 bg-[#0B71B9]/20" />
                      )}
                    </div>
                    <div className="pb-4">
                      <p className="text-sm font-bold text-[#0B71B9] uppercase tracking-wide mb-1">{item.when}</p>
                      <p className="text-base text-gray-600 dark:text-gray-300">{item.task}</p>
                    </div>
                  </div>
                ))}

                {/* Quick vendor links */}
                <div className="mt-6 pt-5 border-t border-gray-100 dark:border-[#334155]">
                  <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-4">
                    Explore vendors for your event
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {allocation.filter(a => a.route).slice(0, 4).map(item => (
                      <a
                        key={item.label}
                        href={item.route}
                        className="text-xs font-bold px-4 py-2 rounded-lg hover:opacity-80 transition-opacity bg-[#eff6ff] dark:bg-[#0B71B9]/10 text-[#0B71B9] border border-[#bfdbfe] dark:border-[#0B71B9]/30 flex items-center gap-2"
                      >
                        {item.icon} {item.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Lead Capture — dark card at bottom */}
            <div className="rounded-3xl p-8 sm:p-12 text-center shadow-xl bg-gradient-to-br from-[#001B44] to-[#002d6e] border border-[#001B44]/50">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-5 bg-[#0B71B9]/30 shadow-inner">
                <FaHeart className="text-[#38bdf8] text-2xl" />
              </div>

              <h3 className="text-white font-serif font-bold text-2xl sm:text-3xl mb-3">
                Get Your Full Plan on WhatsApp — Free
              </h3>
              <p className="text-base mb-8 text-white/60 max-w-2xl mx-auto">
                Our team shares verified vendor contacts, live availability & an accurate
                quote within 2 hours.
              </p>

              {/* FIXED: Upgraded layout grid to support the extra fields necessary for WhatsApp message */}
              <div className="flex flex-col gap-4 max-w-3xl mx-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Your name"
                    value={lead.name}
                    onChange={e => setL('name', e.target.value)}
                    className="w-full rounded-xl px-5 py-4 text-sm text-[#001B44] placeholder-gray-500 bg-white border-2 border-transparent focus:border-[#C9A84C] focus:outline-none transition-all shadow-sm"
                  />
                  <input
                    type="tel"
                    placeholder="WhatsApp number"
                    value={lead.phone}
                    onChange={e => setL('phone', e.target.value)}
                    className="w-full rounded-xl px-5 py-4 text-sm text-[#001B44] placeholder-gray-500 bg-white border-2 border-transparent focus:border-[#C9A84C] focus:outline-none transition-all shadow-sm"
                  />
                  <input
                    type="email"
                    placeholder="Email address"
                    value={lead.email}
                    onChange={e => setL('email', e.target.value)}
                    className="w-full rounded-xl px-5 py-4 text-sm text-[#001B44] placeholder-gray-500 bg-white border-2 border-transparent focus:border-[#C9A84C] focus:outline-none transition-all shadow-sm"
                  />
                  <input
                    type="text"
                    placeholder="Event Date (e.g. 1-2 Dec)"
                    value={lead.eventDate}
                    onChange={e => setL('eventDate', e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSendPlan()}
                    className="w-full rounded-xl px-5 py-4 text-sm text-[#001B44] placeholder-gray-500 bg-white border-2 border-transparent focus:border-[#C9A84C] focus:outline-none transition-all shadow-sm"
                  />
                </div>
                
                <button
                  onClick={handleSendPlan}
                  className="w-full sm:w-auto mx-auto mt-2 flex items-center justify-center gap-2 font-bold text-white rounded-xl px-12 py-4 text-sm whitespace-nowrap hover:bg-green-600 transition-colors bg-[#22c55e] shadow-md"
                >
                  <FaWhatsapp className="text-xl" />
                  Send My Plan
                </button>
              </div>

              {(Object.keys(errors).length > 0) && (
                <p className="text-red-400 text-sm mt-5 font-medium">⚠ Please fill in all required fields correctly.</p>
              )}

              <p className="text-xs mt-8 text-white/40 uppercase tracking-widest font-semibold">
                🔒 We never share your details. No spam, ever.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Required CSS Animations */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out forwards;
          opacity: 0;
        }
      `}</style>
    </>
  );
}