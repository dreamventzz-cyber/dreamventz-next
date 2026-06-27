import { useState } from "react";
import { FiArrowRight } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const PricingTable = () => {
  const navigate = useNavigate();

  const faqs = [
    {
      question: "How far in advance should we book?",
      answer:
        "We recommend booking 6-12 months in advance for full planning services.",
    },
    {
      question: "Can we customize packages?",
      answer:
        "Absolutely! All packages can be tailored to your needs and budget.",
    },
    {
      question: "What's your payment structure?",
      answer:
        "30% deposit to secure your date, with balance in milestone payments.",
    },
  ];

  return (
    // UPDATED: Background gradient to blue theme
    <div className="font-sans bg-gradient-to-br from-blue-50 to-white min-h-screen">
      <style>{`
        /* Make action buttons very rounded (scoped) */
        .dv-rounded-buttons button{border-radius:9999px !important}

        /* Themed select / dropdown styles for a subtle, integrated look */
        select {
          -webkit-appearance: none;
          -moz-appearance: none;
          appearance: none;
          padding: 0.6rem 2.25rem 0.6rem 0.9rem;
          border-radius: 0.75rem;
          border: 1px solid rgba(15,23,42,0.08);
          background-color: #ffffff;
          background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M6 9l6 6 6-6' stroke='%236b7280' stroke-width='2' fill='none' stroke-linecap='round' stroke-linejoin='round'/></svg>");
          background-repeat: no-repeat;
          background-position: right 0.75rem center;
          background-size: 1rem;
          font-size: 0.95rem;
          color: #001B44; 
          transition: box-shadow 150ms ease, border-color 150ms ease, transform 150ms ease;
        }

        select:hover { border-color: rgba(11,113,185,0.3); }
        select:focus { outline: none; box-shadow: 0 0 0 6px rgba(11,113,185,0.08); border-color: #0B71B9; }

        /* For select wrappers to control layout */
        .dv-themed-select { display: inline-block; min-width: 160px; }

        /* Make custom dropdown lists (if any) subtle */
        .dv-dropdown, .dv-dropdown-menu {
          background: #fff; border: 1px solid rgba(15,23,42,0.06); border-radius: 0.5rem; box-shadow: 0 8px 24px rgba(15,23,42,0.06);
        }

        /* Ensure small screens have touch-friendly hit areas */
        @media (max-width: 640px) {
          select { padding-left: 0.9rem; padding-right: 2rem; font-size: 1rem; }
        }
      `}</style>
      
      {/* Welcome Section */}
      {/* UPDATED: Background gradient */}
      <section className="py-16 px-4 bg-gradient-to-br from-blue-50/50 to-white">
        <div className="max-w-4xl mx-auto text-center">
          {/* UPDATED: Text color to #001B44 */}
          <h1 className="text-4xl md:text-5xl font-bold text-[#001B44] mb-6 font-serif">
            Event Planning Services
          </h1>
          {/* UPDATED: Text color to #001B44 with opacity */}
          <p className="text-xl text-[#001B44]/70 mb-12 leading-relaxed">
            Transform your special day into an unforgettable experience with our comprehensive event planning services. 
            Choose from pre-designed packages, create custom solutions, or get professional coordination support.
          </p>
          
          {/* Service Overview Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {/* UPDATED: Border color */}
            <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-blue-100 group relative overflow-hidden">
              {/* Sketchy Package Illustration */}
              <div className="w-20 h-20 mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  {/* Package Box */}
                  {/* UPDATED: Stroke color to #0B71B9 */}
                  <path d="M15 25 L85 25 L85 75 L15 75 Z" 
                        fill="none" 
                        stroke="#0B71B9" 
                        strokeWidth="2.5" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                        className="animate-pulse" />
                  {/* Package Lid */}
                  <path d="M15 25 L50 15 L85 25 L50 35 Z" 
                        fill="#e0f2fe" 
                        stroke="#0B71B9" 
                        strokeWidth="2" 
                        strokeLinecap="round" 
                        strokeLinejoin="round" />
                  {/* Package Details */}
                  <path d="M25 45 L75 45 M25 55 L65 55 M25 65 L70 65" 
                        stroke="#0B71B9" 
                        strokeWidth="1.5" 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        opacity="0.7" />
                  {/* Ribbon */}
                  <path d="M45 25 L45 75 M55 25 L55 75" 
                        stroke="#0B71B9" 
                        strokeWidth="3" 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        opacity="0.8" />
                </svg>
              </div>
              {/* UPDATED: Heading color */}
              <h3 className="text-xl font-bold text-[#001B44] mb-3">Pre-designed Packages</h3>
              <p className="text-[#001B44]/70 text-sm mb-6">Ready-to-book venue packages with transparent pricing and included amenities</p>
              
              {/* UPDATED: Button gradient to Blue */}
              <button 
                onClick={() => navigate('/pricing-plans')}
                className="w-full py-3 bg-gradient-to-r from-[#0B71B9] to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-sm font-bold shadow-lg hover:shadow-xl relative overflow-hidden group"
              >
                <span className="relative z-10">View Packages</span>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-[#0B71B9] opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
              </button>
            </div>
            
            {/* UPDATED: Border color */}
            <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-blue-100 group relative overflow-hidden">
              {/* Sketchy Customization Illustration */}
              <div className="w-20 h-20 mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  {/* Main Canvas */}
                  {/* UPDATED: Stroke color */}
                  <rect x="20" y="15" width="60" height="70" 
                        fill="none" 
                        stroke="#0B71B9" 
                        strokeWidth="2.5" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                        rx="5" />
                  {/* Palette - Updated colors */}
                  <circle cx="30" cy="30" r="4" fill="#0B71B9" />
                  <circle cx="45" cy="30" r="4" fill="#3b82f6" />
                  <circle cx="60" cy="30" r="4" fill="#06b6d4" />
                  <circle cx="70" cy="30" r="4" fill="#10b981" />
                  {/* Brush Strokes - Updated colors */}
                  <path d="M25 50 Q35 45 45 50 T65 50" 
                        stroke="#0B71B9" 
                        strokeWidth="2" 
                        fill="none" 
                        strokeLinecap="round" />
                  <path d="M30 60 Q40 55 50 60 T70 60" 
                        stroke="#60a5fa" 
                        strokeWidth="2" 
                        fill="none" 
                        strokeLinecap="round" />
                  {/* Design Elements */}
                  <path d="M40 70 L50 65 L60 70 L50 75 Z" 
                        fill="none" 
                        stroke="#0B71B9" 
                        strokeWidth="1.5" 
                        className="animate-pulse" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#001B44] mb-3">Custom Packages</h3>
              <p className="text-[#001B44]/70 text-sm mb-6">Build your perfect wedding package tailored to your specific needs and budget</p>
              
              {/* UPDATED: Button gradient to Blue/Cyan */}
              <button 
                onClick={() => navigate('/customize-package')}
                className="w-full py-3 bg-gradient-to-r from-cyan-600 to-[#0B71B9] text-white rounded-xl hover:from-[#0B71B9] hover:to-blue-700 transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-sm font-bold shadow-lg hover:shadow-xl relative overflow-hidden group"
              >
                <span className="relative z-10">Customize Now</span>
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-[#0B71B9] opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
              </button>
            </div>
            
            {/* UPDATED: Border color */}
            <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-blue-100 group relative overflow-hidden">
              {/* Sketchy Coordination Illustration */}
              <div className="w-20 h-20 mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  {/* Checklist */}
                  {/* UPDATED: Stroke color to #0B71B9 */}
                  <rect x="25" y="15" width="50" height="70" 
                        fill="none" 
                        stroke="#0B71B9" 
                        strokeWidth="2.5" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                        rx="3" />
                  {/* Checkboxes */}
                  <rect x="30" y="25" width="8" height="8" 
                        fill="none" 
                        stroke="#0B71B9" 
                        strokeWidth="1.5" />
                  <path d="M32 29 L34 31 L36 27" 
                        stroke="#0B71B9" 
                        strokeWidth="2" 
                        strokeLinecap="round" 
                        strokeLinejoin="round" />
                  
                  <rect x="30" y="40" width="8" height="8" 
                        fill="none" 
                        stroke="#0B71B9" 
                        strokeWidth="1.5" />
                  <path d="M32 44 L34 46 L36 42" 
                        stroke="#0B71B9" 
                        strokeWidth="2" 
                        strokeLinecap="round" 
                        strokeLinejoin="round" />
                  
                  <rect x="30" y="55" width="8" height="8" 
                        fill="none" 
                        stroke="#0B71B9" 
                        strokeWidth="1.5" />
                  
                  {/* List Lines */}
                  <path d="M42 29 L65 29 M42 44 L60 44 M42 59 L68 59" 
                        stroke="#0B71B9" 
                        strokeWidth="1.5" 
                        strokeLinecap="round" 
                        opacity="0.7" />
                  
                  {/* Coordination Stars */}
                  <path d="M15 20 L17 25 L22 25 L18 28 L20 33 L15 30 L10 33 L12 28 L8 25 L13 25 Z" 
                        fill="#0B71B9" 
                        opacity="0.3" 
                        className="animate-pulse" />
                  <path d="M78 35 L80 40 L85 40 L81 43 L83 48 L78 45 L73 48 L75 43 L71 40 L76 40 Z" 
                        fill="#0B71B9" 
                        opacity="0.3" 
                        className="animate-pulse" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#001B44] mb-3">Coordination Services</h3>
              <p className="text-[#001B44]/70 text-sm mb-6">Professional coordination for venues, catering, photography, and more</p>
              
              {/* UPDATED: Button gradient to Blue */}
              <button 
                onClick={() => navigate('/coordination-services')}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-[#0B71B9] text-white rounded-xl hover:from-[#0B71B9] hover:to-blue-800 transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-sm font-bold shadow-lg hover:shadow-xl relative overflow-hidden group"
              >
                <span className="relative z-10">View Services</span>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-[#0B71B9] opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      {/* UPDATED: Background gradient */}
      <section className="py-16 px-4 bg-gradient-to-br from-blue-50/30 to-white">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            {/* UPDATED: Text color */}
            <h2 className="text-3xl font-bold text-[#001B44] mb-2 font-serif">
              Frequently Asked Questions
            </h2>
            {/* UPDATED: Divider color */}
            <div className="w-20 h-1 bg-gradient-to-r from-[#0B71B9] to-blue-600 mx-auto"></div>
          </div>

          <div className="space-y-6">
            {faqs.map((faq, index) => (
              // UPDATED: Border color
              <div key={index} className="bg-white rounded-xl p-6 shadow-md border border-blue-100">
                {/* UPDATED: Question text color */}
                <h3 className="text-xl font-semibold text-[#001B44] mb-2">
                  {faq.question}
                </h3>
                {/* UPDATED: Answer text color */}
                <p className="text-[#001B44]/80">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {/* UPDATED: Background gradient to match brand */}
      <section className="py-20 px-4 bg-gradient-to-r from-[#001B44] to-[#0B71B9] text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 font-serif">
            Ready to Create Your Perfect Event?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto text-blue-100">
            Join thousands of happy customers who've planned their dream events with us
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button
              onClick={() => navigate('/customize-package')}
              // UPDATED: Button text color to match primary brand
              className="bg-white text-[#0B71B9] px-8 py-4 rounded-xl font-bold text-lg hover:shadow-lg hover:scale-105 transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <span>Start Planning Now</span>
              <FiArrowRight className="w-5 h-5" />
            </button>
            <a
              href="tel:+919876543210"
              // UPDATED: Hover text color
              className="flex items-center justify-center bg-transparent border-2 border-white text-white font-bold py-4 px-8 rounded-xl hover:bg-white hover:text-[#0B71B9] transition-all duration-200"
            >
              📞 Call Us Now
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PricingTable;