import React, { useState } from "react";
import { useWishlist } from "../context/WishlistContext";
import { useNavigate } from "react-router-dom";

const WishlistPage = () => {
  const navigate = useNavigate();
  const {
    wishlist,
    loading,
    removeFromWishlist,
    updateWishlistItem,
    clearWishlist,
    moveToCheckout,
    totalEstimatedCost,
  } = useWishlist();

  const [selectedItems, setSelectedItems] = useState([]);
  const [editingNotes, setEditingNotes] = useState(null);
  const [noteText, setNoteText] = useState("");
  const [notification, setNotification] = useState({ show: false, message: "", type: "" });

  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: "", type: "" }), 3000);
  };

  const handleRemove = async (itemId) => {
    const result = await removeFromWishlist(itemId);
    if (result.success) {
      showNotification("Item removed from wishlist", "success");
    } else {
      showNotification(result.message, "error");
    }
  };

  const handleUpdateNotes = async (itemId) => {
    const result = await updateWishlistItem(itemId, { notes: noteText });
    if (result.success) {
      showNotification("Notes updated", "success");
      setEditingNotes(null);
      setNoteText("");
    }
  };

  const handlePriorityChange = async (itemId, priority) => {
    await updateWishlistItem(itemId, { priority });
  };

  const handleClearAll = async () => {
    if (window.confirm("Are you sure you want to clear your entire wishlist?")) {
      const result = await clearWishlist();
      if (result.success) {
        showNotification("Wishlist cleared", "success");
      }
    }
  };

  const handleCheckout = async (item) => {
    // Navigate to appropriate checkout based on item type
    if (item.itemType === "venue") {
      navigate(`/${item.itemId}?action=book`);
    } else if (item.itemType === "vendor") {
      navigate(`/vendor/${item.itemId}?action=book`);
    } else if (item.itemType === "package") {
      navigate(`/packages/${item.itemId}?action=book`);
    } else if (item.itemType === "customPackage") {
      // For custom packages, store the config and navigate
      sessionStorage.setItem("checkoutCustomPackage", JSON.stringify(item.customPackageConfig));
      navigate("/custom-package/checkout");
    }
  };

  const handleSelectItem = (itemId) => {
    setSelectedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleBulkCheckout = () => {
    if (selectedItems.length === 0) {
      showNotification("Please select items to checkout", "error");
      return;
    }
    // Store selected items for bulk checkout
    const selectedWishlistItems = wishlist.items.filter((item) =>
      selectedItems.includes(item._id)
    );
    sessionStorage.setItem("bulkCheckoutItems", JSON.stringify(selectedWishlistItems));
    navigate("/checkout/bulk");
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-700 border-red-300";
      case "medium":
        return "bg-yellow-100 text-yellow-700 border-yellow-300";
      case "low":
        return "bg-green-100 text-green-700 border-green-300";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  const getItemTypeIcon = (type) => {
    switch (type) {
      case "venue":
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        );
      case "vendor":
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        );
      case "package":
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        );
      case "customPackage":
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
          </svg>
        );
      default:
        return null;
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50/50 to-blue-50">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#0B71B9]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-blue-50 py-8 px-4">
      {/* Notification */}
      {notification.show && (
        <div
          className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg transform transition-all duration-300 ${
            notification.type === "success"
              ? "bg-green-500 text-white"
              : "bg-red-500 text-white"
          }`}
        >
          {notification.message}
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-[#0B71B9] to-[#001B44] bg-clip-text text-transparent">
                My Wishlist
              </h1>
              <p className="text-gray-500 mt-1">
                {wishlist.items?.length || 0} items saved for later
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-gray-500">Estimated Total</p>
                <p className="text-2xl font-bold text-[#0B71B9]">
                  {formatPrice(totalEstimatedCost)}
                </p>
              </div>
              {wishlist.items?.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Clear All
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Empty State */}
        {(!wishlist.items || wishlist.items.length === 0) && (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="w-24 h-24 mx-auto mb-6 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-[#0B71B9]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">Your wishlist is empty</h2>
            <p className="text-gray-500 mb-6">
              Start adding venues, vendors, and packages you love!
            </p>
            <button
              onClick={() => navigate("/venues")}
              className="px-6 py-3 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white rounded-lg font-medium hover:shadow-lg transition-all"
            >
              Explore Services
            </button>
          </div>
        )}

        {/* Wishlist Items */}
        {wishlist.items?.length > 0 && (
          <>
            {/* Bulk Actions */}
            {selectedItems.length > 0 && (
              <div className="bg-blue-50/50 border border-blue-200 rounded-xl p-4 mb-4 flex justify-between items-center">
                <span className="text-[#0B71B9] font-medium">
                  {selectedItems.length} item(s) selected
                </span>
                <button
                  onClick={handleBulkCheckout}
                  className="px-4 py-2 bg-[#0B71B9] text-white rounded-lg hover:bg-[#001B44] transition-colors"
                >
                  Checkout Selected
                </button>
              </div>
            )}

            <div className="grid gap-4">
              {wishlist.items.map((item) => (
                <div
                  key={item._id}
                  className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden"
                >
                  <div className="flex flex-col md:flex-row">
                    {/* Checkbox */}
                    <div className="flex items-center p-4 md:pl-6">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item._id)}
                        onChange={() => handleSelectItem(item._id)}
                        className="w-5 h-5 text-[#0B71B9] rounded focus:ring-[#0B71B9]"
                      />
                    </div>

                    {/* Image */}
                    <div className="w-full md:w-48 h-48 md:h-auto flex-shrink-0">
                      <img
                        src={item.itemDetails?.image || "https://placehold.co/400x300?text=No+Image"}
                        alt={item.itemDetails?.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = "https://placehold.co/400x300?text=No+Image";
                        }}
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-6">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex-1">
                          {/* Type Badge */}
                          <div className="flex items-center gap-2 mb-2">
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                              {getItemTypeIcon(item.itemType)}
                              {item.itemType === "customPackage" ? "Custom Package" : item.itemType.charAt(0).toUpperCase() + item.itemType.slice(1)}
                            </span>
                            <select
                              value={item.priority}
                              onChange={(e) => handlePriorityChange(item._id, e.target.value)}
                              className={`text-xs font-medium px-2 py-1 rounded-full border ${getPriorityColor(item.priority)} cursor-pointer`}
                            >
                              <option value="high">High Priority</option>
                              <option value="medium">Medium Priority</option>
                              <option value="low">Low Priority</option>
                            </select>
                          </div>

                          {/* Name */}
                          <h3 className="text-xl font-semibold text-gray-800 mb-1">
                            {item.itemDetails?.name}
                          </h3>

                          {/* Category & Location */}
                          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 mb-2">
                            {item.itemDetails?.category && (
                              <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                </svg>
                                {item.itemDetails.category}
                              </span>
                            )}
                            {item.itemDetails?.location && (
                              <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                {item.itemDetails.location}
                              </span>
                            )}
                          </div>

                          {/* Description */}
                          {item.itemDetails?.description && (
                            <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                              {item.itemDetails.description}
                            </p>
                          )}

                          {/* Custom Package Details */}
                          {item.itemType === "customPackage" && item.customPackageConfig && (
                            <div className="bg-gray-50 rounded-lg p-3 mb-3">
                              <p className="text-sm text-gray-600">
                                <strong>Venues:</strong> {item.customPackageConfig.venues?.length || 0} |
                                <strong className="ml-2">Vendors:</strong> {item.customPackageConfig.vendors?.length || 0}
                                {item.customPackageConfig.guestCount && (
                                  <span className="ml-2">| <strong>Guests:</strong> {item.customPackageConfig.guestCount}</span>
                                )}
                              </p>
                            </div>
                          )}

                          {/* Notes */}
                          {editingNotes === item._id ? (
                            <div className="flex gap-2 mt-2">
                              <input
                                type="text"
                                value={noteText}
                                onChange={(e) => setNoteText(e.target.value)}
                                placeholder="Add a note..."
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#0B71B9] focus:border-[#0B71B9]"
                              />
                              <button
                                onClick={() => handleUpdateNotes(item._id)}
                                className="px-3 py-2 bg-[#0B71B9] text-white rounded-lg text-sm"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => {
                                  setEditingNotes(null);
                                  setNoteText("");
                                }}
                                className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 mt-2">
                              {item.notes ? (
                                <p className="text-sm text-gray-500 italic">
                                  📝 {item.notes}
                                </p>
                              ) : null}
                              <button
                                onClick={() => {
                                  setEditingNotes(item._id);
                                  setNoteText(item.notes || "");
                                }}
                                className="text-sm text-[#0B71B9] hover:text-[#0B71B9]"
                              >
                                {item.notes ? "Edit note" : "Add note"}
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Price & Actions */}
                        <div className="flex flex-col items-end gap-3">
                          <p className="text-2xl font-bold text-[#0B71B9]">
                            {formatPrice(
                              item.itemType === "customPackage"
                                ? item.customPackageConfig?.totalPrice || 0
                                : item.itemDetails?.price || 0
                            )}
                          </p>
                          <p className="text-xs text-gray-400">
                            Added {new Date(item.addedAt).toLocaleDateString()}
                          </p>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleCheckout(item)}
                              className="px-4 py-2 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white rounded-lg font-medium hover:shadow-lg transition-all flex items-center gap-2"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                              </svg>
                              Enquire Now
                            </button>
                            <button
                              onClick={() => handleRemove(item._id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Remove from wishlist"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default WishlistPage;
