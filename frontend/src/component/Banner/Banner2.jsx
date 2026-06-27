import React from "react";
import { motion } from "framer-motion";
import { NavLink } from "react-router-dom";

export default function CollegeHeroBanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#001B44] via-[#0B71B9] to-[#000d21] text-white py-24 px-6 md:px-20 text-center min-h-screen flex items-center">
      {/* Decorative Gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(11,113,185,0.25),transparent_60%)] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(11,113,185,0.15),transparent_60%)] pointer-events-none z-0" />
      {/* Floating Shapes */}
      {[
        { className: "top-20 left-10 w-20 h-20 rounded-full shadow-blue-500/30", delay: 0, direction: -20, color: "bg-blue-500/30" },
        { className: "top-40 right-20 w-16 h-16 rounded-lg shadow-blue-400/30", delay: 2, direction: 20, color: "bg-blue-400/30" },
        { className: "bottom-32 left-20 w-12 h-12 rounded-full shadow-blue-300/30", delay: 1, direction: -15, color: "bg-blue-300/30" }
      ].map(({ className, delay, direction, color }, index) => (
        <motion.div
          key={index}
          animate={{ y: [0, direction, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 6 + index, repeat: Infinity, ease: "easeInOut", delay }}
          className={`absolute border border-blue-400/20 pointer-events-none z-0 ${color} ${className}`}
        />
      ))}
      {/* Content */}
      <div className="relative max-w-5xl mx-auto z-10">
        {/* Trust Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 bg-[#0B71B9]/20 backdrop-blur-sm border border-blue-400/30 rounded-full px-4 py-2 mb-8 shadow shadow-blue-500/10"
        >
          <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
          <span className="text-sm font-medium text-white/90">Trusted by 500+ Colleges</span>
        </motion.div>
        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-3xl md:text-6xl font-black leading-tight mb-8"
        >
          <span className="bg-gradient-to-r from-blue-400 via-blue-200 to-white bg-clip-text text-transparent">
            Smart Support
          </span>
          <br />
          <span className="text-white">for Your College Events</span>
        </motion.h1>
        {/* Feature Tags */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-wrap justify-center gap-6 mb-8 text-lg md:text-xl font-medium"
        >
          {[
            { emoji: "🎤", text: "Vendor Help" },
            { emoji: "💰", text: "Sponsor Connect" },
            { emoji: "📊", text: "Budget Tools" }
          ].map(({ emoji, text }) => (
            <div key={text} className="flex items-center gap-2 bg-[#0B71B9]/10 backdrop-blur-sm rounded-full px-4 py-2 border border-blue-400/20 hover:bg-[#0B71B9]/20 transition shadow shadow-blue-400/10">
              <span className="text-2xl">{emoji}</span>
              <span className="text-white/90">{text}</span>
            </div>
          ))}
        </motion.div>
        {/* Sub Text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-xl md:text-2xl font-light mb-12 text-white/80 max-w-3xl mx-auto leading-relaxed"
        >
          We’ll support your committee, your way — quietly, efficiently, and with real value.
        </motion.p>
        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex flex-col sm:flex-row justify-center gap-6"
        >
          <motion.a
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            href="/toolkit"
            className="group relative bg-gradient-to-r from-[#0B71B9] to-[#001B44] hover:from-[#001B44] hover:to-[#0B71B9] text-white font-bold px-8 py-4 rounded-xl shadow-xl shadow-blue-500/30 transition-all duration-300 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <span className="relative flex items-center gap-3">
              <span className="text-xl">🎁</span>
              Get Free Fest Toolkit
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </span>
          </motion.a>
          <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
            <NavLink
              to="/college"
              className="group relative bg-[#0B71B9]/10 backdrop-blur-sm hover:bg-[#0B71B9]/20 text-white font-bold px-8 py-4 rounded-xl shadow-xl border border-blue-400/30 transition-all duration-300 overflow-hidden block"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative flex items-center gap-3">
                <span className="text-xl">📥</span>
                Submit Your Event Brief
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
            </NavLink>
          </motion.div>
        </motion.div>
        {/* Trust Indicators */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-16 flex flex-wrap justify-center items-center gap-8 text-blue-200 text-sm"
        >
          {["24/7 Support", "Secure Platform", "Free Setup"].map((label, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a 1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>{label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
