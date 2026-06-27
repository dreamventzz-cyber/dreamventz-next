import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaGift,
  FaHome,
  FaGlobe,
  FaUsers,
  FaTshirt,
  FaMagic,
  FaCamera,
  FaUtensils,
  FaPalette,
  FaPaintBrush,
  FaExclamationTriangle
} from 'react-icons/fa';

export default function MobileBottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const event = new CustomEvent('explore-menu-toggle', { detail: { isOpen } });
    window.dispatchEvent(event);
  }, [isOpen]);

  const navItems = [
    { label: 'Packages', icon: <FaGift className="text-xl" />, route: '/event-planning-services' },
    { label: 'Venue', icon: <FaHome className="text-xl" />, route: '/event-venues' },
    { label: 'Explore', icon: <FaGlobe className="text-2xl text-[#001B44] dark:text-white" />, route: '/', isFloating: true },
    { label: 'Vendors', icon: <FaUsers className="text-xl" />, route: '/vendors' },
    { 
      label: 'SOS', 
      icon: <FaExclamationTriangle className="text-xl text-red-600 dark:text-red-500 animate-pulse" />, 
      onClick: () => window.dispatchEvent(new CustomEvent('open-sos-modal'))
    },
  ];

  const radialItems = [
    {
      label: 'Custom Package',
      shortLabel: 'Custom',
      icon: <FaMagic className="text-lg text-amber-500 dark:text-amber-400" />,
      route: '/customize-package',
      x: -89,
      y: -42,
      index: 0,
      bg: 'bg-amber-50 dark:bg-amber-950/80',
      border: 'border-amber-200 dark:border-amber-800/50'
    },
    {
      label: 'Photographers',
      shortLabel: 'Photo',
      icon: <FaCamera className="text-lg text-sky-500 dark:text-sky-400" />,
      route: '/vendors/photographer',
      x: -54,
      y: -88,
      index: 1,
      bg: 'bg-sky-50 dark:bg-sky-950/80',
      border: 'border-sky-200 dark:border-sky-800/50'
    },
    {
      label: 'Catering',
      shortLabel: 'Catering',
      icon: <FaUtensils className="text-lg text-emerald-500 dark:text-emerald-400" />,
      route: '/vendors/catering',
      x: 0,
      y: -105,
      index: 2,
      bg: 'bg-emerald-50 dark:bg-emerald-950/80',
      border: 'border-emerald-200 dark:border-emerald-800/50'
    },
    {
      label: 'Decoration',
      shortLabel: 'Decor',
      icon: <FaPalette className="text-lg text-rose-500 dark:text-rose-400" />,
      route: '/vendors/decor',
      x: 54,
      y: -88,
      index: 3,
      bg: 'bg-rose-50 dark:bg-rose-950/80',
      border: 'border-rose-200 dark:border-rose-800/50'
    },
    {
      label: 'Makeup Artists',
      shortLabel: 'Makeup',
      icon: <FaPaintBrush className="text-lg text-violet-500 dark:text-violet-400" />,
      route: '/vendors/makeup',
      x: 89,
      y: -42,
      index: 4,
      bg: 'bg-violet-50 dark:bg-violet-950/80',
      border: 'border-violet-200 dark:border-violet-800/50'
    },
  ];

  const handleNavigation = (route) => {
    navigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const itemVariants = {
    hidden: {
      scale: 0.4, // Changed from 0 to 0.4 so it has less distance to travel
      opacity: 0,
      x: 0,
      y: 0,
    },
    visible: (custom) => ({
      scale: 1,
      opacity: 1,
      x: custom.x,
      y: custom.y,
      transition: {
        type: 'spring',
        stiffness: 550, // Significantly increased for a fast snap
        damping: 22,    // Tuned to remove muddy floating
        delay: custom.index * 0.02, // Cut stagger delay in half
      },
    }),
    exit: (custom) => ({
      scale: 0.4,
      opacity: 0,
      x: 0,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 600,
        damping: 30,
        delay: (4 - custom.index) * 0.015, // Super fast exit stagger
      },
    }),
  };

  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.15 } }, // Slightly faster fade
    exit: { opacity: 0, transition: { duration: 0.15 } },
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-[#1e293b]/95 backdrop-blur-xl border-t border-gray-100 dark:border-[#334155] shadow-[0_-4px_25px_rgba(0,0,0,0.1)] px-4 pb-safe-bottom">
        <div className="relative flex justify-between items-end h-16 max-w-md mx-auto">
          {navItems.map((item, idx) => {
            const isActive = !item.isFloating && location.pathname === item.route;

            if (item.isFloating) {
              return (
                <div key={idx} className="flex-1 flex flex-col items-center justify-end pb-3 relative">
                  {/* Radial Menu Fan-out items */}
                  <AnimatePresence>
                    {isOpen && (
                      <div className="absolute bottom-[38px] left-1/2 -translate-x-1/2 w-0 h-0 z-40">
                        {radialItems.map((rItem) => (
                          <motion.button
                            key={rItem.route}
                            custom={rItem}
                            variants={itemVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            onClick={() => {
                              setIsOpen(false);
                              handleNavigation(rItem.route);
                            }}
                            className={`absolute w-[52px] h-[52px] rounded-full ${rItem.bg} border ${rItem.border} flex flex-col items-center justify-center shadow-xl active:scale-90 hover:scale-110 transition-transform duration-200`}
                            style={{
                              left: '50%',
                              top: '50%',
                              marginLeft: '-26px',
                              marginTop: '-26px',
                            }}
                          >
                            <div className="flex flex-col items-center justify-center mt-0.5">
                              {rItem.icon}
                              <span className="text-[9px] font-bold text-gray-800 dark:text-gray-100 mt-1 uppercase tracking-tight">
                                {rItem.shortLabel}
                              </span>
                            </div>
                          </motion.button>
                        ))}
                      </div>
                    )}
                  </AnimatePresence>

                  {/* Central Explore Button */}
                  <button
                    onClick={() => setIsOpen(!isOpen)}
                    className={`w-14 h-14 bg-white dark:bg-[#0f172a] rounded-full border-4 border-slate-50 dark:border-[#1e293b] flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-200 relative -top-4 z-50 ${
                      isOpen ? 'shadow-[0_0_20px_rgba(11,113,185,0.4)] border-[#0B71B9]/20' : 'shadow-[0_4px_16px_rgba(0,27,68,0.12)]'
                    }`}
                  >
                    <motion.div
                      animate={{ rotate: isOpen ? 135 : 0 }} // Rotates to create a sleek "X" close state feel
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }} // Sped up the button spin
                    >
                      <FaGlobe
                        className={`text-2xl transition-colors duration-200 ${
                          isOpen ? 'text-[#0B71B9]' : 'text-[#001B44] dark:text-white'
                        }`}
                      />
                    </motion.div>
                  </button>
                  <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 absolute bottom-1.5 uppercase tracking-tighter">
                    {item.label}
                  </span>
                </div>
              );
            }

            return (
              <button
                key={idx}
                onClick={() => {
                  if (item.onClick) {
                    item.onClick();
                  } else {
                    handleNavigation(item.route);
                  }
                }}
                className="flex-1 flex flex-col items-center justify-center h-full pb-1 focus:outline-none transition-colors relative group"
              >
                <div
                  className={`transition-all duration-200 ${
                    item.label === 'SOS'
                      ? 'scale-105 active:scale-95 text-red-600 dark:text-red-500'
                      : isActive 
                        ? 'text-[#0B71B9] scale-110' 
                        : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300 group-active:scale-95'
                  }`}
                >
                  {item.icon}
                </div>
                <span
                  className={`text-[9px] mt-1 font-extrabold uppercase tracking-tighter transition-colors ${
                    item.label === 'SOS'
                      ? 'text-red-600 dark:text-red-500'
                      : isActive 
                        ? 'text-[#0B71B9]' 
                        : 'text-gray-400 dark:text-gray-500'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}