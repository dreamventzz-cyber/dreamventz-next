// Client-side API utilities with rate limiting cooperation
import axios from 'axios';

// Create axios instance with default config
const apiClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
    withCredentials: true,
  timeout: 30000, // 30 seconds timeout
});

// Request interceptor for rate limiting cooperation
apiClient.interceptors.request.use(
  (config) => {
    // Add timestamp to help with debugging
    config.metadata = { requestStartedAt: new Date().getTime() };
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle rate limiting
apiClient.interceptors.response.use(
  (response) => {
    // Log successful response time
    const requestDuration = new Date().getTime() - response.config.metadata.requestStartedAt;
    console.debug(`API Request completed in ${requestDuration}ms`);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle rate limiting errors
    if (error.response?.status === 429) {
      const retryAfter = parseInt(error.response.headers['retry-after']) || 60;
      const rateLimitType = error.response.data?.type || 'RATE_LIMIT_UNKNOWN';

      console.warn(`Rate limited: ${rateLimitType}, retry after ${retryAfter}s`);

      // Don't retry automatically for certain types
      const noRetryTypes = ['RATE_LIMIT_ADMIN', 'RATE_LIMIT_OTP', 'RATE_LIMIT_SENSITIVE'];
      if (noRetryTypes.includes(rateLimitType)) {
        return Promise.reject({
          ...error,
          isRateLimited: true,
          retryAfter,
          rateLimitType
        });
      }

      // Auto-retry for less sensitive endpoints (with exponential backoff)
      if (!originalRequest._retry && retryAfter <= 60) {
        originalRequest._retry = true;

        // Wait for the specified time before retrying
        await new Promise(resolve => setTimeout(resolve, Math.min(retryAfter * 1000, 10000)));

        return apiClient(originalRequest);
      }
    }

    return Promise.reject(error);
  }
);

// Debounce utility function
export const debounce = (func, wait, immediate) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      timeout = null;
      if (!immediate) func(...args);
    };
    const callNow = immediate && !timeout;
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    if (callNow) func(...args);
  };
};

// Throttle utility function
export const throttle = (func, limit) => {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Debounced search function to reduce server load
export const debouncedSearch = debounce(async (query, callback, errorCallback) => {
  try {
    if (!query || query.length < 2) return;

    const response = await apiClient.get(`/vendorList/search?query=${encodeURIComponent(query)}`);
    if (callback) callback(response.data);
  } catch (error) {
    console.error('Search error:', error);
    if (error.response?.status === 429) {
      // Handle rate limiting gracefully
      if (errorCallback) errorCallback('Search rate limit exceeded. Please wait before searching again.');
    } else if (errorCallback) {
      errorCallback('Search failed. Please try again.');
    }
  }
}, 300); // 300ms debounce

// Retry with exponential backoff utility
export const apiWithRetry = async (apiCall, maxRetries = 3, baseDelay = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await apiCall();
    } catch (error) {
      if (error.response?.status === 429) {
        const retryAfter = parseInt(error.response.headers['retry-after']) || Math.pow(2, i);
        const delay = Math.min(retryAfter * 1000, baseDelay * Math.pow(2, i));

        if (i === maxRetries - 1) throw error; // Don't wait on last attempt

        console.warn(`API call failed with rate limit, retrying in ${delay}ms`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error; // Non-rate-limit errors should not retry
    }
  }
};

// Safe API call wrapper with user-friendly error handling
export const safeApiCall = async (apiCall, options = {}) => {
  const {
    showLoading = false,
    showError = true,
    customErrorMessages = {},
    onRateLimit = null
  } = options;

  try {
    if (showLoading && window.showToast) {
      window.showToast('Loading...', 'info');
    }

    const response = await apiCall();
    return { success: true, data: response.data };
  } catch (error) {
    console.error('API Error:', error);

    if (error.response?.status === 429) {
      const retryAfter = parseInt(error.response.headers['retry-after']) || 60;
      const message = customErrorMessages.rateLimit ||
        `Too many requests. Please wait ${retryAfter} seconds before trying again.`;

      if (onRateLimit) {
        onRateLimit(retryAfter, error.response.data?.type);
      } else if (showError && window.showToast) {
        window.showToast(message, 'warning');
      }

      return {
        success: false,
        error: 'RATE_LIMITED',
        retryAfter,
        rateLimitType: error.response.data?.type
      };
    }

    const errorMessage = error.response?.data?.message ||
      customErrorMessages.general ||
      'Something went wrong. Please try again.';

    if (showError && window.showToast) {
      window.showToast(errorMessage, 'error');
    }

    return {
      success: false,
      error: error.response?.data?.error || 'UNKNOWN_ERROR',
      message: errorMessage
    };
  }
};

// Specific API functions with built-in rate limiting cooperation

// Authentication APIs
export const authAPI = {
  login: async (credentials) => {
    return safeApiCall(
      () => apiClient.post('/user/login', credentials),
      {
        customErrorMessages: {
          rateLimit: 'Too many login attempts. Please wait before trying again.',
          general: 'Login failed. Please check your credentials.'
        },
        showError: true
      }
    );
  },

  register: async (userData) => {
    return safeApiCall(
      () => apiClient.post('/user/signup', userData),
      {
        customErrorMessages: {
          rateLimit: 'Registration limit reached. Please wait before creating another account.',
          general: 'Registration failed. Please try again.'
        }
      }
    );
  },

  sendOTP: async (data) => {
    return safeApiCall(
      () => apiClient.post('/user/send-otp', data),
      {
        customErrorMessages: {
          rateLimit: 'Please wait 1 minute before requesting another OTP.',
          general: 'Failed to send OTP. Please try again.'
        }
      }
    );
  }
};

// Search APIs
export const searchAPI = {
  searchVendors: async (query) => {
    return safeApiCall(
      () => apiClient.get(`/vendorList/search?query=${encodeURIComponent(query)}`),
      {
        customErrorMessages: {
          rateLimit: 'Search limit exceeded. Please slow down your searches.',
          general: 'Search failed. Please try again.'
        }
      }
    );
  },

  getVendors: async (filters = {}) => {
    const params = new URLSearchParams(filters);
    return safeApiCall(
      () => apiClient.get(`/vendorList/all?${params}`),
      {
        customErrorMessages: {
          rateLimit: 'Too many requests. Please wait before loading more data.',
        }
      }
    );
  }
};

// Payment APIs
export const paymentAPI = {
  createOrder: async (orderData) => {
    return safeApiCall(
      () => apiClient.post('/payment/create-order', orderData),
      {
        customErrorMessages: {
          rateLimit: 'Payment request limit exceeded. Please wait before creating another order.',
          general: 'Failed to create payment order. Please try again.'
        },
        showLoading: true
      }
    );
  },

  verifyPayment: async (paymentData) => {
    return safeApiCall(
      () => apiClient.post('/payment/verify', paymentData),
      {
        customErrorMessages: {
          rateLimit: 'Payment verification limit exceeded. Please wait before verifying again.',
          general: 'Payment verification failed. Please contact support.'
        },
        showLoading: true
      }
    );
  }
};

export default apiClient;