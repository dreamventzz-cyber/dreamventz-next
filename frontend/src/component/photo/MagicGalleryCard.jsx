import React from "react";
import { motion } from "framer-motion";
import { FiImage } from "react-icons/fi";
import { ParticleCard } from "../Blog/MagicBentoUtils";

const MagicGalleryCard = ({
  category,
  index,
  hoveredCard,
  setHoveredCard,
  onClick,
  className = "",
}) => {
  const uniqueKey = `${category.id}-${index}`;

  return (
    <ParticleCard
      className={`relative flex-shrink-0 w-80 group cursor-pointer magic-card ${className}`}
      style={{
        scrollSnapAlign: "start",
        "--glow-intensity": "0",
        "--glow-x": "50%",
        "--glow-y": "50%",
        "--glow-radius": "250px",
      }}
      particleCount={6}
      enableTilt={true}
      enableMagnetism={false}
      clickEffect={true}
      onMouseEnter={() => setHoveredCard(uniqueKey)}
      onMouseLeave={() => setHoveredCard(null)}
      onClick={() => onClick(category.id)}
    >
      <motion.div
        onHoverStart={() => setHoveredCard(uniqueKey)}
        onHoverEnd={() => setHoveredCard(null)}
        whileHover={{ y: -8 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        {/* Enhanced Card Container with Magic Bento Glow */}
        <div className="relative h-80 rounded-3xl overflow-hidden shadow-lg group-hover:shadow-2xl transition-all duration-500 border border-white/20">
          {/* Magic Bento Glow Effect */}
          <div
            className="absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 pointer-events-none"
            style={{
              background: `radial-gradient(
                var(--glow-radius) circle at var(--glow-x) var(--glow-y),
                rgba(219, 39, 119, calc(var(--glow-intensity) * 0.15)) 0%,
                rgba(219, 39, 119, calc(var(--glow-intensity) * 0.08)) 20%,
                rgba(219, 39, 119, calc(var(--glow-intensity) * 0.03)) 40%,
                transparent 70%
              )`,
              opacity: "var(--glow-intensity)",
            }}
          />

          {/* Border Glow */}
          <div
            className="absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 pointer-events-none"
            style={{
              boxShadow: `0 0 20px rgba(219, 39, 119, calc(var(--glow-intensity) * 0.3)),
                         inset 0 0 20px rgba(219, 39, 119, calc(var(--glow-intensity) * 0.1))`,
              opacity: "var(--glow-intensity)",
            }}
          />

          {/* Image with Enhanced Hover Effects */}
          <motion.img
            src={category.img}
            alt={category.title}
            className="w-full h-full object-cover"
            initial={{ scale: 1 }}
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent group-hover:from-black/50 group-hover:via-black/20 transition-all duration-500"></div>

          {/* Enhanced Content Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <motion.div
              initial={{ y: 10, opacity: 0.8 }}
              whileHover={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <h3 className="text-xl font-bold mb-2 group-hover:text-blue-200 transition-colors duration-300">
                {category.title}
              </h3>

              {/* Subtle call to action */}
              <div className="flex items-center text-sm opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                <FiImage className="w-4 h-4 mr-2" />
                <span>Explore Gallery</span>
              </div>
            </motion.div>
          </div>

          {/* Subtle Border Enhancement on Hover */}
          <div className="absolute inset-0 border-2 border-transparent group-hover:border-blue-300/50 rounded-3xl transition-all duration-500"></div>

          {/* Additional Glow Effect on Hover */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <div className="absolute inset-0 bg-gradient-to-t from-pink-500/10 to-transparent rounded-3xl"></div>
          </div>
        </div>
      </motion.div>
    </ParticleCard>
  );
};

export default MagicGalleryCard;