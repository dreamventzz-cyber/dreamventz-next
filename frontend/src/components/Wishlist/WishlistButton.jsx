import React, { useState } from "react";
import { useWishlist } from "../../context/WishlistContext";

const WishlistButton = ({
  itemType,
  itemId,
  itemDetails,
  customPackageConfig,
  className = "",
  showText = true,
  size = "md",
}) => {
  const { addToWishlist, removeFromWishlist, isInWishlist, loading } = useWishlist();
  const [animating, setAnimating] = useState(false);
  const [localLoading, setLocalLoading] = useState(false);

  const inWishlist = isInWishlist(itemId, itemType);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    setLocalLoading(true);
    setAnimating(true);

    if (inWishlist) {
      await removeFromWishlist(itemId);
    } else {
      await addToWishlist({
        itemType,
        itemId,
        itemDetails,
        customPackageConfig,
      });
    }

    setLocalLoading(false);
    setTimeout(() => setAnimating(false), 300);
  };

  const sizeClasses = {
    sm: "p-1.5",
    md: "p-2",
    lg: "p-3",
  };

  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading || localLoading}
      className={`
        inline-flex items-center gap-2 rounded-full transition-all duration-300
        ${sizeClasses[size]}
        ${inWishlist 
          ? "bg-blue-100 text-[#0B71B9] hover:bg-blue-200" 
          : "bg-gray-100 text-gray-600 hover:bg-blue-50/50 hover:text-[#0B71B9]"
        }
        ${animating ? "scale-125" : "scale-100"}
        ${loading || localLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
        ${className}
      `}
      title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
    >
      <svg
        className={`${iconSizes[size]} transition-all duration-300 ${animating ? "animate-pulse" : ""}`}
        fill={inWishlist ? "currentColor" : "none"}
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
      {showText && (
        <span className="text-sm font-medium">
          {inWishlist ? "Saved" : "Save"}
        </span>
      )}
    </button>
  );
};

export default WishlistButton;
