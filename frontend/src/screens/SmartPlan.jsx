// PATH: client/src/pages/SmartPlan.jsx
// Phase 3 — NEW FILE. Zero backend changes. Zero existing files modified.
//
// Two modes:
//   Mode A — /smart-plan              → shows 3-field form, sets URL params on submit
//   Mode B — /smart-plan?type=Wedding&budget=250000&city=Nagpur
//             → shows full plan: budget breakdown, timeline, vendor links, lead capture
//
// Shareable: after generating a plan, the Share button copies the URL so anyone
// can visit it and see the exact same plan without filling the form again.
//
// Lead capture → openWhatsAppChat() from existing whatsappHelper.jsx — no new backend.

import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  FaArrowLeft,
  FaShareAlt,
  FaCheck,
  FaCheckCircle,
  FaClock,
  FaHeart,
  FaWhatsapp,
  FaMapMarkerAlt,
  FaChevronDown,
} from 'react-icons/fa';
import { openWhatsAppChat } from '../utils/whatsappHelper';

// ─── STATIC DATA ───────────────────────────────────────────────────────────────
// Same data as HeroPlanner — duplicated to avoid import coupling.
// Tip: move to client/src/utils/eventPlannerData.js later to share across components.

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
  { value: '50000',   label: 'Under ₹50,000',      min: 25000,   max: 50000   },
  { value: '100000',  label: '₹50K – ₹1 Lakh',     min: 50000,   max: 100000  },
  { value: '250000',  label: '₹1L – ₹2.5 Lakh',    min: 100000,  max: 250000  },
  { value: '500000',  label: '₹2.5L – ₹5 Lakh',    min: 250000,  max: 500000  },
  { value: '1000000', label: '₹5L – ₹10 Lakh',     min: 500000,  max: 1000000 },
  { value: '1500000', label: '₹10 Lakh+',           min: 1000000, max: 1500000 },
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
  'Engagement': [
    { label: 'Venue',           pct: 32, icon: '🏛️', color: '#0B71B9', route: '/event-venues'        },
    { label: 'Catering',        pct: 25, icon: '🍽️', color: '#f97316', route: '/vendors/caterers'    },
    { label: 'Decoration',      pct: 22, icon: '💐', color: '#ec4899', route: '/vendors/decorators'  },
    { label: 'Photography',     pct: 14, icon: '📸', color: '#8b5cf6', route: '/vendors/photographer' },
    { label: 'Miscellaneous',   pct: 7,  icon: '✨', color: '#9ca3af', route: null                   },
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
    { when: '6 months before', task: 'Book venue & lock the date'              },
    { when: '4 months before', task: 'Finalize catering, decor & photography' },
    { when: '2 months before', task: 'Book makeup artist, DJ & entertainment' },
    { when: '1 month before',  task: 'Send invites & confirm all vendors'      },
    { when: 'Event week',      task: 'Venue walkthrough & final briefing'      },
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

// ─── SHARED FIELD STYLES ───────────────────────────────────────────────────────
const lightField = (err) =>
  `w-full rounded-xl px-4 py-3 text-sm text-[#001B44] bg-white appearance-none ` +
  `border ${err ? 'border-red-400' : 'border-gray-200'} ` +
  `focus:outline-none focus:border-[#0B71B9] focus:ring-1 focus:ring-[#0B71B9] transition-colors`;

const darkField = (err) =>
  `flex-1 rounded-xl px-4 py-3 text-sm text-white placeholder-white/40 ` +
  `bg-white/10 border ${err ? 'border-red-400' : 'border-white/20'} ` +
  `focus:outline-none focus:border-[#0B71B9] focus:ring-1 focus:ring-[#0B71B9] transition-colors`;

// ─── BUDGET BAR ────────────────────────────────────────────────────────────────
function AllocationBar({ item, amount, animate }) {
  return (
    <div>
      <div className="flex justify-between items-center text-sm mb-1.5">
        <span className="font-medium text-gray-700 flex items-center gap-1.5">
          <span>{item.icon}</span>
          {item.route ? (
            <Link
              to={item.route}
              onClick={() => window.scrollTo(0, 0)}
              className="hover:underline underline-offset-2 transition-colors"
              style={{ color: '#0B71B9' }}
            >
              {item.label}
            </Link>
          ) : (
            <span>{item.label}</span>
          )}
        </span>
        <span className="font-bold tabular-nums" style={{ color: '#001B44' }}>
          {fmt(amount)}{' '}
          <span className="text-xs font-normal text-gray-400">({item.pct}%)</span>
        </span>
      </div>
      <div className="h-2 rounded-full overflow-hidden bg-gray-100">
        <div
          className="h-full rounded-full"
          style={{
            width:           animate ? `${item.pct}%` : '0%',
            backgroundColor: item.color,
            transition:      'width 0.85s ease',
            transitionDelay: animate ? '150ms' : '0ms',
          }}
        />
      </div>
    </div>
  );
}

// ─── MODE A: Mini planner form (no URL params) ─────────────────────────────────
function MiniPlannerForm({ onSubmit }) {
  const [form,   setForm]   = useState({ eventType: '', budget: '', city: '' });
  const [errors, setErrors] = useState({});

  const setF = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })); };

  const submit = () => {
    const e = {};
    if (!form.eventType)   e.eventType = 'Please select an event type';
    if (!form.budget)      e.budget    = 'Please select a budget';
    if (!form.city.trim()) e.city      = 'Please enter your city';
    setErrors(e);
    if (!Object.keys(e).length) onSubmit(form);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16" style={{ background: '#f0f4f8' }}>
      <div className="max-w-md w-full">

        <div className="text-center mb-8">
          <span className="text-4xl block mb-4">🗓️</span>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2" style={{ color: '#001B44' }}>
            Generate Your Event Plan
          </h1>
          <p className="text-sm text-gray-500">
            Fill in 3 details and get a personalised plan instantly — free.
          </p>
        </div>

        <div
          className="bg-white rounded-2xl p-6"
          style={{ border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(0,0,0,0.07)' }}
        >
          <div className="space-y-4 mb-5">

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-1.5">
                Event Type
              </label>
              <div className="relative">
                <select value={form.eventType} onChange={e => setF('eventType', e.target.value)} className={lightField(errors.eventType)}>
                  <option value="" disabled>Choose event type</option>
                  {EVENT_TYPES.map(et => <option key={et.value} value={et.value}>{et.emoji} {et.value}</option>)}
                </select>
                <FaChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" style={{ fontSize: 10 }} />
              </div>
              {errors.eventType && <p className="text-red-500 text-xs mt-1">⚠ {errors.eventType}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-1.5">
                Budget
              </label>
              <div className="relative">
                <select value={form.budget} onChange={e => setF('budget', e.target.value)} className={lightField(errors.budget)}>
                  <option value="" disabled>Select budget range</option>
                  {BUDGET_RANGES.map(b => <option key={b.value} value={b.value}>{b.label}</option>)}
                </select>
                <FaChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" style={{ fontSize: 10 }} />
              </div>
              {errors.budget && <p className="text-red-500 text-xs mt-1">⚠ {errors.budget}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-1.5">
                City
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. Nagpur, Pune, Mumbai"
                  value={form.city}
                  onChange={e => setF('city', e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && submit()}
                  className={`${lightField(errors.city)} pl-9`}
                />
                <FaMapMarkerAlt className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" style={{ fontSize: 13 }} />
              </div>
              {errors.city && <p className="text-red-500 text-xs mt-1">⚠ {errors.city}</p>}
            </div>
          </div>

          <button
            onClick={submit}
            className="w-full flex items-center justify-center gap-2 font-bold text-white rounded-xl py-3.5 text-sm transition-all hover:opacity-90 hover:-translate-y-0.5"
            style={{ background: 'linear-gradient(90deg,#0B71B9,#1a91e8)', boxShadow: '0 4px 18px rgba(11,113,185,0.35)' }}
          >
            Generate My Plan →
          </button>

          <p className="text-center text-xs text-gray-400 mt-3">
            No account needed · 100% free · 30 seconds
          </p>
        </div>

        <div className="text-center mt-5">
          <Link to="/" className="text-xs text-gray-400 hover:text-gray-600 underline underline-offset-2 transition-colors">
            ← Back to homepage
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── MODE B: Full plan view (URL params present) ───────────────────────────────
function FullPlanView({ eventType, budget, city, allocation, timeline, bMid, budgetLabel, eventEmoji }) {
  const navigate = useNavigate();
  const [lead,   setLead]   = useState({ name: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [bars,   setBars]   = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setBars(true), 380);
    window.scrollTo(0, 0);
    return () => clearTimeout(t);
  }, []);

  const setL = (k, v) => { setLead(l => ({ ...l, [k]: v })); setErrors(e => ({ ...e, [k]: '' })); };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt('Copy this shareable plan link:', window.location.href);
    }
  };

  const handleSend = () => {
    const e = {};
    if (!lead.name.trim())                                               e.name  = 'Enter your name';
    if (!lead.phone.trim() || lead.phone.replace(/\D/g,'').length < 10) e.phone = 'Enter a valid 10-digit number';
    setErrors(e);
    if (Object.keys(e).length) return;
    const msg =
      `Hi DreamVentz! 👋\n\n` +
      `I built my event plan on your platform:\n` +
      `• Event: ${eventType}\n• Budget: ${budgetLabel}\n• City: ${city}\n\n` +
      `My name is ${lead.name} and my WhatsApp number is ${lead.phone}.\n\n` +
      `Please share vendor recommendations & live availability. Thank you!`;
    openWhatsAppChat(msg);
  };

  return (
    <div className="min-h-screen" style={{ background: '#f0f4f8' }}>

      {/* ── Dark header ─────────────────────────────────────────── */}
      <div className="py-10 sm:py-14" style={{ background: 'linear-gradient(135deg,#001B44 0%,#002d6e 100%)' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Back + Share row */}
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-sm font-semibold hover:opacity-70 transition-opacity"
              style={{ color: 'rgba(255,255,255,0.65)' }}
            >
              <FaArrowLeft style={{ fontSize: 11 }} /> Back to Home
            </button>

            <button
              onClick={handleShare}
              className="flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl transition-all hover:opacity-90"
              style={{
                background: copied ? 'rgba(34,197,94,0.2)'          : 'rgba(255,255,255,0.1)',
                color:      copied ? '#4ade80'                       : 'rgba(255,255,255,0.75)',
                border:     copied ? '1px solid rgba(34,197,94,0.3)' : '1px solid rgba(255,255,255,0.15)',
              }}
            >
              {copied
                ? <><FaCheck style={{ fontSize: 10 }} /> Link Copied!</>
                : <><FaShareAlt style={{ fontSize: 10 }} /> Share This Plan</>
              }
            </button>
          </div>

          {/* Plan identity */}
          <div className="text-center">
            <span
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold mb-5"
              style={{ background: 'rgba(34,197,94,0.15)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.25)' }}
            >
              <FaCheckCircle style={{ fontSize: 11 }} /> Your Smart Event Plan is Ready
            </span>

            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-5">
              {eventEmoji} {eventType} Plan
            </h1>

            <div className="flex flex-wrap justify-center gap-2">
              {[`📍 ${city}`, `💰 ${budgetLabel}`].map(label => (
                <span
                  key={label}
                  className="text-xs font-semibold px-3 py-1.5 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.8)' }}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Plan body ──────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">

        {/* Budget + Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          <div className="bg-white rounded-2xl p-6" style={{ border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <h2 className="font-bold text-lg mb-5 flex items-center gap-2" style={{ color: '#001B44' }}>
              💰 Budget Breakdown
            </h2>
            <div className="space-y-4">
              {allocation.map(item => (
                <AllocationBar key={item.label} item={item} amount={Math.round((bMid * item.pct) / 100)} animate={bars} />
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-4">* Estimates based on budget range. Actual costs vary by vendor.</p>
          </div>

          <div className="bg-white rounded-2xl p-6" style={{ border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <h2 className="font-bold text-lg mb-5 flex items-center gap-2" style={{ color: '#001B44' }}>
              <FaClock style={{ color: '#0B71B9' }} /> Planning Timeline
            </h2>
            {timeline.map((item, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center flex-shrink-0">
                  <div className="w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center" style={{ background: '#0B71B9' }}>
                    {i + 1}
                  </div>
                  {i < timeline.length - 1 && <div className="w-px flex-1 my-1" style={{ background: '#0B71B9', opacity: 0.15 }} />}
                </div>
                <div className="pb-3">
                  <p className="text-xs font-bold" style={{ color: '#0B71B9' }}>{item.when}</p>
                  <p className="text-sm text-gray-600">{item.task}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Vendor quick links */}
        <div className="bg-white rounded-2xl p-6" style={{ border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          <h2 className="font-bold text-lg mb-1" style={{ color: '#001B44' }}>
            🔍 Suggested Vendors for Your {eventType}
          </h2>
          <p className="text-sm text-gray-500 mb-5">
            Browse verified vendors{city ? ` in ${city}` : ''} for each service.
          </p>
          <div className="flex flex-wrap gap-2.5">
            {allocation.filter(a => a.route).map(item => (
              <Link
                key={item.label}
                to={item.route}
                onClick={() => window.scrollTo(0, 0)}
                className="flex items-center gap-2 font-semibold text-sm px-4 py-2.5 rounded-xl transition-all hover:-translate-y-0.5 hover:shadow-md"
                style={{ background: '#eff6ff', color: '#0B71B9', border: '1px solid #bfdbfe' }}
              >
                {item.icon} {item.label}
              </Link>
            ))}
            <Link
              to="/vendors"
              onClick={() => window.scrollTo(0, 0)}
              className="flex items-center gap-2 font-semibold text-sm px-4 py-2.5 rounded-xl text-white transition-all hover:-translate-y-0.5 hover:shadow-md"
              style={{ background: '#001B44' }}
            >
              Browse All Vendors →
            </Link>
          </div>
        </div>

        {/* Lead capture */}
        <div className="rounded-2xl p-6 sm:p-10 text-center" style={{ background: 'linear-gradient(135deg,#001B44 0%,#002d6e 100%)' }}>
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-4" style={{ background: 'rgba(11,113,185,0.3)' }}>
            <FaHeart style={{ color: '#38bdf8', fontSize: 18 }} />
          </div>

          <h2 className="text-white font-bold text-xl sm:text-2xl mb-2">
            Get Expert Help with This Plan — Free
          </h2>
          <p className="text-sm mb-7" style={{ color: 'rgba(255,255,255,0.55)' }}>
            Share your plan with our team. We'll send verified vendor contacts,
            live availability &amp; accurate quotes within 2 hours.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
            <input type="text" placeholder="Your name" value={lead.name} onChange={e => setL('name', e.target.value)} className={darkField(errors.name)} />
            <input type="tel"  placeholder="WhatsApp number" value={lead.phone} onChange={e => setL('phone', e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} className={darkField(errors.phone)} />
            <button
              onClick={handleSend}
              className="flex items-center justify-center gap-2 font-bold text-white rounded-xl px-6 py-3 text-sm whitespace-nowrap hover:opacity-90 transition-opacity flex-shrink-0"
              style={{ background: '#22c55e' }}
            >
              <FaWhatsapp style={{ fontSize: 18 }} /> Send My Plan
            </button>
          </div>

          {(errors.name || errors.phone) && (
            <p className="text-red-400 text-xs mt-3">⚠ {errors.name || errors.phone}</p>
          )}
          <p className="text-xs mt-5" style={{ color: 'rgba(255,255,255,0.25)' }}>
            🔒 We never share your details. No spam, ever.
          </p>
        </div>

        {/* Re-plan */}
        <div className="text-center pb-6">
          <button
            onClick={() => navigate('/')}
            className="text-sm font-semibold underline underline-offset-2 hover:opacity-70 transition-opacity"
            style={{ color: '#0B71B9' }}
          >
            ← Plan a different event
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── ROOT COMPONENT ────────────────────────────────────────────────────────────
export default function SmartPlan() {
  const [searchParams, setSearchParams] = useSearchParams();

  const eventType = searchParams.get('type')   || '';
  const budget    = searchParams.get('budget') || '';
  const city      = searchParams.get('city')   || '';
  const hasPlan   = !!(eventType && budget && city);

  const allocation  = ALLOCATIONS[eventType] || ALLOCATIONS['_default'];
  const timeline    = TIMELINES[eventType]   || TIMELINES['_default'];
  const bMid        = midBudget(budget);
  const budgetLabel = BUDGET_RANGES.find(b => b.value === budget)?.label || budget;
  const eventEmoji  = EVENT_TYPES.find(e => e.value === eventType)?.emoji || '📋';

  if (!hasPlan) {
    return (
      <MiniPlannerForm
        onSubmit={(form) =>
          setSearchParams({ type: form.eventType, budget: form.budget, city: form.city })
        }
      />
    );
  }

  return (
    <FullPlanView
      eventType={eventType}
      budget={budget}
      city={city}
      allocation={allocation}
      timeline={timeline}
      bMid={bMid}
      budgetLabel={budgetLabel}
      eventEmoji={eventEmoji}
    />
  );
}