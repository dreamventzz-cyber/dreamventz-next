// PATH: client/src/component/Cards/wcategory.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useMotionValue, useTransform } from "framer-motion";
import {
  FiPackage,
  FiMapPin,
  FiCamera,
  FiHeart,
  FiEdit3,
  FiVideo,
  FiCoffee,
  FiAward,
  FiMusic,
  FiBook,
  FiGift,
} from "react-icons/fi";

const DRAG_BUFFER = 0;
const VELOCITY_THRESHOLD = 500;
const GAP = 16;
const SPRING_OPTIONS = { type: "spring", stiffness: 300, damping: 30 };

const categoryCards = [
  {
    title: "Customize Package",
    description: "Create your perfect wedding package tailored to your needs, budget, and preferences",
    id: "customize-package",
    route: "/customize-package",
    image: "https://cdn.pixabay.com/photo/2016/11/18/22/21/bride-1837148_1280.jpg",
    icon: <FiPackage className="h-5 w-5 text-[#C9A84C]" />,
  },
  {
    title: "Event Venues",
    description: "Discover stunning event venues from luxurious hotels to scenic outdoor locations",
    id: "venues",
    route: "/event-venues",
    image: "https://cdn.pixabay.com/photo/2016/11/23/17/56/beach-1854076_1280.jpg",
    icon: <FiMapPin className="h-5 w-5 text-[#C9A84C]" />,
  },
  {
    title: "Photographers",
    description: "Capture your special moments with professional wedding photographers and cinematographers",
    id: "photographers",
    route: "/vendors/photographer",
    image: "https://cdn.pixabay.com/photo/2016/11/29/04/54/photographer-1867417_1280.jpg",
    icon: <FiCamera className="h-5 w-5 text-[#C9A84C]" />,
  },
  {
    title: "Makeup Artists",
    description: "Look radiant on your big day with expert bridal makeup artists and beauty professionals",
    id: "makeup-artists",
    route: "/vendors/makeup",
    image: "https://cdn.pixabay.com/photo/2017/05/31/22/49/makeup-2361910_1280.jpg",
    icon: <FiHeart className="h-5 w-5 text-[#C9A84C]" />,
  },
  {
    title: "Mehndi Artists",
    description: "Add elegance with intricate mehndi designs from skilled henna artists",
    id: "mehndi-artists",
    route: "/vendors/mehndi",
    image: "https://cdn.pixabay.com/photo/2017/10/08/16/06/mehndi-2830425_1280.jpg",
    icon: <FiEdit3 className="h-5 w-5 text-[#C9A84C]" />,
  },
  {
    title: "Caterers",
    description: "Delight your guests with delicious cuisine from top-rated catering services",
    id: "caterers",
    route: "/vendors/catering",
    image: "https://cdn.pixabay.com/photo/2014/04/05/11/27/buffet-315691_960_720.jpg",
    icon: <FiCoffee className="h-5 w-5 text-[#C9A84C]" />,
  },
  {
    title: "Decorators",
    description: "Transform your venue into a dream setting with creative event decorators",
    id: "decorators",
    route: "/vendors/decor",
    image: "https://images.pexels.com/photos/2306281/pexels-photo-2306281.jpeg?auto=compress&cs=tinysrgb&w=800",
    icon: <FiAward className="h-5 w-5 text-[#C9A84C]" />,
  },
  {
    title: "DJ & Bands",
    description: "Set the perfect mood with professional DJs and live music bands for your celebration",
    id: "dj-bands",
    route: "/vendors/dj",
    image: "https://cdn.pixabay.com/photo/2016/11/22/19/15/hand-1850120_960_720.jpg",
    icon: <FiMusic className="h-5 w-5 text-[#C9A84C]" />,
  },
  {
    title: "Artists",
    description: "Live performers who enhance events with music and stage performances.",
    id: "artists",
    route: "/vendors/artists",
    image: "https://cdn.pixabay.com/photo/2019/01/20/05/30/guitar-3943201_1280.jpg",
    icon: <FiBook className="h-5 w-5 text-[#C9A84C]" />,
  },
  {
    title: "Invites & Gifts",
    description: "Share your joy with beautiful wedding invitations and thoughtful gift services",
    id: "invites-gifts",
    route: "/vendors/invites",
    image: "https://cdn.pixabay.com/photo/2017/08/06/07/16/wedding-2589803_640.jpg",
    icon: <FiGift className="h-5 w-5 text-[#C9A84C]" />,
  },
];

