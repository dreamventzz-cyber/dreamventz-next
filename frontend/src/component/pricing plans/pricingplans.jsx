import { useState } from "react";
import { FiArrowRight, FiPackage, FiTool } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const PricingTable = () => {
  const navigate = useNavigate();
  // State for the Coordination Services tab interaction
  const [activeTab, setActiveTab] = useState('');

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
      <section className="py-16 px-4 bg-gradient-to-br from-blue-50/50 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-[#001B44] mb-6 font-serif">
            Event Planning Services
          </h1>
          <p className="text-xl text-[#001B44]/70 mb-12 leading-relaxed">
         
            Choose from pre-designed packages, create custom solutions, or get professional coordination support.
          </p>

          {/* Service Overview Cards */}
          <div className="grid md:grid-cols-3 gap-10 mb-16">

            {/* Card 1 */}
            <div className="bg-white rounded-3xl shadow-lg   border border-blue-100 overflow-hidden group flex flex-col">

              {/* Image Section */}
              <div className="h-48 relative flex items-center justify-center bg-gradient-to-b from-blue-50 to-white overflow-hidden">

                {/* Soft Blur Glow */}
                <div className="absolute w-40 h-40 bg-blue-200 rounded-full blur-3xl opacity-30"></div>

                <img
                  src="/predesign_package.jpg"
                  alt="Pre-designed Packages"
                  className="h-28 object-contain transition-transform duration-300 group-hover:scale-110"
                  style={{
                    WebkitMaskImage: "radial-gradient(circle, rgba(0,0,0,1) 70%, rgba(0,0,0,0) 100%)",
                    maskImage: "radial-gradient(circle, rgba(0,0,0,1) 70%, rgba(0,0,0,0) 100%)"
                  }}
                />

              </div>

              <h3 className="text-xl font-bold text-[#001B44] mb-2">Pre-designed Packages</h3>
              <p className="text-[#001B44]/70 text-sm mb-6">Ready-to-book venue packages with transparent pricing and included amenities</p>
              <div className="mt-auto">
                <button
                  data-event="view_packages"
                  onClick={() => navigate('/pricing-plans')}
                  className="w-full py-3 bg-gradient-to-r from-[#0B71B9] to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-sm font-bold shadow-lg hover:shadow-xl relative overflow-hidden group"
                >
                  <span className="relative z-10">View Packages</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-[#0B71B9] opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                </button>
              </div>
            </div>

            {/* Card 2 - Custom */}
            <div className="bg-white rounded-3xl shadow-lg border border-blue-100 overflow-hidden group flex flex-col">

              <div className="h-48 relative flex items-center justify-center bg-gradient-to-b from-blue-50 to-white overflow-hidden">

                {/* Soft Blur Glow */}
                <div className="absolute w-40 h-40 bg-blue-200 rounded-full blur-3xl opacity-30"></div>

                <img
                  src="/custom_package.jpg"
                  alt="Custom Packages"
                  className="h-28 object-contain transition-transform duration-300 group-hover:scale-110"
                  style={{
                    WebkitMaskImage: "radial-gradient(circle, rgba(0,0,0,1) 70%, rgba(0,0,0,0) 100%)",
                    maskImage: "radial-gradient(circle, rgba(0,0,0,1) 70%, rgba(0,0,0,0) 100%)"
                  }}
                />

              </div>
              <h3 className="text-xl font-bold text-[#001B44] mb-2">Custom Packages</h3>
              <p className="text-[#001B44]/70 text-sm mb-6">Build your perfect wedding package tailored to your specific needs and budget</p>
              <div className="mt-auto">
                <button
                  data-event="customize_package"
                  onClick={() => navigate('/customize-package')}
                  className="w-full py-3 bg-gradient-to-r from-cyan-600 to-[#0B71B9] text-white rounded-xl hover:from-[#0B71B9] hover:to-blue-700 transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-sm font-bold shadow-lg hover:shadow-xl relative overflow-hidden group"
                >
                  <span className="relative z-10">Customize Now</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-[#0B71B9] opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                </button>
              </div>
            </div>

            {/* Card 3 - Coordination */}
            <div className="bg-white rounded-3xl shadow-lg   border border-blue-100 overflow-hidden group flex flex-col">

              <div className="h-48 relative flex items-center justify-center bg-gradient-to-b from-blue-50 to-white overflow-hidden">

                {/* Soft Blur Glow */}
                <div className="absolute w-40 h-40 bg-blue-200 rounded-full blur-3xl opacity-30"></div>

                <img
                  src="/coordination_services.jpg"
                  alt="Coordination Services"
                  className="h-28 object-contain transition-transform duration-300 group-hover:scale-110"
                  style={{
                    WebkitMaskImage: "radial-gradient(circle, rgba(0,0,0,1) 70%, rgba(0,0,0,0) 100%)",
                    maskImage: "radial-gradient(circle, rgba(0,0,0,1) 70%, rgba(0,0,0,0) 100%)"
                  }}
                />

              </div>
              <h3 className="text-xl font-bold text-[#001B44] mb-3">Coordination Services</h3>
              <p className="text-[#001B44]/70 text-sm mb-6">Professional coordination for venues, catering, photography, and more</p>

              <div className="mt-auto">
                <button
                  data-event="coordination_services"
                  onClick={() => navigate('/coordination-services')}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-[#0B71B9] text-white rounded-xl hover:from-[#0B71B9] hover:to-blue-800 transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-sm font-bold shadow-lg hover:shadow-xl relative overflow-hidden group"
                >
                  <span className="relative z-10">View Services</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-[#0B71B9] opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Tab Content (Visible when Coordination button clicked) */}
      {activeTab === 'services' && (
        <section className="py-16 px-4 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-5xl font-bold text-[#001B44] mb-4">
                DreamVentz Coordination Services
              </h2>
              <p className="text-[#001B44]/70 mt-4 max-w-2xl mx-auto">
                End-to-end coordination. Fees vary by service.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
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
              className="bg-white text-[#0B71B9] px-8 py-4 rounded-xl font-bold text-lg hover:shadow-lg hover:scale-105 transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <span>Start Planning Now</span>
              <FiArrowRight className="w-5 h-5" />
            </button>
            <a
              href="tel:+919876543210"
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
