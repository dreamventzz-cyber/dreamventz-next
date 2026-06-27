// Utility functions for handling vendor images

/**
 * Get the primary image URL for a vendor
 * @param {Object} vendor - Vendor object
 * @returns {string} Image URL or fallback
 */
export const getVendorImageUrl = (vendor) => {
  if (!vendor) return "https://via.placeholder.com/400x300?text=No+Image";
  
  const imageUrl = vendor.CoverImage || vendor.photos?.[0];
  
  if (!imageUrl) return "https://via.placeholder.com/400x300?text=No+Image";
  
  // If it's already a full URL, return as is
  if (imageUrl.startsWith('http')) {
    return imageUrl;
  }
  
  // If it's a relative path starting with /public/, remove the /public/ prefix
  if (imageUrl.startsWith('/public/')) {
    const finalUrl = imageUrl.replace('/public/', '/');
    console.log('Image URL (public):', finalUrl);
    return finalUrl;
  }
  
  // If it's just a filename, serve from client public directory
  const finalUrl = `/${imageUrl}`;
  console.log('Image URL (filename):', finalUrl, 'Original:', imageUrl);
  return finalUrl;
};

/**
 * Get a specific photo from vendor's photo array
 * @param {Object} vendor - Vendor object
 * @param {number} index - Photo index
 * @returns {string} Photo URL or fallback
 */
export const getVendorPhotoUrl = (vendor, index = 0) => {
  if (!vendor) return "https://via.placeholder.com/400x300?text=No+Image";
  
  const imageUrl = vendor.photos?.[index] || vendor.CoverImage;
  
  if (!imageUrl) return "https://via.placeholder.com/400x300?text=No+Image";
  
  // If it's already a full URL, return as is
  if (imageUrl.startsWith('http')) {
    return imageUrl;
  }
  
  // If it's a relative path starting with /public/, remove the /public/ prefix
  if (imageUrl.startsWith('/public/')) {
    return imageUrl.replace('/public/', '/');
  }
  
  // If it's just a filename, serve from client public directory
  return `/${imageUrl}`;
};

/**
 * Get all photos for a vendor
 * @param {Object} vendor - Vendor object
 * @returns {Array} Array of photo URLs
 */
export const getVendorAllPhotos = (vendor) => {
  if (!vendor) return [];
  
  const photos = [];
  
  // Add cover image if it exists and is different from first photo
  if (vendor.CoverImage && vendor.CoverImage !== vendor.photos?.[0]) {
    photos.push(getVendorImageUrl(vendor));
  }
  
  // Add all photos
  if (vendor.photos && vendor.photos.length > 0) {
    photos.push(...vendor.photos.map(photo => getVendorPhotoUrl(vendor, vendor.photos.indexOf(photo))));
  }
  
  return photos.length > 0 ? photos : ["https://via.placeholder.com/400x300?text=No+Image"];
};

/**
 * Get a fallback image URL based on vendor type/category
 * @param {string} vendorType - Vendor type or category
 * @returns {string} Fallback image URL
 */
export const getVendorTypeFallbackImage = (vendorType) => {
  const fallbackImages = {
    photographer: "https://via.placeholder.com/400x300?text=Photographer",
    makeup: "https://via.placeholder.com/400x300?text=Makeup+Artist",
    mehndi: "https://via.placeholder.com/400x300?text=Mehndi+Artist",
    caterers: "https://via.placeholder.com/400x300?text=Caterers",
    dj: "https://via.placeholder.com/400x300?text=DJ+%26+Bands",
    decorators: "https://via.placeholder.com/400x300?text=Decorators",
    artists: "https://via.placeholder.com/400x300?text=Artists",
    invite: "https://via.placeholder.com/400x300?text=Invites+%26+Gifts"
  };
  
  const normalizedType = vendorType?.toLowerCase();
  return fallbackImages[normalizedType] || "https://via.placeholder.com/400x300?text=Vendor";
};

/**
 * Validate if a URL is a valid image URL
 * @param {string} url - URL to validate
 * @returns {boolean} True if valid image URL
 */
export const isValidImageUrl = (url) => {
  if (!url) return false;
  
  try {
    const urlObj = new URL(url);
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
    const hasImageExtension = imageExtensions.some(ext => 
      urlObj.pathname.toLowerCase().includes(ext)
    );
    
    return hasImageExtension || urlObj.hostname.includes('placeholder.com');
  } catch {
    return false;
  }
};

/**
 * Get optimized image URL for different sizes
 * @param {string} originalUrl - Original image URL
 * @param {string} size - Size variant (thumb, small, medium, large)
 * @returns {string} Optimized image URL
 */
export const getOptimizedImageUrl = (originalUrl, size = 'medium') => {
  if (!originalUrl || !isValidImageUrl(originalUrl)) {
    return "https://via.placeholder.com/400x300?text=No+Image";
  }
  
  // If it's a placeholder URL, return as is
  if (originalUrl.includes('placeholder.com')) {
    return originalUrl;
  }
  
  // For Cloudinary URLs, you can add transformation parameters
  if (originalUrl.includes('cloudinary.com')) {
    const sizes = {
      thumb: 'w_150,h_150,c_fill',
      small: 'w_300,h_200,c_fill',
      medium: 'w_600,h_400,c_fill',
      large: 'w_1200,h_800,c_fill'
    };
    
    const transformation = sizes[size] || sizes.medium;
    return originalUrl.replace('/upload/', `/upload/${transformation}/`);
  }
  
  // For other URLs, return as is
  return originalUrl;
}; 