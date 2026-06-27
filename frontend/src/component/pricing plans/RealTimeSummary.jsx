import React from 'react';
import { FiCalendar, FiMapPin, FiUsers, FiHome, FiDollarSign, FiCheck, FiClock, FiStar } from 'react-icons/fi';

export default function RealTimeSummary({ form, step, completedSteps, stepProgress, calculateTotal, CONFIG, VENDOR_DATA }) {
  
  // Get current step completion percentage
  const getStepCompletion = (stepNum) => {
    return stepProgress[stepNum] || 0;
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Get event type details
  const getEventTypeDetails = () => {
    if (!form.eventType) return null;
    return CONFIG.eventTypes.find(type => type.id === form.eventType);
  };

  // Get venue details
  const getVenueDetails = () => {
    return form.venueDetails;
  };

  // Get selected vendors summary
  const getSelectedVendorsSummary = () => {
    const vendors = [];
    
    if (!form.selectedVendors || !VENDOR_DATA) return vendors;
    
    if (form.selectedVendors.catering && Array.isArray(VENDOR_DATA.catering)) {
      const catering = VENDOR_DATA.catering.find(v => v.id === form.selectedVendors.catering);
      if (catering) vendors.push({ type: 'Catering', name: catering.name, price: catering.price });
    }
    
    if (form.selectedVendors.decor && Array.isArray(VENDOR_DATA.decor)) {
      const decor = VENDOR_DATA.decor.find(v => v.id === form.selectedVendors.decor);
      if (decor) vendors.push({ type: 'Decoration', name: decor.name, price: decor.price });
    }
    
    if (form.selectedVendors.photography && Array.isArray(VENDOR_DATA.photography)) {
      const photo = VENDOR_DATA.photography.find(v => v.id === form.selectedVendors.photography);
      if (photo) vendors.push({ type: 'Photography', name: photo.name, price: photo.price });
    }
    
    return vendors;
  };

  // Calculate current total based on selections
  const getCurrentTotal = () => {
    let total = 0;
    
    // Add venue cost if selected
    if (form.venueDetails?.cost) {
      total += form.venueDetails.cost;
    }
    
    // Add vendor costs
    const vendors = getSelectedVendorsSummary();
    vendors.forEach(vendor => {
      total += vendor.price;
    });
    
    return total;
  };

  const eventType = getEventTypeDetails();
  const venueDetails = getVenueDetails();
  const selectedVendors = getSelectedVendorsSummary();
  const currentTotal = getCurrentTotal();

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 sticky top-24">
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
        <FiCheck className="mr-2 text-green-500" />
        Your Event Summary
      </h3>

      {/* Step Progress Overview */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
          <span className="text-sm font-bold text-pink-600">
            {Math.round((completedSteps.size / 5) * 100)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-pink-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(completedSteps.size / 5) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Step 1: Event Details */}
      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-sm font-medium text-gray-700">Event Details</h4>
          <span className="text-xs text-gray-500">{getStepCompletion(1)}%</span>
        </div>
        
        {step >= 1 && (
          <div className="space-y-2">
            {eventType && (
              <div className="flex items-center text-sm">
                <FiCalendar className="mr-2 text-pink-500" />
                <span className="text-gray-700">{eventType.name}</span>
              </div>
            )}
            
            {form.eventName && (
              <div className="flex items-center text-sm">
                <FiStar className="mr-2 text-pink-500" />
                <span className="text-gray-700">{form.eventName}</span>
              </div>
            )}
            
            {form.date && (
              <div className="flex items-center text-sm">
                <FiCalendar className="mr-2 text-pink-500" />
                <span className="text-gray-700">
                  {new Date(form.date).toLocaleDateString('en-US', { 
                    weekday: 'short', 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </span>
              </div>
            )}
            
            {form.guests > 0 && (
              <div className="flex items-center text-sm">
                <FiUsers className="mr-2 text-pink-500" />
                <span className="text-gray-700">{form.guests} guests</span>
              </div>
            )}
            
            {form.city && (
              <div className="flex items-center text-sm">
                <FiMapPin className="mr-2 text-pink-500" />
                <span className="text-gray-700">{form.city}</span>
              </div>
            )}
          </div>
        )}
        
        {step === 1 && getStepCompletion(1) < 100 && (
          <div className="mt-2 text-xs text-gray-500">
            Complete event details to proceed
          </div>
        )}
      </div>

      {/* Step 2: Venue Selection */}
      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-sm font-medium text-gray-700">Venue</h4>
          <span className="text-xs text-gray-500">{getStepCompletion(2)}%</span>
        </div>
        
        {step >= 2 && venueDetails && (
          <div className="space-y-2">
            <div className="flex items-center text-sm">
              <FiHome className="mr-2 text-green-500" />
              <span className="text-gray-700">{venueDetails.name}</span>
            </div>
            
            {venueDetails.location && (
              <div className="flex items-center text-sm">
                <FiMapPin className="mr-2 text-green-500" />
                <span className="text-gray-700">{venueDetails.location}</span>
              </div>
            )}
            
            {venueDetails.capacity && (
              <div className="flex items-center text-sm">
                <FiUsers className="mr-2 text-green-500" />
                <span className="text-gray-700">Capacity: {venueDetails.capacity}</span>
              </div>
            )}
            
            {venueDetails.cost > 0 && (
              <div className="flex items-center text-sm font-medium">
                <FiDollarSign className="mr-2 text-green-500" />
                <span className="text-green-600">{formatCurrency(venueDetails.cost)}</span>
              </div>
            )}
          </div>
        )}
        
        {step === 2 && !venueDetails && (
          <div className="text-xs text-gray-500">
            Select a venue for your event
          </div>
        )}
      </div>

      {/* Step 3: Vendor Services */}
      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-sm font-medium text-gray-700">Services</h4>
          <span className="text-xs text-gray-500">{getStepCompletion(3)}%</span>
        </div>
        
        {step >= 3 && selectedVendors.length > 0 && (
          <div className="space-y-2">
            {selectedVendors.map((vendor, index) => (
              <div key={index} className="flex justify-between items-center text-sm">
                <div className="flex items-center">
                  <FiCheck className="mr-2 text-blue-500" />
                  <span className="text-gray-700">{vendor.type}</span>
                </div>
                <span className="text-gray-600">{formatCurrency(vendor.price)}</span>
              </div>
            ))}
          </div>
        )}
        
        {step === 3 && selectedVendors.length === 0 && (
          <div className="text-xs text-gray-500">
            Choose services for your event
          </div>
        )}
      </div>

      {/* Current Total */}
      {currentTotal > 0 && (
        <div className="mb-4 p-3 bg-pink-50 rounded-lg border border-pink-200">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Current Total</span>
            <span className="text-lg font-bold text-pink-600">{formatCurrency(currentTotal)}</span>
          </div>
          
          {step < 4 && (
            <div className="mt-2 text-xs text-gray-600">
              * Final pricing will include coordination fees and taxes
            </div>
          )}
        </div>
      )}

      {/* Next Steps */}
      {step < 5 && (
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <h5 className="text-sm font-medium text-blue-800 mb-2">Next Steps</h5>
          <div className="text-xs text-blue-700">
            {step === 1 && "Complete event details to unlock venue options"}
            {step === 2 && "Choose your perfect venue to see available services"}
            {step === 3 && "Select services to see your complete package"}
            {step === 4 && "Review your package and proceed to payment"}
          </div>
          
          <div className="mt-2 w-full bg-blue-200 rounded-full h-1">
            <div 
              className="bg-blue-600 h-1 rounded-full transition-all duration-300"
              style={{ width: `${(step / 5) * 100}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Completion Status */}
      {step === 5 && completedSteps.size === 5 && (
        <div className="p-3 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-center">
            <FiCheck className="mr-2 text-green-500" />
            <span className="text-sm font-medium text-green-800">
              All steps completed! Ready to book.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}