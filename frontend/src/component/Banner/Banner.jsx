import React, { useState, useEffect, useMemo, useCallback, memo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const Banner = memo(() => {
  const navigate = useNavigate();
  const [isEventMode, setIsEventMode] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [showAlert, setShowAlert] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowPopup(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleNavigate = useCallback((path) => {
    navigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [navigate]);

  const handleAlertClose = useCallback(() => {
    setShowAlert(false);
  }, []);

  const handlePopupClose = useCallback(() => {
    setShowPopup(false);
  }, []);

  const handleEventModeToggle = useCallback(() => {
    setIsEventMode(prev => !prev);
  }, []);

  const backgroundImageUrl = useMemo(() => {
    return isEventMode
      ? "https://cdn.pixabay.com/photo/2020/01/15/17/38/fireworks-4768501_1280.jpg"
      : "https://img.freepik.com/free-vector/party-crowd-silhouettes-dancing-nightclub_1048-11557.jpg";
  }, [isEventMode]);

  const buttonText = useMemo(() => {
    return isEventMode ? "Discover Event Services" : "Start Planning Now";
  }, [isEventMode]);

  const navigationPath = useMemo(() => {
    return isEventMode ? "/best-event-planning-services" : "/best-event-planner";
  }, [isEventMode]);

  return (
    <div className="relative overflow-hidden">
      {/* Alert Banner */}
      {showAlert && (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-yellow-500 text-black shadow-md">
          <div className="max-w-7xl mx-auto px-4 py-2 grid grid-cols-3 items-center">
            <div></div>
            <div className="text-center font-semibold text-3xl sm:text-xl">
              Welcome to the world of event planning
            </div>
            <div className="justify-self-end flex items-center gap-2">
              <button
                onClick={() => handleNavigate("/vendor-registration")}
                className="px-3 py-2 rounded-md bg-black/10 hover:bg-black/20 font-medium"
              >
                Vendor Register
              </button>
              <button
                onClick={() => handleNavigate("/venue-registration")}
                className="px-3 py-2 rounded-md bg-black/10 hover:bg-black/20 font-medium"
              >
                Venue Register
              </button>
            </div>
          </div>
        </nav>
      )}

      {/* Hero Section */}
      <div
        className="w-full h-[100vh] relative"
        style={{
          backgroundImage: `url(${backgroundImageUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-60 z-0" />

        <div className="absolute inset-0 flex flex-col justify-center items-center text-center px-4 z-10">
          <motion.h2
            className="text-yellow-400 text-xl md:text-3xl font-bold mb-3 drop-shadow"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            Plan Less. Celebrate More. ✨
          </motion.h2>

          <motion.h1
            className="text-yellow-400 text-4xl md:text-6xl font-bold leading-snug"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            DreamVentz <br />
            <span className="text-pink-400 font-extrabold">
              Turning Moments into Memories
            </span>
          </motion.h1>

          <motion.button
            onClick={() => handleNavigate(navigationPath)}
            className="mt-6 px-6 py-3 font-serif text-white bg-gradient-to-r from-pink-500 to-yellow-500 rounded-full shadow-lg hover:scale-105 hover:shadow-xl transition-all duration-300"
            whileTap={{ scale: 0.95 }}
          >
            {buttonText}
          </motion.button>
        </div>
      </div>

      {/* Student Ambassador Popup */}
      {showPopup && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed bottom-8 right-8 bg-white shadow-xl rounded-xl overflow-hidden z-50 max-w-sm w-full"
        >
          <img
            src="refferal1.png"
            alt="Student Ambassador"
            className="w-full h-40 object-cover"
            loading="lazy"
          />
          <div className="p-4 text-center">
            <div className="flex justify-between items-center">
              <h3 className="text-gray-800 font-semibold text-md">
                🎓 Join the Dream Team!
              </h3>
              <button
                onClick={handlePopupClose}
                className="text-gray-500 hover:text-gray-700 text-lg"
              >
                &times;
              </button>
            </div>
            <p className="text-gray-600 text-sm mt-2">
              Become a Dreamventz Ambassador. Refer events, earn up to ₹3,000, and grow your network!
            </p>
            <button
              onClick={() => handleNavigate("/studentambassador")}
              className="mt-3 px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-full text-sm font-semibold transition duration-300"
            >
              Apply Now 🚀
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
});

Banner.displayName = 'Banner';

export default Banner;
