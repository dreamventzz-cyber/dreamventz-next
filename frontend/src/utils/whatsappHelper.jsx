import React, { useState, useEffect } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { IoClose } from 'react-icons/io5';

export const DREAMVENTZ_WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "+9191378 05122";

/**
 * Opens WhatsApp chat with DreamVentz support
 * @param {string} message  - Pre-filled message
 * @param {string} phoneNumber - Defaults to DREAMVENTZ_WHATSAPP
 */
export const openWhatsAppChat = (
  message = "Hi! I need help with my booking.",
  phoneNumber = DREAMVENTZ_WHATSAPP
) => {
  const encodedMessage = encodeURIComponent(message);
  const cleanPhone = phoneNumber.replace(/[^\d+]/g, '');
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
};

/**
 * Inline "Need Quick Help?" button — use inside cards, sidebars, footers
 */
export const QuickHelpButton = ({
  message = "Hi! I need help with my booking.",
  className = "",
  label = "Need Quick Help?",
  size = "md", // "sm" | "md" | "lg"
}) => {
  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs gap-1.5",
    md: "px-4 py-2.5 text-sm gap-2",
    lg: "px-5 py-3 text-base gap-2.5",
  };
  const iconSizes = { sm: "w-3.5 h-3.5", md: "w-4 h-4", lg: "w-5 h-5" };

  return (
    <button
      type="button"
      onClick={() => openWhatsAppChat(message)}
      className={`
        inline-flex items-center font-semibold rounded-lg
        bg-[#25D366] hover:bg-[#1ebe5d] active:bg-[#17a34a]
        text-white shadow-md hover:shadow-lg
        transition-all duration-200 active:scale-95
        ${sizeClasses[size] || sizeClasses.md}
        ${className}
      `}
      title="Chat with DreamVentz on WhatsApp"
      aria-label="Chat on WhatsApp"
    >
      <FaWhatsapp className={`flex-shrink-0 ${iconSizes[size] || iconSizes.md}`} />
      <span>{label}</span>
    </button>
  );
};

/**
 * Floating sticky "Need Quick Help?" button — fixed bottom-right (or left) of any page.
 *
 * Layout (all sizes):
 *   [ WhatsApp pill/circle ]  [ × ]
 *   [ tooltip bubble above, only when active ]
 *
 * - Mobile  : icon-only circle, bottom-6 right-4
 * - Desktop : pill with text,   bottom-6 right-6
 * - Dismiss X sits beside the button (same row) — nothing protrudes downward
 * - Tooltip auto-shows for ~4 s on mount, then on hover (desktop)
 */
export const FloatingHelpButton = ({
  message = "Hi! I need help with my booking on DreamVentz!",
  position = "bottom-right", // "bottom-right" | "bottom-left"
}) => {
  const [dismissed, setDismissed] = useState(false);
  const [tooltipVisible, setTooltipVisible] = useState(false);

  // Auto-show tooltip 1 s after mount, then auto-hide after 4 s
  useEffect(() => {
    const show = setTimeout(() => setTooltipVisible(true), 1000);
    const hide = setTimeout(() => setTooltipVisible(false), 5000);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, []);

  if (dismissed) return null;

  const hAlign =
    position === "bottom-left"
      ? "left-4 items-start"
      : "right-4 sm:right-6 items-end";

  return (
    <div
      className={`fixed bottom-6 ${hAlign} z-[9998] flex flex-col gap-2`}
      role="complementary"
      aria-label="WhatsApp quick help"
    >
      {/* Tooltip bubble — floats above the button row */}
      {tooltipVisible && (
        <div className="relative flex items-center bg-white text-gray-700 text-[11px] sm:text-xs font-medium px-3 py-2 rounded-xl shadow-lg border border-green-100 max-w-[180px] sm:max-w-[210px] animate-fadeIn self-end mr-8">
          <span>💬 Chat with us — we reply fast!</span>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setTooltipVisible(false); }}
            className="ml-1.5 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
            aria-label="Dismiss tooltip"
          >
            <IoClose className="w-3 h-3" />
          </button>
          {/* Down-pointing tail aligned to the button */}
          <span className="absolute -bottom-[7px] right-4 w-3 h-3 bg-white border-r border-b border-green-100 rotate-45" />
        </div>
      )}

      {/* Button row: [WhatsApp] [×] — nothing below this row */}
      <div className="flex items-center gap-2">
        {/* Main WhatsApp button */}
        <div className="relative">
          {/* Pulse ring — clipped to button bounds so it doesn't bleed into other elements */}
          <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-20 animate-ping pointer-events-none" />
          <button
            type="button"
            onClick={() => openWhatsAppChat(message)}
            onMouseEnter={() => setTooltipVisible(true)}
            onMouseLeave={() => setTimeout(() => setTooltipVisible(false), 2500)}
            className="
              relative flex items-center gap-2
              px-3 py-3 sm:pl-3.5 sm:pr-4 sm:py-2.5
              bg-[#25D366] hover:bg-[#1ebe5d] active:bg-[#17a34a]
              text-white font-semibold text-sm rounded-full
              shadow-[0_4px_16px_rgba(37,211,102,0.40)] hover:shadow-[0_6px_24px_rgba(37,211,102,0.55)]
              transition-all duration-200 active:scale-95
            "
            aria-label="Chat on WhatsApp"
            title="Chat with DreamVentz on WhatsApp"
          >
            <FaWhatsapp className="w-5 h-5 flex-shrink-0" />
            <span className="hidden sm:inline whitespace-nowrap">Need Quick Help?</span>
          </button>
        </div>

        {/* Dismiss — small circle ×, same row, to the right of the button */}
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="
            w-6 h-6 flex items-center justify-center rounded-full
            bg-white/90 border border-gray-200 shadow-sm
            text-gray-400 hover:text-gray-600 hover:bg-white
            transition-colors flex-shrink-0
          "
          aria-label="Hide WhatsApp button"
          title="Hide"
        >
          <IoClose className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
