import React from "react";
import { useNavigate } from "react-router-dom";
import { useWishlist } from "../../context/WishlistContext";

const WishlistIcon = ({ className = "" }) => {
  const navigate = useNavigate();
  const { itemCount, loading } = useWishlist();

  return (
    <button
      onClick={() => navigate("/wishlist")}
      className={`relative p-2 text-gray-600 hover:text-[#0B71B9] transition-colors ${className}`}
      title="My Wishlist"
    >
      <svg
        className="w-6 h-6"
        fill="none"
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
      {itemCount > 0 && (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#0B71B9] text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
          {itemCount > 9 ? "9+" : itemCount}
        </span>
      )}
    </button>
  );
};

export default WishlistIcon;
