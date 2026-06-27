import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { selectLoggedInUser } from "../component/UserLogin/authSlice";

const WishlistContext = createContext(null);

// API Base URL for wishlist (VITE_BACKEND_URL already includes /api)
const WISHLIST_API = `${process.env.NEXT_PUBLIC_BACKEND_URL}/wishlist`;

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
};

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState({ items: [], totalEstimatedCost: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Get user from Redux to detect login/logout changes
  const user = useSelector(selectLoggedInUser);

  // Get token from localStorage
  const getToken = () => {
    try {
      const userString = localStorage.getItem("user");
      if (userString) {
        const user = JSON.parse(userString);
        return user.token;
      }
    } catch (e) {
      return null;
    }
    return null;
  };

  // Fetch wishlist from server
  const fetchWishlist = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    setLoading(true);
    try {
      const res = await axios.get(
        WISHLIST_API,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );
      if (res.data.success) {
        setWishlist(res.data.data);
      }
    } catch (err) {
      console.error("Fetch wishlist error:", err);
      setError(err.response?.data?.message || "Failed to fetch wishlist");
    } finally {
      setLoading(false);
    }
  }, []);

  // Add item to wishlist
  const addToWishlist = useCallback(async (item) => {
    const token = getToken();
    if (!token) {
      toast.error("Please login to add items to wishlist");
      return { success: false, message: "Authentication required" };
    }

    setLoading(true);
    try {
      const res = await axios.post(
        `${WISHLIST_API}/add`,
        item,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );
      if (res.data.success) {
        setWishlist(res.data.data);
        toast.success("Added to wishlist! ❤️");
        return { success: true, message: "Added to wishlist!" };
      }
      toast.error(res.data.message || "Failed to add to wishlist");
      return { success: false, message: res.data.message };
    } catch (err) {
      const message = err.response?.data?.message || "Failed to add to wishlist";
      setError(message);
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Remove item from wishlist
  const removeFromWishlist = useCallback(async (itemId) => {
    const token = getToken();
    if (!token) return { success: false, message: "Authentication required" };

    setLoading(true);
    try {
      const res = await axios.delete(
        `${WISHLIST_API}/remove/${itemId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );
      if (res.data.success) {
        setWishlist((prev) => ({
          ...prev,
          items: prev.items.filter(
            (item) => item._id !== itemId && item.itemId !== itemId
          ),
          totalEstimatedCost: res.data.totalEstimatedCost,
        }));
        toast.success("Removed from wishlist");
        return { success: true, message: "Removed from wishlist" };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      const message = err.response?.data?.message || "Failed to remove from wishlist";
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Check if item is in wishlist - check by originalItemId or itemDetails.name
  const isInWishlist = useCallback((itemType, itemId, itemName = null) => {
    return wishlist.items.some((item) => {
      if (item.itemType !== itemType) return false;
      // Check by original item ID
      if (item.originalItemId && item.originalItemId === String(itemId)) {
        return true;
      }
      // Check by item name if provided
      if (itemName && item.itemDetails?.name === itemName) {
        return true;
      }
      // Check by itemId
      if (item.itemId === itemId) {
        return true;
      }
      return false;
    });
  }, [wishlist.items]);

  // Update wishlist item
  const updateWishlistItem = useCallback(async (itemId, updates) => {
    const token = getToken();
    if (!token) return { success: false, message: "Authentication required" };

    try {
      const res = await axios.put(
        `${WISHLIST_API}/update/${itemId}`,
        updates,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );
      if (res.data.success) {
        await fetchWishlist();
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || "Failed to update" };
    }
  }, [fetchWishlist]);

  // Clear wishlist
  const clearWishlist = useCallback(async () => {
    const token = getToken();
    if (!token) return { success: false, message: "Authentication required" };

    try {
      const res = await axios.delete(
        `${WISHLIST_API}/clear`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );
      if (res.data.success) {
        setWishlist({ items: [], totalEstimatedCost: 0 });
        toast.success("Wishlist cleared");
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || "Failed to clear" };
    }
  }, []);

  // Move to checkout
  const moveToCheckout = useCallback(async (itemId, removeAfterCheckout = false) => {
    const token = getToken();
    if (!token) return { success: false, message: "Authentication required" };

    try {
      const res = await axios.post(
        `${WISHLIST_API}/checkout`,
        { itemId, removeAfterCheckout },
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );
      if (res.data.success) {
        if (removeAfterCheckout) {
          await fetchWishlist();
        }
        return { success: true, checkoutItem: res.data.checkoutItem };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || "Failed to checkout" };
    }
  }, [fetchWishlist]);

  // Load wishlist on mount and when user logs in/out
  useEffect(() => {
    const token = getToken();
    if (token && user) {
      // User is logged in, fetch wishlist
      fetchWishlist();
    } else if (!user) {
      // User logged out, clear wishlist
      setWishlist({ items: [], totalEstimatedCost: 0 });
    }
  }, [user, fetchWishlist]);

  const value = {
    wishlist,
    loading,
    error,
    itemCount: wishlist.items?.length || 0,
    totalEstimatedCost: wishlist.totalEstimatedCost || 0,
    fetchWishlist,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    updateWishlistItem,
    clearWishlist,
    moveToCheckout,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};

export default WishlistContext;
