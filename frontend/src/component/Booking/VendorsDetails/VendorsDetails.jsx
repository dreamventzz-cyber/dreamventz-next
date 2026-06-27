import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import Availability from "../check/availability";
import ReviewSection from "../../Review/Review";
import { FaPhone, FaCheck, FaStar, FaImages, FaInfoCircle, FaListUl, FaMapMarkerAlt, FaEnvelope, FaArrowRight, FaHeart, FaRegHeart, FaRupeeSign, FaChevronLeft, FaChevronRight, FaTimes, FaCommentAlt } from "react-icons/fa";
import { IoIosArrowForward } from "react-icons/io";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import { getVendorAllPhotos, getVendorTypeFallbackImage } from "../../../utils/imageUtils";
import ImageWithFallback from "../../common/ImageWithFallback";
import { useWishlist } from "../../../context/WishlistContext";
import { QuickHelpButton } from "../../../utils/whatsappHelper.jsx";
import { FaShareAlt } from "react-icons/fa";

/* --- ADDED: 30% OFFER HELPER FUNCTION FROM OLD CODE --- */
const getDiscountedDisplay = (price) => {
  const numeric = Number(price);
  if (!numeric || isNaN(numeric)) return null;

  const original = Math.round(numeric / 0.7); // 30% OFF illusion
  return {
    original,
    discounted: numeric
  };
};

const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;

  // youtube shorts
  if (url.includes("/shorts/")) {
    const id = url.split("/shorts/")[1].split("?")[0];
    return `https://www.youtube.com/embed/${id}`;
  }

  // youtu.be
  if (url.includes("youtu.be/")) {
    const id = url.split("youtu.be/")[1].split("?")[0];
    return `https://www.youtube.com/embed/${id}`;
  }

  // watch?v=
  if (url.includes("watch?v=")) {
    const id = url.split("watch?v=")[1].split("&")[0];
    return `https://www.youtube.com/embed/${id}`;
  }

  // already embed
  if (url.includes("youtube.com/embed")) {
    return url;
  }

  return null;
};