function CarouselItem({
  item,
  index,
  itemWidth,
  trackItemOffset,
  x,
  transition,
  onItemClick,
  screenSize,
}) {
  const range = [
    -(index + 1) * trackItemOffset,
    -index * trackItemOffset,
    -(index - 1) * trackItemOffset,
  ];
  const outputRange = [15, 0, -15];
  const rotateY = useTransform(x, range, outputRange, { clamp: false });

  return (
    <motion.div
      key={`${item?.id ?? index}-${index}`}
      className="relative shrink-0 flex flex-col items-start justify-between rounded-[24px] overflow-hidden cursor-grab active:cursor-grabbing shadow-lg hover:shadow-2xl transition-all duration-300 border border-white/10 dark:border-white/5 group bg-[#001B44]"
      style={{
        width: itemWidth,
        height: screenSize.isMobile ? "320px" : "380px", 
        rotateY: rotateY,
      }}
      transition={transition}
      onClick={() => onItemClick(item.route)}
    >
      {/* Background Image */}
      <div 
        className="absolute inset-0 w-full h-full transition-transform duration-700 group-hover:scale-110"
        style={{
          backgroundImage: `url(${item.image})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      
      {/* Cinematic Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#001B44] via-[#001B44]/50 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-100" />

      {/* Content */}
      <div className="relative z-10 p-6 sm:p-8 w-full flex flex-col h-full justify-between">
        <div>
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur-md border border-white/30 shadow-sm mb-4 transition-transform duration-300 group-hover:-translate-y-1">
            {item.icon}
          </span>
        </div>

        <div>
          <h3 className={`mb-3 font-serif font-bold ${screenSize.isMobile ? 'text-xl' : 'text-2xl'} text-white drop-shadow-md leading-tight`}>
            {item.title}
          </h3>
          <p className={`${screenSize.isMobile ? 'text-xs' : 'text-sm'} text-white/70 line-clamp-3 leading-relaxed font-medium`}>
            {item.description}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function Carousel({
  items = categoryCards,
  baseWidth = 1000, 
  autoplay = true,
  autoplayDelay = 3000,
  pauseOnHover = true,
  loop = true,
}) {
  const [screenSize, setScreenSize] = useState({ width: 0, isMobile: false });
  
  useEffect(() => {
    const updateScreenSize = () => {
      const width = window.innerWidth;
      setScreenSize({ width, isMobile: width < 768 });
    };
    updateScreenSize();
    window.addEventListener('resize', updateScreenSize);
    return () => window.removeEventListener('resize', updateScreenSize);
  }, []);

  const centerItemWidth = screenSize.isMobile ? Math.min(280, screenSize.width - 60) : 618;
  const itemWidth = centerItemWidth;
  const trackItemOffset = itemWidth + GAP;
  const adjacentImageVisible = screenSize.isMobile ? itemWidth * 0.15 : (baseWidth - 618) / 2;
  const responsiveBaseWidth = screenSize.isMobile ? 
    Math.min(itemWidth + (adjacentImageVisible * 2) + 16, screenSize.width) : baseWidth;
  
  const navigate = useNavigate();

  const itemsForRender = useMemo(() => {
    if (!loop) return items;
    if (items.length === 0) return [];
    return [items[items.length - 1], ...items, items[0]];
  }, [items, loop]);

  const [position, setPosition] = useState(loop ? 1 : 0);
  const x = useMotionValue(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const containerRef = useRef(null);

  useEffect(() => {
    if (pauseOnHover && containerRef.current) {
      const container = containerRef.current;
      const handleMouseEnter = () => setIsHovered(true);
      const handleMouseLeave = () => setIsHovered(false);
      container.addEventListener("mouseenter", handleMouseEnter);
      container.addEventListener("mouseleave", handleMouseLeave);
      return () => {
        container.removeEventListener("mouseenter", handleMouseEnter);
        container.removeEventListener("mouseleave", handleMouseLeave);
      };
    }
  }, [pauseOnHover]);

  // FIXED: Autoplay Bug - Switched to setTimeout dependent on `position` + animation states
  // This ensures the timer resets if the user drags or clicks manually and doesn't conflict during transitions.
  useEffect(() => {
    if (!autoplay || itemsForRender.length <= 1) return;
    if (pauseOnHover && isHovered) return;
    if (isAnimating || isJumping) return; // Safety check: Wait for animation to finish before starting timer!

    const timer = setTimeout(() => {
      setPosition((prev) => Math.min(prev + 1, itemsForRender.length - 1));
    }, autoplayDelay);

    return () => clearTimeout(timer);
  }, [position, autoplay, autoplayDelay, isHovered, pauseOnHover, itemsForRender.length, isAnimating, isJumping]);

  useEffect(() => {
    const startingPosition = loop ? 1 : 0;
    setPosition(startingPosition);
    x.set(-startingPosition * trackItemOffset);
  }, [items.length, loop, trackItemOffset, x]);

  const effectiveTransition = isJumping ? { duration: 0 } : SPRING_OPTIONS;

  const handleAnimationStart = () => setIsAnimating(true);

  const handleAnimationComplete = () => {
    if (!loop || itemsForRender.length <= 1) {
      setIsAnimating(false);
      return;
    }
    const lastCloneIndex = itemsForRender.length - 1;

    if (position === lastCloneIndex) {
      setIsJumping(true);
      setPosition(1);
      x.set(-1 * trackItemOffset);
      setTimeout(() => { setIsJumping(false); setIsAnimating(false); }, 50);
      return;
    }

    if (position === 0) {
      setIsJumping(true);
      setPosition(items.length);
      x.set(-items.length * trackItemOffset);
      setTimeout(() => { setIsJumping(false); setIsAnimating(false); }, 50);
      return;
    }
    setIsAnimating(false);
  };

  const handleDragEnd = (_, info) => {
    const { offset, velocity } = info;
    const direction =
      offset.x < -DRAG_BUFFER || velocity.x < -VELOCITY_THRESHOLD ? 1 :
      offset.x > DRAG_BUFFER || velocity.x > VELOCITY_THRESHOLD ? -1 : 0;

    if (direction === 0) return;
    setPosition((prev) => Math.max(0, Math.min(prev + direction, itemsForRender.length - 1)));
  };

  const handleItemClick = (route) => {
    navigate(route);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const dragProps = loop ? {} : {
    dragConstraints: { left: -trackItemOffset * Math.max(itemsForRender.length - 1, 0), right: 0 },
  };

  const activeIndex = items.length === 0 ? 0 : loop ? (position - 1 + items.length) % items.length : Math.min(position, items.length - 1);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto"
      style={{
        width: `${responsiveBaseWidth}px`,
        overflow: 'visible',
      }}
    >
      <motion.div
        className="flex"
        drag={isAnimating ? false : "x"}
        {...dragProps}
        style={{
          width: itemWidth,
          gap: `${GAP}px`,
          perspective: 1200,
          perspectiveOrigin: `${position * trackItemOffset + itemWidth / 2}px 50%`,
          x,
          marginLeft: `${(responsiveBaseWidth - itemWidth) / 2}px`,
        }}
        onDragEnd={handleDragEnd}
        animate={{ x: -(position * trackItemOffset) }}
        transition={effectiveTransition}
        onAnimationStart={handleAnimationStart}
        onAnimationComplete={handleAnimationComplete}
      >
        {itemsForRender.map((item, index) => (
          <CarouselItem
            key={`${item?.id ?? index}-${index}`}
            item={item}
            index={index}
            itemWidth={itemWidth}
            trackItemOffset={trackItemOffset}
            x={x}
            transition={effectiveTransition}
            onItemClick={handleItemClick}
            screenSize={screenSize}
          />
        ))}
      </motion.div>

      {/* Pagination Dots */}
      <div className="flex w-full justify-center mt-8">
        <div className="flex justify-center gap-2.5">
          {items.map((_, index) => (
            <motion.div
              key={index}
              className={`h-2.5 rounded-full cursor-pointer transition-colors duration-300 ${
                activeIndex === index ? "bg-[#C9A84C] w-8" : "bg-gray-300 dark:bg-gray-600 w-2.5"
              }`}
              onClick={() => setPosition(loop ? index + 1 : index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

const Allcategory = () => {
  const [screenSize, setScreenSize] = useState({ width: 0, isMobile: false });
  
  useEffect(() => {
    const updateScreenSize = () => {
      const width = window.innerWidth;
      setScreenSize({ width, isMobile: width < 768 });
    };
    updateScreenSize();
    window.addEventListener('resize', updateScreenSize);
    return () => window.removeEventListener('resize', updateScreenSize);
  }, []);

  return (
    // FIXED: Standardized section spacing to py-16 lg:py-20 to match global rhythm
    <section className="w-full py-16 lg:py-20 bg-white dark:bg-[#0f172a] overflow-hidden border-t border-gray-100 dark:border-[#334155]">
      {/* FIXED: Standardized header spacing to mb-12 lg:mb-16 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 lg:mb-16 text-center">
        {/* FIXED: Typography margin mb-4 */}
        <span className="inline-block bg-[#0B71B9]/10 dark:bg-[#C9A84C]/10 text-[#0B71B9] dark:text-[#C9A84C] text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
          Discover
        </span>
        {/* FIXED: Typography margin mb-4 */}
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#001B44] dark:text-[#e2e8f0] leading-tight mb-4">
          Popular Category Searches
        </h2>
        <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
          Swipe through our most requested services and find the perfect professionals to bring your dream event to life.
        </p>
      </div>

      <div className="flex justify-center w-full">
        <div style={{ height: screenSize.isMobile ? "400px" : "480px", position: "relative" }}>
          <Carousel 
            loop 
            autoplay 
            pauseOnHover 
            baseWidth={screenSize.isMobile ? Math.min(280 + (280 * 0.3) + 16, screenSize.width) : 1000} 
          />
        </div>
      </div>
    </section>
  );
};

export default Allcategory;