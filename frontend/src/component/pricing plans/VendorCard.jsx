import React, { useState } from 'react';
import { FiStar, FiMapPin, FiCheck, FiImage, FiCoffee, FiDroplet, FiCamera, FiMusic, FiPackage, FiInfo, FiHeart, FiClock } from 'react-icons/fi';
import { FaCheckCircle } from 'react-icons/fa';

export default function VendorCard({ 
  vendor, 
  serviceType, 
  isSelected, 
  onSelect, 
  onViewGallery,
  vendorLocationData
}) {
  const [isHovered, setIsHovered] = useState(false);
  
  // Get vendor location data
  const locationsServed = vendorLocationData?.locations_served || [];
  const primaryLocation = vendorLocationData?.primary_location || vendor.location;
  
  // Format price display
  const displayPrice = vendor.priceType === 'per_plate' 
    ? `₹${vendor.price}/plate (₹${(vendor.price * 100).toLocaleString()} for 100 guests)`
    : `₹${vendor.price.toLocaleString()}`;
  
  // Service type icon
  const getServiceIcon = () => {
    switch(serviceType) {
      case 'catering': return <FiCoffee className="w-6 h-6 text-orange-500" />;
      case 'decor': return <FiDroplet className="w-6 h-6 text-pink-500" />;
      case 'photography': return <FiCamera className="w-6 h-6 text-blue-500" />;
      case 'entertainment': return <FiMusic className="w-6 h-6 text-purple-500" />;
      default: return <FiPackage className="w-6 h-6 text-green-500" />;
    }
  };
  
  // Get service color
  const getServiceColor = () => {
    switch(serviceType) {
      case 'catering': return 'orange';
      case 'decor': return 'pink';
      case 'photography': return 'blue';
      case 'entertainment': return 'purple';
      default: return 'green';
    }
  };
  
  const serviceColor = getServiceColor();
  
  return (
    <div
      className={`relative border-2 rounded-xl overflow-hidden transition-all duration-300 ${isHovered ? 'scale-105' : ''} ${isSelected ? `border-${serviceColor}-500 bg-${serviceColor}-50 shadow-lg` : 'border-gray-200 hover:border-gray-300 hover:shadow-md'}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onSelect(vendor.id)}
    >
      {/* Vendor Image with Overlay */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
        {vendor.images && vendor.images.length > 0 && (
          <img 
            src={vendor.images[0]} 
            alt={vendor.name} 
            className="w-full h-full object-cover transition-transform duration-500 ease-in-out"
            style={{ transform: isHovered ? 'scale(1.1)' : 'scale(1)' }}
          />
        )}
        
        {/* Overlay with gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-60"></div>
        
        {/* Verified Badge */}
        {(vendor.verified || vendor.status === 'approved') && (
          <div className="absolute top-3 right-3 bg-gradient-to-r from-green-500 to-emerald-500 px-3 py-1.5 rounded-full shadow-xl flex items-center gap-1.5 z-10 backdrop-blur-sm border border-white/20">
            <FaCheckCircle className="text-white text-xs" />
            <span className="text-xs font-bold text-white">Verified</span>
          </div>
        )}
        
        {/* Service icon badge */}
        <div className="absolute top-3 left-3 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg z-10">
          {getServiceIcon()}
        </div>
        
        {/* Selection indicator */}
        {isSelected && !(vendor.verified || vendor.status === 'approved') && (
          <div className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg z-10">
            <FiCheck className={`w-5 h-5 text-${serviceColor}-500`} />
          </div>
        )}
        
        {/* Gallery button */}
        {vendor.images && vendor.images.length > 0 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewGallery(vendor);
            }}
            className="absolute bottom-3 right-3 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-lg p-2 shadow-md transition-all duration-200 hover:scale-110 z-10"
            title="View Gallery"
          >
            <FiImage className="w-4 h-4 text-gray-600" />
            <span className="absolute -top-1 -right-1 bg-gray-800 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
              {vendor.images.length}
            </span>
          </button>
        )}
        
        {/* Vendor name overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-3 text-white z-10">
          <h3 className="font-bold text-lg">{vendor.name}</h3>
        </div>
      </div>

      {/* Vendor Info */}
      <div className="p-4 space-y-3">
        {/* Description */}
        <p className="text-sm text-gray-600">{vendor.description}</p>
        
        {/* Rating and Reviews */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-yellow-100 px-2 py-1 rounded-full">
            <FiStar className="w-3 h-3 text-yellow-500 fill-current" />
            <span className="text-xs font-medium text-gray-900">{vendor.rating}</span>
          </div>
          <span className="text-xs text-gray-500">({vendor.reviews} reviews)</span>
        </div>

        {/* Price */}
        <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium bg-${serviceColor}-100 text-${serviceColor}-800`}>
          {displayPrice}
        </div>

        {/* Location */}
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <FiMapPin className="w-3 h-3 flex-shrink-0" />
          <span>{primaryLocation}</span>
          {locationsServed.length > 1 && (
            <span className="text-xs text-blue-600 ml-1">
              +{locationsServed.length - 1} more areas
            </span>
          )}
        </div>
        
        {/* Quick info badges */}
        <div className="flex flex-wrap gap-2 pt-2">
          {vendor.features && vendor.features.map((feature, index) => (
            <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
              <FiInfo className="w-3 h-3 mr-1" />
              {feature}
            </span>
          ))}
          
          {vendor.availability && (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
              <FiClock className="w-3 h-3 mr-1" />
              Available
            </span>
          )}
        </div>
      </div>
      
      {/* Action buttons */}
      <div className="px-4 pb-4 flex justify-between">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            // Handle wishlist action
          }}
          className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
        >
          <FiHeart className="w-4 h-4 text-gray-500" />
        </button>
        
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onSelect(vendor.id);
          }}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${isSelected ? `bg-${serviceColor}-100 text-${serviceColor}-700` : `bg-${serviceColor}-500 text-white hover:bg-${serviceColor}-600`}`}
        >
          {isSelected ? 'Selected' : 'Select'}
        </button>
      </div>
    </div>
  );
}