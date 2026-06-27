import { useCallback, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { selectLoggedInUser } from '../component/UserLogin/authSlice';

const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

/**
 * Hook to track user activity
 * @returns {Object} - { trackActivity, trackPageView }
 */
export const useActivityTracker = () => {
  const user = useSelector(selectLoggedInUser);

  const getAuthHeaders = useCallback(() => {
    let token = user?.token;
    if (!token) {
      const userString = localStorage.getItem('user');
      if (userString) {
        try {
          const userObj = JSON.parse(userString);
          token = userObj.token;
        } catch (e) {
          token = null;
        }
      }
    }
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [user]);

  /**
   * Track a general activity
   * @param {string} action - Action type (page_view, venue_view, etc.)
   * @param {string} page - Page path
   * @param {Object} details - Additional details
   */
  const trackActivity = useCallback(async (action, page = window.location.pathname, details = {}) => {
    if (!user?._id && !user?.id) return;

    try {
      await axios.post(
        `${API_URL}/activity/log`,
        { action, page, details },
        { 
          headers: getAuthHeaders(),
          withCredentials: true 
        }
      );
    } catch (error) {
      // Silent fail - don't interrupt user experience
      console.debug('Activity tracking failed:', error.message);
    }
  }, [user, getAuthHeaders]);

  /**
   * Track a page view
   * @param {string} pageName - Friendly name of the page
   */
  const trackPageView = useCallback((pageName) => {
    trackActivity('page_view', window.location.pathname, { itemName: pageName });
  }, [trackActivity]);

  /**
   * Track venue view
   * @param {string} venueId - Venue ID
   * @param {string} venueName - Venue name
   */
  const trackVenueView = useCallback((venueId, venueName) => {
    trackActivity('venue_view', window.location.pathname, {
      itemId: venueId,
      itemName: venueName,
      itemType: 'venue'
    });
  }, [trackActivity]);

  /**
   * Track vendor view
   * @param {string} vendorId - Vendor ID
   * @param {string} vendorName - Vendor name
   */
  const trackVendorView = useCallback((vendorId, vendorName) => {
    trackActivity('vendor_view', window.location.pathname, {
      itemId: vendorId,
      itemName: vendorName,
      itemType: 'vendor'
    });
  }, [trackActivity]);

  /**
   * Track package view
   * @param {string} packageId - Package ID
   * @param {string} packageName - Package name
   */
  const trackPackageView = useCallback((packageId, packageName) => {
    trackActivity('package_view', window.location.pathname, {
      itemId: packageId,
      itemName: packageName,
      itemType: 'package'
    });
  }, [trackActivity]);

  /**
   * Track search
   * @param {string} query - Search query
   */
  const trackSearch = useCallback((query) => {
    trackActivity('search', window.location.pathname, {
      searchQuery: query
    });
  }, [trackActivity]);

  return {
    trackActivity,
    trackPageView,
    trackVenueView,
    trackVendorView,
    trackPackageView,
    trackSearch
  };
};

/**
 * Hook to fetch user activities
 * @returns {Object} - { activities, loading, error, fetchActivities, fetchSummary }
 */
export const useUserActivities = () => {
  const user = useSelector(selectLoggedInUser);

  const getAuthHeaders = useCallback(() => {
    let token = user?.token;
    if (!token) {
      const userString = localStorage.getItem('user');
      if (userString) {
        try {
          const userObj = JSON.parse(userString);
          token = userObj.token;
        } catch (e) {
          token = null;
        }
      }
    }
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [user]);

  const fetchActivities = useCallback(async (page = 1, limit = 20) => {
    try {
      const response = await axios.get(
        `${API_URL}/activity/my`,
        {
          params: { page, limit },
          headers: getAuthHeaders(),
          withCredentials: true
        }
      );
      return response.data;
    } catch (error) {
      console.error('Failed to fetch activities:', error);
      throw error;
    }
  }, [getAuthHeaders]);

  const fetchSummary = useCallback(async () => {
    try {
      const response = await axios.get(
        `${API_URL}/activity/summary`,
        {
          headers: getAuthHeaders(),
          withCredentials: true
        }
      );
      return response.data;
    } catch (error) {
      console.error('Failed to fetch activity summary:', error);
      throw error;
    }
  }, [getAuthHeaders]);

  return {
    fetchActivities,
    fetchSummary
  };
};

export default useActivityTracker;