const VendorDetails = () => {
  const { category, id } = useParams();
  const navigate = useNavigate();
  const [vendorData, setVendorData] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [galleryTab, setGalleryTab] = useState("all"); // photos | videos
  const [lightboxSource, setLightboxSource] = useState("photos"); // "photos" or "pricing"
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  useEffect(() => {
    if (!showBookingModal) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') setShowBookingModal(false); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [showBookingModal]);

  // Wishlist functionality
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const isInWishlistState = vendorData ? isInWishlist('vendor', id) : false;

  const handleWishlistToggle = async () => {
    if (!vendorData) return;

    if (isInWishlistState) {
      await removeFromWishlist(id);
    } else {
      await addToWishlist({
        itemType: 'vendor',
        itemId: id,
        itemDetails: {
          name: vendorData.name || vendorData.businessName || 'Unknown Vendor',
          image: vendorData.images?.[0] || vendorData.image || vendorData.logo || '',
          price: vendorData.pricing?.startingPrice || vendorData.price || 0,
          category: category || vendorData.category || 'Vendor',
          description: vendorData.description || vendorData.about || '',
          location: vendorData.location?.city || vendorData.city || vendorData.location || '',
        },
        notes: `${category}: ${vendorData.name || vendorData.businessName}`,
      });
    }
  };

  //share functionality
  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: vendorData?.name || "Vendor",
      text: `Check out ${vendorData?.name} on DreamVentz!`,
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

  const handleDirectChat = async () => {
    try {
      const token = localStorage.getItem('token') ||
        (JSON.parse(localStorage.getItem('user'))?.token);

      if (!token) {
        toast.error('Please login as a client/host to message this vendor');
        return;
      }

      // Check if user is trying to chat with themselves (if they are a vendor)
      try {
        const userObj = JSON.parse(localStorage.getItem('user'));
        if (userObj?.role === 'vendor' && userObj?.id === id) {
          toast.error('You cannot chat with yourself');
          return;
        }
      } catch (e) { }

      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8001/api';

      const res = await axios.post(
        `${backendUrl}/chat/start`,
        { recipientId: id, recipientType: 'vendor' },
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
      console.error('handleDirectChat error:', err.response?.data || err.message || err);
      const errMsg = err.response?.data?.message || err.response?.data?.error || 'Could not start chat conversation';
      toast.error(errMsg);
    }
  };

  // Scroll to top on component mount (PRESERVED FROM NEW CODE)
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    window.scrollTo(0, 0);

    return () => {
      window.history.scrollRestoration = "auto";
    };
  }, []);


  // Fetch vendor data from the backend
  useEffect(() => {
    const fetchVendorData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/${category}/${id}`,
          {
            withCredentials: true   // 🔥 ADD THIS
          }
        );

        // Handle the response structure correctly
        const vendorData = response.data?.data || response.data;
        setVendorData(vendorData);
      } catch (error) {
        console.error("Error fetching vendor data:", error);
        setVendorData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchVendorData();
  }, [id, category]);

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

    const images = lightboxSource === "photos" ? vendorPhotos : (vendorData.pricingImages || []);
    if (isLeftSwipe && images.length > 0) {
      // Swipe left - next image
      setLightboxIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    }
    if (isRightSwipe && images.length > 0) {
      // Swipe right - previous image
      setLightboxIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    }

    // Reset
    setTouchStart(0);
    setTouchEnd(0);
  };

  const renderStars = (rating) => {
    return Array(5).fill(0).map((_, i) => (
      <FaStar
        key={i}
        className={`w-5 h-5 ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#0B71B9]"></div>
      </div>
    );
  }

  if (!vendorData) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="text-gray-400 text-6xl mb-4">😔</div>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">Vendor not found</h3>
          <p className="text-gray-500">The vendor you're looking for doesn't exist or has been removed.</p>
        </div>
      </div>
    );
  }

  const vendorPhotos = getVendorAllPhotos(vendorData);
  const fallbackImage = getVendorTypeFallbackImage(category);
  const vendorVideos = Array.isArray(vendorData.videos)
    ? vendorData.videos
    : [];


  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-8 border border-blue-50">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">About {typeof vendorData.name === 'string' ? vendorData.name : 'Vendor'}</h2>
              <p className="text-gray-600 leading-relaxed">
                {typeof vendorData.description === 'string' ? vendorData.description : 'No description available'}
              </p>
              {vendorData.uniqueSellingPoints && (
                <div className="mt-6 p-4 bg-blue-50/50 border-l-4 border-[#0B71B9] rounded">
                  <h3 className="text-lg font-semibold text-[#0B71B9] mb-2">Why Book Us?</h3>
                  <p className="text-gray-700">{vendorData.uniqueSellingPoints}</p>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-md p-8 border border-blue-50">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Services & Packages</h2>
              <div className="flex flex-wrap gap-4 mb-6">
                {Array.isArray(vendorData.services) && vendorData.services.map((service, index) => (
                  <span key={index} className="bg-blue-100 text-[#0B71B9] px-4 py-2 rounded-full text-sm font-medium">
                    {typeof service === 'string' ? service : 'Service'}
                  </span>
                ))}
              </div>
              {Array.isArray(vendorData.pricingPackages) && vendorData.pricingPackages.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {vendorData.pricingPackages.map((pkg, i) => (
                    <div key={i} className="bg-blue-50/50 border border-blue-100 rounded-lg p-6 shadow">
                      <h4 className="text-lg font-semibold text-[#0B71B9] mb-2">{pkg.name}</h4>

                      {/* --- UPDATED: PACKAGE PRICING WITH DISCOUNT LOGIC --- */}
                      {(() => {
                        const pkgPrice = getDiscountedDisplay(pkg.price);
                        return pkgPrice ? (
                          <>
                            <p className="text-sm text-gray-400 line-through">
                              ₹{pkgPrice.original}
                            </p>
                            <p className="text-2xl font-bold text-gray-800">
                              ₹{pkgPrice.discounted}
                              <span className="ml-2 text-xs bg-blue-100 text-[#0B71B9] px-2 py-1 rounded-full">
                                30% OFF
                              </span>
                            </p>
                          </>
                        ) : (
                          <p className="text-2xl font-bold text-gray-800 mb-2">
                            ₹{pkg.price}
                          </p>
                        );
                      })()}

                      <p className="text-gray-600 mb-2">{pkg.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      case "services":
        return (
          <div className="bg-white rounded-xl shadow-md p-8 border border-blue-50">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Our Services</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array.isArray(vendorData.services) && vendorData.services.map((service, index) => (
                <div key={index} className="bg-blue-50/50 p-6 rounded-lg border border-blue-100">
                  <div className="flex items-start">
                    <div className="bg-blue-100 p-2 rounded-full mr-4">
                      <FaCheck className="text-[#0B71B9] w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-2">
                        {typeof service === 'string' ? service : 'Service'}
                      </h3>
                      <p className="text-gray-600 text-sm">
                        Professional {typeof service === 'string' ? service.toLowerCase() : 'service'} with years of experience
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case "pricing":
        return (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-blue-50">
            <div className=" px-6 pt-4">
              <h3 className="text-2xl font-bold text-[#0B71B9]">Pricing</h3>
            </div>
            <div className="p-6">
              <div className="mb-2">
                <h4 className="text-lg font-semibold text-gray-800">
                  {typeof vendorData.pricing?.package === 'string' ? vendorData.pricing.package : "Standard Package"}
                </h4>

                {/* --- UPDATED: SIDEBAR PRICING WITH DISCOUNT LOGIC --- */}
                {(() => {
                  const price = getDiscountedDisplay(vendorData.pricing?.price);
                  return price ? (
                    <>
                      <p className="text-sm text-gray-400 line-through">
                        ₹{price.original.toLocaleString()}
                      </p>
                      <p className="text-3xl font-bold text-[#0B71B9]">
                        ₹{price.discounted.toLocaleString()}
                        <span className="ml-2 text-xs bg-blue-100 text-[#0B71B9] px-2 py-1 rounded-full">
                          30% OFF
                        </span>
                      </p>
                    </>
                  ) : (
                    <p className="text-3xl font-bold text-[#0B71B9] mt-2">
                      {typeof vendorData.pricing?.price === 'string' ? vendorData.pricing?.price : "Contact for pricing"}
                    </p>
                  );
                })()}

                <p className="text-gray-500 mt-2">Starting price</p>
              </div>

              {/* ================= ADDITIONAL PACKAGES ================= */}
              {vendorData.pricing && (
                <div className="space-y-4">

                  {Number(vendorData.pricing.price1) > 0 && (
                    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                      <h5 className="font-semibold text-gray-800">
                        {vendorData.pricing.package1}
                      </h5>
                      <p className="text-xl font-bold text-[#0B71B9] mt-1">
                        ₹{Number(vendorData.pricing.price1).toLocaleString()}
                      </p>
                    </div>
                  )}

                  {Number(vendorData.pricing.price2) > 0 && (
                    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                      <h5 className="font-semibold text-gray-800">
                        {vendorData.pricing.package2}
                      </h5>
                      <p className="text-xl font-bold text-[#0B71B9] mt-1">
                        ₹{Number(vendorData.pricing.price2).toLocaleString()}
                      </p>
                    </div>
                  )}

                  {Number(vendorData.pricing.price3) > 0 && (
                    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                      <h5 className="font-semibold text-gray-800">
                        {vendorData.pricing.package3}
                      </h5>
                      <p className="text-xl font-bold text-[#0B71B9] mt-1">
                        ₹{Number(vendorData.pricing.price3).toLocaleString()}
                      </p>
                    </div>
                  )}

                </div>
              )}


              {/* Pricing Images */}
              {
                Array.isArray(vendorData.pricingImages) && vendorData.pricingImages.length > 0 && (
                  <div className="mt-8 border-t border-gray-100 pt-6">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">
                      Pricing & Package Details
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {vendorData.pricingImages.map((img, i) => (
                        <div
                          key={i}
                          className="rounded-lg overflow-hidden shadow-md hover:shadow-lg transition cursor-pointer group relative"
                          onClick={() => {
                            setLightboxSource("pricing");
                            setLightboxIndex(i);
                            setLightboxOpen(true);
                          }}
                        >
                          <ImageWithFallback
                            src={img}
                            alt={`Pricing detail ${i + 1}`}
                            className="w-full h-48 object-cover group-hover:scale-105 transition duration-500"
                            fallbackSrc={fallbackImage}
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center">
                            <FaImages className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 w-8 h-8" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              }
            </div>
          </div>
        );

      case "gallery":
        console.log("Gallery Tab:", galleryTab);
        console.log("Photos:", vendorData.photos);
        return (
          <div className="bg-white rounded-xl shadow-md p-8 border border-blue-50">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Gallery</h2>

            {/* Gallery Tabs */}
            <div className="flex gap-4 mb-6 border-b">
              <button
                onClick={() => setGalleryTab("all")}
                className={`pb-2 font-medium ${galleryTab === "all"
                  ? "border-b-2 border-[#0B71B9] text-[#0B71B9]"
                  : "text-gray-500"
                  }`}
              >
                All ({(vendorData.photos?.length || 0) + (vendorData.videos?.length || 0)})
              </button>
              <button
                onClick={() => setGalleryTab("photos")}
                className={`pb-2 font-medium ${galleryTab === "photos"
                  ? "border-b-2 border-[#0B71B9] text-[#0B71B9]"
                  : "text-gray-500"
                  }`}
              >
                Photos
              </button>

              <button
                onClick={() => setGalleryTab("videos")}
                className={`pb-2 font-medium ${galleryTab === "videos"
                  ? "border-b-2 border-[#0B71B9] text-[#0B71B9]"
                  : "text-gray-500"
                  }`}
              >
                Videos
              </button>
            </div>

            {galleryTab === "all" && (
              <>
                {((vendorPhotos.length > 0 || vendorVideos.length > 0)) ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">

                    {/* PHOTOS */}
                    {vendorPhotos?.map((img, i) => (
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
                          alt={`Vendor photo ${i + 1}`}
                          className="w-full h-48 object-cover"
                          loading="lazy"
                        />
                      </div>
                    ))}

                    {/* VIDEOS */}
                    {vendorVideos?.map((videoUrl, i) => {
                      const embedUrl = getYouTubeEmbedUrl(videoUrl);
                      if (!embedUrl) return null;

                      return (
                        <div
                          key={`video-${i}`}
                          className="relative w-full pt-[56.25%] rounded-lg overflow-hidden shadow bg-black"
                        >
                          <iframe
                            src={`${embedUrl}?rel=0&modestbranding=1&playsinline=1`}
                            title={`Vendor video ${i + 1}`}
                            className="absolute top-0 left-0 w-full h-full rounded-lg"
                            frameBorder="0"
                            allowFullScreen
                          />
                        </div>
                      );
                    })}

                  </div>
                ) : (
                  <p className="text-center text-gray-500 py-10">
                    No media available
                  </p>
                )}
              </>
            )}


            {/* PHOTOS */}
            {galleryTab === "photos" && (
              vendorPhotos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {vendorPhotos.map((photo, index) => (
                    <div
                      key={index}
                      className="rounded-lg overflow-hidden shadow-md hover:shadow-lg transition cursor-pointer"
                      onClick={() => {
                        setLightboxSource("photos");
                        setLightboxIndex(index);
                        setLightboxOpen(true);
                      }}
                    >
                      <ImageWithFallback
                        src={photo}
                        alt={`Vendor photo ${index + 1}`}
                        className="w-full h-48 object-cover hover:scale-105 transition"
                        fallbackSrc={fallbackImage}
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-12">
                  No photos available
                </p>
              )
            )}

            {/* LIGHTBOX MODAL */}
            {lightboxOpen && (
              <div
                className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
                onClick={() => setLightboxOpen(false)}
              >
                {/* Close Button */}
                <button
                  onClick={() => setLightboxOpen(false)}
                  className="absolute top-4 right-4 z-50 text-white bg-black/50 hover:bg-black/70 p-3 rounded-full transition-all"
                  aria-label="Close lightbox"
                >
                  <FaTimes className="w-6 h-6" />
                </button>

                {/* Navigation - Only show if more than 1 image */}
                {((lightboxSource === "photos" && vendorPhotos.length > 1) ||
                  (lightboxSource === "pricing" && vendorData.pricingImages?.length > 1)) && (
                    <>
                      {/* Previous Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const images = lightboxSource === "photos" ? vendorPhotos : vendorData.pricingImages;
                          setLightboxIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
                        }}
                        className="absolute left-4 z-50 text-white bg-black/50 hover:bg-[#0B71B9] p-2 md:p-3 rounded-full transition-all shadow-lg"
                        aria-label="Previous image"
                      >
                        <FaChevronLeft className="w-4 h-4 md:w-6 md:h-6" />
                      </button>

                      {/* Next Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const images = lightboxSource === "photos" ? vendorPhotos : vendorData.pricingImages;
                          setLightboxIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
                        }}
                        className="absolute right-4 z-50 text-white bg-black/50 hover:bg-[#0B71B9] p-2 md:p-3 rounded-full transition-all shadow-lg"
                        aria-label="Next image"
                      >
                        <FaChevronRight className="w-4 h-4 md:w-6 md:h-6" />
                      </button>
                    </>
                  )}

                {/* Image */}
                <div
                  className="max-w-full max-h-full flex items-center justify-center relative"
                  onClick={(e) => e.stopPropagation()}
                  onTouchStart={handleTouchStart}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                >
                  <ImageWithFallback
                    key={`${lightboxSource}-${lightboxIndex}`}
                    src={lightboxSource === "photos" ? vendorPhotos[lightboxIndex] : vendorData.pricingImages[lightboxIndex]}
                    alt={`Vendor view`}
                    className="max-w-[95vw] max-h-[90vh] object-contain rounded-lg shadow-2xl"
                    fallbackSrc={fallbackImage}
                  />
                </div>

                {/* Image Counter */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white bg-black/50 px-4 py-2 rounded-full text-sm">
                  {lightboxIndex + 1} / {lightboxSource === "photos" ? vendorPhotos.length : vendorData.pricingImages.length}
                </div>
              </div>
            )}

            {/* VIDEOS */}
            {galleryTab === "videos" && (
              vendorVideos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {vendorVideos.map((videoUrl, index) => {
                    const embedUrl = getYouTubeEmbedUrl(videoUrl);
                    if (!embedUrl) return null;

                    return (
                      <div
                        key={index}
                        className="relative w-full pt-[56.25%] rounded-lg overflow-hidden shadow-md bg-black"
                      >
                        <iframe
                          src={`${embedUrl}?rel=0&modestbranding=1&playsinline=1`}
                          title={`Vendor video ${index + 1}`}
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
                <p className="text-center text-gray-500 py-12">
                  No videos available
                </p>
              )
            )}
          </div>
        );



      case "reviews":
        return (
          <div className="bg-white rounded-xl shadow-md p-6 border border-blue-50">
            <ReviewSection entityId={vendorData._id} type="vendor" />
          </div>
        );

      default:
        return null;
    }
  };
  console.log("VENDOR DATA 👉", vendorData);

  return (

    <div className="bg-blue-50/50 min-h-screen">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-[#001B44] to-[#0B71B9] text-white py-8 sm:py-12 md:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* <div className="absolute inset-0 opacity-30">
          <img
            src={vendorData.coverImage || "https://images.unsplash.com/photo-1519167758481-83f550bb49b3"}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        </div> */}

        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute -top-24 -left-24 w-64 h-64 rounded-full bg-[#0B71B9]/30 opacity-20 blur-3xl"></div>
          <div className="absolute top-1/2 -right-24 w-80 h-80 rounded-full bg-blue-300 opacity-20 blur-3xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto z-10">
          <div className="flex flex-col lg:flex-row items-center gap-6 md:gap-8">
            <div className="lg:w-1/2 w-full">
              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-2 flex flex-wrap items-center gap-2">
                {typeof vendorData.name === 'string' ? vendorData.name : 'Vendor Name'}
                {vendorData?.status === "active" && (
                  <span className="ml-2 px-2 py-1 bg-green-500 text-white text-[10px] sm:text-xs rounded-full shadow-md">Verified</span>
                )}
                {vendorData.featured && <span className="ml-2 px-2 py-1 bg-yellow-400 text-white text-[10px] sm:text-xs rounded-full shadow-md">Featured</span>}
              </h1>
              <div className="flex items-center mb-2 text-xs sm:text-sm md:text-base">
                <FaMapMarkerAlt className="mr-2 text-blue-200 flex-shrink-0" />
                <span>{typeof vendorData.location === 'string' ? vendorData.location : 'Location not available'}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-3 sm:mb-4">
                <span className="bg-white bg-opacity-20 backdrop-blur-sm px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-sm font-medium shadow-md">
                  {typeof (vendorData.type || vendorData.category) === 'string' ? (vendorData.type || vendorData.category) : 'Vendor'}
                </span>
                {Array.isArray(vendorData.tags) && vendorData.tags.map((tag, index) => (
                  <span key={index} className="bg-white bg-opacity-20 backdrop-blur-sm px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-sm font-medium shadow-md">
                    {typeof tag === 'string' ? tag : 'Tag'}
                  </span>
                ))}
              </div>

              {/* Venue Coordination Info */}
              <div className=" inline-block py-1 sm:py-2 mt-1 sm:mt-2 mb-1 rounded-full">
                <p className="text-[10px] sm:text-sm md:text-base font-medium text-white">
                  Vendor Coordination is handled by <span className="font-semibold">DreamVentz</span>
                </p>
              </div>

              <div className="flex flex-wrap gap-2 sm:gap-3 md:gap-4 w-full">
                <button
                  onClick={() => setShowBookingModal(true)}
                  className="bg-white text-[#0B71B9] hover:bg-gray-100 px-3 sm:px-4 md:px-5 lg:px-6 py-2 sm:py-2.5 md:py-3 rounded-lg font-medium transition-all shadow-md hover:shadow-lg flex items-center justify-center text-[10px] sm:text-sm md:text-base flex-1 min-w-[calc(50%-4px)] sm:min-w-[calc(25%-6px)]"
                >
                  Book Now <FaArrowRight className="ml-1 sm:ml-2 flex-shrink-0" />
                </button>
                <button
                  onClick={handleDirectChat}
                  className="bg-white/20 hover:bg-white hover:text-[#0B71B9] border-2 border-transparent hover:border-white px-3 sm:px-4 md:px-5 lg:px-6 py-2 sm:py-2.5 md:py-3 rounded-lg font-medium transition-all shadow-md flex items-center gap-1 sm:gap-2 justify-center text-[10px] sm:text-sm md:text-base flex-1 min-w-[calc(50%-4px)] sm:min-w-[calc(25%-6px)]"
                >
                  <FaCommentAlt />
                  Chat Now
                </button>
                <button
                  onClick={() => setActiveTab("gallery")}
                  className="bg-transparent border-2 border-white hover:bg-white hover:text-[#0B71B9] px-3 sm:px-4 md:px-5 lg:px-6 py-2 sm:py-2.5 md:py-3 rounded-lg font-medium transition-all shadow-md hover:shadow-lg flex items-center justify-center text-[10px] sm:text-sm md:text-base flex-1 min-w-[calc(50%-4px)] sm:min-w-[calc(25%-6px)]"
                >
                  View Gallery
                </button>
                <button
                  onClick={handleShare}
                  className="bg-white/20 hover:bg-white hover:text-[#0B71B9] px-3 sm:px-4 md:px-5 lg:px-6 py-2 sm:py-2.5 md:py-3 rounded-lg font-medium transition-all shadow-md flex items-center gap-1 sm:gap-2 justify-center text-[10px] sm:text-sm md:text-base flex-1 min-w-[calc(50%-4px)] sm:min-w-[calc(25%-6px)]"
                >
                  <FaShareAlt className="mr-2" />
                  Share
                </button>
              </div>
            </div>
            <div className="lg:w-1/2 w-full mt-6 lg:mt-0">
              <Carousel
                showThumbs={false}
                infiniteLoop
                autoPlay
                interval={5000}
                showStatus={false}
                className="rounded-xl overflow-hidden shadow-2xl"
              >
                {vendorPhotos.map((photo, index) => (
                  <div key={index} className="h-48 sm:h-56 md:h-64 lg:h-80 xl:h-96">
                    <ImageWithFallback
                      src={photo}
                      alt={`Vendor ${index + 1}`}
                      className="w-full h-full object-cover"
                      fallbackSrc={fallbackImage}
                      loading="lazy"
                    />
                  </div>
                ))}
              </Carousel>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Side - Vendor Info */}
          <div className="lg:w-2/3">
            {/* Navigation Tabs */}
            <div className="mb-8 bg-white rounded-xl shadow-md overflow-hidden border border-blue-50">
              <nav className="flex overflow-x-auto">
                <button
                  onClick={() => setActiveTab("overview")}
                  className={`px-6 py-4 font-medium text-sm border-b-2 whitespace-nowrap transition-colors ${activeTab === "overview" ? "border-[#0B71B9] text-[#0B71B9]" : "border-transparent text-gray-500 hover:text-[#0B71B9]"}`}
                >
                  <div className="flex items-center">
                    <FaInfoCircle className="mr-2" />
                    Overview
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab("services")}
                  className={`px-6 py-4 font-medium text-sm border-b-2 whitespace-nowrap transition-colors ${activeTab === "services" ? "border-[#0B71B9] text-[#0B71B9]" : "border-transparent text-gray-500 hover:text-[#0B71B9]"}`}
                >
                  <div className="flex items-center">
                    <FaListUl className="mr-2" />
                    Services
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab("pricing")}
                  className={`px-6 py-4 font-medium text-sm border-b-2 whitespace-nowrap transition-colors ${activeTab === "pricing" ? "border-[#0B71B9] text-[#0B71B9]" : "border-transparent text-gray-500 hover:text-[#0B71B9]"}`}
                >
                  <div className="flex items-center">
                    <FaRupeeSign className="mr-2" />
                    Pricing
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab("gallery")}
                  className={`px-6 py-4 font-medium text-sm border-b-2 whitespace-nowrap transition-colors ${activeTab === "gallery" ? "border-[#0B71B9] text-[#0B71B9]" : "border-transparent text-gray-500 hover:text-[#0B71B9]"}`}
                >
                  <div className="flex items-center">
                    <FaImages className="mr-2" />
                    Gallery
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab("reviews")}
                  className={`px-6 py-4 font-medium text-sm border-b-2 whitespace-nowrap transition-colors ${activeTab === "reviews" ? "border-[#0B71B9] text-[#0B71B9]" : "border-transparent text-gray-500 hover:text-[#0B71B9]"}`}
                >
                  <div className="flex items-center">
                    <FaStar className="mr-2" />
                    Reviews
                  </div>
                </button>
              </nav>
            </div>

            {/* Tab Content */}
            {renderTabContent()}
          </div>

          {/* Right Side - Booking & Contact */}
          <div className="lg:w-1/3">
            <div className="sticky top-8 space-y-6">
              {/* Pricing Card */}
              <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-blue-50">
                <div className="bg-[#0B71B9] px-6 py-4">
                  <h3 className="text-xl font-bold text-white">Pricing</h3>
                </div>
                <div className="p-6">
                  <div className="mb-6">
                    <h4 className="text-lg font-semibold text-gray-800">
                      {typeof vendorData.pricing?.package === 'string' ? vendorData.pricing.package : "Standard Package"}
                    </h4>

                    {/* --- UPDATED: SIDEBAR PRICING WITH DISCOUNT LOGIC --- */}
                    {(() => {
                      const price = getDiscountedDisplay(vendorData.pricing?.price);
                      return price ? (
                        <>
                          <p className="text-sm text-gray-400 line-through">
                            ₹{price.original.toLocaleString()}
                          </p>
                          <p className="text-3xl font-bold text-[#0B71B9]">
                            ₹{price.discounted.toLocaleString()}
                            <span className="ml-2 text-xs bg-blue-100 text-[#0B71B9] px-2 py-1 rounded-full">
                              30% OFF
                            </span>
                          </p>
                        </>
                      ) : (
                        <p className="text-3xl font-bold text-[#0B71B9] mt-2">
                          {typeof vendorData.pricing?.price === 'string' ? vendorData.pricing?.price : "Contact for pricing"}
                        </p>
                      );
                    })()}

                    <p className="text-gray-500 mt-2">Starting price</p>
                  </div>
                  <button
                    onClick={() => setShowBookingModal(true)}
                    className="w-full bg-[#0B71B9] hover:bg-[#001B44] text-white py-3 px-4 rounded-lg font-medium transition-colors shadow-md hover:shadow-lg"
                  >
                    Book Now
                  </button>
                  {/* WhatsApp Quick Help */}
                  <QuickHelpButton
                    message={`Hi! I'm interested in booking ${typeof vendorData?.name === 'string' ? vendorData.name : 'this vendor'}. Can you help me?`}
                    className="w-full justify-center mt-3"
                    label="Need Quick Help?"
                  />
                  <button
                    onClick={handleWishlistToggle}
                    className={`w-full mt-3 py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${isInWishlistState
                      ? 'bg-blue-100 text-[#0B71B9] border-2 border-blue-500'
                      : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-blue-500 hover:text-[#0B71B9]'
                      }`}
                  >
                    {isInWishlistState ? (
                      <>
                        <FaHeart className="text-[#0B71B9]" />
                        In Wishlist
                      </>
                    ) : (
                      <>
                        <FaRegHeart />
                        Add to Wishlist
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleDirectChat}
                    className="w-full mt-3 bg-white text-[#0B71B9] border-2 border-[#0B71B9] hover:bg-[#0B71B9]/5 py-3 px-4 rounded-lg font-semibold transition-colors shadow-sm flex items-center justify-center gap-2"
                  >
                    <FaCommentAlt />
                    Chat on Platform
                  </button>
                </div>
              </div>

              {/* Contact Card */}
              <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-blue-50">
                <div className="bg-[#0B71B9] px-6 py-4">
                  <h3 className="text-xl font-bold text-white">Contact Info</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-start">
                      <div className="bg-blue-100 p-2 rounded-full mr-4">
                        <FaPhone className="text-[#0B71B9]" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">Phone</h4>
                        <p className="text-gray-600">
                          {/* Hidden for privacy - Contact via booking */}
                          {vendorData?.contact?.phone}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <div className="bg-blue-100 p-2 rounded-full mr-4">
                        <FaEnvelope className="text-[#0B71B9]" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">Email</h4>
                        <p className="text-gray-600">
                          {/* Hidden for privacy - Contact via booking */}
                          <p>{vendorData?.contact?.email}</p>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <div className="bg-blue-100 p-2 rounded-full mr-4">
                        <FaMapMarkerAlt className="text-[#0B71B9]" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">Location</h4>
                        <p className="text-gray-600">
                          {typeof vendorData.location === 'string' ? vendorData.location : "Location not available"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* WhatsApp help inside contact card */}
                  <div className="pt-4 border-t border-gray-100 mt-2">
                    <p className="text-xs text-gray-500 mb-2">Have questions? Chat with us instantly:</p>
                    <QuickHelpButton
                      message={`Hi! I have a question about ${typeof vendorData?.name === 'string' ? vendorData.name : 'this vendor'} (${category || 'vendor'}). Can you help me?`}
                      className="w-full justify-center"
                      label="Chat on WhatsApp"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowBookingModal(false); }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative">
            {/* Modal Header */}
            <div className="flex items-center justify-between bg-[#0B71B9] px-6 py-4 rounded-t-2xl sticky top-0 z-10">
              <h3 className="text-xl font-bold text-white">Check Availability &amp; Book</h3>
              <button
                onClick={() => setShowBookingModal(false)}
                className="text-white hover:text-gray-200 transition-colors p-1"
                aria-label="Close booking modal"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>
            {/* Modal Body */}
            <div className="p-6">
              <Availability
                vendorId={vendorData._id}
                vendorName={vendorData.name}
                category={category}
                hideTitle
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorDetails;