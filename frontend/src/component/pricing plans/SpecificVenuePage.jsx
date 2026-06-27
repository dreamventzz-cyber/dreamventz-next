import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectLoggedInUser } from "../UserLogin/authSlice";
import { QRCodeCanvas } from "qrcode.react";
import axios from "axios";
import { QuickHelpButton } from "../../utils/whatsappHelper.jsx";
import VenueAvailabilityCalendar from '../VenueDashboard/VenueAvailabilityCalendar';

// Import packagesData using ES6 import instead of require
import PreDesignedPackagesComponent from "./PreDesignedPackages.jsx";

// Fallback empty array if import fails
let packagesData = [];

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
  FaFileContract,
  FaCamera,
  FaMusic,
  FaPalette,
  FaShare,
  FaDownload,
  FaCopy,
  FaQrcode,
  FaHeart,
  FaRegHeart,
  FaGlassCheers,
  FaTimes,
} from "react-icons/fa";
import { ParticleCard, GlobalSpotlight } from "../Blog/MagicBento";

const DEFAULT_MENU_PACKAGES = [
  {
    key: "bronze",
    name: "Bronze",
    pricePerPlate: 500,
    menu: {
      starters: [
        "Paneer Crispy",
        "Veg Manchurian",
        "Chicken Tandoori",
        "Chicken 65",
      ],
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
      starters: [
        "Paneer Tikka",
        "Veg Spring Roll",
        "Chicken Lollipop",
        "Fish Fingers",
      ],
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

const CONVENIENCE_FEE_PERCENT = 3;

const SpecificVenuePage = () => {
  const { venueSlug } = useParams();
  const navigate = useNavigate();
  const gridRef = useRef(null);
  const [venueData, setVenueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [numberOfGuests, setNumberOfGuests] = useState(100);
  const [foodType, setFoodType] = useState("veg");
  const [selectedServices, setSelectedServices] = useState([]);
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [totalPrice, setTotalPrice] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");
  const [showQRModal, setShowQRModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showCustomizePackage, setShowCustomizePackage] = useState(false);
  const [isBookingInProgress, setIsBookingInProgress] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [customMenu, setCustomMenu] = useState({});
  const [showOrderSummary, setShowOrderSummary] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [bookingData, setBookingData] = useState(null);
  const [customPricePerPlate, setCustomPricePerPlate] = useState('');
  const [deselectedDishes, setDeselectedDishes] = useState({});
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    eventDate: '',
    eventType: 'Wedding Ceremony'
  });
  const [nearbyVendors, setNearbyVendors] = useState([]);
  const [vendorsLoading, setVendorsLoading] = useState(false);
  const user = useSelector(selectLoggedInUser);

  // Additional services
  const additionalServices = [
    { id: "photography", name: "Photography & Videography", price: 25000 },
    { id: "decoration", name: "Premium Decoration", price: 15000 },
    { id: "dj", name: "DJ & Sound System", price: 12000 },
    { id: "catering_premium", name: "Premium Catering Upgrade", price: 50 }, // per person
    { id: "valet", name: "Valet Parking Service", price: 8000 },
    { id: "lighting", name: "Stage & LED Lighting", price: 10000 },
  ];

  // Tabs configuration - NO Menu & Decor tabs
  const tabs = [
    { id: "overview", label: "Overview", icon: FaClipboardList },
    { id: "gallery", label: "Gallery", icon: FaImage },
    { id: "services", label: "Services", icon: FaCamera },
    { id: "policies", label: "Policies", icon: FaFileContract },
    { id: "availability", label: "Availability", icon: FaClock },
  ];

  const menuPackages =
    venueData?.pricing?.packages?.length > 0
      ? venueData.pricing.packages
      : DEFAULT_MENU_PACKAGES;

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Load Razorpay checkout script
  useEffect(() => {
    if (!document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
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

        // Find venue that matches the slug
        const venue = venues.find(
          (v) =>
            v.name
              ?.toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-+|-+$/g, "") === venueSlug || v._id === venueSlug,
        );

        if (venue) {
          // Process and normalize menu data structure
          console.log("🎯 Venue Found:", venue.name);
          console.log("🍽️ Menu Data:", venue.menu);
          console.log("📦 Packages:", venue.menu?.packages);
          console.log("💰 Pricing:", venue.pricing);
          const processedVenue = {
            ...venue,
            // Ensure menu structure is properly formatted
            menu: venue.menu
              ? {
                  ...venue.menu,
                  packages: venue.menu.packages?.map((pkg) => ({
                    ...pkg,
                    // Ensure consistent naming
                    name: pkg.name || pkg.packageName || pkg.title,
                    pricePerPlate: pkg.pricePerPlate || pkg.price || pkg.cost,
                    menu: pkg.menu || pkg.items || pkg.dishes,
                  })),
                }
              : null,
          };
          setVenueData(processedVenue);
        } else {
          // Fallback to static data if not found in backend
          const staticVenue = packagesData.find((pkg) => pkg.id === venueSlug);
          if (staticVenue) {
            setVenueData(staticVenue);
          } else {
            // Not found anywhere
            setVenueData(null);
          }
        }
      } catch (error) {
        console.error("Error fetching venue data:", error);

        // Fallback to static data if backend is unavailable
        const staticVenue = packagesData.find((pkg) => pkg.id === venueSlug);
        if (staticVenue) {
          setVenueData(staticVenue);
        } else {
          setVenueData(null);
        }
      } finally {
        setLoading(false);
      }
    };

    if (venueSlug) {
      fetchVenueData();
    }
  }, [venueSlug]);

  // Fetch nearby vendors based on venue location
  useEffect(() => {
    const fetchNearbyVendors = async () => {
      if (!venueData?.location) return;

      try {
        setVendorsLoading(true);
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/vendor-management/nearby`,
          {
            params: {
              location: venueData.location,
              limit: 6
            }
          }
        );

        if (response.data.success) {
          setNearbyVendors(response.data.vendors || []);
        }
      } catch (error) {
        console.error("Error fetching nearby vendors:", error);
        // Fall back to empty array on error
        setNearbyVendors([]);
      } finally {
        setVendorsLoading(false);
      }
    };

    fetchNearbyVendors();
  }, [venueData?.location]);

  // Map vendor type to display info
  const getVendorDisplayInfo = (vendor) => {
    const typeMap = {
      photographer: { icon: FaCamera, role: "Photographer" },
      decorator: { icon: FaPalette, role: "Decorator" },
      dj: { icon: FaMusic, role: "DJ & Sound" },
      catering: { icon: FaUtensils, role: "Catering" },
      makeup: { icon: FaPalette, role: "Makeup Artist" },
      mehndi: { icon: FaPalette, role: "Mehndi Artist" },
    };

    const vendorType = vendor.type?.toLowerCase() || vendor.category?.toLowerCase() || "";
    const displayInfo = typeMap[vendorType] || { icon: FaCamera, role: vendor.type || "Service Provider" };

    return {
      ...displayInfo,
      id: vendor._id,
      name: vendor.name || "Vendor",
      image: vendor.CoverImage || vendor.photos?.[0] || "https://images.unsplash.com/photo-1519167758481-83f29da8c7b7?w=800",
      desc: vendor.description?.substring(0, 100) || "Professional service provider",
      location: vendor.location || vendor.city || "Nearby",
      rating: vendor.averageRating || vendor.rating || 0,
      pricing: vendor.pricing?.price || "Contact for pricing",
      type: vendorType
    };
  };

  useEffect(() => {
    if (!venueData) return;

    let calculatedPrice = 0;

    // ✅ 1. MENU PACKAGE PRICE (HIGHEST PRIORITY)
    if (selectedMenu) {
      const effectivePrice = customPricePerPlate && !isNaN(Number(customPricePerPlate)) && Number(customPricePerPlate) > 0
        ? Number(customPricePerPlate)
        : (selectedMenu.pricePerPlate || selectedMenu.price);
      calculatedPrice = effectivePrice * numberOfGuests;
    }

    // ✅ 2. FALLBACK TO VENUE PRICING (ONLY IF MENU NOT SELECTED)
    else if (venueData.rentPrice && venueData.rentPrice !== "On Request") {
      const rentPrice = parseInt(
        venueData.rentPrice.toString().replace(/[^0-9]/g, ""),
      );
      calculatedPrice = rentPrice || 0;
    } else if (venueData.price?.veg || venueData.price?.nonVeg) {
      const platePrice =
        foodType === "veg"
          ? parseInt(venueData.price?.veg?.replace(/[^0-9]/g, "")) || 500
          : parseInt(venueData.price?.nonVeg?.replace(/[^0-9]/g, "")) || 650;

      calculatedPrice = platePrice * numberOfGuests;
    } else {
      calculatedPrice = (foodType === "veg" ? 500 : 650) * numberOfGuests;
    }

    // ✅ 3. ADD ADD-ON SERVICES (STACKS ON MENU)
    selectedServices.forEach((serviceId) => {
      const service = additionalServices.find((s) => s.id === serviceId);
      if (service) {
        calculatedPrice +=
          service.id === "catering_premium"
            ? service.price * numberOfGuests
            : service.price;
      }
    });

    setTotalPrice(Math.round(calculatedPrice));
  }, [
    numberOfGuests,
    foodType,
    selectedServices,
    venueData,
    selectedMenu,
    customPricePerPlate,
  ]);

  const toggleService = (serviceId) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId],
    );
  };

  const handleBooking = () => {
    // require login before booking
    if (!user) {
      // redirect to login with return url
      navigate(`/userlogin?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    // Prefill customerInfo: prefer logged-in user, fallback to venue contact
    const prefill = {
      name: user?.name || customerInfo.name || venueData?.contactName || venueData?.contact_person || '',
      email: user?.email || customerInfo.email || venueData?.email || venueData?.contactEmail || '',
      phone: user?.phoneNumber || user?.phone || customerInfo.phone || venueData?.phone || venueData?.contactPhone || '',
      eventDate: customerInfo.eventDate || '',
      eventType: customerInfo.eventType || 'Wedding Ceremony'
    };
    setCustomerInfo(prefill);
    setShowOrderSummary(true);
  };

  const processBooking = async () => {
    setIsBookingInProgress(true);
    try {
      const finalAmount = totalPrice + Math.round(totalPrice * (CONVENIENCE_FEE_PERCENT / 100));

      // Get auth token
      const userString = localStorage.getItem('user');
      let authToken = null;
      if (userString) {
        try {
          authToken = JSON.parse(userString)?.token;
        } catch (e) { /* ignore */ }
      }

      // Get userId from stored user data
      let userId = null;
      if (userString) {
        try {
          const parsed = JSON.parse(userString);
          userId = parsed?._id || parsed?.id || parsed?.user?._id || parsed?.user?.id;
        } catch (e) { /* ignore */ }
      }

      const headers = {
        Authorization: `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      };

      // 1. Create Razorpay order (amount must be in paise, userId required)
      const orderResponse = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/payment/create-order`,
        { amount: finalAmount * 100, userId },
        { headers, withCredentials: true }
      );

      const orderData = orderResponse.data;

      // 2. Open Razorpay checkout
      const options = {
        key: orderData.key || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'DreamVentz',
        description: `Venue Booking — ${venueData?.name}`,
        order_id: orderData.orderId,
        handler: async function (response) {
          try {
            // 3. Verify payment (use field names the server expects)
            await axios.post(
              `${process.env.NEXT_PUBLIC_BACKEND_URL}/payment/verify`,
              {
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                amount: finalAmount,
                userId,
              },
              { headers, withCredentials: true }
            );

            // 4. Save booking with payment details
            const booking = {
              venueId: venueData?._id || venueData?.id,
              venueName: venueData?.name,
              location: venueData?.location,
              customerInfo,
              guestCount: numberOfGuests,
              foodType,
              selectedMenu: selectedMenu ? {
                name: selectedMenu.name,
                pricePerPlate: customPricePerPlate && !isNaN(Number(customPricePerPlate)) && Number(customPricePerPlate) > 0
                  ? Number(customPricePerPlate)
                  : (selectedMenu.pricePerPlate || selectedMenu.price),
                details: selectedMenu.menu
              } : null,
              additionalServices: selectedServices.map(serviceId => {
                const service = additionalServices.find(s => s.id === serviceId);
                return { id: service.id, name: service.name, price: service.price };
              }),
              totalAmount: totalPrice,
              convenienceFee: Math.round(totalPrice * (CONVENIENCE_FEE_PERCENT / 100)),
              finalAmount,
              bookingDate: new Date().toISOString(),
              eventDate: customerInfo.eventDate,
              status: 'confirmed',
              additionalNotes,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature,
            };

            const bookingResponse = await axios.post(
              `${process.env.NEXT_PUBLIC_BACKEND_URL}/booking/venue-booking`,
              booking,
              { headers, withCredentials: true }
            );

            if (bookingResponse.data.success) {
              setBookingData({
                ...booking,
                bookingId: bookingResponse.data.bookingId,
                confirmationNumber: `DV${Date.now().toString().slice(-8)}`
              });
              setShowOrderSummary(false);
              setShowReceipt(true);
            } else {
              throw new Error('Booking failed');
            }
          } catch (error) {
            console.error('Payment verification / booking error:', error);
            alert('Payment was received but booking could not be saved. Please contact support.');
          } finally {
            setIsBookingInProgress(false);
          }
        },
        prefill: {
          name: customerInfo.name,
          email: customerInfo.email,
          contact: customerInfo.phone,
        },
        theme: {
          color: '#0B71B9',
        },
        modal: {
          ondismiss: function () {
            setIsBookingInProgress(false);
          }
        }
      };

      const razor = new window.Razorpay(options);
      razor.on('payment.failed', function (resp) {
        alert('Payment failed. Please try again.');
        setIsBookingInProgress(false);
      });
      razor.open();
    } catch (error) {
      console.error('Booking error:', error);
      alert('Could not initiate payment. Please try again or contact support.');
      setIsBookingInProgress(false);
    }
  };

  const calculateFinalPrice = () => {
    if (!venueData) return null;

    let basePrice = 50000; // Default base price

    // Try to extract price from venue data
    if (venueData.rentPrice && venueData.rentPrice !== "On Request") {
      basePrice =
        parseInt(venueData.rentPrice.toString().replace(/[^0-9]/g, "")) ||
        50000;
    } else if (venueData.price?.veg && venueData.price.veg !== "NA") {
      basePrice =
        parseInt(venueData.price.veg.replace(/[^0-9]/g, "")) * numberOfGuests ||
        50000;
    }

    const convenienceFee = Math.round(
      basePrice * (CONVENIENCE_FEE_PERCENT / 100),
    );
    const total = basePrice + convenienceFee;

    return {
      basePrice,
      convenienceFee,
      total,
    };
  };

  const shareVenuePage = async () => {
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: venueData?.name || "Venue",
          text: `Check out this venue: ${venueData?.name}`,
          url: url,
        });
      } catch (err) {
        console.log("Share failed:", err);
      }
    } else {
      navigator.clipboard.writeText(url);
      alert("Link copied to clipboard!");
    }
  };

  const downloadQR = () => {
    const canvas = document.getElementById("qr-code-canvas");
    if (canvas) {
      const url = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `${venueSlug}-qr-code.png`;
      link.href = url;
      link.click();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#0B71B9] mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-800">
            Loading venue details...
          </h2>
        </div>
      </div>
    );
  }

  if (!venueData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaMapMarkerAlt className="text-[#0B71B9] text-2xl" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Venue Not Found
            </h2>
            <p className="text-gray-600 mb-6">
              We couldn't find a venue with the name "{venueSlug}". The venue
              might not be available or the link may be incorrect.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => navigate("/pricing-plans")}
                className="w-full px-6 py-3 bg-[#0B71B9] text-white rounded-lg hover:bg-[#001B44] transition-colors"
              >
                View All Packages
              </button>
              <button
                onClick={() => navigate("/event-venues")}
                className="w-full px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Browse All Venues
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-blue-50/50 to-blue-50 rounded-xl p-6 border-2 border-blue-200">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">
                Choose Your Menu Package
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {menuPackages.map((pkg) => (
                  <div
                    key={pkg.key || pkg.name || pkg._id}
                    onClick={() => {
                      setSelectedMenu(pkg);
                      setDeselectedDishes({});
                      setCustomPricePerPlate('');
                    }}
                    className={`cursor-pointer p-5 rounded-xl border-2 shadow-md
          ${
            selectedMenu?.name === pkg.name
              ? "border-[#0B71B9] bg-blue-50/50"
              : "border-gray-200 bg-white"
          }
        `}
                  >
                    <h4 className="text-xl font-bold text-[#0B71B9] mb-2">
                      {pkg.name || pkg.packageName || pkg.title}
                    </h4>

                    <p className="text-2xl font-bold mb-4">
                      ₹{pkg.pricePerPlate || pkg.price || pkg.cost}/plate
                    </p>

                    <div className="space-y-3 text-sm text-gray-700">
                      {/* Show actual menu from database if available */}
                      {pkg.menu && typeof pkg.menu === "object" ? (
                        Object.entries(pkg.menu).map(([section, dishes]) => (
                          <div key={section}>
                            <p className="font-bold capitalize text-gray-900">
                              {section}
                            </p>
                            <ul className={selectedMenu?.name === pkg.name ? "ml-1 space-y-1 mt-1" : "ml-4 list-disc"}>
                              {Array.isArray(dishes) ? (
                                dishes.map((dish, i) => {
                                  const isDeselected = selectedMenu?.name === pkg.name && deselectedDishes[section]?.includes(dish);
                                  return (
                                    <li key={i} className="flex items-center gap-2">
                                      {selectedMenu?.name === pkg.name ? (
                                        <label className="flex items-center gap-2 cursor-pointer" onClick={(e) => e.stopPropagation()}>
                                          <input
                                            type="checkbox"
                                            checked={!isDeselected}
                                            onChange={(e) => {
                                              e.stopPropagation();
                                              setDeselectedDishes(prev => {
                                                const sectionList = prev[section] || [];
                                                if (e.target.checked) {
                                                  return { ...prev, [section]: sectionList.filter(d => d !== dish) };
                                                } else {
                                                  return { ...prev, [section]: [...sectionList, dish] };
                                                }
                                              });
                                            }}
                                            className="w-4 h-4 text-[#0B71B9] rounded focus:ring-[#0B71B9]"
                                          />
                                          <span className={isDeselected ? 'line-through text-gray-400' : ''}>{dish}</span>
                                        </label>
                                      ) : (
                                        <span>• {dish}</span>
                                      )}
                                    </li>
                                  );
                                })
                              ) : (
                                <li>{dishes}</li>
                              )}
                            </ul>
                          </div>
                        ))
                      ) : pkg.items && Array.isArray(pkg.items) ? (
                        /* Handle items array format */
                        <div>
                          <p className="font-bold text-gray-900">
                            Included Items
                          </p>
                          <ul className="ml-4 list-disc">
                            {pkg.items.map((item, i) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      ) : pkg.description ? (
                        /* Handle description format */
                        <div>
                          <p className="font-bold text-gray-900">
                            Package Details
                          </p>
                          <p className="text-gray-600">{pkg.description}</p>
                        </div>
                      ) : (
                        /* Fallback for packages without detailed menu */
                        <div>
                          <p className="font-bold text-gray-900">
                            Package Highlights
                          </p>
                          <ul className="ml-4 list-disc">
                            <li>Welcome drinks & appetizers</li>
                            <li>Multi-cuisine main course</li>
                            <li>Desserts & beverages</li>
                            <li>Professional service</li>
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Show additional features if available */}
                    {pkg.features && Array.isArray(pkg.features) && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <p className="font-bold text-gray-900 text-xs">
                          Additional Features
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {pkg.features.map((feature, i) => (
                            <span
                              key={i}
                              className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded"
                            >
                              {feature}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* Custom Price Input - shown only for selected package */}
                    {selectedMenu?.name === pkg.name && (
                      <div className="mt-4 pt-4 border-t border-blue-200" onClick={(e) => e.stopPropagation()}>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                          Price per Plate (₹)
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={customPricePerPlate}
                          onChange={(e) => setCustomPricePerPlate(e.target.value)}
                          placeholder={`Default: ₹${pkg.pricePerPlate || pkg.price || pkg.cost}`}
                          className="w-full p-3 border-2 border-blue-200 rounded-lg focus:border-[#0B71B9] focus:ring-2 focus:ring-blue-200 text-sm"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Leave empty to use default package price
                        </p>
                      </div>
                    )}

                    {/* Package Includes Tags */}
                    {pkg.packageIncludes && Array.isArray(pkg.packageIncludes) && pkg.packageIncludes.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <p className="font-bold text-gray-900 text-xs flex items-center gap-1">
                          <span className="text-green-600">✓</span> Services & Amenities
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {pkg.packageIncludes.slice(0, 6).map((tag, i) => (
                            <span
                              key={i}
                              className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded border border-green-200 font-medium"
                            >
                              ✓ {tag}
                            </span>
                          ))}
                          {pkg.packageIncludes.length > 6 && (
                            <span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded border border-green-200 font-medium">
                              +{pkg.packageIncludes.length - 6} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Event Details Section - Inline */}
            <div className="bg-gradient-to-r from-blue-50/50 to-blue-50 p-6 rounded-xl border-2 border-blue-200">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Event Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Event Type</label>
                  <select
                    value={customerInfo.eventType}
                    onChange={(e) => setCustomerInfo({...customerInfo, eventType: e.target.value})}
                    className="w-full p-4 border-2 border-blue-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-[#0B71B9] font-medium"
                  >
                    <option>Wedding Ceremony</option>
                    <option>Birthday Celebration</option>
                    <option>Corporate Event</option>
                    <option>Anniversary Party</option>
                    <option>Other Special Event</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Guest Count</label>
                  <input
                    type="number"
                    min="1"
                    max={venueData.capacity?.maxCapacity || venueData.capacity?.seating || venueData.pax || 500}
                    value={numberOfGuests}
                    onChange={(e) => setNumberOfGuests(Number(e.target.value))}
                    placeholder="Number of guests"
                    className="w-full p-4 border-2 border-blue-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-[#0B71B9] font-medium"
                  />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-6 rounded-xl border-2 border-yellow-200">
              <label className="block text-sm font-bold text-gray-700 mb-4">Services Required</label>
              <div className="grid grid-cols-2 gap-4">
                {additionalServices.map((service) => (
                  <label
                    key={service.id}
                    className="flex items-center gap-3 cursor-pointer p-3 hover:bg-white hover:shadow-md rounded-lg transition-all"
                  >
                    <input
                      type="checkbox"
                      checked={selectedServices.includes(service.id)}
                      onChange={() => toggleService(service.id)}
                      className="w-5 h-5 text-[#0B71B9] focus:ring-[#0B71B9] rounded"
                    />
                    <span className="text-sm text-gray-700 font-medium">
                      {service.name} — ₹{service.id === 'catering_premium' ? `${service.price}/person` : service.price.toLocaleString()}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-blue-50/50 p-6 rounded-xl border-2 border-blue-200">
              <label className="block text-sm font-bold text-gray-700 mb-3">Special Requirements</label>
              <textarea
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                placeholder="Tell us about any special requirements, themes, or preferences for your event..."
                className="w-full p-4 border-2 border-purple-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-500 font-medium resize-none"
                rows={4}
              />
            </div>

            {/* Venue Info Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="flex items-center gap-3 p-4 bg-blue-50/50 rounded-xl">
                <FaUsers className="text-3xl text-[#0B71B9]" />
                <div>
                  <p className="text-sm text-gray-600">Capacity</p>
                  <p className="text-lg font-bold text-gray-900">
                    Up to{" "}
                    {venueData.capacity?.maxCapacity ||
                      venueData.capacity?.seating ||
                      venueData.pax ||
                      "200"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-xl">
                <FaUtensils className="text-3xl text-purple-600" />
                <div>
                  <p className="text-sm text-gray-600">Food Options</p>
                  <p className="text-lg font-bold text-gray-900">
                    {venueData.price?.veg && venueData.price?.nonVeg
                      ? "VEG & NON-VEG"
                      : "VEG"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl">
                <FaStar className="text-3xl text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">Venue Type</p>
                  <p className="text-lg font-bold text-gray-900">
                    {venueData.categories?.[0] || "Banquet Hall"}
                  </p>
                </div>
              </div>
            </div>

            {/* About Venue */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                About This Venue
              </h3>
              <p className="text-gray-700 leading-relaxed mb-6">
                {venueData.description ||
                  `${venueData.name} is a beautiful venue located in ${venueData.location}. Perfect for hosting weddings, events, and special celebrations with excellent facilities and services.`}
              </p>

              {venueData.amenities && (
                <>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">
                    Included Amenities
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {venueData.amenities.map((amenity, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 text-gray-700"
                      >
                        <FaCheckCircle className="text-green-500" />
                        <span>{amenity}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        );

      case "gallery":
        const galleryImages = venueData.photos || [
          venueData.image || venueData.coverImgSrc || venueData.CoverImage,
        ];
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Venue Gallery
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, index) => (
                <div
                  key={index}
                  className="relative h-48 bg-gray-200 rounded-xl overflow-hidden group"
                >
                  <img
                    src={
                      galleryImages[index % galleryImages.length] ||
                      "https://images.unsplash.com/photo-1519167758481-83f29da8c7b7?w=800"
                    }
                    alt={`Gallery ${index + 1}`}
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
        const serviceProviders = nearbyVendors.map(vendor => getVendorDisplayInfo(vendor));

        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Nearby Service Providers
            </h3>
            <p className="text-gray-600 mb-4">
              We've partnered with verified vendors near {venueData.location} to
              make your event planning seamless.
            </p>

            {vendorsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0B71B9] mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading nearby vendors...</p>
              </div>
            ) : serviceProviders.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {serviceProviders.map((sp) => {
                  const IconComponent = sp.icon;
                  return (
                    <div
                      key={sp.id}
                      onClick={() => navigate(`/vendors/${sp.type}/${sp.id}`)}
                      className="bg-white rounded-xl shadow-md p-4 flex gap-4 hover:shadow-lg transition-all cursor-pointer magic-card--border-glow hover:scale-105"
                    >
                      <div className="w-28 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                        <img
                          src={sp.image}
                          alt={sp.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <p className="text-xs text-gray-500">{sp.role}</p>
                            <p className="font-semibold text-gray-900">{sp.name}</p>
                          </div>
                          <div className="text-[#0B71B9] text-2xl">
                            <IconComponent />
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{sp.desc}</p>
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-gray-500 flex items-center gap-1">
                            <FaMapMarkerAlt /> {sp.location}
                          </p>
                          {sp.rating > 0 && (
                            <div className="flex items-center gap-1 text-xs text-yellow-500">
                              <FaStar /> {sp.rating.toFixed(1)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-gray-50 p-8 rounded-xl text-center">
                <FaCamera className="text-gray-400 text-4xl mx-auto mb-4" />
                <p className="text-gray-600">
                  No nearby vendors found for {venueData.location}.
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  Check back soon as we're constantly adding new service providers!
                </p>
              </div>
            )}

            <div className="bg-blue-50 p-4 rounded-xl">
              <p className="text-blue-800 text-sm">
                <strong>Note:</strong> All vendors are verified and have been
                carefully selected based on their proximity to the venue and
                quality of service. Click on any vendor to view their full profile.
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
                  <li>
                    • Free booking to reserve your date - no advance payment required
                  </li>
                  <li>• 25% payment required 15 days before event</li>
                  <li>
                    • {CONVENIENCE_FEE_PERCENT}% convenience fee applicable on
                    total amount
                  </li>
                  <li>
                    • Balance payment to be completed 3 days before the event
                  </li>
                  <li>• Booking confirmation subject to availability</li>
                </ul>
              </div>

              <div className="bg-green-50 p-6 rounded-xl">
                <h4 className="text-lg font-semibold text-green-800 mb-3">
                  Cancellation Policy
                </h4>
                <ul className="space-y-2 text-gray-700">
                  <li>
                    • Free cancellation up to 30 days before event
                  </li>
                  <li>• Cancellation 15-29 days: 10% cancellation fee</li>
                  <li>• Cancellation less than 15 days: 25% cancellation fee</li>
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
                  <li>• Guest count cannot exceed venue capacity</li>
                  <li>• Decorations must be removed same day</li>
                  <li>• Venue management has final say on all arrangements</li>
                </ul>
              </div>

              <div className="bg-red-50 p-6 rounded-xl">
                <h4 className="text-lg font-semibold text-red-800 mb-3">
                  Important Notes
                </h4>
                <ul className="space-y-2 text-gray-700">
                  <li>• All prices are subject to GST</li>
                  <li>• Security deposit required for damage protection</li>
                  <li>• Management reserves right to refuse service</li>
                  <li>• Prices may vary during peak season</li>
                  <li>• All disputes subject to local jurisdiction</li>
                </ul>
              </div>
            </div>
          </div>
        );

      case "availability":
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-gray-900">Venue Availability</h3>
            <p className="text-gray-500 text-sm">
              Green dates are <span className="text-green-600 font-medium">Available</span>, red dates are{' '}
              <span className="text-red-500 font-medium">Booked</span>. Click an available date to pre-fill your event date.
            </p>
            <VenueAvailabilityCalendar
              venueId={venueData?._id}
              mode="readonly"
              onDateClick={(date, status) => {
                if (status === 'available') {
                  setCustomerInfo(prev => ({ ...prev, eventDate: date }));
                  toast.success('Event date pre-filled from availability calendar!');
                } else if (status === 'booked') {
                  toast.error('This date is already booked. Please pick an available date.');
                }
              }}
            />
          </div>
        );

      default:
        return null;
    }
  };

  const finalPricing = calculateFinalPrice();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-blue-50 py-8">
      {/* MagicBento Styles - Same as PreDesignedPackages */}
      <style>
        {`
          .bento-section {
            --glow-x: 50%;
            --glow-y: 50%;
            --glow-intensity: 0;
            --glow-radius: 200px;
            --glow-color: 11, 113, 185;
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

      {/* Centralized Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Rich Header with improved Share/QR buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-[#0B71B9] hover:text-[#001B44] font-semibold transition-colors"
          >
            <FaArrowLeft /> Back to Home
          </button>

          <div className="flex gap-3">
            <button
              onClick={() => setShowQRModal(true)}
              className="group flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-purple-800 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              <FaQrcode className="text-lg group-hover:animate-pulse" />
              QR Code
            </button>
            <button
              onClick={shareVenuePage}
              className="group flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white rounded-xl font-semibold hover:from-[#001B44] hover:to-[#001B44] transition-all transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              <FaShare className="text-lg group-hover:animate-bounce" />
              Share
            </button>
          </div>
        </div>



        <div className="bento-section" ref={gridRef}>
          {/* Hero Section - Centered */}
          <div className="text-center mb-8">
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#0B71B9] mb-4">
              {venueData.name}
            </h1>
            <p className="text-xl text-gray-600 flex items-center justify-center gap-2 mb-6">
              <FaMapMarkerAlt className="text-[#0B71B9]" />
              {venueData.location}
            </p>
          </div>

          {/* Hero Image - Centered */}
          <div className="relative h-64 sm:h-80 lg:h-96 rounded-2xl overflow-hidden shadow-2xl mb-8 max-w-4xl mx-auto">
            <img
              src={
                venueData.photos?.[0] ||
                venueData.image ||
                venueData.coverImgSrc ||
                venueData.CoverImage ||
                "https://images.unsplash.com/photo-1519167758481-83f29da8c7b7?w=800"
              }
              alt={venueData.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold mb-2">{venueData.name}</h2>
                  <p className="text-lg flex items-center gap-2">
                    <FaMapMarkerAlt /> {venueData.location}
                  </p>
                </div>
                {venueData.status === "pending" && (
                  <div className="bg-green-500 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 shadow-lg">
                    <FaCheckCircle /> Available Now
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Navigation Tabs - Centered */}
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
                    {tab.label}
                    {activeTab === tab.id && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0B71B9] to-[#001B44]"></div>
                    )}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Tab Content - Centered */}
          <div className="max-w-6xl mx-auto bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl border border-blue-200 overflow-hidden">
            <div className="p-8">{renderTabContent()}</div>
          </div>
        </div>
        {/* Order Summary Modal */}
        {showOrderSummary && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-3xl font-bold text-gray-900 bg-gradient-to-r from-[#0B71B9] to-[#001B44] bg-clip-text text-transparent">
                    Order Summary
                  </h3>
                  <button
                    onClick={() => setShowOrderSummary(false)}
                    className="p-3 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <FaTimes className="text-gray-500" />
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Customer Information */}
                  <div className="space-y-6">
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl">
                      <h4 className="text-xl font-bold text-gray-900 mb-4">Customer Information</h4>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
                          <input
                            type="text"
                            value={customerInfo.name}
                            onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                            placeholder="Enter your full name"
                            className="w-full p-3 border-2 border-blue-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
                          <input
                            type="email"
                            value={customerInfo.email}
                            onChange={(e) => setCustomerInfo({...customerInfo, email: e.target.value})}
                            placeholder="Enter your email"
                            className="w-full p-3 border-2 border-blue-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Phone *</label>
                          <input
                            type="tel"
                            value={customerInfo.phone}
                            onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                            placeholder="Enter your phone number"
                            className="w-full p-3 border-2 border-blue-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Event Date *</label>
                          <input
                            type="date"
                            value={customerInfo.eventDate}
                            onChange={(e) => setCustomerInfo({...customerInfo, eventDate: e.target.value})}
                            min={new Date().toISOString().split('T')[0]}
                            className="w-full p-3 border-2 border-blue-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Event Type</label>
                          <select
                            value={customerInfo.eventType}
                            onChange={(e) => setCustomerInfo({...customerInfo, eventType: e.target.value})}
                            className="w-full p-3 border-2 border-blue-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                          >
                            <option>Wedding Ceremony</option>
                            <option>Birthday Celebration</option>
                            <option>Corporate Event</option>
                            <option>Anniversary Party</option>
                            <option>Other Special Event</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Booking Summary */}
                  <div className="space-y-6">
                    <div className="bg-gradient-to-r from-blue-50/50 to-blue-50 p-6 rounded-xl">
                      <h4 className="text-xl font-bold text-gray-900 mb-4">Booking Details</h4>
                      
                      {/* Venue Details */}
                      <div className="bg-white p-4 rounded-lg mb-4 border border-blue-200">
                        <div className="flex gap-4">
                          <img
                            src={venueData.photos?.[0] || venueData.image || 'https://images.unsplash.com/photo-1519167758481-83f29da8c7b7?w=800'}
                            alt={venueData.name}
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                          <div>
                            <h5 className="font-bold text-gray-900">{venueData.name}</h5>
                            <p className="text-sm text-gray-600 flex items-center gap-1">
                              <FaMapMarkerAlt className="text-[#0B71B9]" />
                              {venueData.location}
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              👥 {numberOfGuests} guests • 🍽️ {foodType.toUpperCase()}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Selected Menu */}
                      {selectedMenu && (
                        <div className="bg-white p-4 rounded-lg mb-4 border border-blue-200">
                          <h6 className="font-semibold text-gray-900 mb-2">Selected Menu Package</h6>
                          <div className="flex justify-between items-center">
                            <span className="font-medium">{selectedMenu.name}{customPricePerPlate && !isNaN(Number(customPricePerPlate)) && Number(customPricePerPlate) > 0 ? ' (Custom Price)' : ''}</span>
                            <span className="font-bold text-[#0B71B9]">₹{((customPricePerPlate && !isNaN(Number(customPricePerPlate)) && Number(customPricePerPlate) > 0 ? Number(customPricePerPlate) : selectedMenu.pricePerPlate) * numberOfGuests).toLocaleString()}</span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">₹{customPricePerPlate && !isNaN(Number(customPricePerPlate)) && Number(customPricePerPlate) > 0 ? Number(customPricePerPlate) : selectedMenu.pricePerPlate}/plate × {numberOfGuests} guests</p>
                        </div>
                      )}

                      {/* Additional Services */}
                      {selectedServices.length > 0 && (
                        <div className="bg-white p-4 rounded-lg mb-4 border border-blue-200">
                          <h6 className="font-semibold text-gray-900 mb-2">Additional Services</h6>
                          {selectedServices.map(serviceId => {
                            const service = additionalServices.find(s => s.id === serviceId);
                            const servicePrice = service.id === 'catering_premium' 
                              ? service.price * numberOfGuests 
                              : service.price;
                            return (
                              <div key={serviceId} className="flex justify-between items-center py-1">
                                <span className="text-sm">{service.name}</span>
                                <span className="font-medium text-[#0B71B9]">₹{servicePrice.toLocaleString()}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Price Breakdown */}
                      <div className="bg-white p-4 rounded-lg border border-blue-200">
                        <h6 className="font-semibold text-gray-900 mb-3">Price Breakdown</h6>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Subtotal</span>
                            <span>₹{totalPrice.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Convenience Fee ({CONVENIENCE_FEE_PERCENT}%)</span>
                            <span>₹{Math.round(totalPrice * (CONVENIENCE_FEE_PERCENT / 100)).toLocaleString()}</span>
                          </div>
                          <hr className="my-2" />
                          <div className="flex justify-between font-bold text-lg text-[#0B71B9]">
                            <span>Total Amount</span>
                            <span>₹{(totalPrice + Math.round(totalPrice * (CONVENIENCE_FEE_PERCENT / 100))).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 mt-8 pt-6 border-t-2 border-gray-200">
                  <button
                    onClick={() => setShowOrderSummary(false)}
                    className="flex-1 py-4 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-bold text-lg"
                  >
                    Back to Details
                  </button>
                  <QuickHelpButton message={`I need help with venue booking for ${venueData.name}. Guest count: ${numberOfGuests}`} className="py-4 px-6" />
                  <button
                    onClick={processBooking}
                    disabled={!customerInfo.name || !customerInfo.email || !customerInfo.phone || !customerInfo.eventDate || isBookingInProgress}
                    className="flex-1 py-4 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white rounded-xl hover:from-[#001B44] hover:to-[#001B44] transition-all shadow-lg transform hover:scale-105 font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {isBookingInProgress ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                        Processing...
                      </div>
                    ) : (
                      'Confirm Booking'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Receipt Modal */}
        {showReceipt && bookingData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-3xl font-bold text-gray-900 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                    🎉 Booking Confirmed!
                  </h3>
                  <button
                    onClick={() => setShowReceipt(false)}
                    className="p-3 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <FaTimes className="text-gray-500" />
                  </button>
                </div>

                {/* Receipt Header */}
                <div className="text-center bg-gradient-to-r from-green-50 to-blue-50 p-6 rounded-xl mb-6 border border-green-200">
                  <div className="w-16 h-16 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaCheckCircle className="text-2xl" />
                  </div>
                  <h4 className="text-2xl font-bold text-gray-900 mb-2">Booking Successful!</h4>
                  <p className="text-gray-600 mb-4">Your venue has been reserved successfully. We'll contact you within 24 hours to finalize the details.</p>
                  <div className="bg-white p-4 rounded-lg inline-block border border-green-300">
                    <p className="text-sm text-gray-600">Confirmation Number</p>
                    <p className="text-2xl font-bold text-green-600">{bookingData.confirmationNumber}</p>
                  </div>
                </div>

                {/* Receipt Details */}
                <div className="space-y-6">
                  {/* Customer Info */}
                  <div className="bg-blue-50 p-6 rounded-xl">
                    <h5 className="text-lg font-bold text-gray-900 mb-3">Customer Information</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-semibold">Name:</span> {bookingData.customerInfo.name}
                      </div>
                      <div>
                        <span className="font-semibold">Email:</span> {bookingData.customerInfo.email}
                      </div>
                      <div>
                        <span className="font-semibold">Phone:</span> {bookingData.customerInfo.phone}
                      </div>
                      <div>
                        <span className="font-semibold">Event Date:</span> {new Date(bookingData.customerInfo.eventDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  {/* Venue Details */}
                  <div className="bg-blue-50/50 p-6 rounded-xl">
                    <h5 className="text-lg font-bold text-gray-900 mb-3">Venue Details</h5>
                    <div className="flex gap-4">
                      <img
                        src={venueData.photos?.[0] || venueData.image}
                        alt={bookingData.venueName}
                        className="w-24 h-24 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <h6 className="font-bold text-gray-900">{bookingData.venueName}</h6>
                        <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                          <FaMapMarkerAlt /> {bookingData.location}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          👥 {bookingData.guestCount} guests • 🍽️ {bookingData.foodType.toUpperCase()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Services Summary */}
                  <div className="bg-purple-50 p-6 rounded-xl">
                    <h5 className="text-lg font-bold text-gray-900 mb-3">Services Booked</h5>
                    {bookingData.selectedMenu && (
                      <div className="bg-white p-4 rounded-lg mb-3 border border-purple-200">
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="font-semibold">{bookingData.selectedMenu.name} Package</span>
                            <p className="text-xs text-gray-500">₹{bookingData.selectedMenu.pricePerPlate}/plate × {bookingData.guestCount} guests</p>
                          </div>
                          <span className="font-bold text-purple-600">₹{(bookingData.selectedMenu.pricePerPlate * bookingData.guestCount).toLocaleString()}</span>
                        </div>
                      </div>
                    )}
                    {bookingData.additionalServices?.length > 0 && (
                      <div className="space-y-2">
                        {bookingData.additionalServices.map((service, index) => (
                          <div key={index} className="bg-white p-3 rounded-lg border border-purple-200 flex justify-between">
                            <span className="text-sm">{service.name}</span>
                            <span className="font-medium text-purple-600">₹{service.price.toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Final Amount */}
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl border border-green-200">
                    <h5 className="text-lg font-bold text-gray-900 mb-3">Payment Summary</h5>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span>₹{bookingData.totalAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Convenience Fee ({CONVENIENCE_FEE_PERCENT}%):</span>
                        <span>₹{bookingData.convenienceFee.toLocaleString()}</span>
                      </div>
                      <hr className="my-2" />
                      <div className="flex justify-between font-bold text-xl text-green-600">
                        <span>Total Amount:</span>
                        <span>₹{bookingData.finalAmount.toLocaleString()}</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-2">
                        💳 Payment to be made as per venue policy
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 mt-8 pt-6 border-t-2 border-gray-200">
                  <button
                    onClick={() => {
                      const receiptData = `
🎊 BOOKING CONFIRMATION RECEIPT 🎊

Confirmation Number: ${bookingData.confirmationNumber}
Booking Date: ${new Date(bookingData.bookingDate).toLocaleDateString()}

📍 VENUE DETAILS:
Venue: ${bookingData.venueName}
Location: ${bookingData.location}
Event Date: ${new Date(bookingData.eventDate).toLocaleDateString()}

👤 CUSTOMER DETAILS:
Name: ${bookingData.customerInfo.name}
Email: ${bookingData.customerInfo.email}
Phone: ${bookingData.customerInfo.phone}

🎉 EVENT DETAILS:
Guests: ${bookingData.guestCount}
Food Type: ${bookingData.foodType.toUpperCase()}
${bookingData.selectedMenu ? `Menu Package: ${bookingData.selectedMenu.name}` : ''}

💰 AMOUNT BREAKDOWN:
Subtotal: ₹${bookingData.totalAmount.toLocaleString()}
Convenience Fee: ₹${bookingData.convenienceFee.toLocaleString()}
Total Amount: ₹${bookingData.finalAmount.toLocaleString()}

📞 CONTACT:
For any queries, contact us at support@dreamventz.com

Thank you for choosing DreamVentz! 🎈
                      `;
                      navigator.clipboard.writeText(receiptData);
                      alert('Receipt copied to clipboard!');
                    }}
                    className="flex-1 py-4 border-2 border-green-300 text-green-700 rounded-xl hover:bg-green-50 transition-all font-bold text-lg flex items-center justify-center gap-2"
                  >
                    <FaCopy /> Copy Receipt
                  </button>
                  <QuickHelpButton message={`I have a booking confirmation: ${bookingData.confirmationNumber}. Need assistance with my booking.`} className="py-4 px-6" />
                  <button
                    onClick={() => window.print()}
                    className="flex-1 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg transform hover:scale-105 font-bold text-lg flex items-center justify-center gap-2"
                  >
                    <FaDownload /> Print Receipt
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}



        {/* Enhanced QR Code Modal */}
        {showQRModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-gray-900 bg-gradient-to-r from-[#001B44] to-[#0B71B9] bg-clip-text text-transparent">
                  Share Venue
                </h3>
                <button
                  onClick={() => setShowQRModal(false)}
                  className="p-3 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <FaTimes className="text-gray-500" />
                </button>
              </div>

              <div className="text-center space-y-6">
                <div className="bg-gradient-to-br from-blue-50/50 to-blue-50 p-6 rounded-2xl shadow-inner inline-block">
                  <QRCodeCanvas
                    id="qr-code-canvas"
                    value={window.location.href}
                    size={220}
                    bgColor="#ffffff"
                    fgColor="#000000"
                    level="H"
                  />
                </div>

                <div className="space-y-3">
                  <p className="text-lg font-semibold text-gray-800">
                    📱 Scan & Share {venueData.name}
                  </p>
                  <p className="text-sm text-gray-600">
                    Share this venue with friends and family by scanning the QR
                    code
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      const canvas = document.querySelector("canvas");
                      const link = document.createElement("a");
                      link.download = `${venueData.name.replace(/\s+/g, "_")}_QR.png`;
                      link.href = canvas.toDataURL();
                      link.click();
                    }}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all font-bold flex items-center justify-center gap-2 shadow-lg transform hover:scale-105"
                  >
                    <FaDownload /> Download
                  </button>
                  <button
                    onClick={shareVenuePage}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white rounded-xl hover:from-[#001B44] hover:to-[#001B44] transition-all font-bold flex items-center justify-center gap-2 shadow-lg transform hover:scale-105"
                  >
                    <FaShare /> Share
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Floating QR & Share Buttons - Left Side */}
        <div className="fixed bottom-24 left-5 z-40 flex flex-col items-center gap-3">
          <button
            onClick={() => setShowQRModal(true)}
            className="w-12 h-12 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-full shadow-lg flex items-center justify-center"
            title="QR Code"
          >
            <FaQrcode className="text-lg" />
          </button>
          <button
            onClick={shareVenuePage}
            className="w-12 h-12 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white rounded-full shadow-lg flex items-center justify-center"
            title="Share Venue"
          >
            <FaShare className="text-lg" />
          </button>
        </div>



        {/* Booking Action Bar - Fixed at Bottom */}
        <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t-2 border-blue-200 p-4 z-30">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <p className="text-lg font-bold text-gray-900">
                Ready to book {venueData.name}?
              </p>
              <p className="text-sm text-gray-600">
                Free booking • No advance payment required
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleBooking}
                disabled={isBookingInProgress}
                className="px-8 py-4 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white rounded-xl font-bold text-lg hover:from-[#001B44] hover:to-[#001B44] transition-all shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
              >
                {isBookingInProgress
                  ? "Processing..."
                  : "Book for Free"}
              </button>
            </div>
          </div>
        </div>

        {/* Additional Notes Display */}
        <div className="pb-24">
          {additionalNotes && (
            <div className="max-w-2xl mx-auto mt-8 p-4 bg-yellow-50 border-2 border-yellow-200 rounded-xl">
              <p className="text-sm text-gray-600 mb-2">
                📝 Your Additional Requirements:
              </p>
              <p className="text-sm text-gray-800 italic">
                "{additionalNotes}"
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SpecificVenuePage;
