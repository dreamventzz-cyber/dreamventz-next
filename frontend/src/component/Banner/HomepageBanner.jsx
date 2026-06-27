import React, { useState, useMemo, useCallback, memo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const HomepageBanner = memo(() => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("vendors");

  const handleNavigate = useCallback(
    (path) => {
      navigate(path);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [navigate]
  );

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
  }, []);

  const backgroundStyle = useMemo(
    () => ({
      backgroundImage:
        `url('https://images.unsplash.com/photo-1511795409834-ef04bbd61622?ixlib=rb-4.0.3&auto=format&fit=crop&w=2069&q=80')`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundAttachment: "fixed",
    }),
    []
  );

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0" style={backgroundStyle} />
      <div className="absolute inset-0 bg-black bg-opacity-60" />

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-20">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-12"
          >
            <motion.h2
              className="text-yellow-400 text-xl md:text-3xl font-bold mb-3 drop-shadow"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              Plan Less. Celebrate More. ✨
            </motion.h2>
            <h1 className="text-yellow-400 text-4xl md:text-6xl font-bold leading-snug mb-4">
              Where Dreams Become Events
              <br />
              <span className="text-blue-400 font-extrabold">Turning Moments into Memories</span>
            </h1>
            <p className="text-xl md:text-2xl text-white max-w-3xl mx-auto leading-relaxed">
              Connect with the best venues and vendors. Create unforgettable
              moments that last a lifetime.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12"
          >
            {[
              {
                id: "vendors",
                title: "For Vendors",
                desc: "Showcase your services, connect with clients, and grow your business with DreamVentz.",
                emoji: "🎪",
                registerPath: "/vendor-registration",
                loginPath: "/vendorlogin",
                activeColor: "blue",
              },
              {
                id: "venues",
                title: "For Venues",
                desc: "List your venue, manage bookings, and attract more events with our platform.",
                emoji: "🏛️",
                registerPath: "/venue-registration",
                loginPath: "/venue-login",
                activeColor: "blue",
              },
            ].map((tab) => (
              <motion.div
                key={tab.id}
                whileHover={{ scale: 1.02, y: -5 }}
                onMouseEnter={() => handleTabChange(tab.id)}
                className={`relative p-8 rounded-2xl backdrop-blur-sm border-2 transition-all duration-300 shadow-lg ${activeTab === tab.id
                  ? `border-yellow-500 bg-yellow-500/10 shadow-yellow-500/30 ring-2 ring-yellow-400/20`
                  : "border-white/10 bg-black/40 hover:border-yellow-400/40 hover:bg-yellow-900/10"
                  }`}
              >
                <div className="text-center">
                  <div className={`w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-[#0B71B9] to-[#001B44] shadow-lg shadow-blue-500/30 rounded-full flex items-center justify-center`}>
                    <span className="text-3xl">{tab.emoji}</span>
                  </div>

                  <h3 className="text-2xl font-bold text-white mb-4">
                    {tab.title}
                  </h3>
                  <p className="text-white mb-6">{tab.desc}</p>

                  <div className="space-y-3">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleNavigate(tab.registerPath)}
                      className="w-full bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white font-semibold py-3 px-6 rounded-full shadow-lg hover:scale-105 hover:shadow-xl transition-all duration-300"
                    >
                      Register as {tab.title.split(' ')[1]}
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleNavigate(tab.loginPath)}
                      className="w-full bg-transparent border-2 border-yellow-400/40 hover:border-yellow-400/80 text-white font-semibold py-3 px-6 rounded-full transition-all duration-300"
                    >
                      {tab.title.split(" ")[1]} Login
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto"
          >
            {[
              { icon: "⭐", title: "Verified Partners", desc: "All vendors and venues are verified for quality" },
              { icon: "🔒", title: "Secure Platform", desc: "Safe and secure transactions" },
              { icon: "🎯", title: "Perfect Match", desc: "AI-powered matching for best results" },
            ].map((feature, idx) => (
              <div className="text-center" key={idx}>
                <div className="w-12 h-12 mx-auto mb-4 bg-yellow-500/20 rounded-full flex items-center justify-center shadow-md shadow-yellow-400/30 animate-pulse">
                  <span className="text-2xl">{feature.icon}</span>
                </div>
                <h4 className="text-white font-semibold mb-2">{feature.title}</h4>
                <p className="text-white text-sm">{feature.desc}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 left-10 w-16 h-16 border border-purple-400/30 bg-purple-500/10 rounded-full shadow-purple-500/20 shadow-lg"
        />
        <motion.div
          animate={{ y: [0, 20, 0], rotate: [0, -5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-40 right-20 w-12 h-12 border border-purple-400/30 bg-purple-400/10 rounded-lg shadow-purple-400/20 shadow-lg"
        />
        <motion.div
          animate={{ y: [0, -15, 0], rotate: [0, 3, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-32 left-20 w-10 h-10 border border-purple-400/30 bg-purple-300/10 rounded-full shadow-purple-300/20 shadow-lg"
        />
      </div>
    </div>
  );
});

HomepageBanner.displayName = "HomepageBanner";
export default HomepageBanner;
