// PATH: client/src/component/home/FAQsection.jsx
import React, { useState } from "react";
import { FaChevronDown } from "react-icons/fa";

/* -------------------- FAQ DATA -------------------- */
const FAQ_DATA = [
  {
    question: "What is DreamVentz?",
    answer: "DreamVentz is an event planning platform that helps you book venues and trusted vendors in one place, making event planning simple, transparent, and stress-free.",
  },
  {
    question: "What types of events can I plan through DreamVentz?",
    answer: "You can plan birthdays, weddings, corporate events, private parties, college events, and more.",
  },
  {
    question: "Do you charge any extra fees?",
    answer: "No hidden charges. You only pay for the services you choose. Pricing is transparent and clearly mentioned.",
  },
  {
    question: "How does booking work?",
    answer: "You select your event requirements, choose services or packages, and confirm your booking through the platform. Our team then coordinates everything for smooth execution.",
  },
  {
    question: "Are the vendors verified?",
    answer: "Yes, all vendors on DreamVentz are verified and curated to ensure quality, reliability, and professional service.",
  },
  {
    question: "Can I customize my event?",
    answer: "Absolutely. You can choose individual services or go with curated packages based on your budget and preferences.",
  },
  {
    question: "What if something goes wrong on the event day?",
    answer: "DreamVentz provides coordination support to handle issues and ensure your event runs smoothly.",
  },
  {
    question: "How do payments work?",
    answer: "You can pay a booking amount to confirm your event. The remaining payment is managed as per the service or vendor agreement.",
  },
  {
    question: "Can I book only a venue or only a vendor?",
    answer: "Yes, you can book standalone services like only a venue, decor, photography, or any specific requirement.",
  },
  {
    question: "Why should I use DreamVentz instead of booking directly?",
    answer: "DreamVentz simplifies the entire process by providing verified vendors, transparent pricing, one-point coordination, and a better overall planning experience.",
  },
];

/* -------------------- FAQItem -------------------- */
const FAQItem = ({ question, answer, isOpen, onToggle }) => (
  <div 
    // FIXED: Removed hardcoded `mb-4` anti-pattern. Spacing is now handled by the parent container.
    className={`relative bg-white dark:bg-[#1e293b] rounded-2xl border transition-all duration-300 ease-in-out cursor-pointer group ${
      isOpen 
        ? "border-[#C9A84C] shadow-[0_8px_30px_rgba(201,168,76,0.12)] -translate-y-1" 
        : "border-gray-100 dark:border-[#334155] shadow-sm hover:border-[#0B71B9]/40 hover:shadow-md"
    }`}
    onClick={onToggle}
  >
    {/* Active State Gold Accent Line */}
    <div 
      className={`absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl transition-all duration-300 ${
        isOpen ? "bg-[#C9A84C] opacity-100" : "bg-transparent opacity-0"
      }`} 
    />

    <button className="w-full flex items-center justify-between px-6 py-5 focus:outline-none text-left">
      <span className={`font-semibold text-sm sm:text-base pr-6 transition-colors duration-300 ${
        isOpen ? "text-[#0B71B9] dark:text-[#C9A84C]" : "text-[#001B44] dark:text-[#e2e8f0]"
      }`}>
        {question}
      </span>
      <span 
        className={`shrink-0 flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300 ${
          isOpen 
            ? "bg-[#C9A84C]/10 text-[#C9A84C] rotate-180" 
            : "bg-gray-50 dark:bg-[#0f172a] text-[#0B71B9] group-hover:bg-[#0B71B9]/10"
        }`}
      >
        <FaChevronDown className="w-3.5 h-3.5" />
      </span>
    </button>

    <div
      className={`overflow-hidden transition-all duration-300 ease-in-out ${
        isOpen ? "max-h-96 opacity-100 pb-5" : "max-h-0 opacity-0 pb-0"
      }`}
    >
      <p className="px-6 text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed font-sans">
        {answer}
      </p>
    </div>
  </div>
);

/* -------------------- FAQSection -------------------- */
const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const handleToggle = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    // FIXED: Standardized section padding to py-16 lg:py-20 to match site-wide rhythm
    <section className="bg-slate-50 dark:bg-[#0f172a] py-16 lg:py-20 border-t border-gray-100 dark:border-[#334155]">
      {/* FIXED: Standardized horizontal padding to match other sections */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section matching the Hero styling - FIXED: standardized bottom margin */}
        <div className="text-center mb-12 lg:mb-16">
          <span className="inline-flex items-center gap-1.5 rounded-full text-[#0B71B9] dark:text-[#C9A84C] bg-[#0B71B9]/10 dark:bg-[#C9A84C]/10 text-xs font-bold px-4 py-1.5 mb-4 uppercase tracking-widest">
            Got Questions?
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#001B44] dark:text-[#e2e8f0] mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base max-w-2xl mx-auto">
            Everything you need to know about planning your perfect event with us. 
            Clear, transparent, and straight to the point.
          </p>
        </div>

        {/* Interactive FAQ Grid - FIXED: Implemented 'gap-4' instead of individual child margins */}
        <div className="flex flex-col gap-4">
          {FAQ_DATA.map((faq, index) => (
            <FAQItem
              key={index}
              question={faq.question}
              answer={faq.answer}
              isOpen={openIndex === index}
              onToggle={() => handleToggle(index)}
            />
          ))}
        </div>

      </div>
    </section>
  );
};

export default FAQSection;
