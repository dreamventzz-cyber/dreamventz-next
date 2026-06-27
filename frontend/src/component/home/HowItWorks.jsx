// PATH: client/src/component/home/HowItWorks.jsx
import React, { useEffect, useRef, useState } from 'react';
import { FaClipboardList, FaMagic, FaRocket, FaArrowRight } from 'react-icons/fa';

// Strictly configured with the Primary Blue & Accent Gold scheme
const STEPS = [
  {
    number:  '01',
    icon:     <FaClipboardList />,
    title:   'Tell us your event',
    desc:    'Share your event type, budget, and city. Takes under 60 seconds — no account needed.',
    accent:  '#0B71B9',
    bgLight: '#f0f7fc',
    border:  '#0B71B9',
  },
  {
    number:  '02',
    icon:     <FaMagic />,
    title:   'Get a smart plan + vendors',
    desc:    'Receive a personalised budget breakdown, matched vendor suggestions, and a planning timeline.',
    accent:  '#C9A84C',
    bgLight: '#fbf9f1',
    border:  '#C9A84C',
  },
  {
    number:  '03',
    icon:     <FaRocket />,
    title:   'Book and manage in dashboard',
    desc:    'Confirm vendors, track payments, manage your guest list and checklist — all in one place.',
    accent:  '#0B71B9',
    bgLight: '#f0f7fc',
    border:  '#0B71B9',
  },
];

function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, inView];
}

const StepCard = ({ step, index, inView }) => (
  <div
    className="relative flex flex-col items-center text-center px-6 py-8 rounded-xl bg-white dark:bg-[#1e293b] transition-all duration-500"
    style={{
      border: `1px solid ${index % 2 === 1 ? '#C9A84C' : '#e2e8f0'}`,
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      opacity: inView ? 1 : 0,
      transform: inView ? 'translateY(0)' : 'translateY(24px)',
      transitionDelay: `${index * 120}ms`,
    }}
  >
    <div
      className="absolute -top-3 left-5 text-xs font-bold px-3 py-1 rounded-full text-white"
      style={{ background: step.accent }}
    >
      {step.number}
    </div>

    <div
      className="w-16 h-16 rounded-xl flex items-center justify-center text-2xl mb-5"
      style={{
        background: step.bgLight,
        border: `1px solid ${step.accent}33`,
        color: step.accent,
      }}
    >
      {step.icon}
    </div>

    <h3 className="font-serif font-bold text-lg mb-2 text-[#001B44] dark:text-[#e2e8f0]">
      {step.title}
    </h3>
    <p className="text-sm font-sans leading-relaxed text-gray-500 dark:text-gray-400">
      {step.desc}
    </p>
  </div>
);

const ConnectorArrow = () => (
  <div className="hidden md:flex items-center justify-center flex-shrink-0 mt-8">
    <FaArrowRight className="text-[#0B71B9] text-xl opacity-40 animate-pulse" />
  </div>
);

export default function HowItWorks() {
  const [sectionRef, inView] = useInView(0.1);
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <section
      ref={sectionRef}
      className="py-14 sm:py-20 border-b border-gray-100 dark:border-[#334155] bg-slate-50 dark:bg-[#0f172a]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Content */}
        <div
          className="text-center mb-12 transition-all duration-500"
          style={{
            opacity: inView ? 1 : 0,
            transform: inView ? 'translateY(0)' : 'translateY(16px)',
          }}
        >
          <span className="text-xs font-bold uppercase tracking-widest text-[#0B71B9]">
            How it works
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold mt-2 mb-3 text-[#001B44] dark:text-[#e2e8f0]">
            3 steps to your perfect event
          </h2>
          <p className="text-sm font-sans sm:text-base max-w-lg mx-auto leading-relaxed text-gray-500 dark:text-gray-400">
            We've removed the chaos from event planning. No endless calls, no guesswork, no stress.
          </p>
        </div>

        {/* Dynamic Step Mapping Grid */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] gap-4 md:gap-3 items-start">
          {STEPS.map((step, i) => (
            <React.Fragment key={step.number}>
              <StepCard step={step} index={i} inView={inView} />
              {i < STEPS.length - 1 && <ConnectorArrow />}
            </React.Fragment>
          ))}
        </div>

        {/* CTA Section Trigger - High Contrast Accent Gold */}
        <div
          className="text-center mt-12 transition-all duration-500"
          style={{
            opacity: inView ? 1 : 0,
            transform: inView ? 'translateY(0)' : 'translateY(12px)',
            transitionDelay: '400ms',
          }}
        >
          <button
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 font-semibold text-sm px-8 py-3.5 rounded-xl text-white transition-all duration-200 bg-[#C9A84C] hover:bg-[#b0913b] shadow-md hover:-translate-y-0.5 active:translate-y-0"
          >
            Start Planning Now
            <FaArrowRight />
          </button>
          <p className="text-xs font-sans text-gray-400 mt-3">
            Free · No login required · Plan in 60 seconds
          </p>
        </div>

      </div>
    </section>
  );
}