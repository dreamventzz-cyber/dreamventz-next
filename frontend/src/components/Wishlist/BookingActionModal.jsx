import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useWishlist } from "../../context/WishlistContext";

const BookingActionModal = ({
  isOpen,
  onClose,
  itemType,
  itemId,
  itemDetails,
  customPackageConfig,
  onProceedToPayment,
}) => {
  const navigate = useNavigate();
  const { addToWishlist, loading } = useWishlist();
  const [actionLoading, setActionLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  if (!isOpen) return null;

  const handleAddToWishlist = async () => {
    setActionLoading(true);
    
    const result = await addToWishlist({
      itemType,
      itemId,
      itemDetails,
      customPackageConfig,
    });

    setActionLoading(false);

    if (result.success) {
      setSuccessMessage("Added to wishlist! 💖");
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose();
      }, 1500);
    } else {
      alert(result.message);
    }
  };

  const handleProceedToPayment = () => {
    if (onProceedToPayment) {
      onProceedToPayment();
    }
    onClose();
  };

  const handleViewWishlist = () => {
    onClose();
    navigate("/wishlist");
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getPrice = () => {
    if (itemType === "customPackage" && customPackageConfig) {
      return customPackageConfig.totalPrice || 0;
    }
    return itemDetails?.price || 0;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden transform transition-all animate-modal-enter">
        {/* Success Overlay */}
        {showSuccess && (
          <div className="absolute inset-0 bg-white z-10 flex items-center justify-center">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center animate-bounce">
                <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-xl font-semibold text-gray-800">{successMessage}</p>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-gradient-to-r from-[#0B71B9] to-[#001B44] p-6 text-white">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 hover:bg-white/20 rounded-full transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <h2 className="text-2xl font-bold mb-1">Ready to Book?</h2>
          <p className="text-white/80 text-sm">Choose how you'd like to proceed</p>
        </div>

        {/* Item Preview */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex gap-4">
            <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
              <img
                src={itemDetails?.image || "https://placehold.co/200x200?text=No+Image"}
                alt={itemDetails?.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = "https://placehold.co/200x200?text=No+Image";
                }}
              />
            </div>
            <div className="flex-1 min-w-0">
              <span className="inline-block px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-medium rounded-full mb-1">
                {itemType === "customPackage" ? "Custom Package" : itemType.charAt(0).toUpperCase() + itemType.slice(1)}
              </span>
              <h3 className="font-semibold text-gray-800 truncate">{itemDetails?.name}</h3>
              {itemDetails?.location && (
                <p className="text-sm text-gray-500 truncate">📍 {itemDetails.location}</p>
              )}
              <p className="text-lg font-bold text-[#0B71B9] mt-1">
                {formatPrice(getPrice())}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-6 space-y-3">
          {/* Proceed to Payment */}
          <button
            onClick={handleProceedToPayment}
            className="w-full py-4 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white rounded-xl font-semibold text-lg hover:shadow-lg hover:scale-[1.02] transition-all duration-200 flex items-center justify-center gap-3"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            Proceed to Payment
          </button>

          {/* Add to Wishlist */}
          <button
            onClick={handleAddToWishlist}
            disabled={actionLoading || loading}
            className="w-full py-4 bg-white border-2 border-blue-200 text-[#0B71B9] rounded-xl font-semibold text-lg hover:bg-blue-50/50 hover:border-blue-300 transition-all duration-200 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {actionLoading ? (
              <div className="w-6 h-6 border-2 border-[#0B71B9] border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            )}
            Save to Wishlist
          </button>

          {/* View Wishlist Link */}
          <button
            onClick={handleViewWishlist}
            className="w-full py-2 text-gray-500 hover:text-[#0B71B9] text-sm font-medium transition-colors"
          >
            View My Wishlist →
          </button>
        </div>

        {/* Footer Note */}
        <div className="px-6 pb-6">
          <p className="text-xs text-center text-gray-400">
            💡 Save items to your wishlist to compare and decide later
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes modal-enter {
          from {
            opacity: 0;
            transform: scale(0.9) translateY(20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .animate-modal-enter {
          animation: modal-enter 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default BookingActionModal;
