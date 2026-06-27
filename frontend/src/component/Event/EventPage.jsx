import React, { useState, useEffect, useRef } from "react";
import { useParams, useSearchParams, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { selectLoggedInUser } from "../UserLogin/authSlice";
import {
  Calendar,
  MapPin,
  Clock,
  Ticket,
  Users,
  Heart,
  Share2,
  ArrowLeft,
  Globe,
  Timer,
  UserCheck,
  Home,
  Armchair,
  Baby,
  Dog,
} from "lucide-react";

const EventPage = () => {
  const user = useSelector(selectLoggedInUser);
  const { eventSlug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ticketCount, setTicketCount] = useState(1);
  const [selectedTicketType, setSelectedTicketType] =
    useState("registeration_fee");
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showFloatingButton, setShowFloatingButton] = useState(false);
  const bookingSidebarRef = useRef(null);

  // Sample event data - in real implementation, this would come from API
  const sampleEvents = {
    "anime-social-mumbai-chapter": {
      id: 1,
      title: "Anime Social: Mumbai Chapter",
      subtitle:
        "Anime. People. Vibes. (The Ultimate Otaku Meetup)",
      date: "February 8, 2026",
      time: "2:00 PM - 5:00 PM",
      venue: "The Social House",
      location: "Craftbar, Bandra",
      mapUrl:
        "https://www.google.com/maps/place/Craftbar/@19.0605571,72.8516494,823m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3be7c8e01d983e2f:0x8c21c577f5500826!8m2!3d19.0605571!4d72.8516494!16s%2Fg%2F11c2j38fdv!5m1!1e1?entry=ttu&g_ep=EgoyMDI2MDEyMC4wIKXMDSoASAFQAw%3D%3D",
      price: {
        registeration_fee: 99,
      },
      description: [
        "Keep it exciting but welcoming. You want them to feel like they’ve found their tribe.Mumbai, the wait is over! 🌟",
        "We are bringing the city’s first-ever dedicated Anime Social. Whether you're a veteran weeb, a casual watcher, or just love the aesthetic, this is your space.",
        "Come for the anime, stay for the vibes.We are ditching the awkward small talk and diving straight into what matters: Who is the best Jojo? Is One Piece really too long?This isn't a convention—it's a curated social experience designed to help you find your Nakama(crew).",
      ],
      image:
        "/anime_social_banner.png",
      gallery: [
        "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
        "https://images.unsplash.com/photo-1543269865-cbf427effbad?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
        "https://images.unsplash.com/photo-1511632765486-a01980e01a18?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
      ],
      highlights: [
        "🎌 Otaku Icebreakers: Skip the boring \"what do you do?\" and start with \"what are you watching?\".",
        "🗣️ Hot Take Debates: Friendly discussions on trending anime topics and unpopular opinions.",
        "🧠 Anime Trivia & Games: Test your power level with quizzes and fun challenges.",
        "🎵 Lo-Fi & OST Vibes: A curated playlist of iconic openings and chill beats to set the mood.",
        "🍹 Refreshments: [Mention if a drink/snack is included, e.g., \"Complimentary Mocktail on entry\"].",
        "🤝 Networking: Connect with fellow fans, artists, and creators in Mumbai.",
      ],
      eventGuide: {
        language: ["English", "Hindi", "Hinglish"],
        duration: "2 Hours",
        ticketsNeeded: "18 yrs & above",
        entryAllowed: "18 yrs & above",
        layout: "Indoor",
        seatingArrangement: "Seated",
        kidFriendly: false,
        petFriendly: true,
      },
      whyAttend: [
        "Find Your Squad: Finally meet people who understand your references.",
        "First of its Kind: Be part of Mumbai's first exclusive anime social mixer.",
        "No Cosplay Pressure: Come as you are! (Though cosplay is always welcome).",
      ],
      whoShouldAttend: [
        "Those excited to meet new people and enjoy a unique, fun networking experience.",
        "Professionals interested in building authentic connections.",
        "Individuals looking for an afternoon of light-hearted fun, laughter, and potential new friendships.",
      ],
      organizer: {
        name: "Social Vibes Entertainment",
        image:
          "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
      },
      capacity: 150,
      booked: 87,
    },
  };

  useEffect(() => {
    // Scroll to top when component mounts or route changes
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    return () => {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "auto";
      }
    };
  }, [eventSlug, location.pathname]);

  useEffect(() => {
    // Simulate API call
    const loadEventData = () => {
      setLoading(true);
      setTimeout(() => {
        const event = sampleEvents[eventSlug];
        if (event) {
          setEventData(event);
        }
        setLoading(false);
      }, 1000);
    };

    loadEventData();
  }, [eventSlug]);

  // Handle floating button visibility on mobile
  useEffect(() => {
    if (!eventData || !bookingSidebarRef.current) return;

    const checkScrollPosition = () => {
      // Only show floating button on mobile (screen width < 1024px)
      const isMobile = window.innerWidth < 1024;
      
      if (!isMobile) {
        setShowFloatingButton(false);
        return;
      }

      const sidebarElement = bookingSidebarRef.current;
      if (!sidebarElement) return;

      const rect = sidebarElement.getBoundingClientRect();
      const isVisible = rect.top <= window.innerHeight && rect.bottom >= 0;
      
      // Show floating button if sidebar is not yet visible
      setShowFloatingButton(!isVisible);
    };

    // Check on mount and scroll
    checkScrollPosition();
    window.addEventListener("scroll", checkScrollPosition);
    window.addEventListener("resize", checkScrollPosition);

    return () => {
      window.removeEventListener("scroll", checkScrollPosition);
      window.removeEventListener("resize", checkScrollPosition);
    };
  }, [eventData]);

  const handleBookTickets = () => {
    // Handle ticket booking logic
    console.log(
      `Booking ${ticketCount} ${selectedTicketType} tickets for ${eventData.title}`,
    );
  };

  const calculateTotalPrice = () => {
    if (!eventData) return 0;

    const price = Number(eventData?.price?.[selectedTicketType]) || 0;
    const count = Number(ticketCount) || 0;

    return price * count;
  };

  const toggleWishlist = () => {
    setIsWishlisted(!isWishlisted);
  };

  const shareEvent = () => {
    if (navigator.share) {
      navigator.share({
        title: eventData.title,
        text: eventData.description,
        url: window.location.href,
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert("Event link copied to clipboard!");
    }
  };

  const goBack = () => {
    navigate("/");
  };

  const openVenueInMaps = () => {
    window.open(eventData.mapUrl, "_blank");
  };

  const handleloginBookTickets = () => {
    const bookingState = {
      event: {
        title: eventData.title,
        date: eventData.date,
        time: eventData.time,
      },
      tickets: ticketCount,
      total: calculateTotalPrice(),
      ticketType: selectedTicketType,
      eventId: eventData.id,
      eventPagePath: location.pathname, // Store event page path for back navigation
    };

    if (!user) {
      navigate("/userlogin", {
        state: {
          redirectTo: location.pathname,
          bookingData: bookingState,
        },
      });
      return;
    }

    // If logged in → go to test-booking
    navigate("/test-booking", {
      state: bookingState,
    });
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-pink-300 border-t-pink-600 rounded-full"
        />
      </div>
    );
  }

  if (!eventData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Event Not Found
          </h1>
          <p className="text-gray-600 mb-8">
            The event you're looking for doesn't exist.
          </p>
          <button
            onClick={goBack}
            className="bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const progressPercentage = (eventData.booked / eventData.capacity) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={goBack}
            className="flex items-center text-gray-600 hover:text-pink-600 transition-colors px-2 py-1 md:px-0 md:py-0"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            <span className="hidden md:inline">Back</span>
          </button>
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleWishlist}
              className={`p-2 rounded-full transition-colors ${isWishlisted
                ? "text-red-500"
                : "text-gray-400 hover:text-red-500"
                }`}
            >
              <Heart
                className={`w-6 h-6 ${isWishlisted ? "fill-current" : ""}`}
              />
            </button>
            <button
              onClick={shareEvent}
              className="p-2 text-gray-400 hover:text-pink-600 transition-colors"
            >
              <Share2 className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="relative rounded-2xl overflow-hidden shadow-2xl">
          <div
            className="h-80 md:h-96 bg-cover bg-center relative"
            style={{ backgroundImage: `url(${eventData.image})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
            <div className="absolute inset-0 flex items-end">
              <div className="w-full p-6 md:p-8">
                <motion.h1
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.6 }}
                  className="text-2xl md:text-4xl font-bold text-white mb-3"
                >
                  {eventData.title}
                </motion.h1>
                <motion.p
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="text-base md:text-lg text-gray-200 max-w-2xl"
                >
                  {eventData.subtitle}
                </motion.p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Event Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Event Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="bg-white p-6 rounded-xl shadow-md"
              >
                <div className="flex items-center text-pink-600 mb-3">
                  <Calendar className="w-5 h-5 mr-2" />
                  <span className="font-semibold">Date & Time</span>
                </div>
                <p className="text-gray-800 font-medium">{eventData.date}</p>
                <p className="text-gray-600">{eventData.time}</p>
              </motion.div>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer"
                onClick={openVenueInMaps}
              >
                <div className="flex items-center text-pink-600 mb-3">
                  <MapPin className="w-5 h-5 mr-2" />
                  <span className="font-semibold">Venue</span>
                </div>
                <p className="text-gray-800 font-medium">{eventData.venue}</p>
                <p className="text-gray-600 mb-2">{eventData.location}</p>
                <p className="text-pink-600 text-sm hover:underline">
                  📍 Open in Google Maps
                </p>
              </motion.div>
            </div>

            {/* About Event */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white p-6 rounded-xl shadow-md"
            >
              <h3 className="text-2xl font-bold text-gray-800 mb-4">
                About This Event
              </h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                {eventData.description}
              </p>

              <h4 className="text-lg font-semibold text-gray-800 mb-3">
                Event Highlights:
              </h4>
              <div className="space-y-3 mb-6">
                {eventData.highlights.map((highlight, index) => (
                  <div key={index} className="flex items-start text-gray-600">
                    <div className="w-2 h-2 bg-pink-500 rounded-full mr-3 mt-2 flex-shrink-0"></div>
                    <span>{highlight}</span>
                  </div>
                ))}
              </div>

              <h4 className="text-lg font-semibold text-gray-800 mb-3">
                Why Attend?
              </h4>
              <div className="space-y-3 mb-6">
                {eventData.whyAttend.map((reason, index) => (
                  <div key={index} className="flex items-start text-gray-600">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mr-3 mt-2 flex-shrink-0"></div>
                    <span>{reason}</span>
                  </div>
                ))}
              </div>

              <h4 className="text-lg font-semibold text-gray-800 mb-3">
                Who Should Attend?
              </h4>
              <div className="space-y-3">
                {eventData.whoShouldAttend.map((attendee, index) => (
                  <div key={index} className="flex items-start text-gray-600">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-3 mt-2 flex-shrink-0"></div>
                    <span>{attendee}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Event Guide */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="bg-white p-6 rounded-xl shadow-md"
            >
              <h3 className="text-2xl font-bold text-gray-800 mb-6">
                Event Guide
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <Globe className="w-5 h-5 text-pink-600 mr-3" />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Language
                    </p>
                    <p className="text-xs text-gray-600">
                      {eventData.eventGuide.language.join(", ")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <Timer className="w-5 h-5 text-pink-600 mr-3" />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Duration
                    </p>
                    <p className="text-xs text-gray-600">
                      {eventData.eventGuide.duration}
                    </p>
                  </div>
                </div>
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <UserCheck className="w-5 h-5 text-pink-600 mr-3" />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Age Requirement
                    </p>
                    <p className="text-xs text-gray-600">
                      {eventData.eventGuide.entryAllowed}
                    </p>
                  </div>
                </div>
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <Home className="w-5 h-5 text-pink-600 mr-3" />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Layout
                    </p>
                    <p className="text-xs text-gray-600">
                      {eventData.eventGuide.layout}
                    </p>
                  </div>
                </div>
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <Armchair className="w-5 h-5 text-pink-600 mr-3" />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Seating
                    </p>
                    <p className="text-xs text-gray-600">
                      {eventData.eventGuide.seatingArrangement}
                    </p>
                  </div>
                </div>
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <Baby className="w-5 h-5 text-pink-600 mr-3" />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Kid Friendly
                    </p>
                    <p className="text-xs text-gray-600">
                      {eventData.eventGuide.kidFriendly ? "Yes" : "No"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <Dog className="w-5 h-5 text-pink-600 mr-3" />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Pet Friendly
                    </p>
                    <p className="text-xs text-gray-600">
                      {eventData.eventGuide.petFriendly ? "Yes" : "No"}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Photo Gallery */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-white p-6 rounded-xl shadow-md"
            >
              <h3 className="text-2xl font-bold text-gray-800 mb-4">
                Event Gallery
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {eventData.gallery.map((image, index) => (
                  <div
                    key={index}
                    className="aspect-video bg-gray-200 rounded-lg overflow-hidden"
                  >
                    <img
                      src={image}
                      alt={`Event ${index + 1}`}
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Organizer Info */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="bg-white p-6 rounded-xl shadow-md"
            >
              <h3 className="text-2xl font-bold text-gray-800 mb-4">
                Organized By
              </h3>
              <div className="flex items-center">
                <img
                  src={eventData.organizer.image}
                  alt={eventData.organizer.name}
                  className="w-12 h-12 rounded-full object-cover mr-4"
                />
                <div>
                  <p className="font-semibold text-gray-800">
                    {eventData.organizer.name}
                  </p>
                  <p className="text-gray-600 text-sm">Event Organizer</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              ref={bookingSidebarRef}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="bg-white p-6 rounded-xl shadow-md lg:sticky lg:top-24"
            >
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Book Your Tickets
              </h3>

              {/* Ticket Options */}
              <div className="space-y-3 mb-6">
                <div
                  className={`border rounded-lg md:rounded-lg p-4 md:p-3 transition-colors cursor-pointer ${selectedTicketType === "registeration_fee"
                    ? "border-pink-500 bg-pink-50"
                    : "border-gray-200 hover:border-pink-300"
                    }`}
                  onClick={() => setSelectedTicketType("registeration_fee")}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-gray-800">
                        Registeration fee
                      </p>
                    </div>
                    <p className="text-lg font-bold text-pink-600">
                      ₹{eventData.price.registeration_fee}
                    </p>
                  </div>
                </div>
              </div>

              {/* Ticket Quantity */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Number of Tickets
                </label>
                <div className="flex items-center border border-gray-200 rounded-lg">
                  <button
                    onClick={() => setTicketCount(Math.max(1, ticketCount - 1))}
                    className="px-3 py-2 text-gray-600 hover:text-pink-600"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center py-2 font-semibold">
                    {ticketCount}
                  </span>
                  <button
                    onClick={() =>
                      setTicketCount(Math.min(10, ticketCount + 1))
                    }
                    className="px-3 py-2 text-gray-600 hover:text-pink-600"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Availability */}
              <div className="mb-6">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span>Tickets Booked</span>
                  <span>
                    {eventData.booked} / {eventData.capacity}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercentage}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {eventData.capacity - eventData.booked} tickets remaining
                </p>
              </div>

              {/* Total Price Display */}
              <div className="mb-6 p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg border border-pink-200">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-600">
                      Total for {ticketCount} ticket{ticketCount > 1 ? "s" : ""}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">
                      {selectedTicketType.replace("_", " ")} • ₹
                      {eventData?.price?.[selectedTicketType] || 0} each
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-pink-600">
                      ₹
                      {new Intl.NumberFormat("en-IN").format(
                        calculateTotalPrice(),
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Book Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleloginBookTickets}
                className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-pink-700 hover:to-purple-700 transition-all duration-200 shadow-lg"
              >
                <Ticket className="w-5 h-5 inline mr-2" />
                Book Tickets
              </motion.button>

              {/* Features */}
              <div className="mt-6 space-y-2">
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="w-4 h-4 mr-2 text-green-500" />
                  Instant confirmation
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Users className="w-4 h-4 mr-2 text-green-500" />
                  Safe & secure booking
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Floating Book Tickets Button (Mobile Only) */}
      {showFloatingButton && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-0 left-0 right-0 z-50 lg:hidden p-4 bg-white border-t border-gray-200 shadow-2xl"
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm text-gray-600">
                  Total for {ticketCount} ticket{ticketCount > 1 ? "s" : ""}
                </p>
                <p className="text-xl font-bold text-pink-600">
                  ₹{new Intl.NumberFormat("en-IN").format(calculateTotalPrice())}
                </p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleloginBookTickets}
              className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-4 rounded-lg font-semibold hover:from-pink-700 hover:to-purple-700 transition-all duration-200 shadow-lg touch-manipulation min-h-[48px]"
            >
              <Ticket className="w-5 h-5 inline mr-2" />
              Book Tickets
            </motion.button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default EventPage;
