import React, { useState } from 'react';

const FallbackSymbol = ({ className = "", alt = "Image not available" }) => (
  <div
    className={`flex items-center justify-center bg-gray-100 text-gray-400 ${className}`}
    style={{ width: '100%', height: '100%' }}
    aria-label={alt}
  >
    {/* Simple SVG photo icon */}
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="8" fill="#f3f4f6"/>
      <path d="M14 34L22 26L28 32L34 26L40 34" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="18" cy="20" r="2" fill="#9ca3af"/>
    </svg>
  </div>
);

const ImageWithFallback = ({ 
  src, 
  alt, 
  fallbackSrc = "https://via.placeholder.com/400x300?text=Image+Not+Available",
  className = "", 
  loading = "lazy",
  ...props 
}) => {
  const [imgSrc, setImgSrc] = useState(src);
  const [hasError, setHasError] = useState(false);
  const [fallbackError, setFallbackError] = useState(false);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      setImgSrc(fallbackSrc);
    } else {
      setFallbackError(true);
    }
  };

  if (fallbackError) {
    return <FallbackSymbol className={className} alt={alt} />;
  }

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      loading={loading}
      onError={handleError}
      {...props}
    />
  );
};

export default ImageWithFallback; 