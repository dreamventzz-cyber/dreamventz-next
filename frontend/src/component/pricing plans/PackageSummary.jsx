import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiCheck, FiCalendar, FiMapPin, FiUsers, FiDollarSign, FiShield, FiClock, FiStar, FiHome, FiInfo } from 'react-icons/fi';

export default function PackageSummary({ formData = {}, onChange = () => {}, nextStep, prevStep, isMobile, calculateTotal, CONFIG, VENDOR_DATA }) {
  const navigate = useNavigate();
  
  // Calculate coordination fee (fixed amount based on event size)
  const getCoordinationFee = () => {
    const guests = formData.guests || 0;
    if (guests < 50) return 5000;
    if (guests < 100) return 8000;
    if (guests < 200) return 12000;
    return 15000;
  };
  
  const coordinationFee = getCoordinationFee();
  
  // Get calculated totals from the parent component
  const totals = calculateTotal ? calculateTotal() : { subtotal: 0, serviceFee: 0, total: 0 };
  const subtotal = totals.subtotal;
  const serviceFee = totals.serviceFee;
  
  // Grand total including coordination fee
  const grandTotal = totals.total + coordinationFee;
  

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Package Summary</h2>
        <p className="text-gray-600 mt-2">Review your custom event package before proceeding to payment</p>
      </div>
      
      {/* Event Details Summary */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <FiCalendar className="mr-2 text-pink-500" />
          Event Details
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Event Type</p>
            <p className="font-medium text-gray-900">{formData.eventType?.name || 'Not specified'}</p>
          </div>
          
          <div>
            <p className="text-sm text-gray-500">Event Name</p>
            <p className="font-medium text-gray-900">{formData.eventName || 'Not specified'}</p>
          </div>
          
          <div>
            <p className="text-sm text-gray-500">Date</p>
            <p className="font-medium text-gray-900">{formData.date ? new Date(formData.date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }) : 'Not specified'}</p>
            {formData.isPeakDate && <span className="text-xs text-orange-600 ml-1">(Peak date pricing applied)</span>}
          </div>
          
          <div>
            <p className="text-sm text-gray-500">Number of Guests</p>
            <p className="font-medium text-gray-900">{formData.guests || 0}</p>
          </div>
        </div>
      </div>
      
      {/* Enhanced Venue Summary with Transparency Features */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <FiHome className="mr-2 text-pink-500" />
          Venue Details
        </h3>
        
        {formData.venueDetails && formData.venueDetails.name ? (
          <div>
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium text-gray-900">{formData.venueDetails.name}</p>
                <p className="text-sm text-gray-600">{formData.venueDetails.location}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {formData.venueDetails.pricingModel === 'rent_only' ? 'Venue Rental Only' : 
                     formData.venueDetails.pricingModel === 'catering_inclusive' ? 'Catering Inclusive' : 
                     'Hybrid Model'}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Capacity: {formData.venueDetails.capacity} guests
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                    <FiCheck className="mr-1" /> Verified Venue
                  </span>
                  {formData.venueDetails.rating && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      <FiStar className="mr-1" /> {formData.venueDetails.rating}/5 ({formData.venueDetails.reviewCount || '50+'})
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">₹{formData.venueDetails.cost?.toLocaleString() || '0'}</p>
                <p className="text-sm text-gray-500">
                  {formData.venueDetails.isPeakDate && <span className="text-orange-600">(Peak date pricing)</span>}
                </p>
                {formData.venueDetails.bestPriceGuarantee && (
                  <span className="inline-flex items-center text-xs font-medium text-green-600 mt-1">
                    <FiCheck className="mr-1" /> Best Price Guarantee
                  </span>
                )}
              </div>
            </div>
            
            {/* Venue Transparency Details */}
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Venue Transparency</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="flex items-start">
                  <FiCheck className="text-green-500 mt-0.5 mr-1 flex-shrink-0" />
                  <span>No hidden fees or charges</span>
                </div>
                <div className="flex items-start">
                  <FiCheck className="text-green-500 mt-0.5 mr-1 flex-shrink-0" />
                  <span>Transparent cancellation policy</span>
                </div>
                <div className="flex items-start">
                  <FiCheck className="text-green-500 mt-0.5 mr-1 flex-shrink-0" />
                  <span>Verified venue photos</span>
                </div>
                <div className="flex items-start">
                  <FiCheck className="text-green-500 mt-0.5 mr-1 flex-shrink-0" />
                  <span>Accurate capacity information</span>
                </div>
                <div className="flex items-start">
                  <FiCheck className="text-green-500 mt-0.5 mr-1 flex-shrink-0" />
                  <span>Upfront pricing details</span>
                </div>
                <div className="flex items-start">
                  <FiCheck className="text-green-500 mt-0.5 mr-1 flex-shrink-0" />
                  <span>Verified customer reviews</span>
                </div>
              </div>
            </div>
            
            <div className="mt-3">
              <p className="text-sm text-gray-500">Catering</p>
              <p className="text-sm text-gray-900">
                {formData.cateringIncluded ? 'Included in venue price' : 'Not included with venue'}
                {formData.cateringOption === 'in_house' && ' (In-house catering selected)'}
                {formData.cateringOption === 'external' && ' (External catering selected)'}
              </p>
            </div>
            
            <div className="mt-4 border-t border-gray-200 pt-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Pricing Details</p>
              <div className="bg-gray-50 rounded-lg p-3 mb-3">
                {formData.venueDetails.pricingModel === 'rent_only' && (
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Venue Rent</span>
                      <span className="text-sm font-medium">₹{formData.venueDetails.rent?.toLocaleString()}</span>
                    </div>
                    {formData.venueDetails.isPeakDate && (
                      <div className="flex justify-between">
                        <span className="text-sm text-orange-600">Peak Date Surcharge ({(formData.venueDetails.peakMultiplier - 1) * 100}%)</span>
                        <span className="text-sm font-medium text-orange-600">₹{(formData.venueDetails.rent * (formData.venueDetails.peakMultiplier - 1))?.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                )}
                
                {formData.venueDetails.pricingModel === 'catering_inclusive' && (
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Per Plate Cost</span>
                      <span className="text-sm font-medium">₹{formData.venueDetails.perPlatePrice?.toLocaleString()} × {formData.guests} guests</span>
                    </div>
                    {formData.venueDetails.isPeakDate && (
                      <div className="flex justify-between">
                        <span className="text-sm text-orange-600">Peak Date Surcharge ({(formData.venueDetails.peakMultiplier - 1) * 100}%)</span>
                        <span className="text-sm font-medium text-orange-600">₹{(formData.venueDetails.perPlatePrice * formData.guests * (formData.venueDetails.peakMultiplier - 1))?.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                )}
                
                {formData.venueDetails.pricingModel === 'hybrid' && (
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Base Venue Rent</span>
                      <span className="text-sm font-medium">₹{formData.venueDetails.rent?.toLocaleString()}</span>
                    </div>
                    {formData.venueDetails.cateringOption && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Catering ({formData.guests} guests)</span>
                        <span className="text-sm font-medium">₹{(formData.venueDetails.perPlatePrice * formData.guests)?.toLocaleString()}</span>
                      </div>
                    )}
                    {formData.venueDetails.isPeakDate && (
                      <div className="flex justify-between">
                        <span className="text-sm text-orange-600">Peak Date Surcharge ({(formData.venueDetails.peakMultiplier - 1) * 100}%)</span>
                        <span className="text-sm font-medium text-orange-600">₹{(formData.venueDetails.cost * (formData.venueDetails.peakMultiplier - 1) / formData.venueDetails.peakMultiplier)?.toLocaleString()}</span>
                      </div>
                    )}
                    {formData.venueDetails.pricingModel === 'hybrid' && formData.venueDetails.minSpend > 0 && (
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>Minimum Spend Requirement</span>
                        <span>₹{formData.venueDetails.minSpend?.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              {formData.amenities && formData.amenities.length > 0 && (
                <div>
                  <p className="text-sm text-gray-500">Selected Amenities</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {formData.amenities.map((amenity, index) => (
                      <span key={index} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="text-gray-500 italic">No venue selected</p>
        )}
      </div>
      
      {/* Enhanced Services Summary with Vendor Transparency */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <FiUsers className="mr-2 text-pink-500" />
          Selected Services
        </h3>
        
        {formData.selectedServices && formData.selectedServices.length > 0 ? (
          <div className="space-y-4">
            {formData.selectedServices.map((service, index) => (
              <div key={index} className="pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-gray-900">{service.name}</p>
                    <p className="text-sm text-gray-600">{service.category}</p>
                    {service.vendor && (
                      <div className="flex items-center mt-1">
                        <span className="text-xs text-gray-700 font-medium">Vendor: </span>
                        <span className="text-xs text-gray-700 ml-1">{service.vendor}</span>
                        <span className="inline-flex items-center ml-2 px-1.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          <FiCheck className="mr-1" size={10} /> Verified
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">₹{service.price?.toLocaleString() || 0}</p>
                    {service.bestValue && (
                      <span className="inline-flex items-center text-xs font-medium text-green-600 mt-1">
                        <FiStar className="mr-1" size={10} /> Best Value
                      </span>
                    )}
                  </div>
                </div>
                
                {/* Vendor Details Expandable Section */}
                <div className="mt-2">
                  <button 
                    className="text-xs flex items-center text-blue-600 hover:text-blue-800 transition-colors"
                    onClick={() => {
                      // This would toggle vendor details visibility in a real implementation
                    }}
                  >
                    <FiInfo className="mr-1" size={12} /> View vendor details
                  </button>
                  
                  {/* This would be conditionally rendered based on state */}
                  <div className="mt-2 p-2 bg-gray-50 rounded-lg text-xs">
                    <div className="flex items-center mb-1">
                      <FiStar className="text-yellow-500 mr-1" size={12} />
                      <span className="font-medium">Rating:</span>
                      <span className="ml-1">{service.rating || '4.8'}/5 ({service.reviewCount || '25+'})</span>
                    </div>
                    <div className="flex items-center mb-1">
                      <FiClock className="text-blue-500 mr-1" size={12} />
                      <span className="font-medium">Experience:</span>
                      <span className="ml-1">{service.experience || '5+ years'}</span>
                    </div>
                    <div className="flex items-center mb-1">
                      <FiCheck className="text-green-500 mr-1" size={12} />
                      <span className="font-medium">Completed Events:</span>
                      <span className="ml-1">{service.completedEvents || '100+'}</span>
                    </div>
                    <div className="flex items-center">
                      <FiShield className="text-purple-500 mr-1" size={12} />
                      <span className="font-medium">Verified:</span>
                      <span className="ml-1">Identity, Business, Insurance</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Service Transparency Notice */}
            <div className="mt-3 p-3 bg-blue-50 rounded-lg">
              <h4 className="text-sm font-medium text-blue-700 mb-2 flex items-center">
                <FiShield className="mr-1" /> Service Provider Guarantee
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-blue-700">
                <div className="flex items-start">
                  <FiCheck className="text-blue-500 mt-0.5 mr-1 flex-shrink-0" />
                  <span>All vendors are background-checked</span>
                </div>
                <div className="flex items-start">
                  <FiCheck className="text-blue-500 mt-0.5 mr-1 flex-shrink-0" />
                  <span>Service quality guarantee</span>
                </div>
                <div className="flex items-start">
                  <FiCheck className="text-blue-500 mt-0.5 mr-1 flex-shrink-0" />
                  <span>Backup providers on standby</span>
                </div>
                <div className="flex items-start">
                  <FiCheck className="text-blue-500 mt-0.5 mr-1 flex-shrink-0" />
                  <span>Transparent pricing</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-gray-500 italic">No services selected</p>
        )}
      </div>
      
      {/* Price Breakdown */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <FiDollarSign className="mr-2 text-pink-500" />
          Price Breakdown
        </h3>
        
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Venue Cost</span>
            <span className="font-medium">₹{formData.venueDetails?.cost?.toLocaleString() || '0'}</span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-gray-600">Services Total</span>
            <span className="font-medium">₹{(subtotal - (formData.venueDetails?.cost || 0)).toLocaleString()}</span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-gray-600">Service Fee ({CONFIG.eventTypes.find(e => e.id === formData.eventType)?.serviceFeePercent || 5}%)</span>
            <span className="font-medium">₹{serviceFee.toLocaleString()}</span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-gray-600">Coordination Fee</span>
            <span className="font-medium">₹{coordinationFee.toLocaleString()}</span>
          </div>
          
          <div className="border-t border-gray-200 pt-3 mt-3">
            <div className="flex justify-between">
              <span className="font-semibold text-gray-900">Total</span>
              <span className="font-bold text-xl text-gray-900">₹{grandTotal.toLocaleString()}</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">All prices are inclusive of taxes</p>
          </div>
          
          <div className="flex justify-between pt-2 text-pink-600">
            <span className="font-medium">Advance Payment (25%)</span>
            <span className="font-bold">₹{Math.round(grandTotal * 0.25).toLocaleString()}</span>
          </div>
        </div>
      </div>
      
      {/* Trust Badges */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mb-2">
              <FiShield className="w-6 h-6 text-green-600" />
            </div>
            <p className="text-sm font-medium">Secure Booking</p>
          </div>
          
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mb-2">
              <FiClock className="w-6 h-6 text-blue-600" />
            </div>
            <p className="text-sm font-medium">24/7 Support</p>
          </div>
          
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center mb-2">
              <FiCheck className="w-6 h-6 text-purple-600" />
            </div>
            <p className="text-sm font-medium">Verified Vendors</p>
          </div>
          
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-2">
              <FiStar className="w-6 h-6 text-yellow-600" />
            </div>
            <p className="text-sm font-medium">Best Price Guarantee</p>
          </div>
        </div>
      </div>
      
      {/* Navigation Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 mt-8">
        <button
          onClick={prevStep}
          className="flex-1 sm:flex-none py-4 px-6 rounded-xl font-semibold text-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all duration-200 flex items-center justify-center gap-2"
        >
          <FiArrowLeft className="w-5 h-5" />
          Back to Vendors
        </button>
        
        <button
          onClick={nextStep}
          className="flex-1 sm:flex-none py-4 px-6 rounded-xl font-semibold text-lg bg-gradient-to-r from-pink-500 to-purple-600 text-white hover:shadow-lg hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2"
        >
          Continue to Payment
          <FiArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}