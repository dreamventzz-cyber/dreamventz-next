import { useState, useEffect, useRef } from 'react';
import { FiDollarSign, FiChevronDown, FiChevronUp, FiStar, FiGift, FiHome, FiCamera, FiMusic, FiCoffee, FiDroplet, FiPlus, FiCalendar, FiInfo, FiCheck, FiFileText, FiUsers } from 'react-icons/fi';

export default function PriceSummary({ form, calculateTotal, CONFIG, showPriceSummary, setShowPriceSummary, isMobile, VENDOR_DATA }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [lastChanged, setLastChanged] = useState(null); // { category: 'catering', direction: 'add' | 'remove' }
  const [totalAnim, setTotalAnim] = useState(false);
  const prevTotal = useRef(0);
  const { subtotal, serviceFee, total, breakdown = {}, taxes = 0, peakDateSurcharge = 0, minimumSpend = 0, coordinationCharge = 0, themeDiscount = 0 } = calculateTotal();
  const hasSelections = form.eventType || form.needsVenue || 
    (form.selectedServices && (
      form.selectedServices.catering?.type ||
      form.selectedServices.decor?.theme ||
      form.selectedServices.photography?.package ||
      (form.selectedServices.entertainment?.ids && form.selectedServices.entertainment.ids.length > 0) ||
      (form.selectedServices.other?.ids && form.selectedServices.other.ids.length > 0)
    ));

  // Detect total change for animation
  useEffect(() => {
    if (prevTotal.current !== 0 && prevTotal.current !== total) {
      setTotalAnim(true);
      setTimeout(() => setTotalAnim(false), 600);
    }
    prevTotal.current = total;
  }, [total]);

  // Helper to trigger row highlight
  const triggerRowAnim = (category, direction) => {
    setLastChanged({ category, direction });
    setTimeout(() => setLastChanged(null), 700);
  };

  // Watch for vendor selection changes
  useEffect(() => {
    // You can expand this logic for more granular detection
    // Catering
    if (form.selectedServices.catering.type) {
      triggerRowAnim('catering', 'add');
    }
    // Decor
    if (form.selectedServices.decor.theme) {
      triggerRowAnim('decor', 'add');
    }
    // Photography
    if (form.selectedServices.photography.package) {
      triggerRowAnim('photography', 'add');
    }
    // Entertainment
    if (form.selectedServices.entertainment.ids.length > 0) {
      triggerRowAnim('entertainment', 'add');
    }
    // Other
    if (form.selectedServices.other.ids.length > 0) {
      triggerRowAnim('other', 'add');
    }
    // eslint-disable-next-line
  }, [
    form.selectedServices.catering.type,
    form.selectedServices.decor.theme,
    form.selectedServices.photography.package,
    form.selectedServices.entertainment.ids.length,
    form.selectedServices.other.ids.length
  ]);

  // Discount logic: expects vendor object to have price and discountedPrice
  const getVendorDiscount = (vendor) => {
    if (vendor && vendor.discountedPrice && vendor.discountedPrice < vendor.price) {
      const percent = Math.round(100 * (vendor.price - vendor.discountedPrice) / vendor.price);
      return { percent, original: vendor.price, discounted: vendor.discountedPrice };
    }
    return null;
  };

  const getEventTypeName = (eventTypeId) => {
    const eventType = CONFIG.eventTypes.find(e => e.id === eventTypeId);
    return eventType ? eventType.name : eventTypeId;
  };

  const getVenueTypeName = (venueTypeId) => {
    const venueType = CONFIG.venueTypes.find(v => v.id === venueTypeId);
    return venueType ? venueType.name : venueTypeId;
  };

  const getServiceName = (serviceType, serviceId) => {
    switch (serviceType) {
      case 'catering':
        return CONFIG.cateringOptions.find(c => c.id === serviceId)?.name || serviceId;
      case 'decor':
        return CONFIG.decorThemes.find(d => d.id === serviceId)?.name || serviceId;
      case 'photography':
        return CONFIG.photographyPackages.find(p => p.id === serviceId)?.name || serviceId;
      case 'entertainment':
        return CONFIG.entertainmentOptions.find(e => e.id === serviceId)?.name || serviceId;
      case 'other':
        return CONFIG.otherServices.find(o => o.id === serviceId)?.name || serviceId;
      default:
        return serviceId;
    }
  };

  const getServicePrice = (serviceType, serviceId) => {
    switch (serviceType) {
      case 'catering':
        const cateringType = CONFIG.cateringOptions.find(c => c.id === serviceId);
        if (cateringType && form.selectedServices.catering.package) {
          return cateringType.pricePerPlate[form.selectedServices.catering.package] * form.guests;
        }
        return 0;
      case 'decor':
        return CONFIG.decorThemes.find(d => d.id === serviceId)?.basePrice || 0;
      case 'photography':
        return CONFIG.photographyPackages.find(p => p.id === serviceId)?.price || 0;
      case 'entertainment':
        return CONFIG.entertainmentOptions.find(e => e.id === serviceId)?.price || 0;
      case 'other':
        return CONFIG.otherServices.find(o => o.id === serviceId)?.price || 0;
      default:
        return 0;
    }
  };

  const getServiceIcon = (serviceType) => {
    switch (serviceType) {
      case 'venue': return <FiHome className="w-4 h-4" />;
      case 'catering': return <FiCoffee className="w-4 h-4" />;
      case 'decor': return <FiDroplet className="w-4 h-4" />;
      case 'photography': return <FiCamera className="w-4 h-4" />;
      case 'entertainment': return <FiMusic className="w-4 h-4" />;
      case 'other': return <FiPlus className="w-4 h-4" />;
      default: return <FiStar className="w-4 h-4" />;
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Helper to get vendor object from VENDOR_DATA (assume available globally or via prop)
  const getVendorObj = (serviceType, vendorId) => {
    if (!VENDOR_DATA) return null;
    const data = VENDOR_DATA;
    switch (serviceType) {
      case 'catering':
        for (const cat in data.catering) {
          for (const tier in data.catering[cat]) {
            const v = data.catering[cat][tier].find(v => v.id === vendorId);
            if (v) return v;
          }
        }
        break;
      case 'decor':
        for (const cat in data.decor) {
          for (const tier in data.decor[cat]) {
            const v = data.decor[cat][tier].find(v => v.id === vendorId);
            if (v) return v;
          }
        }
        break;
      case 'photography':
        for (const cat in data.photography) {
          for (const tier in data.photography[cat]) {
            const v = data.photography[cat][tier].find(v => v.id === vendorId);
            if (v) return v;
          }
        }
        break;
      case 'entertainment':
        for (const cat in data.entertainment) {
          for (const tier in data.entertainment[cat]) {
            const v = data.entertainment[cat][tier].find(v => v.id === vendorId);
            if (v) return v;
          }
        }
        break;
      case 'other':
        for (const cat in data.other) {
          for (const tier in data.other[cat]) {
            const v = data.other[cat][tier].find(v => v.id === vendorId);
            if (v) return v;
          }
        }
        break;
      default:
        return null;
    }
    return null;
  };

  if (isMobile && !showPriceSummary) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl border border-pink-200 shadow-lg overflow-hidden w-full max-w-full md:max-w-md transition-all duration-300 hover:shadow-xl">
      {/* Booking Progress Indicator */}
      <div className="sticky top-0 z-10 bg-white border-b border-pink-100 px-4 py-3">
        <div className="flex justify-between items-center">
          <div className="text-xs text-gray-500">Your Dream Event</div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-pink-500"></div>
            <div className="w-8 h-1 bg-pink-200 rounded-full"></div>
            <div className="w-2 h-2 rounded-full bg-pink-300"></div>
            <div className="w-8 h-1 bg-pink-200 rounded-full"></div>
            <div className="w-2 h-2 rounded-full bg-pink-300"></div>
            <div className="w-8 h-1 bg-pink-200 rounded-full"></div>
            <div className="w-2 h-2 rounded-full bg-pink-300"></div>
          </div>
          <div className="text-xs text-gray-500">Step 1 of 4</div>
        </div>
      </div>
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-500 to-purple-500 text-white p-4 md:p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 transform translate-x-8 -translate-y-8">
          <div className="w-full h-full bg-white opacity-10 rounded-full"></div>
        </div>
        <div className="absolute bottom-0 left-0 w-16 h-16 transform -translate-x-8 translate-y-8">
          <div className="w-full h-full bg-white opacity-10 rounded-full"></div>
        </div>
        <div className="flex items-center justify-between relative z-10">
          <div>
            <h3 className="text-lg md:text-xl font-bold">Price Summary</h3>
            <p className="text-pink-100 text-sm">Review your custom package</p>
          </div>
          {!isMobile && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            >
              {isExpanded ? <FiChevronUp className="w-5 h-5" /> : <FiChevronDown className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {/* Event Info */}
      {form.eventType && (
        <div className="p-4 md:p-6 border-b border-pink-100 bg-gradient-to-r from-pink-50 to-purple-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-pink-200 to-purple-200 rounded-full flex items-center justify-center shadow-sm">
              <FiStar className="w-5 h-5 text-pink-600" />
            </div>
            <div>
              <div className="font-semibold text-gray-900">{getEventTypeName(form.eventType)}</div>
              <div className="text-sm text-gray-600 flex items-center">
                <FiCalendar className="w-3 h-3 mr-1 text-pink-400" /> {form.date} 
                <span className="mx-2">•</span> 
                <FiUsers className="w-3 h-3 mr-1 text-pink-400" /> {form.guests} guests
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Theme Info */}
      {form.theme && (
        <div className="p-4 md:p-6 border-b border-pink-100 bg-gradient-to-r from-purple-50 to-pink-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-200 to-pink-200 rounded-full flex items-center justify-center shadow-sm">
              <FiDroplet className="w-5 h-5 text-purple-600" />
            </div>
            <div className="flex-grow">
              <div className="font-semibold text-gray-900">{form.theme.name}</div>
              <div className="text-sm text-gray-600 flex items-center">
                <div className="flex items-center">
                  <span className="text-purple-500 font-medium">Selected Theme</span>
                  {themeDiscount > 0 && (
                    <span className="ml-2 text-[10px] md:text-xs bg-green-100 text-green-700 px-1 md:px-2 py-0.5 rounded-full font-semibold">
                      10% off decor
                    </span>
                  )}
                </div>
              </div>
            </div>
            {form.theme.colors && (
              <div className="flex space-x-1">
                {form.theme.colors.map((color, index) => (
                  <div 
                    key={index}
                    className="w-4 h-4 rounded-full border border-gray-200" 
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            )}
          </div>
          
          {/* Theme Preview Image and Description */}
          {form.theme.image && (
            <div className="mt-3 rounded-lg overflow-hidden border border-purple-100 shadow-sm">
              <img 
                src={form.theme.image} 
                alt={`${form.theme.name} theme preview`} 
                className="w-full h-24 object-cover"
              />
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-2 text-xs text-center text-purple-700">
                Theme Preview
              </div>
            </div>
          )}
          
          {/* Theme Description */}
          {form.theme.description && (
            <div className="mt-2 text-xs text-gray-600 bg-white p-2 rounded-md border border-purple-100">
              <p className="italic">"{form.theme.description}"</p>
            </div>
          )}
        </div>
      )}

      {/* Price Breakdown */}
      <div className="p-3 md:p-6 space-y-4 overflow-x-hidden" id="price-summary-breakdown">
        {/* Venue */}
        {form.needsVenue && form.selectedVenue && (
          <div className="flex flex-col p-2 md:p-3 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg border border-pink-100 shadow-sm transition-all duration-300 hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-pink-200 to-purple-200 rounded-full flex items-center justify-center shadow-sm">
                  <FiHome className="w-4 h-4 text-pink-600" />
                </div>
                <div>
                  <div className="font-medium text-gray-900">
                    {(() => {
                      const selectedVenueObj = form.selectedTemplate && 
                        CONFIG.presetTemplates[form.selectedTemplate]?.venues.find(v => v.id === form.selectedVenue);
                      
                      if (selectedVenueObj) {
                        return selectedVenueObj.name || getVenueTypeName(form.venueDetails.type);
                      }
                      return form.venueDetails.type ? getVenueTypeName(form.venueDetails.type) : 'Venue';
                    })()}
                  </div>
                  <div className="flex items-center text-sm">
                    <span className="text-pink-600 mr-2">Selected Venue</span>
                    <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">Confirmed</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-gray-900 transition-all duration-300" id="venue-price">
                  {(() => {
                    const selectedVenueObj = form.selectedTemplate && 
                      CONFIG.presetTemplates[form.selectedTemplate]?.venues.find(v => v.id === form.selectedVenue);
                    
                    if (selectedVenueObj) {
                      return `₹${(selectedVenueObj.pricePerHour * 8).toLocaleString()}`;
                    }
                    return form.venueDetails.type ? "Custom Quote" : "";
                  })()}
                </div>
                <div className="text-xs text-gray-500">8 hours package</div>
              </div>
            </div>
            
            {/* Venue Pricing Breakdown */}
            <div className="mt-2 md:mt-3 pl-8 md:pl-11 space-y-1 md:space-y-2 text-xs md:text-sm">
              {/* Base Pricing - Only show if venue type is selected */}
              {form.venueDetails.type && (
                <div className="flex justify-between text-sm items-center p-1.5 rounded-md transition-colors duration-300 hover:bg-white hover:bg-opacity-50">
                  <span className="text-pink-700 font-medium">Base venue fee</span>
                  <span className="text-gray-800 font-medium" id="base-venue-fee">
                    {(() => {
                      const selectedVenueObj = form.selectedTemplate && 
                        CONFIG.presetTemplates[form.selectedTemplate]?.venues.find(v => v.id === form.selectedVenue);
                      
                      if (selectedVenueObj) {
                        return `₹${selectedVenueObj.pricePerHour.toLocaleString()} × 8 hours`;
                      }
                      return "TBD";
                    })()}
                  </span>
                </div>
              )}
              
              {/* Venue Coordination Charge - Fixed at ₹1,500 */}
              {form.includeCoordinationCharge && (
                <div className="flex justify-between text-sm items-center p-1.5 rounded-md transition-colors duration-300 hover:bg-white hover:bg-opacity-50 bg-pink-50 border border-pink-100">
                  <span className="text-pink-700 font-medium flex items-center">
                    <FiCheck className="w-3 h-3 mr-1" /> Venue coordination service
                  </span>
                  <span className="text-gray-800 font-medium" id="coordination-charge">₹1,500</span>
                </div>
              )}
              
              {/* Peak Date Surcharge - Only show if applicable */}
              {(() => {
                // Check if selected date is a peak date (weekends or holidays)
                const isPeakDate = form.date && (new Date(form.date).getDay() === 0 || new Date(form.date).getDay() === 6);
                const selectedVenueObj = form.selectedTemplate && 
                  CONFIG.presetTemplates[form.selectedTemplate]?.venues.find(v => v.id === form.selectedVenue);
                
                if (isPeakDate && selectedVenueObj) {
                  const peakSurcharge = Math.round(selectedVenueObj.pricePerHour * 8 * 0.15); // 15% surcharge for peak dates
                  return (
                    <div className="flex justify-between text-sm items-center p-1.5 rounded-md bg-pink-50 border border-pink-100">
                      <span className="text-pink-600 font-medium flex items-center">
                        <FiStar className="w-3 h-3 mr-1" /> Peak date surcharge
                      </span>
                      <span className="text-pink-600 font-medium" id="peak-surcharge">₹{peakSurcharge.toLocaleString()}</span>
                    </div>
                  );
                }
                return null;
              })()}
              
              {/* In-house Catering Information */}
              {form.inHouseCatering && (
                <div className="flex justify-between text-sm items-center p-1.5 rounded-md bg-green-50 border border-green-100">
                  <span className="text-green-600 flex items-center">
                    <FiCheck className="w-3 h-3 mr-1" /> In-house catering available
                  </span>
                  <span className="text-green-600 font-medium">Included</span>
                </div>
              )}
              
              {/* Minimum Spend Requirements - For catering-inclusive venues or when in-house catering is selected */}
              {(() => {
                const selectedVenueObj = form.selectedTemplate && 
                  CONFIG.presetTemplates[form.selectedTemplate]?.venues.find(v => v.id === form.selectedVenue);
                
                if ((selectedVenueObj && selectedVenueObj.cateringInclusive) || form.inHouseCatering) {
                  const minSpend = selectedVenueObj?.minSpend || (selectedVenueObj?.pricePerHour * 8 * 0.5) || 25000; // Default to 50% of venue cost if not specified, or 25000 as fallback
                  return (
                    <div className="flex justify-between text-sm items-center p-1.5 rounded-md bg-purple-50 border border-purple-100">
                      <span className="text-purple-600 flex items-center">
                        <FiCoffee className="w-3 h-3 mr-1" /> Minimum catering spend
                      </span>
                      <span className="text-purple-600 font-medium" id="min-spend">₹{minSpend.toLocaleString()}</span>
                    </div>
                  );
                }
                return null;
              })()}
              
              {/* Additional Requirements - Only show if provided */}
              {form.additionalRequirements && (
                <div className="flex justify-between text-sm items-center p-1.5 rounded-md transition-colors duration-300 hover:bg-white hover:bg-opacity-50">
                  <span className="text-pink-700 flex items-center">
                    <FiFileText className="w-3 h-3 mr-1" /> Additional requirements
                  </span>
                  <span className="text-pink-700">Added</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Services */}
        {hasSelections && (
          <div className="space-y-3" id="services-container">
            {/* Catering */}
            {form.selectedServices.catering.type && (
              <div className={`flex items-center justify-between p-2 md:p-3 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg border border-pink-100 shadow-sm transition-all duration-500 hover:shadow-md ${lastChanged?.category === 'catering' ? (lastChanged.direction === 'add' ? 'ring-2 ring-green-400 bg-green-50' : 'ring-2 ring-red-400 bg-red-50') : ''}`} id="catering-service">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-pink-200 to-purple-200 rounded-full flex items-center justify-center shadow-sm">
                    {getServiceIcon('catering')}
                  </div>
                  <div className="max-w-[150px] md:max-w-none">
                    <div className="font-medium text-gray-900 text-sm md:text-base truncate">
                      {getServiceName('catering', form.selectedServices.catering.type)}
                      {form.selectedServices.catering.package && (
                        <span className="text-xs md:text-sm text-pink-600 ml-1 md:ml-2 capitalize">
                          ({form.selectedServices.catering.package})
                        </span>
                      )}
                      {/* Discount badge */}
                      {(() => {
                        const vendor = getVendorObj('catering', form.selectedVendors.catering);
                        const discount = getVendorDiscount(vendor);
                        if (discount) {
                          return (
                            <span className="ml-1 md:ml-2 text-[10px] md:text-xs bg-pink-100 text-pink-700 px-1 md:px-2 py-0.5 rounded-full font-semibold animate-pulse">
                              {discount.percent}% off
                            </span>
                          );
                        }
                        return null;
                      })()}
                    </div>
                    <div className="text-sm text-pink-600">Catering</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900 text-sm md:text-base transition-all duration-300" id="catering-price">
                    {(() => {
                      const vendor = getVendorObj('catering', form.selectedVendors.catering);
                      const discount = getVendorDiscount(vendor);
                      if (discount) {
                        return <><span className="line-through text-gray-400 mr-1 text-xs md:text-sm">₹{discount.original.toLocaleString()}</span> <span className="text-pink-700">₹{discount.discounted.toLocaleString()}</span></>;
                      }
                      return <span className="text-pink-700">₹{getServicePrice('catering', form.selectedServices.catering.type).toLocaleString()}</span>;
                    })()}
                  </div>
                </div>
              </div>
            )}

            {/* Decor - Only show if selected */}
            {form.selectedServices.decor.theme && form.selectedVendors.decor && (
              <div className={`flex items-center justify-between p-2 md:p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-100 shadow-sm transition-all duration-500 hover:shadow-md ${lastChanged?.category === 'decor' ? (lastChanged.direction === 'add' ? 'ring-2 ring-green-400 bg-green-50' : 'ring-2 ring-red-400 bg-red-50') : ''}`} id="decor-service">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-200 to-pink-200 rounded-full flex items-center justify-center shadow-sm">
                    {getServiceIcon('decor')}
                  </div>
                  <div className="max-w-[150px] md:max-w-none">
                    <div className="font-medium text-gray-900 text-sm md:text-base truncate">
                      {getServiceName('decor', form.selectedServices.decor.theme)}
                      {(() => {
                        const vendor = getVendorObj('decor', form.selectedVendors.decor);
                        const discount = getVendorDiscount(vendor);
                        if (discount) {
                          return (
                            <span className="ml-1 md:ml-2 text-[10px] md:text-xs bg-purple-100 text-purple-700 px-1 md:px-2 py-0.5 rounded-full font-semibold animate-pulse">
                              {discount.percent}% off
                            </span>
                          );
                        }
                        return null;
                      })()}
                    </div>
                    <div className="flex items-center">
                      <div className="text-sm text-purple-600 mr-2">Decor</div>
                      <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-medium">Selected</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900 text-sm md:text-base transition-all duration-300" id="decor-price">
                    {(() => {
                      const vendor = getVendorObj('decor', form.selectedVendors.decor);
                      const discount = getVendorDiscount(vendor);
                      if (discount) {
                        return <><span className="line-through text-gray-400 mr-1 text-xs md:text-sm">₹{discount.original.toLocaleString()}</span> <span className="text-purple-700">₹{discount.discounted.toLocaleString()}</span></>;
                      }
                      return <span className="text-purple-700">₹{getServicePrice('decor', form.selectedServices.decor.theme).toLocaleString()}</span>;
                    })()}
                  </div>
                </div>
              </div>
            )}

            {/* Photography - Only show if selected */}
            {form.selectedServices.photography.package && form.selectedVendors.photography && (
              <div className={`flex items-center justify-between p-2 md:p-3 bg-gradient-to-r from-pink-50 to-indigo-50 rounded-lg border border-pink-100 shadow-sm transition-all duration-500 hover:shadow-md ${lastChanged?.category === 'photography' ? (lastChanged.direction === 'add' ? 'ring-2 ring-green-400 bg-green-50' : 'ring-2 ring-red-400 bg-red-50') : ''}`} id="photography-service">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-pink-200 to-indigo-200 rounded-full flex items-center justify-center shadow-sm">
                    {getServiceIcon('photography')}
                  </div>
                  <div className="max-w-[150px] md:max-w-none">
                    <div className="font-medium text-gray-900 text-sm md:text-base truncate">
                      {getServiceName('photography', form.selectedServices.photography.package)}
                      {(() => {
                        const vendor = getVendorObj('photography', form.selectedVendors.photography);
                        const discount = getVendorDiscount(vendor);
                        if (discount) {
                          return (
                            <span className="ml-1 md:ml-2 text-[10px] md:text-xs bg-indigo-100 text-indigo-700 px-1 md:px-2 py-0.5 rounded-full font-semibold animate-pulse">
                              {discount.percent}% off
                            </span>
                          );
                        }
                        return null;
                      })()}
                    </div>
                    <div className="text-sm text-indigo-600">Photography</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900 text-sm md:text-base transition-all duration-300" id="photography-price">
                    {(() => {
                      const vendor = getVendorObj('photography', form.selectedVendors.photography);
                      const discount = getVendorDiscount(vendor);
                      if (discount) {
                        return <><span className="line-through text-gray-400 mr-1 text-xs md:text-sm">₹{discount.original.toLocaleString()}</span> <span className="text-indigo-700">₹{discount.discounted.toLocaleString()}</span></>;
                      }
                      return <span className="text-indigo-700">₹{getServicePrice('photography', form.selectedServices.photography.package).toLocaleString()}</span>;
                    })()}
                  </div>
                </div>
              </div>
            )}

            {/* Entertainment - Only show if selected */}
            {form.selectedServices.entertainment.ids.filter(id => form.selectedVendors.entertainment?.includes(id)).map((serviceId) => (
              <div key={serviceId} className={`flex items-center justify-between p-2 md:p-3 bg-gradient-to-r from-fuchsia-50 to-pink-50 rounded-lg border border-fuchsia-100 shadow-sm transition-all duration-500 hover:shadow-md ${lastChanged?.category === 'entertainment' ? (lastChanged.direction === 'add' ? 'ring-2 ring-green-400 bg-green-50' : 'ring-2 ring-red-400 bg-red-50') : ''}`}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-fuchsia-200 to-pink-200 rounded-full flex items-center justify-center shadow-sm">
                    {getServiceIcon('entertainment')}
                  </div>
                  <div className="max-w-[150px] md:max-w-none">
                    <div className="font-medium text-gray-900 text-sm md:text-base truncate">{getServiceName('entertainment', serviceId)}
                      {(() => {
                        const vendor = getVendorObj('entertainment', serviceId);
                        const discount = getVendorDiscount(vendor);
                        if (discount) {
                          return (
                            <span className="ml-1 md:ml-2 text-[10px] md:text-xs bg-fuchsia-100 text-fuchsia-700 px-1 md:px-2 py-0.5 rounded-full font-semibold animate-pulse">
                              {discount.percent}% off
                            </span>
                          );
                        }
                        return null;
                      })()}
                    </div>
                    <div className="text-sm text-fuchsia-600">Entertainment</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900 text-sm md:text-base transition-all duration-300" id="entertainment-price">
                    {(() => {
                      const vendor = getVendorObj('entertainment', serviceId);
                      const discount = getVendorDiscount(vendor);
                      if (discount) {
                        return <><span className="line-through text-gray-400 mr-1 text-xs md:text-sm">₹{discount.original.toLocaleString()}</span> <span className="text-fuchsia-700">₹{discount.discounted.toLocaleString()}</span></>;
                      }
                      return <span className="text-fuchsia-700">₹{getServicePrice('entertainment', serviceId).toLocaleString()}</span>;
                    })()}
                  </div>
                </div>
              </div>
            ))}

            {/* Other Services - Only show if selected */}
            {form.selectedServices.other.ids.filter(id => form.selectedVendors.other?.includes(id)).map((serviceId) => (
              <div key={serviceId} className={`flex items-center justify-between p-3 bg-gray-50 rounded-lg transition-all duration-500 ${lastChanged?.category === 'other' ? (lastChanged.direction === 'add' ? 'ring-2 ring-green-400 bg-green-50' : 'ring-2 ring-red-400 bg-red-50') : ''}`}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center">
                    {getServiceIcon('other')}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{getServiceName('other', serviceId)}
                      {(() => {
                        const vendor = getVendorObj('other', serviceId);
                        const discount = getVendorDiscount(vendor);
                        if (discount) {
                          return (
                            <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold animate-pulse">
                              You save {discount.percent}%
                            </span>
                          );
                        }
                        return null;
                      })()}
                    </div>
                    <div className="text-sm text-gray-600">Additional Service</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900">
                    {(() => {
                      const vendor = getVendorObj('other', serviceId);
                      const discount = getVendorDiscount(vendor);
                      if (discount) {
                        return <><span className="line-through text-gray-400 mr-1">₹{discount.original.toLocaleString()}</span> <span>₹{discount.discounted.toLocaleString()}</span></>;
                      }
                      return <>₹{getServicePrice('other', serviceId).toLocaleString()}</>;
                    })()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Detailed Price Breakdown Toggle */}
        <div className="mt-2 mb-2">
          <button 
            onClick={() => setShowBreakdown(!showBreakdown)}
            className="flex items-center justify-between w-full text-sm text-gray-600 hover:text-pink-600 transition-colors"
          >
            <span className="flex items-center">
              <FiFileText className="mr-1" /> Detailed Price Breakdown
            </span>
            {showBreakdown ? <FiChevronUp /> : <FiChevronDown />}
          </button>
        </div>
        
        {/* Detailed Price Breakdown */}
        {showBreakdown && (
          <div className="bg-gray-50 p-3 rounded-lg mb-3 text-sm">
            {breakdown.venue > 0 && (
              <div className="flex justify-between items-center py-1">
                <span className="flex items-center text-gray-600">
                  <FiHome className="mr-1 text-pink-500" /> Venue
                </span>
                <span>₹{breakdown.venue.toLocaleString()}</span>
              </div>
            )}
            
            {peakDateSurcharge > 0 && (
              <div className="flex justify-between items-center py-1">
                <span className="flex items-center text-gray-600">
                  <FiCalendar className="mr-1 text-orange-500" /> Peak Date Surcharge
                </span>
                <span>₹{peakDateSurcharge.toLocaleString()}</span>
              </div>
            )}
            
            {breakdown.catering > 0 && (
              <div className="flex justify-between items-center py-1">
                <span className="flex items-center text-gray-600">
                  <FiCoffee className="mr-1 text-pink-500" /> Catering
                </span>
                <span>₹{breakdown.catering.toLocaleString()}</span>
              </div>
            )}
            
            {breakdown.decor > 0 && (
              <div className="flex justify-between items-center py-1">
                <span className="flex items-center text-gray-600">
                  <FiDroplet className="mr-1 text-pink-500" /> Decoration
                </span>
                <span>₹{breakdown.decor.toLocaleString()}</span>
              </div>
            )}
            
            {breakdown.photography > 0 && (
              <div className="flex justify-between items-center py-1">
                <span className="flex items-center text-gray-600">
                  <FiCamera className="mr-1 text-pink-500" /> Photography
                </span>
                <span>₹{breakdown.photography.toLocaleString()}</span>
              </div>
            )}
            
            {breakdown.entertainment > 0 && (
              <div className="flex justify-between items-center py-1">
                <span className="flex items-center text-gray-600">
                  <FiMusic className="mr-1 text-pink-500" /> Entertainment
                </span>
                <span>₹{breakdown.entertainment.toLocaleString()}</span>
              </div>
            )}
            
            {breakdown.other > 0 && (
              <div className="flex justify-between items-center py-1">
                <span className="flex items-center text-gray-600">
                  <FiPlus className="mr-1 text-pink-500" /> Other Services
                </span>
                <span>₹{breakdown.other.toLocaleString()}</span>
              </div>
            )}
            
            {coordinationCharge > 0 && (
              <div className="flex justify-between items-center py-1">
                <span className="flex items-center text-gray-600">
                  <FiCalendar className="mr-1 text-pink-500" /> Coordination Fee
                </span>
                <span>₹{coordinationCharge.toLocaleString()}</span>
              </div>
            )}
            
            {breakdown.discounts > 0 && (
              <div className="flex justify-between items-center py-1 text-green-600">
                <span className="flex items-center">
                  <FiGift className="mr-1" /> Package Discount
                </span>
                <span>-₹{breakdown.discounts.toLocaleString()}</span>
              </div>
            )}
            
            {/* Theme Discount */}
            {themeDiscount > 0 && (
              <div className="flex justify-between items-center py-1 text-green-600">
                <span className="flex items-center">
                  <FiDroplet className="mr-1" /> Theme Discount (10%)
                </span>
                <span>-₹{themeDiscount.toLocaleString()}</span>
              </div>
            )}
          </div>
        )}
        
        {/* Total */}
        <div className={`border-t border-pink-200 pt-4 space-y-3 transition-all duration-500 ${totalAnim ? 'animate-pulse bg-pink-50' : ''}`}>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Base Amount:</span>
            <span>₹{(subtotal - taxes - serviceFee).toLocaleString()}</span>
          </div>
          {breakdown.discounts > 0 && (
            <div className="flex justify-between text-sm text-green-600">
              <span>Package Discount (5%):</span>
              <span>-₹{breakdown.discounts.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-sm text-gray-600">
            <span>GST (18%):</span>
            <span>₹{taxes.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Service Fee (5%):</span>
            <span>₹{serviceFee.toLocaleString()}</span>
          </div>
          <div className="border-t border-pink-200 pt-3">
            <div className="flex justify-between">
              <span className="text-lg font-bold text-gray-900">Total:</span>
              <span className="text-lg font-bold text-pink-600">₹{total.toLocaleString()}</span>
            </div>
            <div className="text-sm bg-pink-50 p-2 rounded-lg mt-2 shadow-sm">
              <div className="flex justify-between">
                <span className="font-medium text-pink-800">Advance Payment (20%):</span>
                <span className="font-bold text-pink-800">₹{Math.round(total * 0.2).toLocaleString()}</span>
              </div>
            </div>
          </div>
        
          {/* Booking CTA Button */}
          <div className="mt-4">
            <button 
              className="w-full py-3 px-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center"
              onClick={() => window.location.href = '/checkout'}
            >
              <FiCheck className="mr-2" /> Proceed to Secure Booking
            </button>
            <p className="text-xs text-center mt-2 text-gray-500">Your selections will be saved for 24 hours</p>
          </div>
        </div>
      </div>

      {/* Mobile Close Button */}
      {isMobile && (
        <div className="mt-6 px-4 pb-4">
          <div className="flex flex-col space-y-3">
            <button
              onClick={() => setShowPriceSummary(false)}
              className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-lg font-medium shadow-md transition-transform active:scale-98 flex items-center justify-center"
            >
              <FiChevronRight className="mr-2" /> Continue to Step 2: Vendor Selection
            </button>
            
            <div className="flex justify-between text-xs text-gray-500">
              <span className="flex items-center">
                <FiCheck className="w-3 h-3 mr-1 text-green-500" /> Venues Selected
              </span>
              <span className="flex items-center">
                <FiCheck className="w-3 h-3 mr-1 text-green-500" /> Coordination Fee: ₹1,500
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}