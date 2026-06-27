import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

// Import packagesData using ES6 import instead of require
import PreDesignedPackagesComponent from "./PreDesignedPackages";

// Fallback empty array if import fails
let packagesData = [];

import { ParticleCard, GlobalSpotlight } from "../Blog/MagicBento";
import {
  FaMapMarkerAlt,
  FaUtensils,
  FaUsers,
  FaCheckCircle,
  FaArrowLeft,
  FaPhone,
  FaEnvelope,
  FaClock,
  FaStar,
  FaImage,
  FaClipboardList,
  FaPalette,
  FaFileContract,
  FaChevronDown,
  FaWifi,
  FaParking,
  FaMusic,
  FaCamera,
  FaCar,
} from "react-icons/fa";

// Default menu packages for fallback
const DEFAULT_MENU_PACKAGES = [
  {
    key: "bronze",
    name: "Bronze",
    pricePerPlate: 500,
    menu: {
      starters: ["Paneer Crispy", "Veg Manchurian", "Chicken Tandoori", "Chicken 65"],
      mains: ["Paneer Butter Masala", "Dal Tadka", "Chicken Curry"],
      rice: ["Jeera Rice"],
      breads: ["Butter Naan"],
      dessert: ["Gulab Jamun"],
    },
  },
  {
    key: "silver",
    name: "Silver",
    pricePerPlate: 700,
    menu: {
      starters: ["Paneer Tikka", "Veg Spring Roll", "Chicken Lollipop", "Fish Fingers"],
      mains: ["Paneer Kadhai", "Butter Chicken", "Veg Kolhapuri"],
      rice: ["Steamed Rice", "Veg Pulao"],
      breads: ["Naan", "Roti"],
      dessert: ["Ice Cream", "Brownie"],
    },
  },
  {
    key: "gold",
    name: "Gold",
    pricePerPlate: 900,
    menu: {
      starters: [
        "Paneer Crispy",
        "Veg Manchurian",
        "Chicken Tandoori",
        "Chicken 65",
        "Mutton Seekh Kebab",
        "Prawn Tempura",
      ],
      mains: [
        "Paneer Butter Masala",
        "Dal Tadka",
        "Chicken Curry",
        "Mutton Rogan Josh",
        "Fish Curry",
      ],
      rice: ["Jeera Rice", "Veg Pulao"],
      breads: ["Butter Naan", "Garlic Naan"],
      dessert: ["Gulab Jamun"],
    },
  },
];

const PackageDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const gridRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const [numberOfGuests, setNumberOfGuests] = useState(100);
  const [foodType, setFoodType] = useState("veg");
  const [selectedServices, setSelectedServices] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");
  const [venueData, setVenueData] = useState(null);
  const [loading, setLoading] = useState(true);

  const packageDetails = venueData || packagesData.find((pkg) => pkg.id === id);

  // Detect mobile for animations
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Fetch venue data from backend
  useEffect(() => {
    const fetchVenueData = async () => {
      try {
        setLoading(true);

        // First try to get venues from backend API
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/`,
        );
        const venues = response.data.venues || response.data;

        // Find venue that matches the slug/id
        const venue = venues.find(
          (v) =>
            v.name
              ?.toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-+|-+$/g, "") === id || 
            v._id === id ||
            v.id === id,
        );

        if (venue) {
          // Process and normalize venue data structure
          console.log("🎯 Venue Found:", venue.name);
          console.log("🍽️ Menu Data:", venue.menu);
          console.log("📦 Packages:", venue.menu?.packages);
          
          const processedVenue = {
            ...venue,
            id: venue._id || venue.id,
            // Ensure menu structure is properly formatted
            menu: venue.menu
              ? {
                  ...venue.menu,
                  packages: venue.menu.packages?.map((pkg) => ({
                    ...pkg,
                    name: pkg.name || pkg.packageName || pkg.title,
                    pricePerPlate: pkg.pricePerPlate || pkg.price || pkg.cost,
                    menu: pkg.menu || pkg.items || pkg.dishes,
                  })),
                }
              : null,
            // Map backend fields to expected frontend fields
            capacity: venue.capacity || venue.guests || venue.pax,
            basePrice: venue.price?.veg || venue.rentPrice || venue.basePrice,
            pricePerPlate: venue.price?.veg || venue.pricePerPlate,
            amenities: venue.amenities || venue.services?.banquetType || [],
            location: venue.location || venue.address || venue.city,
            images: venue.photos || venue.images || [],
            CoverImage: venue.CoverImage || venue.coverImgSrc,
          };
          
          setVenueData(processedVenue);
        } else {
          // Fallback to static data if not found in backend
          const staticVenue = packagesData.find((pkg) => pkg.id === id);
          if (staticVenue) {
            console.log("📦 Using static package data:", staticVenue.name);
            setVenueData(staticVenue);
          } else {
            console.warn("⚠️ Venue not found:", id);
            setVenueData(null);
          }
        }
      } catch (error) {
        console.error("❌ Error fetching venue data:", error);

        // Fallback to static data if backend is unavailable
        const staticVenue = packagesData.find((pkg) => pkg.id === id);
        if (staticVenue) {
          console.log("📦 Fallback to static data:", staticVenue.name);
          setVenueData(staticVenue);
        } else {
          setVenueData(null);
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchVenueData();
    }
  }, [id]);

  // Get menu packages with fallback to defaults
  const menuPackages =
    packageDetails?.menu?.packages?.length > 0
      ? packageDetails.menu.packages
      : packageDetails?.pricing?.packages?.length > 0
      ? packageDetails.pricing.packages
      : DEFAULT_MENU_PACKAGES;

  // Additional services
  const additionalServices = [
    { id: "photography", name: "Photography & Videography", price: 25000 },
    { id: "decoration", name: "Premium Decoration", price: 15000 },
    { id: "dj", name: "DJ & Sound System", price: 12000 },
    { id: "catering_premium", name: "Premium Catering Upgrade", price: 50 }, // per person
    { id: "valet", name: "Valet Parking Service", price: 8000 },
    { id: "lighting", name: "Stage & LED Lighting", price: 10000 },
  ];

  // Sample menu data based on venue type
  const getMenuData = (venueType) => {
    switch (venueType) {
      case "Luxury Banquet":
        return {
          welcome: ["Fresh Juice", "Tea/Coffee", "Welcome Drinks"],
          starters: [
            "Paneer Tikka",
            "Veg Spring Rolls",
            "Hara Bhara Kabab",
            "Chicken Tikka",
            "Fish Amritsari",
          ],
          mainCourse: [
            "Dal Makhani",
            "Paneer Butter Masala",
            "Jeera Rice",
            "Butter Chicken",
            "Mutton Curry",
            "Naan",
            "Roti",
          ],
          desserts: ["Gulab Jamun", "Ice Cream", "Fruit Custard", "Rasmalai"],
        };
      case "Budget Banquet":
        return {
          welcome: ["Tea/Coffee", "Cold Drinks"],
          starters: ["Samosa", "Aloo Tikki", "Veg Cutlet"],
          mainCourse: [
            "Dal Tadka",
            "Mix Veg",
            "Jeera Rice",
            "Chicken Curry",
            "Chapati",
          ],
          desserts: ["Kheer", "Ice Cream"],
        };
      default:
        return {
          welcome: ["Tea/Coffee", "Welcome Drinks", "Fresh Lime Water"],
          starters: [
            "Paneer Pakoda",
            "Veg Cutlet",
            "Chicken Tikka",
            "Fish Finger",
          ],
          mainCourse: [
            "Dal Fry",
            "Paneer Curry",
            "Jeera Rice",
            "Chicken Curry",
            "Mutton Gravy",
            "Roti",
            "Naan",
          ],
          desserts: ["Gulab Jamun", "Ice Cream", "Kheer"],
        };
    }
  };

  // Sample decor data based on venue
  const getDecorData = (venueType) => {
    switch (venueType) {
      case "Luxury Banquet":
        return {
          lighting: [
            "LED Strip Lighting",
            "Crystal Chandeliers",
            "Spotlights",
            "Ambient Mood Lighting",
          ],
          flowers: [
            "Rose Arrangements",
            "Orchid Centerpieces",
            "Fresh Garlands",
            "Exotic Flower Walls",
          ],
          setup: [
            "Premium Mandap",
            "Designer Chairs",
            "Silk Draping",
            "Gold Accents",
          ],
          themes: [
            "Royal Palace",
            "Modern Elegance",
            "Vintage Luxury",
            "Contemporary Chic",
          ],
        };
      case "Budget Banquet":
        return {
          lighting: [
            "Basic Stage Lighting",
            "Decorative Bulbs",
            "Simple Spotlights",
          ],
          flowers: ["Marigold Garlands", "Rose Petals", "Basic Centerpieces"],
          setup: ["Simple Mandap", "Standard Chairs", "Basic Draping"],
          themes: ["Traditional", "Simple Elegant", "Colorful"],
        };
      default:
        return {
          lighting: [
            "Stage Lighting",
            "String Lights",
            "Colored Bulbs",
            "LED Effects",
          ],
          flowers: [
            "Fresh Roses",
            "Jasmine Garlands",
            "Flower Arrangements",
            "Decorative Bouquets",
          ],
          setup: ["Mandap Setup", "Chair Covers", "Table Runners", "Backdrop"],
          themes: [
            "Traditional Indian",
            "Modern Contemporary",
            "Floral Paradise",
            "Golden Elegance",
          ],
        };
    }
  };

  // Tabs configuration
  const tabs = [
    { id: "overview", label: "Overview", icon: FaClipboardList },
    { id: "gallery", label: "Gallery", icon: FaImage },
    { id: "services", label: "Services", icon: FaCamera },
    { id: "menu", label: "Menu", icon: FaUtensils },
    { id: "decor", label: "Decor", icon: FaPalette },
    { id: "policies", label: "Policies", icon: FaFileContract },
  ];

  useEffect(() => {
    if (!packageDetails) return;

    let calculatedPrice = 0;

    // Base price calculation
    if (packageDetails.basePrice) {
      calculatedPrice = packageDetails.basePrice;
    } else if (packageDetails.pricePerPlate) {
      // Calculate based on per plate pricing
      let platePrice = packageDetails.pricePerPlate;

      // Adjust for food type
      if (foodType === "non-veg") {
        platePrice = platePrice * 1.3; // 30% increase for non-veg
      }

      calculatedPrice = platePrice * numberOfGuests;
    } else {
      // Default calculation for packages without specific pricing
      const baseRate = foodType === "veg" ? 500 : 650;
      calculatedPrice = baseRate * numberOfGuests;
    }

    // Add selected services
    selectedServices.forEach((serviceId) => {
      const service = additionalServices.find((s) => s.id === serviceId);
      if (service) {
        if (service.id === "catering_premium") {
          calculatedPrice += service.price * numberOfGuests;
        } else {
          calculatedPrice += service.price;
        }
      }
    });

    setTotalPrice(Math.round(calculatedPrice));
  }, [numberOfGuests, foodType, selectedServices, packageDetails]);

  const toggleService = (serviceId) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId],
    );
  };

  // Show loading state while fetching
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50/50 via-white to-blue-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#0B71B9] mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">Loading venue details...</p>
        </div>
      </div>
    );
  }

  if (!packageDetails) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50/50 via-white to-blue-50">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            Package Not Found
          </h2>
          <p className="text-gray-600 mb-6">
            The venue you're looking for doesn't exist or has been removed.
          </p>
          <button
            onClick={() => navigate("/pricing-plans")}
            className="px-6 py-3 bg-[#0B71B9] text-white rounded-lg hover:bg-[#001B44] transition-colors"
          >
            Back to Packages
          </button>
        </div>
      </div>
    );
  }

  const menuData = getMenuData(packageDetails.venueType);
  const decorData = getDecorData(packageDetails.venueType);

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl">
                <FaUsers className="text-3xl text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">Capacity</p>
                  <p className="text-lg font-bold text-gray-900">
                    Up to {packageDetails.capacity}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-xl">
                <FaUtensils className="text-3xl text-purple-600" />
                <div>
                  <p className="text-sm text-gray-600">Food Options</p>
                  <p className="text-lg font-bold text-gray-900">
                    {packageDetails.foodTypes?.join(" & ").toUpperCase()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl">
                <FaStar className="text-3xl text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">Venue Type</p>
                  <p className="text-lg font-bold text-gray-900">
                    {packageDetails.venueType}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                About This Venue
              </h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                {packageDetails.description}
              </p>

              <h4 className="text-lg font-semibold text-gray-900 mb-3">
                Included Amenities
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {packageDetails.amenities?.map((amenity, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 text-gray-700"
                  >
                    <FaCheckCircle className="text-green-500" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {packageDetails.notes && (
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-xl">
                <p className="text-sm text-gray-700">
                  <strong>Special Notes:</strong> {packageDetails.notes}
                </p>
              </div>
            )}
          </div>
        );

      case "gallery":
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Venue Gallery
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="relative h-48 bg-gray-200 rounded-xl overflow-hidden group"
                >
                  <img
                    src={packageDetails.image}
                    alt={`Gallery ${item}`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                    <FaCamera className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-2xl" />
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-blue-50 p-4 rounded-xl">
              <p className="text-blue-800 text-sm">
                <strong>Note:</strong> Additional photos are available upon
                request. Schedule a visit to see the venue in person.
              </p>
            </div>
          </div>
        );

      case "services":
        // Example service providers for the venue; images are placeholders
        const serviceProviders = [
          {
            id: "photography",
            role: "Photographer",
            name: "Moments by Mira",
            image: packageDetails.image,
            desc: "Candid & cinematic wedding photography with an editorial touch.",
          },
          {
            id: "decoration",
            role: "Decorator",
            name: "Petals & Drapes",
            image: packageDetails.image,
            desc: "Custom themes, floral walls and premium stage setups.",
          },
          {
            id: "dj",
            role: "DJ & Sound",
            name: "Groove Factory",
            image: packageDetails.image,
            desc: "Experienced DJs with professional sound and lighting packages.",
          },
          {
            id: "catering",
            role: "Catering",
            name: "TasteCraft Catering",
            image: packageDetails.image,
            desc: "On-site live counters, plated service and custom menus.",
          },
        ];

        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Related Services
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              {serviceProviders.map((sp) => (
                <div
                  key={sp.id}
                  className="bg-white rounded-xl shadow p-4 flex gap-4"
                >
                  <div className="w-28 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                    <img
                      src={sp.image}
                      alt={sp.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">{sp.role}</p>
                        <p className="font-semibold text-gray-900">{sp.name}</p>
                      </div>
                      <div className="text-[#0B71B9] text-2xl">
                        {sp.id === "photography" && <FaCamera />}
                        {sp.id === "decoration" && <FaPalette />}
                        {sp.id === "dj" && <FaMusic />}
                        {sp.id === "catering" && <FaUtensils />}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">{sp.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-blue-50 p-4 rounded-xl">
              <p className="text-blue-800 text-sm">
                <strong>Note:</strong> These are sample vendor highlights. We
                can connect you with verified partners and provide more
                portfolio images on request.
              </p>
            </div>
          </div>
        );

      case "menu":
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Menu Options
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-green-50 p-6 rounded-xl">
                <h4 className="text-lg font-semibold text-green-800 mb-4 flex items-center gap-2">
                  <FaUtensils /> Welcome Drinks
                </h4>
                <ul className="space-y-2">
                  {menuData.welcome.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-center gap-2 text-gray-700"
                    >
                      <FaCheckCircle className="text-green-500 text-sm" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-orange-50 p-6 rounded-xl">
                <h4 className="text-lg font-semibold text-orange-800 mb-4">
                  Starters
                </h4>
                <ul className="space-y-2">
                  {menuData.starters.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-center gap-2 text-gray-700"
                    >
                      <FaCheckCircle className="text-orange-500 text-sm" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-red-50 p-6 rounded-xl">
                <h4 className="text-lg font-semibold text-red-800 mb-4">
                  Main Course
                </h4>
                <ul className="space-y-2">
                  {menuData.mainCourse.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-center gap-2 text-gray-700"
                    >
                      <FaCheckCircle className="text-red-500 text-sm" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-purple-50 p-6 rounded-xl">
                <h4 className="text-lg font-semibold text-purple-800 mb-4">
                  Desserts
                </h4>
                <ul className="space-y-2">
                  {menuData.desserts.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-center gap-2 text-gray-700"
                    >
                      <FaCheckCircle className="text-purple-500 text-sm" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-yellow-50 p-4 rounded-xl">
              <p className="text-yellow-800 text-sm">
                <strong>Note:</strong> Menu can be customized based on dietary
                preferences and special requirements. Additional charges may
                apply for premium items.
              </p>
            </div>
          </div>
        );

      case "decor":
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Decoration & Themes
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-yellow-50 p-6 rounded-xl">
                <h4 className="text-lg font-semibold text-yellow-800 mb-4 flex items-center gap-2">
                  <FaPalette /> Lighting Options
                </h4>
                <ul className="space-y-2">
                  {decorData.lighting.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-center gap-2 text-gray-700"
                    >
                      <FaCheckCircle className="text-yellow-500 text-sm" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-blue-50 p-6 rounded-xl">
                <h4 className="text-lg font-semibold text-blue-800 mb-4">
                  Floral Arrangements
                </h4>
                <ul className="space-y-2">
                  {decorData.flowers.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-center gap-2 text-gray-700"
                    >
                      <FaCheckCircle className="text-blue-500 text-sm" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-blue-50 p-6 rounded-xl">
                <h4 className="text-lg font-semibold text-blue-800 mb-4">
                  Setup & Furniture
                </h4>
                <ul className="space-y-2">
                  {decorData.setup.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-center gap-2 text-gray-700"
                    >
                      <FaCheckCircle className="text-blue-500 text-sm" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-purple-50 p-6 rounded-xl">
                <h4 className="text-lg font-semibold text-purple-800 mb-4">
                  Available Themes
                </h4>
                <ul className="space-y-2">
                  {decorData.themes.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-center gap-2 text-gray-700"
                    >
                      <FaCheckCircle className="text-purple-500 text-sm" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-gray-700 text-sm">
                <strong>Customization Available:</strong> All decoration themes
                can be customized according to your preferences and color
                scheme. Our design team will work with you to create your
                perfect ambiance.
              </p>
            </div>
          </div>
        );

      case "policies":
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Terms & Policies
            </h3>

            <div className="space-y-4">
              <div className="bg-blue-50 p-6 rounded-xl">
                <h4 className="text-lg font-semibold text-blue-800 mb-3">
                  Booking Policy
                </h4>
                <ul className="space-y-2 text-gray-700">
                  <li>• 25% advance payment required to confirm booking</li>
                  <li>
                    • Balance payment to be completed 7 days before the event
                  </li>
                  <li>• Booking confirmation subject to availability</li>
                  <li>• All payments are non-refundable after confirmation</li>
                </ul>
              </div>

              <div className="bg-green-50 p-6 rounded-xl">
                <h4 className="text-lg font-semibold text-green-800 mb-3">
                  Cancellation Policy
                </h4>
                <ul className="space-y-2 text-gray-700">
                  <li>• Cancellation 30+ days: 50% refund of advance</li>
                  <li>• Cancellation 15-29 days: 25% refund of advance</li>
                  <li>• Cancellation less than 15 days: No refund</li>
                  <li>• Force majeure events will be handled case by case</li>
                </ul>
              </div>

              <div className="bg-orange-50 p-6 rounded-xl">
                <h4 className="text-lg font-semibold text-orange-800 mb-3">
                  Venue Guidelines
                </h4>
                <ul className="space-y-2 text-gray-700">
                  <li>• Event timing: 6 hours maximum</li>
                  <li>• Music must end by 10:00 PM</li>
                  <li>• No outside alcohol permitted</li>
                  <li>• Guest count cannot exceed venue capacity</li>
                  <li>• Decorations must be removed same day</li>
                </ul>
              </div>

              <div className="bg-red-50 p-6 rounded-xl">
                <h4 className="text-lg font-semibold text-red-800 mb-3">
                  Important Notes
                </h4>
                <ul className="space-y-2 text-gray-700">
                  <li>• Prices subject to change during peak season</li>
                  <li>• GST applicable on all charges</li>
                  <li>• Security deposit required for damage protection</li>
                  <li>• Management reserves right to refuse service</li>
                  <li>• All disputes subject to local jurisdiction</li>
                </ul>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-blue-50 py-8">
      {/* MagicBento Styles - Replicated from SpecificVenuePage */}
      <style>
        {`
          .bento-section {
            --glow-x: 50%;
            --glow-y: 50%;
            --glow-intensity: 0;
            --glow-radius: 200px;
            --glow-color: 219, 39, 119Proper ;
            --border-color: #93c5fd;
            --background-light: #ffffff;
            --text-dark: #1f2937;
            --pink-primary: rgb(11, 113, 185);
            --pink-glow: rgba(11, 113, 185, 0.2);
            --pink-border: rgba(11, 113, 185, 0.8);
          }
          
          .magic-card--border-glow::after {
            content: '';
            position: absolute;
            inset: 0;
            padding: 2px;
            background: radial-gradient(var(--glow-radius) circle at var(--glow-x) var(--glow-y),
                rgba(11, 113, 185, calc(var(--glow-intensity) * 0.6)) 0%,
                rgba(11, 113, 185, calc(var(--glow-intensity) * 0.3)) 40%,
                transparent 70%);
            border-radius: inherit;
            -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            -webkit-mask-composite: xor;
            mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            mask-composite: exclude;
            pointer-events: none;
            opacity: 1;
            transition: opacity 0.3s ease;
            z-index: 1;
          }
          
          .magic-card--border-glow:hover::after {
            opacity: 1;
          }
          
          .magic-card--border-glow:hover {
            box-shadow: 0 8px 32px rgba(11, 113, 185, 0.15), 0 0 20px rgba(11, 113, 185, 0.1);
          }
        `}
      </style>
      <style>{`.dv-rounded-buttons button{border-radius:9999px !important;}`}</style>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Back Button */}
        <button
          onClick={() => navigate("/pricing-plans")}
          className="flex items-center gap-2 text-[#0B71B9] hover:text-[#001B44] font-semibold mb-6 transition-colors"
        >
          <FaArrowLeft /> Back to Packages
        </button>

        <GlobalSpotlight
          gridRef={gridRef}
          disableAnimations={isMobile}
          enabled={true}
          spotlightRadius={300}
          glowColor="11, 113, 185"
        />

        <div className="bento-section" ref={gridRef}>
          {/* Hero Section - Centered */}
          <div className="text-center mb-8">
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#0B71B9] mb-4">
              {packageDetails.name}
            </h1>
            <p className="text-xl text-gray-600 flex items-center justify-center gap-2 mb-6">
              <FaMapMarkerAlt className="text-[#0B71B9]" />
              {packageDetails.location}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Package Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Hero Image - Centered */}
              <div className="relative h-64 sm:h-80 lg:h-96 rounded-2xl overflow-hidden shadow-2xl max-w-4xl mx-auto">
                <img
                  src={packageDetails.image}
                  alt={packageDetails.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold mb-2">
                        {packageDetails.name}
                      </h2>
                      <p className="text-lg flex items-center gap-2">
                        <FaMapMarkerAlt /> {packageDetails.location}
                      </p>
                    </div>
                    {packageDetails.status === "yes" && (
                      <div className="bg-green-500 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 shadow-lg">
                        <FaCheckCircle /> Available Now
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Navigation Tabs - Centered with Gradient */}
              <div className="max-w-2xl mx-auto">
                <div className="border-b-2 border-gray-200 bg-white rounded-t-2xl shadow-lg">
                  <nav className="flex">
                    {tabs.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex-1 py-6 px-4 font-bold text-sm capitalize transition-all duration-300 relative group ${
                          activeTab === tab.id
                            ? "text-[#0B71B9] bg-blue-50/50"
                            : "text-gray-500 hover:text-[#0B71B9] hover:bg-blue-50/50"
                        }`}
                      >
                        <tab.icon className="inline-block mr-2" />
                        {tab.label}
                        {activeTab === tab.id && (
                          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0B71B9] to-[#001B44]"></div>
                        )}
                      </button>
                    ))}
                  </nav>
                </div>
              </div>

              {/* Tab Content - Wrapped in ParticleCard */}
              <ParticleCard className="max-w-6xl mx-auto bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl border border-blue-200 overflow-hidden">
                <div className="p-8 min-h-[600px]">{renderTabContent()}</div>
              </ParticleCard>
            </div>

            {/* Right Column - Customization & Pricing */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg p-6 lg:sticky lg:top-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Customize Your Package
                </h2>

                {/* Number of Guests */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Number of Guests
                  </label>
                  <input
                    type="range"
                    min="50"
                    max={packageDetails.capacity || 500}
                    step="10"
                    value={numberOfGuests}
                    onChange={(e) =>
                      setNumberOfGuests(parseInt(e.target.value))
                    }
                    className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between mt-2">
                    <span className="text-sm text-gray-600">50</span>
                    <span className="text-lg font-bold text-[#0B71B9]">
                      {numberOfGuests} guests
                    </span>
                    <span className="text-sm text-gray-600">
                      {packageDetails.capacity || 500}
                    </span>
                  </div>
                </div>

                {/* Food Type */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Food Preference
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setFoodType("veg")}
                      className={`py-3 px-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
                        foodType === "veg"
                          ? "bg-green-600 text-white shadow-lg"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      <FaUtensils /> Vegetarian
                    </button>
                    <button
                      onClick={() => setFoodType("non-veg")}
                      disabled={!packageDetails.foodTypes?.includes("non-veg")}
                      className={`py-3 px-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
                        foodType === "non-veg"
                          ? "bg-red-600 text-white shadow-lg"
                          : packageDetails.foodTypes?.includes("non-veg")
                            ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
                            : "bg-gray-100 text-gray-400 cursor-not-allowed"
                      }`}
                    >
                      <FaUtensils /> Non-Veg
                    </button>
                  </div>
                </div>

                {/* Additional Services */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Additional Services
                  </label>
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                    {additionalServices.map((service) => (
                      <label
                        key={service.id}
                        className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                          selectedServices.includes(service.id)
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-blue-300"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedServices.includes(service.id)}
                          onChange={() => toggleService(service.id)}
                          className="mt-1 accent-blue-600 w-4 h-4"
                        />
                        <div className="flex-grow">
                          <p className="font-semibold text-gray-900 text-sm">
                            {service.name}
                          </p>
                          <p className="text-xs text-gray-600">
                            +₹{service.price.toLocaleString()}
                            {service.id === "catering_premium" && " per person"}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Total Price */}
                <div className="border-t-2 border-gray-200 pt-6 mb-6">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-lg font-semibold text-gray-700">
                      Estimated Total
                    </span>
                    <span className="text-3xl font-bold text-[#0B71B9]">
                      ₹{totalPrice.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 text-center">
                    * Final price may vary based on specific requirements and seasonal rates
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button className="w-full py-4 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white rounded-xl font-bold text-lg hover:opacity-90 transform hover:scale-105 transition-all duration-300 shadow-lg">
                    Enquire Now
                  </button>

                  <button className="w-full py-3 bg-white border-2 border-[#0B71B9] text-[#0B71B9] rounded-xl font-semibold hover:bg-blue-50 transition-all flex items-center justify-center gap-2">
                    <FaPhone /> Request Callback
                  </button>
                </div>

                {/* Contact Info */}
                <div className="mt-6 p-4 bg-gray-50 rounded-xl space-y-2">
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <FaPhone className="text-[#0B71B9]" />
                    <span>Call: +91 XXXXX XXXXX</span>
                  </p>
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <FaEnvelope className="text-[#0B71B9]" />
                    <span>Email: info@dreamventz.com</span>
                  </p>
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <FaClock className="text-[#0B71B9]" />
                    <span>Available 24/7</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageDetails;
