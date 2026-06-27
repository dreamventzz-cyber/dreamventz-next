import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FaPhone,
  FaMapMarkerAlt,
  FaStar,
  FaEnvelope,
  FaArrowRight,
  FaInfoCircle,
  FaListUl,
  FaImages,
  FaUsers,
  FaHeart,
  FaRegHeart,
  FaRupeeSign,
  FaChevronLeft,
  FaChevronRight,
  FaTimes,
  FaShareAlt,
} from "react-icons/fa";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import ReviewSection from "../../Review/Review.jsx";
import Availability from "../check/availability.jsx";
import Portfolio from "./Portfolio.jsx";
import { useWishlist } from "../../../context/WishlistContext";
import { QuickHelpButton } from "../../../utils/whatsappHelper.jsx";

// Improved YouTube URL parser with more formats
const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;

  // console.log("Parsing YouTube URL:", url);

  try {
    // Handle different YouTube URL formats

    // Format: https://www.youtube.com/shorts/VIDEO_ID
    if (url.includes("/shorts/")) {
      const match = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        const embedUrl = `https://www.youtube.com/embed/${match[1]}`;
        console.log("Shorts URL parsed:", embedUrl);
        return embedUrl;
      }
    }

    // Format: https://youtu.be/VIDEO_ID
    if (url.includes("youtu.be/")) {
      const match = url.match(/youtu\.be\/([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        const embedUrl = `https://www.youtube.com/embed/${match[1]}`;
        console.log("youtu.be URL parsed:", embedUrl);
        return embedUrl;
      }
    }

    // Format: https://www.youtube.com/watch?v=VIDEO_ID
    if (url.includes("watch?v=")) {
      const urlParams = new URLSearchParams(new URL(url).search);
      const videoId = urlParams.get("v");
      if (videoId) {
        const embedUrl = `https://www.youtube.com/embed/${videoId}`;
        console.log("watch?v= URL parsed:", embedUrl);
        return embedUrl;
      }
    }

    // Format: https://www.youtube.com/embed/VIDEO_ID
    if (url.includes("youtube.com/embed/")) {
      console.log("Already embed URL:", url);
      return url;
    }

    // Format: https://m.youtube.com/watch?v=VIDEO_ID
    if (url.includes("m.youtube.com")) {
      const urlParams = new URLSearchParams(new URL(url).search);
      const videoId = urlParams.get("v");
      if (videoId) {
        const embedUrl = `https://www.youtube.com/embed/${videoId}`;
        console.log("Mobile YouTube URL parsed:", embedUrl);
        return embedUrl;
      }
    }

    // Try to extract ID from any YouTube URL using regex
    const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = url.match(regex);
    if (match && match[1]) {
      const embedUrl = `https://www.youtube.com/embed/${match[1]}`;
      console.log("Regex parsed URL:", embedUrl);
      return embedUrl;
    }

    console.log("Could not parse YouTube URL:", url);
    return null;
  } catch (error) {
    console.error("Error parsing YouTube URL:", error, url);
    return null;
  }
};



