import React, { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  FaMapMarkerAlt,
  FaHeart,
  FaRegHeart,
  FaSearch,
  FaChevronDown,
  FaFire,
  FaCheckCircle,
  FaBuilding,
  FaUsers,
  FaChevronLeft,
  FaChevronRight,
  FaTag,
  FaListUl,
  FaArrowLeft,
  FaBed,
  FaUtensils,
  FaCity,
  FaLock,
  FaReceipt,
  FaExpand,
  FaTimes,
  FaPhone,
  FaEnvelope,
  FaStar,
} from "react-icons/fa";
import { FiClock, FiDownload, FiX, FiArrowRight, FiStar, FiShield, FiMessageSquare, FiAlertTriangle, FiFileText } from "react-icons/fi";
import { selectLoggedInUser } from "../UserLogin/authSlice";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL;
const PLACEHOLDER_IMG = "https://placehold.co/600x400/e2e8f0/94a3b8?text=No+Image";
const ADVANCE_PERCENT = 10; // 10% advance

// ─────────────────────────── helpers ───────────────────────────────────────
const CATEGORIES = ["All", "Wedding", "Destination", "Birthday", "Anniversary", "International", "Engagement", "Clubs", "Celebration", "Other"];
const CATEGORY_ICONS = { All: <FaListUl />, Wedding: <FaHeart />, Destination: <FaMapMarkerAlt />, Birthday: <FaStar />, Anniversary: <FaCheckCircle />, International: <FaMapMarkerAlt />, Engagement: <FaHeart />, Clubs: <FaBuilding /> };

function useCountdown(targetDate) {
  const calc = useCallback(() => {
    if (!targetDate) return null;
    const diff = new Date(targetDate) - new Date();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return { days, hours, minutes, seconds, expired: false };
  }, [targetDate]);

  const [time, setTime] = useState(calc);
  useEffect(() => {
    setTime(calc());
    const id = setInterval(() => setTime(calc()), 1000);
    return () => clearInterval(id);
  }, [calc]);
  return time;
}

function CountdownTimer({ offerEndsAt, dark = false }) {
  const time = useCountdown(offerEndsAt);
  if (!time) return null;
  if (time.expired) return (
    <span className={`text-xs font-semibold flex items-center gap-1 ${dark ? "text-red-300" : "text-red-500"}`}>
      <FiClock /> Offer Expired
    </span>
  );
  if (dark) return (
    <div className="flex gap-3">
      {[{ val: time.days, label: "Days" }, { val: time.hours, label: "Hrs" }, { val: time.minutes, label: "Min" }, { val: time.seconds, label: "Sec" }].map(({ val, label }) => (
        <div key={label} className="text-center">
          <div className="text-2xl font-extrabold text-white tabular-nums">{String(val).padStart(2, "0")}</div>
          <div className="text-xs text-blue-200 font-medium">{label}</div>
        </div>
      ))}
    </div>
  );
  return (
    <span className="text-xs text-orange-600 font-semibold flex items-center gap-1 flex-wrap">
      <FiClock className="text-red-500 flex-shrink-0" />
      <span className="text-gray-600">Offer Ends In:</span>
      <span className="text-red-600 font-bold">
        {time.days} Days, {String(time.hours).padStart(2, "0")}:{String(time.minutes).padStart(2, "0")}:{String(time.seconds).padStart(2, "0")}
      </span>
    </span>
  );
}

function InclusionTags({ inclusions }) {
  const visible = inclusions.slice(0, 3);
  const more = inclusions.length - 3;
  return (
    <div className="flex flex-wrap gap-1 mt-2">
      {visible.map((tag) => (
        <span key={tag} className="bg-gray-100 text-gray-600 rounded-full px-2 py-0.5 text-xs border border-gray-200">{tag}</span>
      ))}
      {more > 0 && <span className="bg-blue-50 text-blue-600 rounded-full px-2 py-0.5 text-xs border border-blue-200 font-semibold">+{more} more</span>}
    </div>
  );
}

