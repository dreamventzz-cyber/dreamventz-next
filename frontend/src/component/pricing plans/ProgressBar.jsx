import React from 'react';
import { FiCheck, FiHome, FiMapPin, FiShoppingBag, FiCreditCard, FiClipboard, FiCalendar, FiUsers, FiPackage, FiList } from 'react-icons/fi';

export default function ProgressBar({ step, onStepClick }) {
  const steps = [
    { id: 1, name: 'Event Basics', icon: <FiCalendar />, description: 'Define your event details', tooltip: 'Set event type, date, location, and guest count' },
    { id: 2, name: 'Venue Selection', icon: <FiHome />, description: 'Choose perfect venue', tooltip: 'Browse venues with transparent pricing and availability' },
    { id: 3, name: 'Vendor Services', icon: <FiPackage />, description: 'Select services', tooltip: 'Add catering, decor, photography, and entertainment' },
    { id: 4, name: 'Package Review', icon: <FiList />, description: 'Review package', tooltip: 'See real-time pricing and package details' },
    { id: 5, name: 'Secure Payment', icon: <FiCreditCard />, description: 'Confirm & pay', tooltip: 'Secure payment and booking confirmation' }
  ];

  const currentStepIndex = step - 1;
  
  // Handle step click if navigation is allowed
  const handleStepClick = (stepId) => {
    if (onStepClick && stepId <= step) {
      onStepClick(stepId);
    }
  };

  return (
    <div className="w-full sticky top-0 z-10 bg-white shadow-sm py-2">
      {/* Mobile progress bar */}
      <div className="block sm:hidden px-4">
        <div className="relative pt-1">
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-orange-600 bg-orange-100">
                Step {step} of {steps.length}
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold inline-block text-orange-600">
                {Math.round((step / steps.length) * 100)}% Complete
              </span>
            </div>
          </div>
          <div className="overflow-hidden h-2 mb-2 text-xs flex rounded bg-orange-100">
            <div
              style={{ width: `${(step / steps.length) * 100}%` }}
              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-orange-500 transition-all duration-500"
            ></div>
          </div>
          <div className="flex items-center justify-center gap-2 text-orange-600">
            {steps[currentStepIndex].icon}
            <span className="text-sm font-medium">{steps[currentStepIndex].name}</span>
          </div>
        </div>
      </div>

      {/* Enhanced Desktop steps with tooltips */}
      <div className="hidden sm:block">
        <div className="flex items-center justify-between mb-4">
          {steps.map((stepItem, index) => (
            <div key={stepItem.id} className="flex items-center">
              {/* Step Column: fixed width, center everything */}
              <div 
                className="flex flex-col items-center min-w-[80px] max-w-[90px] h-[80px] justify-between cursor-pointer group relative"
                onClick={() => handleStepClick(stepItem.id)}
              >
                <div
                  className={`w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                    index < currentStepIndex
                      ? 'bg-orange-500 text-white shadow-lg hover:bg-orange-600'
                      : index === currentStepIndex
                      ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg scale-110 animate-pulse'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {index < currentStepIndex ? (
                    <FiCheck className="w-3 h-3 md:w-4 md:h-4 lg:w-5 lg:h-5" />
                  ) : (
                    <div className="w-3 h-3 md:w-4 md:h-4 lg:w-5 lg:h-5 flex items-center justify-center">
                      {stepItem.icon}
                    </div>
                  )}
                </div>
                {/* Step Label: no wrap, fixed height */}
                <div className="mt-1 md:mt-2 text-center flex flex-col justify-center h-[40px]">
                  <p className={`text-xs font-medium whitespace-nowrap ${
                    index <= currentStepIndex ? 'text-gray-900' : 'text-gray-500'
                  }`}>
                    {stepItem.name}
                  </p>
                  <p className={`text-xs whitespace-nowrap ${
                    index <= currentStepIndex ? 'text-gray-600' : 'text-gray-400'
                  }`}>
                    {stepItem.description}
                  </p>
                </div>
                
                {/* Tooltip */}
                <div className="absolute bottom-full mb-2 w-48 bg-white shadow-lg rounded-lg p-2 text-xs text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-20">
                  {stepItem.tooltip}
                </div>
              </div>

              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="flex-1 mx-1 md:mx-2 lg:mx-4">
                  <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ease-out ${
                        index < currentStepIndex
                          ? 'bg-orange-500'
                          : 'bg-gray-200'
                      }`}
                      style={{
                        width: index < currentStepIndex ? '100%' : '0%'
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Progress Percentage */}
        <div className="flex items-center justify-between text-sm text-gray-600 px-4">
          <span>Step {step} of {steps.length}</span>
          <span>{Math.round((step / steps.length) * 100)}% Complete</span>
        </div>
      </div>
    </div>
  );
}