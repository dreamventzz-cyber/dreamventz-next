// PATH: client/src/component/home/FinalCTA.jsx
// Phase 4 REVISED — Theme-Responsive Premium Final CTA
// Uses Tailwind dark mode utilities to sync with your site's ThemeContext.

import React from 'react';
import { FaArrowRight, FaWhatsapp, FaCheckCircle } from 'react-icons/fa';
import { openWhatsAppChat } from '../../utils/whatsappHelper';

const TRUST_POINTS = [
  '500+ events executed',
  '200+ verified vendors',
  '4.9★ average rating',
  'Zero hidden fees',
];

export default function FinalCTA() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <section className="relative py-20 sm:py-32 bg-slate-50 dark:bg-[#001B44] transition-colors duration-500 overflow-hidden border-t border-gray-200 dark:border-[#C9A84C]/20">
      
      {/* Cinematic Background Glow Effects - Only visible in Dark Mode */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-64 bg-[#0B71B9] rounded-full blur-[120px] opacity-0 dark:opacity-20 pointer-events-none transition-opacity duration-500" />
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-[#C9A84C] rounded-full blur-[100px] opacity-0 dark:opacity-10 pointer-events-none transition-opacity duration-500" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

        {/* Premium Gold Badge */}
        <span className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/30 mb-8 shadow-sm backdrop-blur-sm">
          ✨ Your Dream Event Starts Here
        </span>

        {/* Cinematic Headline - Dynamic colors */}
        <h2 className="text-4xl sm:text-5xl lg:text-7xl font-serif font-bold text-[#001B44] dark:text-white mb-6 leading-tight transition-colors duration-500">
          Ready to Plan Your{' '}
          <span className="text-[#C9A84C] italic block sm:inline mt-2 sm:mt-0">Perfect Event?</span>
        </h2>

        {/* Subtitle - Dynamic colors */}
        <p className="text-sm sm:text-lg mb-12 max-w-2xl mx-auto leading-relaxed text-gray-500 dark:text-white/70 font-sans font-medium transition-colors duration-500">
          Join hundreds of happy clients who planned stress-free events with DreamVentz. 
          Get your free personalized plan in under 60 seconds.
        </p>

        {/* Trust Chips - Dynamic background and borders */}
        <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mb-12">
          {TRUST_POINTS.map(point => (
            <span
              key={point}
              className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-bold tracking-wider uppercase px-4 py-2.5 rounded-lg bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-600 dark:text-white/90 shadow-sm transition-all duration-500"
            >
              <FaCheckCircle className="text-[#0B71B9] dark:text-[#C9A84C] text-sm" />
              {point}
            </span>
          ))}
        </div>

        {/* Call to Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 max-w-md mx-auto sm:max-w-none">
          
          {/* Primary Action - Stays Gold in both modes for high conversion */}
          <button
            onClick={scrollToTop}
            className="w-full sm:w-auto flex items-center justify-center gap-2 font-bold text-[#001B44] bg-[#C9A84C] hover:bg-[#001B44] hover:text-white dark:hover:bg-white dark:hover:text-[#001B44] rounded-xl px-8 py-4 sm:py-4 text-sm sm:text-base transition-all duration-300 hover:scale-105 shadow-lg active:scale-95"
          >
            Start Planning Now
            <FaArrowRight />
          </button>

          {/* Secondary Action - WhatsApp - Responsive Outline */}
          <button
            onClick={() =>
              openWhatsAppChat(
                'Hi DreamVentz! 👋 I want to plan my event with you. Can you help me get started?'
              )
            }
            className="w-full sm:w-auto flex items-center justify-center gap-2 font-bold text-gray-700 dark:text-white bg-white dark:bg-white/10 hover:bg-[#22c55e] hover:text-white dark:hover:bg-[#22c55e] border border-gray-300 dark:border-white/20 rounded-xl px-8 py-4 sm:py-4 text-sm sm:text-base transition-all duration-300 shadow-sm group active:scale-95"
          >
            <FaWhatsapp className="text-xl text-[#22c55e] group-hover:text-white transition-colors" />
            Chat on WhatsApp
          </button>
        </div>

        {/* Trust Footer - Responsive Opacity */}
        <p className="text-[10px] sm:text-xs mt-10 font-bold uppercase tracking-widest text-gray-400 dark:text-white/30 transition-colors duration-500">
          No commitment required · Free consultation · Instant response
        </p>
      </div>
    </section>
  );
}