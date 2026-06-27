import { useNavigate } from "react-router-dom";
import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiChevronLeft, FiChevronRight, FiImage } from "react-icons/fi";
import { GlobalSpotlight, useMobileDetection } from "../Blog/MagicBentoUtils";
import MagicGalleryCard from "./MagicGalleryCard";
import "./MagicGallery.css";

const Photo = () => {
  const navigate = useNavigate();
  const carouselRef = useRef(null);
  const gridRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [hoveredCard, setHoveredCard] = useState(null);
  const isMobile = useMobileDetection();

  const categories = [
    {
      id: "groom-dress",
      title: "Groom Wedding Dress",
      img: "https://img.freepik.com/free-photo/stylish-groom_1157-13809.jpg?t=st=1735470802~exp=1735474402~hmac=f69641f4dbe5a3bdf65df433fb306569d38dc194e7cb3312ca64194d9b7fdd95&w=996",
    },
    {
      id: "couple-outfits",
      title: "Couple Outfits",
      img: "https://cdn.pixabay.com/photo/2023/05/26/12/31/couple-8019370_1280.jpg",
    },
    {
      id: "wedding-sarees",
      title: "Wedding Sarees",
      img: "https://img.freepik.com/free-photo/beautiful-young-woman-wearing-sari_23-2149502963.jpg?t=st=1735470961~exp=1735474561~hmac=acdd6821dce13e70e51a10c30e3db823f9c1bc8bfb57ff3ac3103078f9d2800a&w=996",
    },
    {
      id: "mehndi-designs",
      title: "Mehndi Designs",
      img: "https://cdn.pixabay.com/photo/2019/07/24/10/43/mehndi-design-4359883_1280.jpg",
    },
    {
      id: "wedding-hairstyles",
      title: "Wedding Hairstyles",
      img: "https://cdn.pixabay.com/photo/2016/04/26/22/31/bride-1355473_1280.jpg",
    },
    {
      id: "bride-wedding-dresses",
      title: "Bride Wedding Dresses",
      img: "https://cdn.pixabay.com/photo/2016/11/14/04/25/bride-1822587_640.jpg",
    },
    {
      id: "wedding-decoration",
      title: "Wedding Decoration",
      img: "https://cdn.pixabay.com/photo/2016/11/23/17/56/flowers-1854075_1280.jpg",
    },
    {
      id: "wedding-jewellery",
      title: "Wedding Jewellery",
      img: "https://cdn.pixabay.com/photo/2018/02/27/03/15/gold-3184582_1280.jpg",
    },
  ];

  const infiniteCategories = [...categories, ...categories, ...categories];

  const scrollToIndex = (index, smooth = true) => {
    if (carouselRef.current) {
      const cardWidth = 320; // width + gap
      const scrollPosition = index * cardWidth;

      if (smooth) {
        carouselRef.current.scrollTo({
          left: scrollPosition,
          behavior: "smooth",
        });
      } else {
        carouselRef.current.scrollLeft = scrollPosition;
      }
    }
  };

  const scrollLeft = () => {
    setCurrentIndex((prev) => {
      const newIndex = prev - 1;
      scrollToIndex(newIndex);
      return newIndex;
    });
  };

  const scrollRight = () => {
    setCurrentIndex((prev) => {
      const newIndex = prev + 1;
      scrollToIndex(newIndex);
      return newIndex;
    });
  };

  useEffect(() => {
    let interval;
    if (isAutoPlaying) {
      interval = setInterval(() => {
        scrollRight();
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isAutoPlaying, currentIndex]);

  // Initialize starting position
  useEffect(() => {
    // Start from middle section to allow infinite scrolling
    const startIndex = categories.length;
    setCurrentIndex(startIndex);
    scrollToIndex(startIndex, false);
  }, []);

  // Handle infinite scroll reset
  useEffect(() => {
    const handleScroll = () => {
      if (!carouselRef.current) return;

      const scrollLeft = carouselRef.current.scrollLeft;
      const cardWidth = 320;
      const currentPos = Math.round(scrollLeft / cardWidth);

      // Update current index based on scroll position
      setCurrentIndex(currentPos);

      // Seamless infinite scroll reset without jarring jumps
      if (currentPos >= infiniteCategories.length - categories.length) {
        // When reaching the end, silently reset to beginning of second set
        const resetPos = categories.length;
        requestAnimationFrame(() => {
          carouselRef.current.scrollLeft = resetPos * cardWidth;
          setCurrentIndex(resetPos);
        });
      } else if (currentPos <= 0) {
        // When reaching the beginning, silently reset to end of second set
        const resetPos = infiniteCategories.length - categories.length * 2;
        requestAnimationFrame(() => {
          carouselRef.current.scrollLeft = resetPos * cardWidth;
          setCurrentIndex(resetPos);
        });
      }
    };

    const carousel = carouselRef.current;
    if (carousel) {
      carousel.addEventListener("scroll", handleScroll, { passive: true });
      return () => carousel.removeEventListener("scroll", handleScroll);
    }
  }, []);

  const handleCategoryClick = (id) => {
    navigate(`/gallery-layout/${id}`);
    window.scrollTo(0, 0);
  };

  const pauseAutoPlay = () => setIsAutoPlaying(false);
  const resumeAutoPlay = () => setIsAutoPlaying(true);

  return (
    <div
      className="relative mt-12 mx-4 lg:mx-20 magic-gallery-section rounded-3xl bg-gradient-to-br from-white/50 to-blue-50/50 p-6"
      ref={gridRef}
    >
      <br />
      <br />
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="font-serif text-3xl sm:text-5xl text-center font-bold text-[#0B71B9] mb-8"
      >
        Gallery
      </motion.h2>

      {/* Global Spotlight Effect */}
      <GlobalSpotlight
        gridRef={gridRef}
        disableAnimations={isMobile}
        enabled={!isMobile}
        selectorClass=".magic-card"
      />

      <div
        // UPDATED: Background color set to [#0B71B9]
        className="relative overflow-hidden rounded-3xl bg-blue-50/50 p-6 border border-[#0B71B9]/50 shadow-lg"
        onMouseEnter={pauseAutoPlay}
        onMouseLeave={resumeAutoPlay}
      >
        {/* Enhanced Left Arrow */}
        <button
          onClick={scrollLeft}
          // UPDATED: Arrow colors for contrast against blue bg
          className="absolute left-4 top-1/2 transform -translate-y-1/2 z-20 bg-white/90 hover:bg-white text-[#0B71B9] p-3 rounded-full shadow-lg border-2 border-transparent transition-all duration-300 group"
          aria-label="Previous images"
        >
          <FiChevronLeft className="w-6 h-6 group-hover:scale-110 transition-transform" />
        </button>

        {/* Enhanced Right Arrow */}
        <button
          onClick={scrollRight}
          // UPDATED: Arrow colors for contrast against blue bg
          className="absolute right-4 top-1/2 transform -translate-y-1/2 z-20 bg-white/90 hover:bg-white text-[#0B71B9] p-3 rounded-full shadow-lg border-2 border-transparent transition-all duration-300 group"
          aria-label="Next images"
        >
          <FiChevronRight className="w-6 h-6 group-hover:scale-110 transition-transform" />
        </button>

        {/* Enhanced Carousel */}
        <div
          ref={carouselRef}
          className="flex gap-6 overflow-x-auto scrollbar-hide scroll-smooth py-4" // added py-4 for spacing
          style={{
            scrollSnapType: "x mandatory",
            msOverflowStyle: "none",
            scrollbarWidth: "none",
          }}
        >
          {infiniteCategories.map((category, index) => (
            <div key={`${category.id}-${index}`} className="flex-shrink-0">
               {/* Note: You might need to check MagicGalleryCard styles 
                 to ensure text inside cards is visible if the cards are transparent. 
                 Assuming cards have their own backgrounds. 
               */}
              <MagicGalleryCard
                category={category}
                index={index}
                hoveredCard={hoveredCard}
                setHoveredCard={setHoveredCard}
                onClick={handleCategoryClick}
              />
            </div>
          ))}
        </div>

        {/* Enhanced Progress Indicators */}
        <div className="flex justify-center mt-6 space-x-2">
          {categories.map((_, index) => {
            const normalizedIndex =
              ((currentIndex % categories.length) + categories.length) %
              categories.length;
            const isActive = normalizedIndex === index;

            return (
              <motion.button
                key={index}
                onClick={() => {
                  const targetIndex = categories.length + index;
                  setCurrentIndex(targetIndex);
                  scrollToIndex(targetIndex);
                }}
                // UPDATED: Indicator colors (White active, White/40 inactive)
                className={`h-2 rounded-full transition-all duration-300 ${
                  isActive
                    ? "w-8 bg-white"
                    : "w-2 bg-white/40 hover:bg-white/60"
                }`}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
                aria-label={`Go to slide ${index + 1}`}
              />
            );
          })}
        </div>
      </div>

      <br />
    </div>
  );
};

export default Photo;