const VenueDetails = () => {
  const { pathname } = useLocation();
  const venueId = pathname.split("/").pop();
  const navigate = useNavigate();

  const handleDirectChat = async () => {
    try {
      const token = localStorage.getItem('token') || 
        (JSON.parse(localStorage.getItem('user'))?.token);
      
      if (!token) {
        toast.error('Please login as a client/host to message this venue partner');
        return;
      }

      // Check if user is trying to chat with themselves
      try {
        const userObj = JSON.parse(localStorage.getItem('user'));
        if (userObj?.role === 'venue' && userObj?.id === venueId) {
          toast.error('You cannot chat with yourself');
          return;
        }
      } catch (e) {}

      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/start`,
        { recipientId: venueId, recipientType: 'venue' },
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true
        }
      );

      if (res.data?.success) {
        navigate(`/user-dashboard?tab=chats&conversationId=${res.data.conversation._id}`);
      } else {
        toast.error(res.data?.message || 'Could not start chat conversation');
      }
    } catch (err) {
      console.error('VenueDetails handleDirectChat error:', err.response?.data || err.message || err);
      const errMsg = err.response?.data?.message || err.response?.data?.error || 'Could not start chat conversation';
      toast.error(errMsg);
    }
  };

  const [venueData, setVenueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [showBookingSheet, setShowBookingSheet] = useState(false);
  const [galleryTab, setGalleryTab] = useState("all");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxSource, setLightboxSource] = useState("photos"); // "photos" or "pricing"
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  // const [apiResponse, setApiResponse] = useState(null);

  // Wishlist
  const { wishlist, addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const isWishlisted = venueData
    ? isInWishlist("venue", venueId)
    : false;

  const wishlistItem = wishlist.items.find(
    (item) =>
      item.itemType === "venue" &&
      (item.originalItemId === String(venueId) ||
        item.itemId === venueId)
  );

  // Fetch venue data
  useEffect(() => {
    const fetchVenue = async () => {
      try {
        setLoading(true);
        console.log("===== FETCHING VENUE DATA =====");
        console.log("Venue ID:", venueId);
        console.log("API URL:", `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/venueDetails/${venueId}`);

        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/venueDetails/${venueId}`
        );

        // Store full response for debugging
        // setApiResponse(res);

        // Log everything
        console.log("===== FULL API RESPONSE =====");
        console.log("Status:", res.status);
        console.log("Headers:", res.headers);
        console.log("Data:", res.data);
        console.log("Data keys:", Object.keys(res.data));

        // Check for videos field specifically
        console.log("===== VIDEO FIELD CHECK =====");
        console.log("Does 'videos' exist?", res.data.hasOwnProperty('videos'));
        console.log("videos value:", res.data.videos);
        console.log("videos type:", typeof res.data.videos);
        console.log("is videos array?", Array.isArray(res.data.videos));

        if (res.data.videos) {
          console.log("videos length:", res.data.videos.length);
          res.data.videos.forEach((video, i) => {
            console.log(`Video ${i}:`, video);
            console.log(`Video ${i} type:`, typeof video);
          });
        }

        // Check for alternative field names
        console.log("===== ALTERNATIVE FIELD NAMES =====");
        const alternativeFields = [
          'video', 'videoUrl', 'videoUrls', 'youtube',
          'youtubeVideos', 'media', 'mediaUrls', 'gallery'
        ];

        alternativeFields.forEach(field => {
          console.log(`${field}:`, res.data[field]);
        });

        setVenueData(res.data);
      } catch (error) {
        console.error("===== ERROR FETCHING VENUE =====");
        console.error("Error:", error);
        console.error("Error response:", error.response);
        console.error("Error message:", error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchVenue();
  }, [venueId]);

  // Log when venueData updates
  useEffect(() => {
    if (venueData) {
      console.log("===== VENUE DATA UPDATED IN STATE =====");
      console.log("venueData:", venueData);
      console.log("venueData.videos:", venueData.videos);
      console.log("venueData.videos type:", typeof venueData.videos);
      console.log("venueData.videos is array?", Array.isArray(venueData.videos));

      if (venueData.videos && Array.isArray(venueData.videos)) {
        console.log("venueData.videos length:", venueData.videos.length);
      }
    }
  }, [venueData]);

  // Touch swipe handlers for gallery
  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe && venueData.photos) {
      setLightboxIndex((prev) => (prev === venueData.photos.length - 1 ? 0 : prev + 1));
    }
    if (isRightSwipe && venueData.photos) {
      setLightboxIndex((prev) => (prev === 0 ? venueData.photos.length - 1 : prev - 1));
    }

    setTouchStart(0);
    setTouchEnd(0);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#0B71B9] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading venue details...</p>
        </div>
      </div>
    );
  }

  if (!venueData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-xl mb-4">Failed to load venue data</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-[#0B71B9] text-white px-6 py-2 rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const toggleWishlist = async () => {
    if (!venueData) return;

    if (isWishlisted) {
      if (!wishlistItem?._id) return;
      await removeFromWishlist(wishlistItem._id);
    } else {
      await addToWishlist({
        itemType: "venue",
        itemId: venueId,
        originalItemId: venueId,
        itemDetails: {
          name: venueData.name,
          image: venueData.photos?.[0] || "",
          location: venueData.location,
          price: venueData.rentPrice || 0,
        },
      });
    }
  };

  //SHARE BUTTON
  const handleShare = async (e) => {
    e.stopPropagation();

    const shareUrl = window.location.href;

    const shareData = {
      title: venueData?.name,
      text: `Check out ${venueData?.name} on DreamVentz!`,
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareUrl);
        alert("Link copied to clipboard!");
      }
    } catch (err) {
      console.error("Share failed:", err);
    }
  };

  const rating = (Math.random() * (5 - 4) + 4).toFixed(1);
  const reviews = Math.floor(Math.random() * 300) + 100;

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-5 sm:p-6 shadow">
              <h2 className="text-lg sm:text-xl font-bold mb-3">
                About {venueData.name}
              </h2>
              <p className="text-gray-600">
                {venueData.description || "No description available."}
              </p>
            </div>

            {(venueData.capacity?.seating || venueData.capacity?.maxCapacity) && (
              <div className="bg-white rounded-xl p-5 sm:p-6 shadow">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <FaUsers /> Capacity & Space
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {venueData.capacity?.seating && (
                    <div className="bg-blue-50/50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Seating Capacity</p>
                      <p className="text-2xl font-bold text-[#0B71B9]">
                        {venueData.capacity.seating}
                      </p>
                    </div>
                  )}
                  {venueData.capacity?.maxCapacity && (
                    <div className="bg-blue-50/50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Maximum Capacity</p>
                      <p className="text-2xl font-bold text-[#0B71B9]">
                        {venueData.capacity.maxCapacity}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );

      case "pricing":
        console.log("PRICING DATA:", venueData.pricing);
        const pricing = venueData?.pricing || {};

        return (
          <div className="bg-white rounded-xl p-5 sm:p-6 shadow">
            <div>

              {/* Base Rental Price */}
              {venueData?.rentPrice && (
                <div className="mb-6">
                  <h4 className="text-lg font-semibold text-gray-800">
                    Venue Rental
                  </h4>

                  <p className="text-3xl font-bold text-[#0B71B9] mt-2">
                    ₹{Number(venueData.rentPrice).toLocaleString()}
                  </p>

                  {venueData?.pricingRange &&
                    (venueData.pricingRange.min > 0 ||
                      venueData.pricingRange.max > 0) && (
                      <p className="text-gray-600 font-medium mt-1">
                        Range: ₹
                        {Number(venueData.pricingRange.min).toLocaleString()} - ₹
                        {Number(venueData.pricingRange.max).toLocaleString()}
                      </p>
                    )}

                  <p className="text-gray-500 mt-2">
                    Base rental price
                  </p>
                </div>
              )}

              {/* Additional Pricing Options */}
              {pricing && (
                <div className="mt-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">

                    {Number(pricing.price1 || 0) > 0 && (
                      <div className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition bg-gray-50">
                        <h5 className="font-semibold text-gray-800 text-lg">
                          {pricing.package1 || "Package 1"}
                        </h5>
                        <p className="text-2xl font-bold text-[#0B71B9] mt-2">
                          ₹{Number(pricing.price1).toLocaleString()}
                        </p>
                      </div>
                    )}

                    {Number(pricing.price2 || 0) > 0 && (
                      <div className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition bg-gray-50">
                        <h5 className="font-semibold text-gray-800 text-lg">
                          {pricing.package2 || "Package 2"}
                        </h5>
                        <p className="text-2xl font-bold text-[#0B71B9] mt-2">
                          ₹{Number(pricing.price2).toLocaleString()}
                        </p>
                      </div>
                    )}

                    {Number(pricing.price3 || 0) > 0 && (
                      <div className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition bg-gray-50">
                        <h5 className="font-semibold text-gray-800 text-lg">
                          {pricing.package3 || "Package 3"}
                        </h5>
                        <p className="text-2xl font-bold text-[#0B71B9] mt-2">
                          ₹{Number(pricing.price3).toLocaleString()}
                        </p>
                      </div>
                    )}

                  </div>
                </div>
              )}

              {/* Pricing Images (UNCHANGED) */}
              {Array.isArray(venueData.pricingImages) &&
                venueData.pricingImages.length > 0 && (
                  <div className="mt-8">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">
                      Pricing & Package Details
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {venueData.pricingImages.map((img, i) => (
                        <div
                          key={i}
                          className="rounded-lg overflow-hidden shadow hover:shadow-lg transition cursor-pointer"
                          onClick={() => {
                            setLightboxSource("pricing");
                            setLightboxIndex(i);
                            setLightboxOpen(true);
                          }}
                        >
                          <img
                            src={img}
                            alt={`Pricing detail ${i + 1}`}
                            className="w-full h-48 object-cover"
                            loading="lazy"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          </div>
        );
case "policies": {
  // ── helpers ──────────────────────────────────────────────────────────────
  // Schema has TWO capacity fields:
  //   capacity        → plain Number  (new schema)
  //   oldCapacity     → { seating, maxCapacity }  (legacy)
  // Show whichever is populated.
  const maxCap =
    venueData.oldCapacity?.maxCapacity ||
    venueData.capacity ||
    null;

  const seating =
    venueData.oldCapacity?.seating ||
    null;

  // Star rating lives at the TOP level of the document
  const starRating =
    venueData.averageRating != null ? `${venueData.averageRating} / 5` : "—";

  // Space type from services.banquetType array
  const spaceType =
    venueData.services?.banquetType?.length
      ? venueData.services.banquetType.join(", ")
      : "—";

  // Metadata fields now live inside policies (per updated schema)
  const workingSince   = venueData.policies?.workingSince    || "5+ years";
  const totalRooms     = venueData.policies?.totalRooms      ?? "20";
  const avgRoomPrice   = venueData.policies?.averageRoomPrice
                           ? `₹${venueData.policies.averageRoomPrice}`
                           : "₹2,500";
  const smallParty     = venueData.policies?.smallPartySpace || "Yes! Less than 100 pax Allowed";

  // Parking — array → show each item on its own line later, but for the
  // stat tile keep it brief: just show the count or first item
  const parkingItems   = Array.isArray(venueData.policies?.parking)
                           ? venueData.policies.parking
                           : [];

  // ── stat tiles (top grid) ────────────────────────────────────────────────
  const statTiles = [
    { icon: <FaMapMarkerAlt />, label: "Working Since",          value: workingSince },
    { icon: <FaStar />,         label: "Star Rating",            value: starRating },
    { icon: <FaUsers />,        label: "Space",                  value: spaceType },
    { icon: <FaUsers />,        label: "Max Capacity",           value: maxCap ?? "—" },
    { icon: <FaListUl />,       label: "Total No. of Rooms",     value: totalRooms },
    { icon: <FaRupeeSign />,    label: "Average Price",          value: <span className="price rentPrice">{venueData.rentPrice}</span> },
    {
      icon: <FaInfoCircle />,
      label: "Cars can park at Venue",
      value: parkingItems.length ? parkingItems.join(", ") : "—",
    },
    { icon: <FaUsers />,        label: "Small Party Space",      value: smallParty },
  ];

  // ── policy card list ─────────────────────────────────────────────────────
  const policyCards = [
    { icon: <FaListUl />,     label: "Catering Policy",  items: venueData.policies?.food },
    { icon: <FaImages />,     label: "Decor Policy",     items: venueData.policies?.decoration },
    { icon: <FaInfoCircle />, label: "Alcohol Policy",   items: venueData.policies?.Alcohol },
    { icon: <FaInfoCircle />, label: "Other Policies",   items: venueData.policies?.OtherPolicies },
    { icon: <FaInfoCircle />, label: "Timing Slots",     items: venueData.policies?.timingSlots },
    { icon: <FaInfoCircle />, label: "Changing Room",    items: venueData.policies?.changingRoom },
    { icon: <FaRupeeSign />,  label: "Advance Payment",  items: venueData.policies?.advancePayment },
    { icon: <FaInfoCircle />, label: "Cancellation",     items: venueData.policies?.cancellation },
    { icon: <FaRupeeSign />,  label: "Taxes",            items: venueData.policies?.taxes },
    { icon: <FaInfoCircle />, label: "Lodging",          items: venueData.policies?.lodging },
    { icon: <FaInfoCircle />, label: "Parking",          items: venueData.policies?.parking },
  ].filter((p) => Array.isArray(p.items) && p.items.length > 0);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow overflow-hidden">

        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">Things To Know</h2>
          <div className="w-10 h-0.5 bg-[#0B71B9] mt-1 rounded" />
        </div>

        {/* Stat Tiles — 4 cols on md, 2 cols on mobile */}
        <div className="grid grid-cols-2 md:grid-cols-4 border-b border-gray-100">
          {statTiles.map((item, i) => (
            <div
              key={i}
              className="flex items-start gap-3 px-5 py-4 border-b border-r border-gray-100
                [&:nth-child(2n)]:border-r-0
                md:[&:nth-child(2n)]:border-r
                md:[&:nth-child(4n)]:border-r-0
                [&:nth-last-child(-n+2)]:border-b-0
                md:[&:nth-last-child(-n+4)]:border-b-0"
            >
              <div className="text-[#0B71B9] text-sm mt-0.5 flex-shrink-0">{item.icon}</div>
              <div>
                <p className="text-xs text-gray-400">{item.label}</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5 leading-snug">{item.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Policy Cards */}
        {policyCards.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
            {policyCards.map((policy, i, arr) => {
              const lastRowStart = arr.length - (arr.length % 4 || 4);
              const isLastRow = i >= lastRowStart;
              return (
                <div
                  key={i}
                  className={`flex items-start gap-3 px-5 py-4 border-r border-b border-gray-100
                    [&:nth-child(2n)]:border-r-0
                    sm:[&:nth-child(2n)]:border-r-0
                    md:[&:nth-child(2n)]:border-r
                    md:[&:nth-child(4n)]:border-r-0
                    ${isLastRow ? "border-b-0" : ""}`}
                >
                  <div className="text-[#0B71B9] text-sm mt-0.5 flex-shrink-0">{policy.icon}</div>
                  <div>
                    <p className="text-xs font-semibold text-gray-700 mb-1">{policy.label}</p>
                    <ul className="space-y-0.5">
                      {policy.items.map((item, j) => (
                        <li key={j} className="text-xs text-gray-500 leading-snug">{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-center text-gray-400 text-sm py-8">No policy information available.</p>
        )}

      </div>
    </div>
  );
}
      case "gallery":
        return (
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow">
            <h2 className="text-lg sm:text-xl font-bold mb-4">Gallery</h2>



            {/* Gallery Tabs */}
            <div className="flex gap-4 mb-6 border-b overflow-x-auto">
              <button
                onClick={() => setGalleryTab("all")}
                className={`pb-2 text-sm font-medium whitespace-nowrap ${galleryTab === "all"
                  ? "border-b-2 border-pink-600 text-pink-700"
                  : "text-gray-500"
                  }`}
              >
                All ({(venueData.photos?.length || 0) + (venueData.videos?.length || 0)})
              </button>

              <button
                onClick={() => setGalleryTab("photos")}
                className={`pb-2 text-sm font-medium whitespace-nowrap ${galleryTab === "photos"
                  ? "border-b-2 border-[#0B71B9] text-[#0B71B9]"
                  : "text-gray-500"
                  }`}
              >
                Photos ({venueData.photos?.length || 0})
              </button>

              <button
                onClick={() => setGalleryTab("videos")}
                className={`pb-2 text-sm font-medium whitespace-nowrap ${galleryTab === "videos"
                  ? "border-b-2 border-[#0B71B9] text-[#0B71B9]"
                  : "text-gray-500"
                  }`}
              >
                Videos ({venueData.videos?.length || 0})
              </button>
            </div>

            {/* ALL (Photos + Videos) */}
            {galleryTab === "all" && (
              (venueData.photos?.length || venueData.videos?.length) ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {/* PHOTOS */}
                  {venueData.photos?.map((img, i) => (
                    <div
                      key={`photo-${i}`}
                      className="rounded-lg overflow-hidden shadow hover:shadow-lg transition cursor-pointer"
                      onClick={() => {
                        setLightboxSource("photos");
                        setLightboxIndex(i);
                        setLightboxOpen(true);
                      }}
                    >
                      <img
                        src={img}
                        alt={`Venue photo ${i + 1}`}
                        className="w-full h-48 object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}

                  {/* VIDEOS */}
                  {venueData.videos?.map((videoUrl, i) => {
                    console.log(`Rendering video ${i}:`, videoUrl);
                    const embedUrl = getYouTubeEmbedUrl(videoUrl);

                    if (!embedUrl) {
                      return (
                        <div key={`video-${i}`} className="bg-red-50 p-4 rounded-lg border border-red-200">
                          <p className="text-red-600 text-sm">Failed to load video</p>
                          <p className="text-xs text-gray-500 truncate">{videoUrl}</p>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={`video-${i}`}
                        className="relative w-full pt-[56.25%] rounded-lg overflow-hidden shadow bg-black"
                      >
                        <iframe
                          src={`${embedUrl}?rel=0&modestbranding=1&playsinline=1`}
                          title={`Venue video ${i + 1}`}
                          className="absolute top-0 left-0 w-full h-full rounded-lg"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div>
                  <p className="text-center text-gray-500 py-10">
                    No media available
                  </p>
                  {process.env.NODE_ENV === 'development' && (
                    <p className="text-center text-xs text-gray-400">
                      Photos: {venueData.photos?.length || 0}, Videos: {venueData.videos?.length || 0}
                    </p>
                  )}
                </div>
              )
            )}

            {/* PHOTOS */}
            {galleryTab === "photos" && (
              venueData.photos?.length ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {venueData.photos.map((img, i) => (
                    <div
                      key={i}
                      className="rounded-lg overflow-hidden shadow hover:shadow-lg transition cursor-pointer"
                      onClick={() => {
                        setLightboxSource("photos");
                        setLightboxIndex(i);
                        setLightboxOpen(true);
                      }}
                    >
                      <img
                        src={img}
                        alt={`Venue photo ${i + 1}`}
                        className="w-full h-48 object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-10">
                  No photos available
                </p>
              )
            )}

            {/* VIDEOS */}
            {galleryTab === "videos" && (
              <div>
                {venueData.videos?.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {venueData.videos.map((videoUrl, i) => {
                      console.log(`Rendering video ${i} in videos tab:`, videoUrl);
                      const embedUrl = getYouTubeEmbedUrl(videoUrl);

                      if (!embedUrl) {
                        return (
                          <div key={i} className="bg-red-50 p-4 rounded-lg border border-red-200">
                            <p className="text-red-600 text-sm font-medium">Failed to load video</p>
                            <p className="text-xs text-gray-500 mt-1 break-all">{videoUrl}</p>
                            <p className="text-xs text-gray-400 mt-2">URL could not be parsed</p>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={i}
                          className="relative w-full pt-[56.25%] rounded-lg overflow-hidden shadow bg-black"
                        >
                          <iframe
                            src={`${embedUrl}?rel=0&modestbranding=1&playsinline=1`}
                            title={`Venue video ${i + 1}`}
                            className="absolute top-0 left-0 w-full h-full rounded-lg"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div>
                    <p className="text-center text-gray-500 py-10">
                      No videos available
                    </p>
                    {process.env.NODE_ENV === 'development' && (
                      <p className="text-center text-xs text-gray-400">
                        Videos field exists: {String(venueData.hasOwnProperty('videos'))}<br />
                        Videos value: {JSON.stringify(venueData.videos)}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        );

      case "reviews":
        return (
          <div className="bg-white rounded-xl p-5 sm:p-6 shadow">
            <ReviewSection entityId={venueData._id} type="venue" />
          </div>
        );

      case "location":
        return (
          <div className="bg-white rounded-xl p-5 sm:p-6 shadow">
            <iframe
              src={venueData.mapEmbedUrl}
              className="w-full h-80 sm:h-96 rounded-lg"
              loading="lazy"
              title="Venue Location"
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-24 lg:pb-0">


      {/* HERO */}
      <div className="relative bg-gradient-to-r from-[#001B44] to-[#0B71B9] text-white py-10 sm:py-14 px-4">
        {/* Wishlist + Share Icons */}
        <div className="absolute top-2 right-4 z-20 flex gap-2">

          {/* Share Button */}
          <button
            onClick={handleShare}
            type="button"
            aria-label="Share venue"
            className="bg-white text-[#0B71B9] p-2 rounded-full shadow-lg hover:scale-105 active:scale-95 transition"
          >
            <FaShareAlt className="text-xl" />
          </button>

          {/* Wishlist Button */}
          <button
            data-event="wishlist"
            onClick={toggleWishlist}
            type="button"
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className="bg-white text-[#0B71B9] p-2 rounded-full shadow-lg hover:scale-105 active:scale-95 transition"
          >
            {isWishlisted ? (
              <FaHeart className="text-xl" />
            ) : (
              <FaRegHeart className="text-xl" />
            )}
          </button>

        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-center">
          <div>
            <div className="flex items-center mb-3">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2">
                {venueData.name}
              </h1>
              {venueData?.status === "approved" && (
                <span className="ml-4 px-2 py-1 bg-green-500 text-white text-xs rounded-full shadow-md">
                  Verified
                </span>
              )}
            </div>

            <div className="flex items-center mb-3">
              <FaMapMarkerAlt className="mr-2" />
              {venueData.location}
            </div>

            <div className="flex items-center gap-2 mb-6">
              <FaStar className="text-yellow-300" />
              <span>{rating} ({reviews} reviews)</span>
            </div>

            <div className="inline-block py-2 mb-1 rounded-full">
              <p className="text-sm sm:text-base font-medium text-white">
                Venue Coordination is handled by <span className="font-semibold">DreamVentz</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setActiveTab("gallery")}
                className="bg-white text-[#0B71B9] px-6 py-3 rounded-lg font-semibold shadow"
              >
                View Gallery
              </button>
              <button
                onClick={() => setShowBookingSheet(true)}
                className="border-2 border-white px-6 py-3 rounded-lg"
              >
                Enquire Now <FaArrowRight className="inline ml-2" />
              </button>
            </div>
          </div>

          <Carousel
            showThumbs={false}
            infiniteLoop
            autoPlay
            showStatus={false}
            className="rounded-xl overflow-hidden"
          >
            {(venueData.photos || []).map((img, i) => (
              <div key={i} className="h-56 sm:h-72 lg:h-80">
                <img
                  src={img}
                  alt="Venue"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </Carousel>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="max-w-7xl mx-auto px-4 py-6 sm:py-10 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Tabs */}
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <nav className="flex gap-2 overflow-x-auto scrollbar-hide px-2 sm:px-0">
              {[
                ["overview", "Overview", FaInfoCircle],
                ["pricing", "Pricing", FaRupeeSign],
                ["policies", "Policies", FaInfoCircle],
                ["gallery", "Gallery", FaImages],
                ["reviews", "Reviews", FaStar],
                ["location", "Location", FaMapMarkerAlt],
              ].map(([key, label, Icon]) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm whitespace-nowrap border-b-2 ${activeTab === key
                    ? "border-[#0B71B9] text-[#0B71B9]"
                    : "border-transparent text-gray-500"
                    }`}
                >
                  <Icon /> {label}
                </button>
              ))}
            </nav>
          </div>

          {renderTabContent()}
        </div>

        {/* RIGHT SIDEBAR */}
        <aside className="space-y-6">
          {/* PRICING */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-blue-50">
            <div className="bg-[#0B71B9] px-6 py-4">
              <h3 className="text-xl font-bold text-white">Packages</h3>
            </div>

            <div className="p-6">
              {venueData.price &&
                (venueData.price.veg ||
                  venueData.price.nonVeg) && (
                  <div className="mb-6 pt-4 border-t border-gray-200">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">
                      Catering Options
                    </h4>

                    <div className="space-y-2">
                      {venueData.price.veg &&
                        venueData.price.veg !== "NA" && (
                          <div className="flex justify-between items-center bg-green-50 px-3 py-2 rounded-lg">
                            <span>Veg Package</span>
                            <span className="font-semibold text-green-600">
                              ₹{venueData.price.veg}/plate
                            </span>
                          </div>
                        )}

                      {venueData.price.nonVeg &&
                        venueData.price.nonVeg !== "NA" && (
                          <div className="flex justify-between items-center bg-red-50 px-3 py-2 rounded-lg">
                            <span>Non-Veg Package</span>
                            <span className="font-semibold">
                              ₹{venueData.price.nonVeg}/plate
                            </span>
                          </div>
                        )}
                    </div>
                  </div>
                )}

              <div className="mb-6 border-t border-gray-200">
                <h4 className="font-semibold text-gray-800 mt-4">
                  What happens after Booking
                </h4>

                <div className="relative pl-6 space-y-6">
                  <div className="absolute left-2 top-0 h-full w-[2px] bg-blue-200"></div>

                  <div className="flex gap-4 items-start">
                    <div className="relative z-10 w-6 h-6 rounded-full bg-[#0B71B9] text-white text-xs font-bold flex items-center justify-center">
                      1
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        Pay booking amount
                      </p>
                      <p className="text-xs text-gray-500">
                        Secure your venue by paying the booking amount
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="relative z-10 w-6 h-6 rounded-full bg-[#0B71B9] text-white text-xs font-bold flex items-center justify-center">
                      2
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        Availability confirmation
                      </p>
                      <p className="text-xs text-gray-500">
                        Our team confirms the venue availability and details
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="relative z-10 w-6 h-6 rounded-full bg-[#0B71B9] text-white text-xs font-bold flex items-center justify-center">
                      3
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        Event executed smoothly
                      </p>
                      <p className="text-xs text-gray-500">
                        Enjoy a perfectly managed event at your chosen venue
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowBookingSheet(true)}
                className="w-full bg-[#0B71B9] hover:bg-[#0B71B9] text-white py-3 rounded-lg font-medium shadow-md active:scale-95 transition"
              >
                Enquire Now
              </button>
              <button
                onClick={handleDirectChat}
                className="w-full bg-pink-600 hover:bg-pink-700 text-white py-3 rounded-lg font-medium shadow-md active:scale-95 transition mt-3 flex items-center justify-center gap-2"
              >
                Chat on Platform
              </button>
            </div>
          </div>

          {/* CONTACT */}
          <div className="bg-white rounded-xl p-6 shadow">
            <h3 className="font-bold text-lg mb-3">Contact</h3>
            <div className="flex items-center mb-2">
              <FaPhone className="mr-2 text-[#0B71B9]" />
              Available upon booking
            </div>
            <div className="flex items-center">
              <FaEnvelope className="mr-2 text-[#0B71B9]" />
              Available upon booking
            </div>
          </div>
        </aside>
      </div>

      {/* MOBILE CTA */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t p-3 z-40 flex gap-2">
        <button
          onClick={() => setShowBookingSheet(true)}
          className="flex-1 bg-[#0B71B9] text-white py-3 rounded-lg font-semibold"
        >
          Book This Venue
        </button>
        <button
          onClick={handleDirectChat}
          className="flex-1 bg-pink-600 text-white py-3 rounded-lg font-semibold"
        >
          Chat on Platform
        </button>
      </div>

      {/* BOOKING MODAL */}
      {showBookingSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center"
          onClick={() => setShowBookingSheet(false)}
        >
          <div
            className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl p-4 sm:p-6 max-h-[85vh] overflow-y-auto booking-scroll"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">
                Book {venueData.name}
              </h3>
              <button
                onClick={() => setShowBookingSheet(false)}
                className="text-gray-400 hover:text-gray-700 text-2xl font-bold leading-none transition-colors"
                aria-label="Close"
              >
                &times;
              </button>
            </div>

            <Availability
              venueId={venueId}
              vendorName={venueData.name}
            />
          </div>
        </div>
      )}

      {/* LIGHTBOX MODAL */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 z-50 text-white bg-black/50 hover:bg-black/70 p-3 rounded-full transition-all"
            aria-label="Close lightbox"
          >
            <FaTimes className="w-6 h-6" />
          </button>

          {/* Navigation - Only show if more than 1 image */}
          {((lightboxSource === "photos" && venueData.photos?.length > 1) ||
            (lightboxSource === "pricing" && venueData.pricingImages?.length > 1)) && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const images = lightboxSource === "photos" ? venueData.photos : venueData.pricingImages;
                    setLightboxIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
                  }}
                  className="absolute left-4 z-50 text-white bg-black/50 hover:bg-[#0B71B9] p-2 md:p-3 rounded-full transition-all shadow-lg"
                  aria-label="Previous image"
                >
                  <FaChevronLeft className="w-4 h-4 md:w-6 md:h-6" />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const images = lightboxSource === "photos" ? venueData.photos : venueData.pricingImages;
                    setLightboxIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
                  }}
                  className="absolute right-4 z-50 text-white bg-black/50 hover:bg-[#0B71B9] p-2 md:p-3 rounded-full transition-all shadow-lg"
                  aria-label="Next image"
                >
                  <FaChevronRight className="w-4 h-4 md:w-6 md:h-6" />
                </button>
              </>
            )}

          <div
            className="max-w-full max-h-full flex items-center justify-center relative"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <img
              src={lightboxSource === "photos" ? venueData.photos[lightboxIndex] : venueData.pricingImages[lightboxIndex]}
              alt={`Enlarged view`}
              className="max-w-[95vw] max-h-[90vh] object-contain rounded-lg shadow-2xl"
            />
          </div>

          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white bg-black/50 px-4 py-2 rounded-full text-sm">
            {lightboxIndex + 1} / {lightboxSource === "photos" ? venueData.photos.length : venueData.pricingImages.length}
          </div>
        </div>
      )}
    </div>
  );
};

export default VenueDetails;