// ─────────────────────────── Package Card ────────────────────────────────────
function PackageCard({ pkg, onView }) {
  const [saved, setSaved] = useState(false);
  const pkgTypeMeta = {
    "venue-predefined": { label: "Venue Package", cls: "bg-emerald-500", icon: <FaBuilding className="text-white" /> },
    "predefined-with-venue-vendors": { label: "Curated Package", cls: "bg-purple-600", icon: <FaStar className="text-white" /> },
    general: null,
  };
  const typeMeta = pkgTypeMeta[pkg.packageType] || null;
  const imgSrc = pkg.images?.[0] || pkg.image?.trim() || PLACEHOLDER_IMG;
  const isExpired = pkg.offerEndsAt && new Date(pkg.offerEndsAt) < new Date();

  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col cursor-pointer group" onClick={() => onView(pkg)}>
      <div className="relative h-52 overflow-hidden bg-gray-100">
        <img src={imgSrc} alt={pkg.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" onError={(e) => { e.target.src = PLACEHOLDER_IMG; }} />
        <button onClick={(e) => { e.stopPropagation(); setSaved((s) => !s); }} className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 shadow flex items-center justify-center text-pink-500 hover:bg-white transition-all">
          {saved ? <FaHeart className="w-4 h-4" /> : <FaRegHeart className="w-4 h-4" />}
        </button>
        <span className="absolute top-3 left-3 bg-[#0B71B9] text-white text-xs font-semibold px-2 py-0.5 rounded-full">{pkg.category}</span>
        {typeMeta && <span className={`absolute bottom-3 left-3 ${typeMeta.cls} text-white text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1`}>{typeMeta.icon} {typeMeta.label}</span>}
        <div className="absolute bottom-3 right-3 bg-blue-600 text-white text-sm font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
          <span>₹</span>{Number(pkg.price).toLocaleString("en-IN")}
        </div>
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="font-bold text-gray-900 text-sm leading-snug mb-1 line-clamp-2 group-hover:text-[#0B71B9] transition-colors">{pkg.title}</h3>
        <p className="text-xs text-gray-500 flex items-center gap-1 mb-2">
          <FaMapMarkerAlt className="text-[#0B71B9] flex-shrink-0" />
          <span className="truncate">{pkg.venueName || pkg.location}</span>
        </p>
        {pkg.offerEndsAt && (
          <div className="py-1.5 border-t border-b border-gray-100 mb-2">
            {isExpired ? <span className="text-xs text-red-500 font-semibold flex items-center gap-1"><FiClock /> Offer Expired</span> : <CountdownTimer offerEndsAt={pkg.offerEndsAt} />}
          </div>
        )}
        <InclusionTags inclusions={pkg.inclusions || []} />
        {/* Package Includes Tags */}
        {pkg.packageIncludes && pkg.packageIncludes.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2 mb-2">
            {pkg.packageIncludes.slice(0, 4).map((tag, idx) => (
              <span key={idx} className="bg-green-50 text-green-700 text-xs font-semibold px-2 py-0.5 rounded-full border border-green-200">
                ✓ {tag}
              </span>
            ))}
            {pkg.packageIncludes.length > 4 && (
              <span className="bg-green-50 text-green-700 text-xs font-semibold px-2 py-0.5 rounded-full border border-green-200">
                +{pkg.packageIncludes.length - 4} more
              </span>
            )}
          </div>
        )}
        {/* Metadata row: foodType, pax, rooms */}
        {(pkg.foodType || pkg.pax > 0 || pkg.rooms > 0) && (
          <div className="flex flex-wrap gap-2 mt-2 text-xs text-gray-500">
            {pkg.foodType && <span className="flex items-center gap-1"><FaUtensils className="w-3 h-3 text-gray-400" />{pkg.foodType}</span>}
            {pkg.pax > 0 && <span className="flex items-center gap-1"><FaUsers className="w-3 h-3 text-gray-400" />{pkg.pax} Pax</span>}
            {pkg.rooms > 0 && <span className="flex items-center gap-1"><FaBed className="w-3 h-3 text-gray-400" />{pkg.rooms} Rooms</span>}
          </div>
        )}
        <div className="mt-auto pt-3">
          <button onClick={(e) => { e.stopPropagation(); onView(pkg); }} className="w-full py-2 bg-gradient-to-r from-[#0B71B9] to-blue-700 text-white rounded-lg text-sm font-semibold hover:from-blue-700 hover:to-[#0B71B9] transition-all shadow flex items-center justify-center gap-2">
            View Details <FiArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────── Package Detail Panel ─────────────────────────────
function PackageDetailPanel({ pkg, onBack, onBook, onEnquiry, onQuotation }) {
  const [saved, setSaved] = useState(false);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const isExpired = pkg.offerEndsAt && new Date(pkg.offerEndsAt) < new Date();
  const allImages = (pkg.images?.length > 0 ? pkg.images : (pkg.image?.trim() ? [pkg.image] : [])).filter(Boolean);
  const mainImg = allImages[activeImgIdx] || PLACEHOLDER_IMG;
  const pkgId = pkg._id ? pkg._id.toString().slice(-6).toUpperCase() : "——";
  const advanceAmount = Math.round(pkg.price * ADVANCE_PERCENT / 100);
  const remainingAmount = pkg.price - advanceAmount;

  const pkgTypeLabel = {
    general: { text: "General Package", icon: <FaStar />, cls: "bg-gray-100 text-gray-700" },
    "venue-predefined": { text: "Venue Package", icon: <FaBuilding />, cls: "bg-emerald-100 text-emerald-700" },
    "predefined-with-venue-vendors": { text: "Curated Package", icon: <FaCheckCircle />, cls: "bg-purple-100 text-purple-700" },
  };
  const typeInfo = pkgTypeLabel[pkg.packageType] || pkgTypeLabel.general;

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, []);

  const prevImg = () => setActiveImgIdx((i) => (i <= 0 ? allImages.length - 1 : i - 1));
  const nextImg = () => setActiveImgIdx((i) => (i >= allImages.length - 1 ? 0 : i + 1));

  return (
    <div className="animate-fadeIn">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-gray-400 mb-4">
        <button onClick={onBack} className="hover:text-[#0B71B9] transition">Home</button>
        <span>/</span>
        <button onClick={onBack} className="hover:text-[#0B71B9] transition">Packages</button>
        <span>/</span>
        <span className="text-gray-600 font-medium truncate max-w-[200px]">{pkg.title}</span>
      </div>

      {/* Title */}
      <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 mb-1 text-center">{pkg.title}</h1>
      <div className="flex justify-center mb-6">
        <div className="flex items-center gap-2 text-gray-300">
          <div className="w-12 h-px bg-gray-300" />
          <span className="text-lg">✦</span>
          <div className="w-12 h-px bg-gray-300" />
        </div>
      </div>

      {/* Main 2-col layout */}
      <div className="flex flex-col lg:flex-row gap-6">

        {/* ── Left: Image Gallery ── */}
        <div className="lg:w-[60%] flex-shrink-0">
          {/* Main image */}
          <div className="relative rounded-2xl overflow-hidden bg-gray-100 h-72 sm:h-96 group">
            <img
              src={mainImg}
              alt={pkg.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 cursor-pointer"
              onClick={() => setIsLightboxOpen(true)}
              onError={(e) => { e.target.src = PLACEHOLDER_IMG; }}
            />
            {/* Expand hint overlay */}
            <div
              className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none"
            >
              <div className="bg-white/90 p-3 rounded-full shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                <FaExpand className="w-5 h-5 text-gray-800" />
              </div>
            </div>
            {allImages.length > 1 && (
              <>
                <button onClick={prevImg} className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 shadow flex items-center justify-center hover:bg-white transition"><FaChevronLeft className="w-4 h-4 text-gray-600" /></button>
                <button onClick={nextImg} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 shadow flex items-center justify-center hover:bg-white transition"><FaChevronRight className="w-4 h-4 text-gray-600" /></button>
              </>
            )}
            {/* Category badge */}
            <span className="absolute top-4 left-4 bg-gray-800/70 text-white text-xs px-2 py-0.5 rounded">{pkg.category}</span>
            {/* Image counter */}
            {allImages.length > 1 && (
              <span className="absolute bottom-4 right-4 bg-black/50 text-white text-xs px-2 py-1 rounded">{activeImgIdx + 1} / {allImages.length}</span>
            )}
          </div>

          {/* Thumbnail strip */}
          {allImages.length > 1 && (
            <div className="mt-3">
              <div className="flex gap-2 overflow-x-auto pb-1">
                {allImages.map((img, idx) => (
                  <button key={idx} onClick={() => setActiveImgIdx(idx)}
                    className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 transition-all ${idx === activeImgIdx ? 'border-[#0B71B9] shadow-md scale-105' : 'border-gray-200 opacity-70 hover:opacity-100'}`}>
                    <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" onError={(e) => { e.target.src = PLACEHOLDER_IMG; }} />
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-1">Showing {allImages.length} of {allImages.length} photos</p>
            </div>
          )}
        </div>

        {/* ── Right: Package Details Side Panel ── */}
        <div className="lg:w-[40%] flex-shrink-0">
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
            {/* Panel header */}
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-900 text-sm">Package Details (PX{pkgId})</h3>
              <div className="flex items-center gap-2">
                <button onClick={() => setSaved(s => !s)} className="text-gray-400 hover:text-pink-500 transition">
                  {saved ? <FaHeart className="w-4 h-4 text-pink-500" /> : <FaRegHeart className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Details rows */}
            <div className="divide-y divide-gray-50">
              <div className="flex items-center justify-between px-5 py-3">
                <span className="text-xs text-gray-500 flex items-center gap-1.5"><FaTag className="text-green-500" /> Price</span>
                <span className="font-bold text-[#0B71B9]">₹ {Number(pkg.price).toLocaleString("en-IN")}</span>
              </div>
              {pkg.foodType && (
                <div className="flex items-center justify-between px-5 py-3">
                  <span className="text-xs text-gray-500 flex items-center gap-1.5"><FaUtensils className="text-amber-500" /> Food Type</span>
                  <span className="text-sm font-semibold text-[#0B71B9]">{pkg.foodType}</span>
                </div>
              )}
              {pkg.pax > 0 && (
                <div className="flex items-center justify-between px-5 py-3">
                  <span className="text-xs text-gray-500 flex items-center gap-1.5"><FaUsers className="text-blue-500" /> Pax</span>
                  <span className="text-sm font-semibold text-[#0B71B9]">{pkg.pax} Pax</span>
                </div>
              )}
              {pkg.rooms > 0 && (
                <div className="flex items-center justify-between px-5 py-3">
                  <span className="text-xs text-gray-500 flex items-center gap-1.5"><FaBed className="text-indigo-500" /> Room</span>
                  <span className="text-sm font-semibold text-[#0B71B9]">{pkg.rooms} Room</span>
                </div>
              )}
              <div className="flex items-center justify-between px-5 py-3 gap-2">
                <span className="text-xs text-gray-500 flex items-center gap-1.5 flex-shrink-0"><FaCity className="text-gray-500" /> City</span>
                <span className="text-xs font-semibold text-[#0B71B9] text-right truncate max-w-[160px]">{pkg.city || pkg.location || "N/A"}</span>
              </div>
              {pkg.venueName && (
                <div className="flex items-center justify-between px-5 py-3">
                  <span className="text-xs text-gray-500 flex items-center gap-1.5"><FaBuilding className="text-emerald-600" /> Venue</span>
                  <span className="text-sm font-semibold text-[#0B71B9]">{pkg.venueName}</span>
                </div>
              )}
              <div className="flex items-center justify-between px-5 py-3">
                <span className="text-xs text-gray-500 flex items-center gap-1.5"><FaBuilding className="text-[#0B71B9]" /> Package By</span>
                <span className="text-sm font-semibold text-[#0B71B9]">{pkg.venueName || "DreamVentz"}</span>
              </div>
              {pkg.contactPhone && (
                <div className="flex items-center justify-between px-5 py-3">
                  <span className="text-xs text-gray-500 flex items-center gap-1.5"><FaPhone className="text-green-600 scale-x-[-1]" /> Phone</span>
                  <a href={`tel:${pkg.contactPhone}`} className="text-sm font-semibold text-[#0B71B9] hover:underline">{pkg.contactPhone}</a>
                </div>
              )}
              {pkg.contactEmail && (
                <div className="flex items-center justify-between px-5 py-3">
                  <span className="text-xs text-gray-500 flex items-center gap-1.5"><FaEnvelope className="text-red-500" /> Email</span>
                  <a href={`mailto:${pkg.contactEmail}`} className="text-sm font-semibold text-[#0B71B9] hover:underline truncate max-w-[150px]">{pkg.contactEmail}</a>
                </div>
              )}
              {pkg.offerEndsAt && (
                <div className="flex items-center justify-between px-5 py-3">
                  <span className="text-xs text-gray-500 flex items-center gap-1.5"><FiClock className="text-orange-500" /> Offer Ends In</span>
                  {isExpired
                    ? <span className="text-sm font-bold text-red-500">Expired</span>
                    : <CountdownTimer offerEndsAt={pkg.offerEndsAt} />
                  }
                </div>
              )}
            </div>

            {/* CTA Buttons */}
            <div className="px-5 py-4 space-y-2 border-t border-gray-100">
              <div className="flex gap-2">
                <button
                  onClick={() => onQuotation(pkg)}
                  disabled={isExpired}
                  className="flex-1 py-2.5 bg-gradient-to-r from-[#0B71B9] to-blue-700 text-white rounded-lg text-sm font-semibold hover:from-blue-700 hover:to-[#0B71B9] transition-all shadow flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FiFileText className="w-4 h-4" />
                  {isExpired ? "Offer Expired" : "Get Quotation"}
                </button>
                <button
                  onClick={() => onEnquiry(pkg)}
                  className="flex items-center gap-1.5 px-4 py-2.5 border border-purple-500 text-purple-600 rounded-lg text-sm font-semibold hover:bg-purple-50 transition"
                >
                  <FiMessageSquare className="w-4 h-4" />
                  Package Enquiry
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Content sections below gallery ── */}
      <div className="mt-8 space-y-8">

        {/* Package Includes */}
        {pkg.inclusions?.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b pb-2"><FaListUl className="text-[#0B71B9]" />Package Includes</h2>
            <div className="flex flex-wrap gap-2">
              {pkg.inclusions.map((item, i) => (
                <span key={i} className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-full px-3 py-1.5 text-sm text-gray-700 font-medium">
                  <FaCheckCircle className="text-green-500 w-3.5 h-3.5 flex-shrink-0" />{item}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Pricing Details Flyer */}
        {pkg.pricingImage && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b pb-2">
              <FaReceipt className="text-orange-600" />
              Pricing Details
            </h2>
            <div 
              onClick={() => setIsImageModalOpen(true)}
              className="rounded-lg overflow-hidden shadow-md border border-gray-200 cursor-pointer group max-w-xs hover:shadow-lg transition-shadow"
            >
              <div className="relative">
                <img 
                  src={pkg.pricingImage} 
                  alt="Pricing Details" 
                  className="w-full h-32 object-cover bg-gray-50 group-hover:opacity-85 transition-opacity"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
                <button 
                  className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsImageModalOpen(true);
                  }}
                >
                  <div className="bg-white/90 p-2.5 rounded-full shadow-lg">
                    <FaExpand className="w-4 h-4 text-gray-800" />
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Services & Amenities from Package Tags */}
        {pkg.packageIncludes && pkg.packageIncludes.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b pb-2">
              <span className="text-green-600">✓</span>
              Services & Amenities Available
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {pkg.packageIncludes.map((tag, i) => (
                <div key={i} className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span className="text-sm font-medium text-gray-800">{tag}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Description */}
        {pkg.description && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2 border-b pb-2"><FiStar className="text-[#0B71B9]" />Description</h2>
            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{pkg.description}</p>
          </div>
        )}

        {/* Package Details / Itinerary */}
        {pkg.packageDetails && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2 border-b pb-2"><FaReceipt className="text-[#0B71B9]" />Package Details</h2>
            <div className="bg-gray-50 rounded-xl p-5 text-sm text-gray-700 leading-relaxed whitespace-pre-line">{pkg.packageDetails}</div>
          </div>
        )}

        {/* Add-ons */}
        {pkg.addOns?.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2 border-b pb-2"><FaStar className="text-yellow-500" /> Add'ons can be</h2>
            <ul className="list-disc pl-5 space-y-1">
              {pkg.addOns.map((item, i) => (
                <li key={i} className="text-sm text-gray-700 font-medium">{item}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Venue */}
        {pkg.venueName && pkg.packageType !== "general" && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2 border-b pb-2"><FaBuilding className="text-emerald-600" />Venue</h2>
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0"><FaBuilding className="text-emerald-600 w-6 h-6" /></div>
              <div>
                <p className="font-bold text-gray-900">{pkg.venueName}</p>
                {pkg.venueLocation && <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5"><FaMapMarkerAlt className="text-[#0B71B9]" /> {pkg.venueLocation}</p>}
              </div>
            </div>
          </div>
        )}

        {/* Vendors */}
        {pkg.vendorIds?.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2 border-b pb-2"><FaUsers className="text-purple-600" />Included Vendors</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {pkg.vendorIds.map((v, i) => (
                <div key={v.vendorId || i} className="flex items-center gap-3 bg-purple-50 border border-purple-200 rounded-xl px-4 py-3">
                  <div className="w-9 h-9 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0"><FaUsers className="w-4 h-4 text-purple-600" /></div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">{v.vendorName || "Vendor"}</p>
                    {v.vendorCategory && <p className="text-xs text-gray-400">{v.vendorCategory}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Terms */}
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2 border-b pb-2"> Terms &amp; Conditions</h2>
          <ul className="list-disc pl-5 space-y-1 text-sm text-gray-500">
            <li>The package is subject to availability.</li>
            <li>Customized packages are available on request.</li>
            <li>Additional vegetarian and non-vegetarian options are available.</li>
            <li>Any add-ons will incur additional charges.</li>
            <li>Package prices may vary due to season and demand.</li>
            <li>Packages are available for a limited time only.</li>
            <li>Decoration and entertainment are provided by third-party vendors.</li>
            <li>Remaining balance must be settled before the event date.</li>
            <li>Tax as applicable will be added at the time of booking.</li>
          </ul>
        </div>

      </div>

      {/* ── Fullscreen Lightbox Modal ── */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm p-4 sm:p-8 animate-fadeIn">
          {/* Close button */}
          <button
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-4 right-4 sm:top-8 sm:right-8 text-white/70 hover:text-white transition-colors bg-white/10 hover:bg-white/20 p-2 sm:p-3 rounded-full z-50"
          >
            <FaTimes className="w-6 h-6 sm:w-8 sm:h-8" />
          </button>

          {/* Navigation Controls */}
          {allImages.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); prevImg(); }}
                className="absolute left-4 sm:left-12 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-all bg-white/10 hover:bg-white/20 p-4 sm:p-5 rounded-full z-50 transform hover:scale-110"
              >
                <FaChevronLeft className="w-6 h-6 sm:w-8 sm:h-8" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); nextImg(); }}
                className="absolute right-4 sm:right-12 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-all bg-white/10 hover:bg-white/20 p-4 sm:p-5 rounded-full z-50 transform hover:scale-110"
              >
                <FaChevronRight className="w-6 h-6 sm:w-8 sm:h-8" />
              </button>
            </>
          )}

          {/* Main Display Image */}
          <div className="relative w-full h-full flex flex-col items-center justify-center" onClick={() => setIsLightboxOpen(false)}>
            <img
              src={mainImg}
              alt={pkg.title}
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl select-none"
              onClick={(e) => e.stopPropagation()} // Prevent click from closing modal
            />

            {/* Image Counter & Thumbnail Strip */}
            {allImages.length > 1 && (
              <div
                className="absolute bottom-0 sm:bottom-4 left-1/2 -translate-x-1/2 w-full max-w-4xl px-4 flex flex-col items-center gap-3"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="bg-black/60 backdrop-blur-md text-white text-sm px-4 py-1.5 rounded-full font-medium tracking-wide">
                  {activeImgIdx + 1} / {allImages.length}
                </div>

                <div className="hidden sm:flex items-center justify-center gap-2 overflow-x-auto py-2 px-4 w-full max-w-full no-scrollbar">
                  {allImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImgIdx(idx)}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden transition-all duration-300 ${idx === activeImgIdx
                        ? 'border-[3px] border-white scale-110 shadow-[0_0_15px_rgba(255,255,255,0.4)] opacity-100'
                        : 'border-2 border-transparent opacity-40 hover:opacity-100 hover:scale-105'
                        }`}
                    >
                      <img src={img} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pricing Image Modal */}
      {isImageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 animate-fadeIn" onClick={() => setIsImageModalOpen(false)}>
          <div className="relative bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            {/* Close Button */}
            <button 
              onClick={() => setIsImageModalOpen(false)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 shadow-lg flex items-center justify-center hover:bg-white transition-all"
            >
              <FaTimes className="w-5 h-5 text-gray-800" />
            </button>
            
            {/* Image */}
            <div className="flex items-center justify-center bg-gray-50 max-h-[90vh] overflow-auto">
              <img 
                src={pkg.pricingImage} 
                alt="Pricing Details" 
                className="w-full h-auto object-contain"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// ─────────────────────────── Inline Booking Screen ───────────────────────────
function PackageBookingScreen({ pkg, user, onBack, onSuccess }) {
  const [step, setStep] = useState("review"); // review | processing | success
  const [invoice, setInvoice] = useState(null);

  // New Booking Customer Details Form
  const [customerForm, setCustomerForm] = useState({
    name: user?.name || "",
    phone: user?.phoneNumber || "",
    preferredPackage: pkg.title || "",
    negotiatedPrice: pkg.price || 0,
  });

  const advanceAmount = Math.round(Number(customerForm.negotiatedPrice) * ADVANCE_PERCENT / 100);
  const remainingAmount = Number(customerForm.negotiatedPrice) - advanceAmount;
  const imgSrc = pkg.images?.[0] || pkg.image?.trim() || PLACEHOLDER_IMG;

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, []);

  const loadRazorpay = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });

  const handlePay = async () => {
    if (!user?._id) { toast.error("Please login to book a package"); return; }
    if (!customerForm.name || !customerForm.phone) { toast.error("Please fill in your contact details"); return; }

    setStep("processing");
    try {
      const loaded = await loadRazorpay();
      if (!loaded) { toast.error("Could not load payment gateway."); setStep("review"); return; }

      const { data: orderData } = await axios.post(
        `${BACKEND}/payment/create-order`,
        { amount: Math.round(advanceAmount * 100), userId: user._id },
        { withCredentials: true }
      );
      if (!orderData.success) throw new Error(orderData.message);

      const options = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "DreamVentz",
        description: `Advance booking — ${pkg.title}`,
        order_id: orderData.orderId,
        prefill: { name: customerForm.name || user.name || "", email: user.email || "", contact: customerForm.phone || user.phoneNumber || "" },
        theme: { color: "#0B71B9" },
        handler: async (response) => {
          try {
            await axios.post(`${BACKEND}/payment/verify`, {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              userId: user._id,
              amount: advanceAmount,
            }, { withCredentials: true });

            const { data: bookData } = await axios.post(`${BACKEND}/pre-designed-packages/book`, {
              userId: user._id,
              packageId: pkg._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              amount: advanceAmount,
              totalPrice: Number(customerForm.negotiatedPrice),
              paymentType: "advance",
              customerName: customerForm.name,
              customerPhone: customerForm.phone,
              preferredPackage: customerForm.preferredPackage,
            }, { withCredentials: true });

            if (bookData.success) {
              setInvoice(bookData.data.invoice);
              setStep("success");
              toast.success("Advance paid! Package pre-booked successfully.");
            } else throw new Error(bookData.message);
          } catch (err) {
            toast.error(err.response?.data?.message || "Booking failed after payment");
            setStep("review");
          }
        },
        modal: { ondismiss: () => setStep("review") },
      };
      new window.Razorpay(options).open();
    } catch (err) {
      toast.error(err.response?.data?.message || "Payment failed");
      setStep("review");
    }
  };

  const handleDownloadInvoice = async () => {
    if (!invoice?._id) return;
    try {
      const res = await axios.get(`${BACKEND}/invoice/${invoice._id}/download`, { responseType: "blob", withCredentials: true });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Invoice-${invoice.invoiceNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error("Could not download invoice"); }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fadeIn">
      {/* Back button — only on review step */}
      {step !== "success" && (
        <button onClick={onBack} className="flex items-center gap-2 text-[#0B71B9] font-semibold text-sm mb-5 hover:text-blue-800 transition-colors group">
          <FaArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Package Details
        </button>
      )}

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0B71B9] to-blue-700 px-6 py-5 flex items-center gap-4">
          <img src={imgSrc} alt={pkg.title} className="w-16 h-16 rounded-xl object-cover flex-shrink-0 border-2 border-white/30" onError={(e) => { e.target.src = PLACEHOLDER_IMG; }} />
          <div className="min-w-0">
            <p className="text-blue-200 text-xs font-semibold uppercase tracking-wider mb-0.5 flex items-center gap-1">
              {step === "success" ? <><FaCheckCircle className="w-3 h-3" /> Booking Confirmed!</> : "Pre-Book This Package"}
            </p>
            <h2 className="text-white font-bold text-lg leading-tight line-clamp-2">{pkg.title}</h2>
            {pkg.location && <p className="text-blue-200 text-xs mt-0.5 flex items-center gap-1"><FaMapMarkerAlt className="w-3 h-3" />{pkg.location}</p>}
          </div>
        </div>

        <div className="p-6">

          {/* ── Review Step ── */}
          {step === "review" && (
            <>
              {/* Package summary */}
              <div className="bg-gray-50 rounded-xl p-4 mb-5 space-y-3">
                <h3 className="font-bold text-gray-800 text-sm">Payment Breakdown</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Negotiated Package Price</span>
                    <span className="font-semibold text-gray-800">₹{Number(customerForm.negotiatedPrice).toLocaleString("en-IN")}</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between text-sm">
                    <span className="text-gray-500">Advance ({ADVANCE_PERCENT}%) — Pay Now</span>
                    <span className="font-bold text-green-600">₹{Number(advanceAmount).toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Remaining Balance — Pay Later</span>
                    <span className="font-semibold text-gray-400">₹{Number(remainingAmount).toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>

              {/* Inclusions */}
              {pkg.inclusions?.length > 0 && (
                <div className="mb-5">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Package Includes</p>
                  <InclusionTags inclusions={pkg.inclusions} />
                </div>
              )}

              {/* Total due now */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 flex items-center justify-between mb-5">
                <div>
                  <p className="text-xs text-gray-500 font-medium">Amount Due Now</p>
                  <p className="text-2xl font-extrabold text-[#0B71B9]">₹{Number(advanceAmount).toLocaleString("en-IN")}</p>
                  <p className="text-xs text-gray-400">{ADVANCE_PERCENT}% advance of ₹{Number(customerForm.negotiatedPrice).toLocaleString("en-IN")}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400 font-medium">Remaining After Booking</p>
                  <p className="text-lg font-bold text-gray-400">₹{Number(remainingAmount).toLocaleString("en-IN")}</p>
                  <p className="text-xs text-gray-400">Pay before event</p>
                </div>
              </div>

              {/* Customer Booking Details Form */}
              <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5 shadow-sm space-y-4">
                <h3 className="font-bold text-gray-800 text-sm border-b pb-2">Booking Contact Details</h3>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Customer Name *</label>
                  <input required type="text" value={customerForm.name} onChange={e => setCustomerForm({ ...customerForm, name: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Phone Number *</label>
                  <input required type="tel" value={customerForm.phone} onChange={e => setCustomerForm({ ...customerForm, phone: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Preferred Package *</label>
                  <input required type="text" value={customerForm.preferredPackage} onChange={e => setCustomerForm({ ...customerForm, preferredPackage: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Negotiated Price (₹) *</label>
                  <input required type="number" min="0" value={customerForm.negotiatedPrice} onChange={e => setCustomerForm({ ...customerForm, negotiatedPrice: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]" />
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-700 font-medium mb-5 flex items-start gap-2">
                <FiAlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>You are paying only the advance amount of ₹{Number(advanceAmount).toLocaleString("en-IN")} now. The remaining ₹{Number(remainingAmount).toLocaleString("en-IN")} must be paid before your event date.</span>
              </div>

              {!user?._id && (
                <p className="text-xs text-red-500 text-center mb-4 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                  Please login to continue with booking.
                </p>
              )}

              <button
                onClick={handlePay}
                disabled={!user?._id}
                className="w-full py-4 bg-gradient-to-r from-[#0B71B9] to-blue-700 text-white font-bold rounded-xl shadow-lg hover:from-blue-700 hover:to-[#0B71B9] transition-all disabled:opacity-50 disabled:cursor-not-allowed text-base flex items-center justify-center gap-2"
              >
                <FaLock className="w-4 h-4" />
                Pay ₹{Number(advanceAmount).toLocaleString("en-IN")} to Pre-Book
              </button>
              <p className="text-center text-xs text-gray-400 mt-2 flex items-center justify-center gap-1">
                <FiShield /> Secured by Razorpay
              </p>
            </>
          )}

          {/* ── Processing Step ── */}
          {step === "processing" && (
            <div className="flex flex-col items-center py-12 gap-4">
              <div className="w-14 h-14 border-4 border-[#0B71B9] border-t-transparent rounded-full animate-spin" />
              <p className="text-gray-600 font-medium">Processing payment…</p>
              <p className="text-xs text-gray-400">Please do not close this page</p>
            </div>
          )}

          {/* ── Success Step ── */}
          {step === "success" && invoice && (
            <>
              <div className="flex flex-col items-center mb-6">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-3">
                  <FaCheckCircle className="w-10 h-10 text-green-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-1">Package Pre-Booked!</h3>
                <p className="text-sm text-gray-500 text-center">Your advance payment has been received. The package is now reserved for you.</p>
              </div>

              {/* Payment summary */}
              <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Invoice No.</span>
                  <span className="font-bold text-gray-800">{invoice.invoiceNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Package</span>
                  <span className="font-semibold text-gray-800 text-right max-w-[60%] truncate">{invoice.serviceDetails?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Advance Paid</span>
                  <span className="font-bold text-green-600">₹{Number(invoice.payment?.paidAmount).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="text-gray-500">Total Package Price</span>
                  <span className="font-semibold text-gray-800">₹{Number(invoice.pricing?.total).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Remaining Balance</span>
                  <span className="font-bold text-amber-600">₹{Number(invoice.payment?.remainingAmount).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Payment ID</span>
                  <span className="font-mono text-xs text-gray-500 truncate max-w-[60%]">{invoice.payment?.razorpayPaymentId}</span>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-700 font-medium mb-4 flex items-start gap-2">
                <FiAlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>Remaining balance of ₹{Number(invoice.payment?.remainingAmount).toLocaleString("en-IN")} must be paid before your event. You can track this in My Bookings.</span>
              </div>

              <button onClick={handleDownloadInvoice} className="w-full py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-xl shadow flex items-center justify-center gap-2 hover:from-green-600 hover:to-green-700 transition-all mb-3">
                <FiDownload className="w-5 h-5" /> Download Invoice PDF
              </button>
              <button onClick={onSuccess} className="w-full py-2.5 border border-gray-200 rounded-xl text-gray-600 text-sm hover:bg-gray-50 transition font-medium">
                Back to Packages
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────── I Want To Book Section ──────────────────────────
const VENDOR_CATEGORIES = [
  { label: "Photographer", route: "photographer", image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=200&h=200&fit=crop" },
  { label: "Makeup Artist", route: "makeup-artist", image: "https://plus.unsplash.com/premium_photo-1661768055500-45bf4357bb85?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { label: "Bridal Wear", route: "bridal-wear", image: "https://images.unsplash.com/photo-1629849787857-f7b73a6bb28e?q=80&w=688&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { label: "Event Planner", route: "event-planner", image: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=200&h=200&fit=crop" },
  { label: "Choreographers", route: "choreographer", image: "https://plus.unsplash.com/premium_photo-1683120888344-5d5a177968b1?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { label: "Decorators", route: "decorator", image: "https://images.unsplash.com/photo-1744891470331-c660191721b5?q=80&w=688&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { label: "Catering", route: "catering", image: "https://images.unsplash.com/photo-1555244162-803834f70033?w=200&h=200&fit=crop" },
  { label: "DJ & Music", route: "dj", image: "https://images.unsplash.com/flagged/photo-1569521739482-5443615d3725?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { label: "Florist", route: "florist", image: "https://plus.unsplash.com/premium_photo-1676997843530-0a1f6ab99d30?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
  { label: "Mehendi Artist", route: "mehendi", image: "https://plus.unsplash.com/premium_photo-1661862397518-8e50332b6e97?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" }
];

function IWantToBook() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const scroll = (dir) => { if (scrollRef.current) scrollRef.current.scrollBy({ left: dir === "left" ? -280 : 280, behavior: "smooth" }); };
  return (
    <div className="bg-white py-12 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">I Want To Book</h2>
          <div className="flex gap-2">
            <button onClick={() => scroll("left")} className="w-9 h-9 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-500 hover:border-[#0B71B9] hover:text-[#0B71B9] transition-all"><FaChevronLeft className="w-3.5 h-3.5" /></button>
            <button onClick={() => scroll("right")} className="w-9 h-9 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-500 hover:border-[#0B71B9] hover:text-[#0B71B9] transition-all"><FaChevronRight className="w-3.5 h-3.5" /></button>
          </div>
        </div>
        <div ref={scrollRef} className="flex gap-8 overflow-x-auto scrollbar-hide pb-2" style={{ scrollSnapType: "x mandatory" }}>
          {VENDOR_CATEGORIES.map((cat) => (
            <button key={cat.route} onClick={() => navigate(`/vendors/${cat.route}`)} className="flex flex-col items-center gap-3 flex-shrink-0 group" style={{ scrollSnapAlign: "start" }}>
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-[3px] border-gray-100 group-hover:border-[#0B71B9] transition-all duration-200 shadow-md group-hover:shadow-xl group-hover:scale-105">
                <img src={cat.image} alt={cat.label} className="w-full h-full object-cover" loading="lazy" />
              </div>
              <span className="text-xs font-semibold text-gray-700 group-hover:text-[#0B71B9] transition-colors text-center">{cat.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────── Quotation Modal ───────────────────────────────────────
function QuotationModal({ pkg, user, onClose }) {
  const [form, setForm] = useState({ name: user?.name || "", phone: user?.phoneNumber || "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post(`${BACKEND}/pre-designed-packages/quotation`, {
        customerName: form.name,
        phoneNumber: form.phone,
        packageId: pkg._id,
        packageTitle: pkg.title,
      });
      toast.success("Quotation request submitted! We will send you the details soon.");
      onClose();
    } catch {
      toast.error("Failed to submit quotation request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 transition">
          <FiX className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold mb-1 text-gray-900">Get Quotation</h2>
        <p className="text-sm text-gray-500 mb-5">Package: <span className="font-semibold text-[#0B71B9]">{pkg.title}</span></p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Your Name *</label>
            <input required type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. John Doe" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Phone Number *</label>
            <input required type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]" />
          </div>
          <button disabled={submitting} className="w-full flex items-center justify-center gap-2 py-3 mt-4 bg-gradient-to-r from-[#0B71B9] to-blue-600 hover:from-blue-600 hover:to-[#0B71B9] text-white rounded-lg font-bold text-sm shadow transition disabled:opacity-50">
            <FiFileText className="w-4 h-4" />
            {submitting ? "Submitting..." : "Send Quotation Request"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ─────────────────────────── Enquiry Modal ───────────────────────────────────────
function EnquiryModal({ pkg, onClose }) {
  const [form, setForm] = useState({ name: "", phone: "", date: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post(`${BACKEND}/pre-designed-packages/enquiry`, {
        customerName: form.name,
        phoneNumber: form.phone,
        functionDate: form.date,
        packageId: pkg._id,
        packageTitle: pkg.title,
      });
      toast.success("Enquiry submitted successfully! We will contact you soon.");
      onClose();
    } catch {
      toast.error("Failed to submit enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 transition">
          <FiX className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold mb-1 text-gray-900">Package Enquiry</h2>
        <p className="text-sm text-gray-500 mb-5">Interested in: <span className="font-semibold">{pkg.title}</span></p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Your Name *</label>
            <input required type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. John Doe" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Phone Number *</label>
            <input required type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Function Date *</label>
            <input required type="date" min={new Date().toISOString().split('T')[0]} value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
          </div>
          <button disabled={submitting} className="w-full py-3 mt-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-bold text-sm shadow flex items-center justify-center transition disabled:opacity-50">
            {submitting ? "Submitting..." : "Submit Enquiry"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ─────────────────────────── Main Page ────────────────────────────────────────
// View states: 'list' | 'detail' | 'booking'
const PreDesignedPackages = () => {
  const user = useSelector(selectLoggedInUser);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [whereFilter, setWhereFilter] = useState("");
  const [view, setView] = useState("list"); // 'list' | 'detail' | 'booking'
  const [activePkg, setActivePkg] = useState(null);
  const [enquiryPkg, setEnquiryPkg] = useState(null);
  const [quotationPkg, setQuotationPkg] = useState(null);

  const fetchPackages = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${BACKEND}/pre-designed-packages`);
      setPackages(data.data || []);
    } catch { toast.error("Failed to load packages"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchPackages(); }, [fetchPackages]);

  const filtered = packages.filter((p) => {
    const catMatch = activeCategory === "All" || p.category === activeCategory;
    const searchMatch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || (p.location || "").toLowerCase().includes(search.toLowerCase());
    const whereMatch = !whereFilter || (p.location || "").toLowerCase().includes(whereFilter.toLowerCase());
    return catMatch && searchMatch && whereMatch;
  });

  const uniqueLocations = [...new Set(packages.map((p) => p.location).filter(Boolean))];

  const handleViewDetail = (pkg) => { setActivePkg(pkg); setView("detail"); };
  const handleBookNow = (pkg) => { setActivePkg(pkg); setView("booking"); };
  const handleBackToList = () => { setView("list"); setActivePkg(null); };

  const heroTitle = view === "detail" ? activePkg?.title : view === "booking" ? `Pre-Book: ${activePkg?.title}` : "Event Packages";
  const heroSub = view === "detail" ? "Full package details" : view === "booking" ? "Complete your advance booking" : "Discover beautifully curated event packages for every occasion";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-br from-[#0B71B9] to-blue-800 pt-10 pb-6 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-2 tracking-tight line-clamp-2">{heroTitle}</h1>
          <p className="text-blue-100 text-sm sm:text-base max-w-xl mx-auto">{heroSub}</p>
        </div>
        {/* Search bar — list view only */}
        {view === "list" && (
          <div className="max-w-5xl mx-auto mt-6">
            <div className="bg-white rounded-2xl shadow-xl px-4 py-3 flex flex-col sm:flex-row gap-3 items-center">
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Looking For</p>
                <div className="relative">
                  <select value={activeCategory} onChange={(e) => setActiveCategory(e.target.value)} className="w-full text-sm text-gray-700 bg-transparent outline-none appearance-none pr-5 cursor-pointer">
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c === "All" ? "All Packages" : c}</option>)}
                  </select>
                  <FaChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3 pointer-events-none" />
                </div>
              </div>
              <div className="hidden sm:block w-px h-10 bg-gray-200" />
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Where</p>
                <div className="relative">
                  <select value={whereFilter} onChange={(e) => setWhereFilter(e.target.value)} className="w-full text-sm text-gray-700 bg-transparent outline-none appearance-none pr-5 cursor-pointer">
                    <option value="">Any Location</option>
                    {uniqueLocations.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                  <FaChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3 pointer-events-none" />
                </div>
              </div>
              <div className="hidden sm:block w-px h-10 bg-gray-200" />
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Search</p>
                <input type="text" placeholder="Package name or city…" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full text-sm text-gray-700 bg-transparent outline-none" />
              </div>
              <button className="flex items-center gap-2 bg-[#0B71B9] hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all shadow">
                <FaSearch className="w-3.5 h-3.5" /> Search
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Category tabs — list view only */}
      {view === "list" && (
        <div className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 overflow-x-auto scrollbar-hide">
            <div className="flex gap-1 py-2 w-max mx-auto sm:mx-0">
              {CATEGORIES.map((cat) => (
                <button key={cat} onClick={() => setActiveCategory(cat)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${activeCategory === cat ? "bg-[#0B71B9] text-white shadow-md" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                  <span>{CATEGORY_ICONS[cat]}</span><span>{cat === "All" ? "All Packages" : cat}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {view === "list" && (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-gray-500"><span className="text-gray-400">Home / Packages / </span><span className="font-semibold text-gray-700">{activeCategory}</span></p>
              <p className="text-sm text-gray-500"><span className="font-bold text-[#0B71B9]">{filtered.length}</span> package{filtered.length !== 1 ? "s" : ""} found</p>
            </div>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="w-12 h-12 border-4 border-[#0B71B9] border-t-transparent rounded-full animate-spin mb-4" />
                <p className="text-gray-500">Loading packages…</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <FaFire className="w-16 h-16 text-gray-200 mb-4" />
                <p className="text-xl font-semibold text-gray-400">No packages found</p>
                <p className="text-gray-400 text-sm mt-1">Try changing the category or clearing filters</p>
                <button onClick={() => { setActiveCategory("All"); setSearch(""); setWhereFilter(""); }} className="mt-4 px-5 py-2 bg-[#0B71B9] text-white rounded-lg text-sm hover:bg-blue-700 transition">Clear Filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((pkg) => <PackageCard key={pkg._id} pkg={pkg} onView={handleViewDetail} />)}
              </div>
            )}
          </>
        )}

        {view === "detail" && activePkg && (
          <PackageDetailPanel pkg={activePkg} onBack={handleBackToList} onBook={handleBookNow} onEnquiry={setEnquiryPkg} onQuotation={setQuotationPkg} />
        )}

        {view === "booking" && activePkg && (
          <PackageBookingScreen pkg={activePkg} user={user} onBack={() => setView("detail")} onSuccess={handleBackToList} />
        )}
      </div>

      {enquiryPkg && <EnquiryModal pkg={enquiryPkg} onClose={() => setEnquiryPkg(null)} />}
      {quotationPkg && <QuotationModal pkg={quotationPkg} user={user} onClose={() => setQuotationPkg(null)} />}

      {view === "list" && <IWantToBook />}
    </div>
  );
};

export default PreDesignedPackages;
