// PATH: client/src/component/home/HomePricingCards.jsx
// Phase 2 — NEW FILE. No backend changes. No existing file modified.
// Maps to existing routes from pricingplans.jsx — no duplicate logic.
// Premium CTA uses existing openWhatsAppChat from whatsappHelper.

import React from 'react';
import { FaCheckCircle, FaArrowRight, FaWhatsapp } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { openWhatsAppChat } from '../../utils/whatsappHelper';

// ─── PLAN DATA ─────────────────────────────────────────────────────────────────
// Routes map to existing pages from pricingplans.jsx — no duplication
const PLANS = [
  {
    id:      'starter',
    emoji:   '🌱',
    name:    'Starter',
    price:   '₹999',
    period:  'per event',
    tagline: 'Perfect for small & DIY events',
    badge:   null,
    highlighted: false,
    features: [
      'Instant event plan generator',
      'Budget breakdown & tracker',
      'Event checklist & timeline',
      'Vendor directory access',
      'Email support',
    ],
    cta:     'Get Started',
    action:  'route',
    route:   '/pricing-plans',   // → PreDesignedPackages (existing)
  },
  {
    id:      'pro',
    emoji:   '⭐',
    name:    'Pro',
    price:   '₹4,999',
    period:  'per event',
    tagline: 'Best for weddings & corporates',
    badge:   'Most Popular',
    highlighted: true,           // dark card, elevated
    features: [
      'Everything in Starter',
      'Vendor matching & quotes',
      'Dedicated coordinator (1 month)',
      'Priority vendor booking',
      'Budget tracking dashboard',
      'WhatsApp priority support',
    ],
    cta:     'Get Started',
    action:  'route',
    route:   '/customize-package', // → EnhancedCustomPackage (existing)
  },
  {
    id:      'premium',
    emoji:   '👑',
    name:    'Premium',
    price:   '₹15,000+',
    period:  'per event',
    tagline: 'Full execution, zero stress',
    badge:   'Full Service',
    highlighted: false,
    features: [
      'Everything in Pro',
      'On-day event coordinator',
      'End-to-end execution',
      'Vendor negotiation support',
      'Post-event reporting',
      'Dedicated relationship manager',
    ],
    cta:     'Talk to Us',
    action:  'whatsapp',
    whatsappMsg: "Hi! I'm interested in the Premium event planning package. Please share more details.",
  },
];

// ─── PLAN CARD ─────────────────────────────────────────────────────────────────
function PlanCard({ plan, onAction }) {
  const isHighlighted = plan.highlighted;

  return (
    <div
      className="relative flex flex-col rounded-2xl transition-all duration-300 hover:-translate-y-1"
      style={{
        background:  isHighlighted
          ? 'linear-gradient(145deg, #001B44 0%, #002d6e 100%)'
          : '#fff',
        border:      isHighlighted ? '2px solid #0B71B9' : '1px solid #e2e8f0',
        boxShadow:   isHighlighted
          ? '0 20px 48px rgba(11,113,185,0.28)'
          : '0 2px 8px rgba(0,0,0,0.05)',
        transform:   isHighlighted ? 'scale(1.04)' : 'scale(1)',
        zIndex:      isHighlighted ? 1 : 0,
      }}
    >
      {/* Badge */}
      {plan.badge && (
        <div
          className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-white text-xs font-bold px-4 py-1 rounded-full whitespace-nowrap"
          style={{ background: isHighlighted ? '#0B71B9' : '#001B44' }}
        >
          {plan.badge}
        </div>
      )}

      {/* FIXED: Standardized internal padding to breathe better (p-6 lg:p-8) */}
      <div className="p-6 lg:p-8 flex flex-col flex-1">

        {/* Plan name - FIXED: Changed mb-5 to mb-4 */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">{plan.emoji}</span>
          <h3
            className="text-xl font-bold"
            style={{ color: isHighlighted ? '#fff' : '#001B44' }}
          >
            {plan.name}
          </h3>
        </div>

        {/* Price - FIXED: Changed mb-1 to mb-2 for slightly better separation */}
        <div className="mb-2">
          <span
            className="text-4xl font-bold"
            style={{ color: isHighlighted ? '#38bdf8' : '#0B71B9' }}
          >
            {plan.price}
          </span>
          <span
            className="text-sm ml-1.5"
            style={{ color: isHighlighted ? 'rgba(255,255,255,0.45)' : '#9ca3af' }}
          >
            / {plan.period}
          </span>
        </div>

        {/* Tagline */}
        <p
          className="text-sm mb-6"
          style={{ color: isHighlighted ? 'rgba(255,255,255,0.55)' : '#6b7280' }}
        >
          {plan.tagline}
        </p>

        {/* Divider - FIXED: Changed mb-5 to mb-6 to match the top spacing */}
        <div
          className="mb-6 h-px w-full"
          style={{ background: isHighlighted ? 'rgba(255,255,255,0.1)' : '#f1f5f9' }}
        />

        {/* Feature list - FIXED: Changed space-y-3 to space-y-4 for better readability */}
        <ul className="space-y-4 mb-8 flex-1">
          {plan.features.map((f, i) => (
            <li key={i} className="flex items-start gap-3">
              <FaCheckCircle
                className="flex-shrink-0 mt-0.5"
                style={{
                  color:    isHighlighted ? '#34d399' : '#0B71B9',
                  fontSize: 14,
                }}
              />
              <span
                className="text-sm leading-snug"
                style={{ color: isHighlighted ? 'rgba(255,255,255,0.82)' : '#374151' }}
              >
                {f}
              </span>
            </li>
          ))}
        </ul>

        {/* CTA */}
        <button
          onClick={() => onAction(plan)}
          className="w-full flex items-center justify-center gap-2 font-bold py-3.5 rounded-xl text-sm transition-all duration-200 hover:opacity-90 hover:-translate-y-0.5 active:translate-y-0 mt-auto"
          style={
            isHighlighted
              ? { background: '#0B71B9', color: '#fff', boxShadow: '0 4px 14px rgba(11,113,185,0.4)' }
              : plan.action === 'whatsapp'
              ? { background: '#fff', color: '#001B44', border: '1.5px solid #e2e8f0' }
              : { background: 'transparent', color: '#0B71B9', border: '1.5px solid #0B71B9' }
          }
        >
          {plan.action === 'whatsapp' && <FaWhatsapp style={{ fontSize: 16 }} />}
          {plan.cta}
          {plan.action !== 'whatsapp' && <FaArrowRight style={{ fontSize: 12 }} />}
        </button>
      </div>
    </div>
  );
}

// ─── MAIN ──────────────────────────────────────────────────────────────────────
export default function HomePricingCards() {
  const navigate = useNavigate();

  const handleAction = (plan) => {
    if (plan.action === 'whatsapp') {
      openWhatsAppChat(plan.whatsappMsg);
    } else {
      navigate(plan.route);
      window.scrollTo(0, 0);
    }
  };

  return (
    // FIXED: Upgraded section padding to standard scale (py-16 lg:py-20)
    <section
      className="py-16 lg:py-20"
      style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header - FIXED: mb-14 -> mb-12 lg:mb-16 */}
        <div className="text-center mb-12 lg:mb-16">
          <span
            className="text-xs font-bold uppercase tracking-widest mb-4 inline-block"
            style={{ color: '#0B71B9' }}
          >
            Pricing
          </span>
          {/* FIXED: mt-2 mb-3 -> mb-4 */}
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4"
            style={{ color: '#001B44' }}
          >
            Simple, Transparent Pricing
          </h2>
          <p className="text-sm sm:text-base text-gray-500 max-w-md mx-auto">
            No hidden fees. Pick the level of support that fits your event.
          </p>
        </div>

        {/* Plan cards - FIXED: Changed gap-5 lg:gap-7 to standard gap-6 lg:gap-8 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-center max-w-5xl mx-auto">
          {PLANS.map(plan => (
            <PlanCard key={plan.id} plan={plan} onAction={handleAction} />
          ))}
        </div>

        {/* Footer note - FIXED: Standardized top margin */}
        <p className="text-center text-xs text-gray-400 mt-12 max-w-lg mx-auto">
          All plans include access to the DreamVentz vendor marketplace.
          Prices may vary based on event size and complexity.
        </p>
      </div>
    </section>
  );
}