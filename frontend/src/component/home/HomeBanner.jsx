import React, {
  useState,
  useEffect,
  useRef,
} from "react";
import { motion } from "framer-motion";
import {
  FaMicrophoneAlt,
  FaCamera,
  FaUtensils,
  FaPaintBrush,
  FaHeadphones,
  FaCheckCircle,
  FaUsers,
  FaGift,
  FaStar,
  FaMusic,
  FaSprayCan,
  FaChevronDown,
  FaMagic,
  FaArrowRight,
  FaClock,
  FaHeart,
  FaSmile,
  FaCalendarCheck,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ParticleCard } from "../Blog/MagicBento";
import ConsultationModal from "../../components/ConsultationModal";

const CATEGORIES = [
  { icon: <FaGift className="text-[#0B71B9] text-2xl" />, label: "Event Packages", route: "/event-planning-services" },
  { icon: <FaMicrophoneAlt className="text-[#0B71B9] text-2xl" />, label: "Stage & Sound", route: "/stage-and-sound" },
  { icon: <FaCamera className="text-[#0B71B9] text-2xl" />, label: "Photographer", route: "vendors/photographer" },
  { icon: <FaUtensils className="text-[#0B71B9] text-2xl" />, label: "Catering", route: "vendors/caterers" },
  { icon: <FaPaintBrush className="text-[#0B71B9] text-2xl" />, label: "Decoration", route: "vendors/decorators" },
  { icon: <FaHeadphones className="text-[#0B71B9] text-2xl" />, label: "DJ & Music", route: "vendors/dj" },
  { icon: <FaMagic className="text-[#0B71B9] text-2xl" />, label: "Customize Package", route: "/customize-package" },
  { icon: <FaSprayCan className="text-[#0B71B9] text-2xl" />, label: "Makeup Artist", route: "/makeup-artist" },
  { icon: <FaMusic className="text-[#0B71B9] text-2xl" />, label: "Artists", route: "/artists" },
];

const CAROUSEL_IMAGES = [
  { url: "https://images.pexels.com/photos/169192/pexels-photo-169192.jpeg", alt: "Luxury Wedding Setup", caption: "Dream Weddings" },
  { url: "https://images.pexels.com/photos/35042249/pexels-photo-35042249.jpeg", alt: "Corporate Event", caption: "Corporate Excellence" },
  { url: "https://images.pexels.com/photos/1857157/pexels-photo-1857157.jpeg", alt: "Birthday Celebration", caption: "Birthday Magic" },
  { url: "https://images.pexels.com/photos/1763068/pexels-photo-1763068.jpeg", alt: "Concert Stage", caption: "Live Entertainment" },
  { url: "https://images.pexels.com/photos/30486986/pexels-photo-30486986.png", alt: "Proposal Setup", caption: "Romantic Proposals" }
];

const transformVenueToCard = (venue) => {
  const formatPrice = (venue) => {
    if (venue.pricing?.basePrice) return `₹${venue.pricing.basePrice}`;
    if (venue.rentPrice) return `₹${venue.rentPrice}`;
    if (venue.pricing?.perPerson) return `₹${venue.pricing.perPerson}/person`;
    return "Contact for pricing";
  };

  return {
    to: `/event-venue/${venue._id}`,
    imgSrc: venue.CoverImage || venue.coverImgSrc || "https://images.pexels.com/photos/169192/pexels-photo-169192.jpeg",
    alt: venue.name,
    title: venue.name,
    description: venue.description || `${venue.location || ""} ${venue.city || ""}`.trim(),
    price: venue.price || null,
    pricing: venue.pricing || null,
    rentPrice: venue.rentPrice || null,
    priceText: formatPrice(venue),
    verified: venue.verified || venue.status === "active",
    capacity: venue.capacity || venue.pax,
    location: venue.location || venue.city,
  };
};

const SVGAvatar = ({ initial, index }) => {
  const colors = [
    { bg: '#0B71B9', text: '#FFFFFF' },
    { bg: '#C9A84C', text: '#FFFFFF' },
    { bg: '#001B44', text: '#FFFFFF' },
    { bg: '#0B71B9', text: '#FFFFFF' },
  ];
  const colorScheme = colors[index % colors.length];
  return (
    <div className="w-10 h-10 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-white font-bold text-sm" style={{ backgroundColor: colorScheme.bg, color: colorScheme.text }}>
      {initial}
    </div>
  );
};

const ImageCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [imagesLoaded, setImagesLoaded] = useState({});
  const timeoutRef = useRef(null);

  const resetTimeout = () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); };

  useEffect(() => {
    resetTimeout();
    timeoutRef.current = setTimeout(() => setCurrentIndex((prevIndex) => prevIndex === CAROUSEL_IMAGES.length - 1 ? 0 : prevIndex + 1), 4000);
    return () => resetTimeout();
  }, [currentIndex]);

  return (
    <div className="relative w-full max-w-[600px] mx-auto group">
      <div className="relative h-[300px] sm:h-[400px] md:h-[450px] lg:h-[500px] overflow-hidden rounded-xl shadow-2xl">
        {CAROUSEL_IMAGES.map((image, index) => (
          <div key={index} className={`absolute w-full h-full transition-all duration-700 ease-in-out transform ${index === currentIndex ? "opacity-100 scale-100 translate-x-0 z-10" : "opacity-0 scale-105 translate-x-full z-0"}`}>
            <img
              src={image.url}
              alt={image.alt}
              className="w-full h-full object-cover"
              onLoad={() => setImagesLoaded(prev => ({ ...prev, [index]: true }))}
              loading={index === 0 ? "eager" : "lazy"}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 text-white">
              <p className="text-xl sm:text-2xl font-serif font-bold mb-2">{image.caption}</p>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-[#C9A84C]">
                <FaStar /> <span>Premium Event Execution</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const VenueMagicBento = ({ venueData }) => {
  const navigate = useNavigate();
  const [imageErrors, setImageErrors] = useState({});

  return (
    <div className="w-full">
      {/* 
        FIXED: Removed inner max-w-7xl and redundant px classes 
        Changed gap-4 to gap-6 lg:gap-8 to adhere to standard spacing system
      */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8 w-full">
        {venueData.map((venue, index) => {
          const normalizePrice = (value) => {
            if (!value) return null;
            const str = String(value).toLowerCase();
            if (str === "na" || str === "n/a" || str.includes("not available")) return null;
            const match = str.match(/\d+/);
            return match ? match[0] : null;
          };

          const vegPrice = normalizePrice(venue.price?.veg);
          const nonVegPrice = normalizePrice(venue.price?.nonVeg);
          const cols = (vegPrice && nonVegPrice) ? "grid-cols-2" : "grid-cols-1";

          return (
            <ParticleCard
              key={index}
              className="flex flex-col h-full w-full bg-white dark:bg-[#1e293b] rounded-xl border border-gray-100 dark:border-[#334155] overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl relative group"
              style={{ borderTop: "2px solid #C9A84C" }}
              onClick={() => { navigate(venue.to); window.scrollTo(0,0); }}
            >
              <div className="relative h-48 overflow-hidden bg-gray-100">
                <img
                  src={venue.imgSrc}
                  alt={venue.alt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={() => setImageErrors(prev => ({ ...prev, [index]: true }))}
                />
                {venue.verified && (
                  <div className="absolute top-2 left-2 bg-[#0B71B9] text-white text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-md flex items-center gap-1 shadow-sm z-10">
                    <FaCheckCircle /> Verified
                  </div>
                )}
              </div>

              <div className="flex flex-col flex-grow p-5">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#C9A84C] mb-2">VENUE</span>
                <h3 className="font-serif font-bold text-base text-[#001B44] dark:text-[#e2e8f0] line-clamp-1 mb-1">{venue.title}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 font-sans">{venue.description}</p>

                {venue.capacity && (
                  <div className="mt-4 pb-4 flex items-center gap-1 text-[#0B71B9] text-xs font-semibold border-b border-gray-100 dark:border-[#334155]">
                    <FaUsers /> <span>{venue.capacity} guests max</span>
                  </div>
                )}

                <div className="mt-auto pt-4 space-y-3">
                  <div className={`grid ${cols} gap-2 text-xs font-bold text-center`}>
                    {vegPrice && <div className="p-2.5 bg-slate-50 dark:bg-[#0f172a] rounded-lg text-emerald-600">Veg ₹{vegPrice}</div>}
                    {nonVegPrice && <div className="p-2.5 bg-slate-50 dark:bg-[#0f172a] rounded-lg text-amber-600">Non-Veg ₹{nonVegPrice}</div>}
                  </div>
                  <button className="w-full bg-[#0B71B9] text-white py-2.5 px-4 rounded-lg text-xs font-semibold hover:bg-[#001B44] transition-colors duration-200">
                    View Details
                  </button>
                </div>
              </div>
            </ParticleCard>
          );
        })}
      </div>
    </div>
  );
};

export default function DreamventzHomepage({ hideHero = false }) {
  const [venueRecommendations, setVenueRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activePainPoint, setActivePainPoint] = useState(0);
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const cardVariants = {
    hidden: { y: 25, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
      },
    },
    hover: {
      scale: 1.05,
      y: -5,
      borderColor: "rgba(201, 168, 76, 0.6)",
      boxShadow: "0 12px 20px -8px rgba(201, 168, 76, 0.22)",
    },
    tap: {
      scale: 0.97,
    },
  };

  useEffect(() => {
    axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/venue`)
      .then(res => {
        const data = Array.isArray(res.data.venues) ? res.data.venues : [];
        setVenueRecommendations(data.slice(0, 4));
      })
      .catch(() => console.error("Failed to load venues"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setActivePainPoint((prev) => (prev + 1) % 4), 3000);
    return () => clearInterval(interval);
  }, []);

  const painPoints = [
    { icon: <FaClock className="text-[#0B71B9]" />, text: "Stop wasting hours researching vendors" },
    { icon: <FaHeart className="text-[#0B71B9]" />, text: "Eliminate the stress of coordination" },
    { icon: <FaSmile className="text-[#0B71B9]" />, text: "No more hidden costs or surprises" },
    { icon: <FaCalendarCheck className="text-[#0B71B9]" />, text: "Your perfect event, guaranteed" }
  ];

  if (loading) return (
    <div className="flex justify-center items-center py-20">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0B71B9]" />
    </div>
  );

  return (
    <div className="bg-white dark:bg-[#0f172a] min-h-screen">
      {/* 
        FIXED: Increased top padding (pt-16 lg:pt-20) for better hero rhythm 
        Standardized px-4 sm:px-6 
      */}
      {/* Recommended Grid Layout */}
      {/* FIXED: Upgraded py-10 to standard py-16 lg:py-20 scale */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <div className="text-center mb-12">
          {/* FIXED: mb-2 -> mb-4 for heading to paragraph spacing */}
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B71B9] mb-4">Recommended Venues</h3>
          <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 max-w-xl mx-auto">Hand-picked premium spaces vetted for dynamic scale, pristine hospitality, and transparent quotation.</p>
        </div>
        
        {venueRecommendations.length > 0 ? (
          <VenueMagicBento venueData={venueRecommendations.map(transformVenueToCard)} />
        ) : (
          <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow p-8 text-center text-gray-500">No venues currently listed matching the filter parameters.</div>
        )}
      </section>

      <ConsultationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}