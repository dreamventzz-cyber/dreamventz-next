import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { selectLoggedInUser } from '../UserLogin/authSlice';
import {
  FiGift, FiBriefcase, FiUsers, FiMusic, FiHome, FiDroplet, FiSquare, FiWifi, 
  FiFilm, FiZap, FiCoffee, FiCamera, FiCalendar, FiMapPin, FiClock, 
  FiChevronRight, FiChevronLeft, FiCheck, FiStar, FiHeart, FiShare2, 
  FiMenu, FiX, FiSave, FiBookmark, FiMessageCircle, FiSettings, FiLayout
} from 'react-icons/fi';
import EventBasics from './EventBasics';
import VenueSelection from './VenueSelection';
import ServiceSelection from './ServiceSelection';
import PackageSummary from './PackageSummary';
import ReviewAndPayment from './ReviewAndPayment';
import ConfirmationScreen from './ConfirmationScreen';
import ProgressBar from './ProgressBar';
import PriceSummary from './PriceSummary';
import RealTimeSummary from './RealTimeSummary';
import VenueChoice from './VenueChoice';

// Import VENDOR_DATA from ServiceSelection
import { VENDOR_DATA } from './ServiceSelection';

// Helper function for currency formatting
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

// Function to calculate total price
const calculateTotalPrice = () => {
  // Implementation would go here
  return {
    basePrice: 50000,
    serviceFee: 2500,
    tax: 9000,
    total: 61500
  };
};

// Configuration object for the application
const CONFIG = {
  locations: [
    { id: 'mumbai', name: 'Mumbai', areas: ['South Mumbai', 'Central Mumbai', 'Navi Mumbai', 'Western Suburbs', 'Eastern Suburbs'] },
    { id: 'delhi', name: 'Delhi', areas: ['Central Delhi', 'South Delhi', 'North Delhi', 'East Delhi', 'West Delhi'] },
    { id: 'bangalore', name: 'Bangalore', areas: ['Central Bangalore', 'Whitefield', 'Electronic City', 'Koramangala', 'Indiranagar'] },
    { id: 'pune', name: 'Pune', areas: ['Koregaon Park', 'Baner', 'Hinjewadi', 'Viman Nagar', 'Kothrud'] },
    { id: 'chennai', name: 'Chennai', areas: ['Central Chennai', 'Anna Nagar', 'T. Nagar', 'Adyar', 'Velachery'] },
    { id: 'hyderabad', name: 'Hyderabad', areas: ['Banjara Hills', 'Jubilee Hills', 'Gachibowli', 'HITEC City', 'Secunderabad'] }
  ],
  eventTypes: [
    {
      id: 'wedding',
      name: 'Wedding',
      icon: <FiHeart />,
      color: 'bg-gradient-to-br from-blue-100 to-blue-50/50 text-[#0B71B9]',
      serviceFeePercent: 5,
      description: 'Your special day deserves perfection',
      popular: true,
      avgDuration: 8,
      avgGuests: 200
    },
    {
      id: 'birthday',
      name: 'Birthday',
      icon: <FiGift />,
      color: 'bg-gradient-to-br from-blue-100 to-blue-50/50 text-[#0B71B9]',
      serviceFeePercent: 5,
      description: 'Celebrate in style',
      avgDuration: 4,
      avgGuests: 50
    },
    {
      id: 'corporate',
      name: 'Corporate',
      icon: <FiBriefcase />,
      color: 'bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-600',
      serviceFeePercent: 5,
      description: 'Professional events with impact',
      avgDuration: 6,
      avgGuests: 100
    },
    {
      id: 'social',
      name: 'Social Gathering',
      icon: <FiUsers />,
      color: 'bg-gradient-to-br from-green-100 to-emerald-100 text-green-600',
      serviceFeePercent: 5,
      description: 'Create memorable moments together',
      avgDuration: 5,
      avgGuests: 75
    },
    {
      id: 'concert',
      name: 'Concert/Performance',
      icon: <FiMusic />,
      color: 'bg-gradient-to-br from-yellow-100 to-orange-100 text-orange-600',
      serviceFeePercent: 5,
      description: 'Unforgettable musical experiences',
      avgDuration: 4,
      avgGuests: 300
    }
  ],
  venueTypes: [
    { 
      id: 'hotel',
      name: 'Hotel',
      icon: <FiHome />,
      color: 'bg-gradient-to-br from-blue-100 to-sky-100 text-blue-600',
      description: 'Elegant venues with professional services',
      image: '/hall.png'
    },
    { 
      id: 'resort',
      name: 'Resort',
      icon: <FiDroplet />,
      color: 'bg-gradient-to-br from-green-100 to-emerald-100 text-green-600',
      description: 'Scenic locations with natural beauty',
      image: '/beach.jpg'
    },
    { 
      id: 'banquet',
      name: 'Banquet Hall',
      icon: <FiSquare />,
      color: 'bg-gradient-to-br from-amber-100 to-yellow-100 text-amber-600',
      description: 'Spacious halls for large gatherings',
      image: '/hall2.jpg'
    },
    { 
      id: 'outdoor',
      name: 'Outdoor Venue',
      icon: <FiLayout />,
      color: 'bg-gradient-to-br from-teal-100 to-cyan-100 text-teal-600',
      description: 'Open-air venues for a natural setting',
      image: '/wed.jpg'
    }
  ],
  packageTypes: [
    {
      id: 'basic',
      name: 'Basic',
      description: 'Essential services for a memorable event',
      priceMultiplier: 1.0,
      color: 'bg-gradient-to-br from-gray-100 to-slate-100 text-gray-600'
    },
    {
      id: 'standard',
      name: 'Standard',
      description: 'Enhanced services with premium options',
      priceMultiplier: 1.5,
      color: 'bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-600',
      popular: true
    },
    {
      id: 'premium',
      name: 'Premium',
      description: 'Luxury experience with exclusive services',
      priceMultiplier: 2.0,
      color: 'bg-gradient-to-br from-purple-100 to-fuchsia-100 text-purple-600'
    },
    {
      id: 'custom',
      name: 'Custom',
      description: 'Tailored specifically to your requirements',
      color: 'bg-gradient-to-br from-amber-100 to-yellow-100 text-amber-600'
    }
  ]
};

const CustomPackage = () => {
  // State for form data
  const [formData, setFormData] = useState({
    eventType: 'wedding', // Default to wedding to prevent undefined errors
    eventName: '',
    date: '',
    location: '',
    detailedLocation: '',
    guests: 50,
    budget: 50000,
    startTime: { hour: '06', minute: '00', period: 'PM' },
    endTime: { hour: '10', minute: '00', period: 'PM' },
    venueType: 'hotel',
    venue: null,
    packageType: 'standard',
    selectedVendors: {
      catering: null,
      decor: null,
      photography: null,
      entertainment: [],
      other: []
    },
    selectedServices: {
      catering: { notes: '' },
      decor: { notes: '' },
      photography: { notes: '' },
      entertainment: { ids: [], notes: '' },
      other: { ids: [], notes: '' }
    },
    selectedCategories: [],
    selectedTiers: {},
    notes: '',
    termsAccepted: false
  });

  // UI state
  const [step, setStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState(new Set());
  const [stepProgress, setStepProgress] = useState({});
  const [showPresetTemplates, setShowPresetTemplates] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [animation, setAnimation] = useState('fade-in');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showPriceSummary, setShowPriceSummary] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [submissionComplete, setSubmissionComplete] = useState(false);

  // Validation
  const [validationErrors, setValidationErrors] = useState({});
  const [showErrors, setShowErrors] = useState(false);

  // User data from Redux
  const user = useSelector(selectLoggedInUser);
  
  // Refs
  const cardRef = useRef(null);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    
    // Initialize step progress
    setStepProgress(calculateStepProgress());
    
    // Pre-fill user data if available
    if (user) {
      setFormData(prev => ({
        ...prev,
        contactInfo: {
          name: user?.name || '',
          email: user?.email || '',
          phone: user?.phone || ''
        }
      }));
    }
    
    return () => window.removeEventListener('resize', handleResize);
  }, [user]);

  // Validate step based on current step number
  const validateStep = (stepNumber) => {
    const errors = {};
    
    switch (stepNumber) {
      case 1: // Event Details
        if (!formData.eventType) errors.eventType = 'Please select an event type';
        if (!formData.date) errors.date = 'Please select a date';
        if (!formData.location) errors.location = 'Please select a location';
        if (!formData.guests) errors.guests = 'Please enter guest count';
        if (!formData.budget) errors.budget = 'Please enter your budget';
        break;
      
      case 2: // Venue Choice
        if (!formData.venueType) errors.venueType = 'Please select a venue type';
        break;
      
      case 3: // Venue Selection
        if (!formData.venue) errors.venue = 'Please select a venue';
        break;
      
      case 4: // Package Selection
        if (!formData.packageType) errors.packageType = 'Please select a package type';
        break;
      
      case 5: // Vendor Picks
        if (formData.selectedVendors.length === 0) errors.vendors = 'Please select at least one vendor';
        break;
      
      default:
        break;
    }
    
    return errors;
  };

  // Calculate progress for each step
  const calculateStepProgress = () => {
    const progress = {};
    
    // Step 1: Event Basics
    const step1Fields = ['eventType', 'date', 'location', 'guests', 'budget'];
    const step1Completed = step1Fields.filter(field => formData[field]).length;
    progress[1] = Math.round((step1Completed / step1Fields.length) * 100);
    
    // Step 2: Venue Choice
    progress[2] = formData.venueType ? 100 : 0;
    
    // Step 3: Venue Selection
    progress[3] = formData.venue ? 100 : 0;
    
    // Step 4: Package Selection
    progress[4] = formData.packageType ? 100 : 0;
    
    // Step 5: Services
    const servicesProgress = formData.selectedVendors.length > 0 ? 100 : 0;
    progress[5] = servicesProgress;
    
    // Step 6: Review & Pay
    progress[6] = formData.termsAccepted ? 100 : 0;
    
    return progress;
  };

  // Handle form field changes
  const handleFormChange = (field, value) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      return newData;
    });
    
    // Update step progress
    setStepProgress(calculateStepProgress());
  };

  // Handle nested object changes
  const handleNestedChange = (parent, field, value) => {
    setFormData(prev => {
      const parentObj = { ...prev[parent], [field]: value };
      return { ...prev, [parent]: parentObj };
    });
    
    // Update step progress
    setStepProgress(calculateStepProgress());
  };

  // Handle service selection
  const handleServiceSelection = (vendor, selected) => {
    setFormData(prev => {
      let updatedVendors = [...prev.selectedVendors];
      
      if (selected) {
        updatedVendors.push(vendor);
      } else {
        updatedVendors = updatedVendors.filter(v => v.id !== vendor.id);
      }
      
      return { ...prev, selectedVendors: updatedVendors };
    });
    
    // Update step progress
    setStepProgress(calculateStepProgress());
  };

  // Handle venue selection
  const handleVenueSelection = (venue) => {
    setFormData(prev => ({ ...prev, venue }));
    
    // Update step progress
    setStepProgress(calculateStepProgress());
  };

  // Apply template to form
  const applyTemplate = (template) => {
    setFormData(prev => ({
      ...prev,
      ...template,
    }));
    
    setSelectedTemplate(template);
    setShowPresetTemplates(false);
    
    // Mark steps as completed
    const newCompletedSteps = new Set(completedSteps);
    newCompletedSteps.add(1);
    setCompletedSteps(newCompletedSteps);
    
    // Update step progress
    setStepProgress(calculateStepProgress());
    
    // Move to next step
    nextStep();
  };

  // Navigation functions
  const goToStep = (stepNumber) => {
    // Validate current step before allowing navigation
    const errors = validateStep(step);
    const hasErrors = Object.keys(errors).length > 0;
    
    // Only allow going to completed steps or the next step
    if (completedSteps.has(stepNumber) || stepNumber === step || (stepNumber === step + 1 && !hasErrors)) {
      setAnimation('fade-out');
      
      setTimeout(() => {
        setStep(stepNumber);
        setAnimation('fade-in');
        window.scrollTo(0, 0);
      }, 300);
    } else if (stepNumber > step) {
      // Show validation errors if trying to skip ahead
      setValidationErrors(errors);
      setShowErrors(true);
    }
  };

  const nextStep = () => {
    const errors = validateStep(step);
    
    if (Object.keys(errors).length === 0) {
      // Mark current step as completed
      const newCompletedSteps = new Set(completedSteps);
      newCompletedSteps.add(step);
      setCompletedSteps(newCompletedSteps);
      
      // Clear validation errors
      setValidationErrors({});
      setShowErrors(false);
      
      // Animate transition
      setAnimation('fade-out');
      
      setTimeout(() => {
        setStep(prev => prev + 1);
        setAnimation('fade-in');
        window.scrollTo(0, 0);
      }, 300);
    } else {
      setValidationErrors(errors);
      setShowErrors(true);
    }
  };

  const prevStep = () => {
    setAnimation('fade-out');
    
    setTimeout(() => {
      setStep(prev => Math.max(prev - 1, 1));
      setAnimation('fade-in');
      window.scrollTo(0, 0);
    }, 300);
  };

  // Tab button styling
  const tabBtn = (isActive) => `
    px-4 py-2 rounded-lg font-medium transition-all duration-300
    ${isActive 
      ? 'bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white shadow-lg transform scale-105' 
      : 'bg-white text-gray-600 hover:bg-gray-50 hover:text-purple-500 border border-gray-200'}
  `;

  // Render the appropriate component for the current step
  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <EventBasics
            formData={formData}
            onChange={handleFormChange}
            errors={validationErrors}
            showErrors={showErrors}
            CONFIG={CONFIG}
            nextStep={nextStep}
          />
        );
      case 2:
        return (
          <VenueChoice
            formData={formData}
            onChange={handleFormChange}
            errors={validationErrors}
            showErrors={showErrors}
            CONFIG={CONFIG}
            nextStep={nextStep}
          />
        );
      case 3:
        return (
          <VenueSelection
            formData={formData}
            onChange={handleFormChange}
            onVenueSelect={handleVenueSelection}
            errors={validationErrors}
            showErrors={showErrors}
            CONFIG={CONFIG}
            nextStep={nextStep}
          />
        );
      case 4:
        return (
          <PackageSummary
            formData={formData}
            onChange={handleFormChange}
            errors={validationErrors}
            showErrors={showErrors}
            CONFIG={CONFIG}
            nextStep={nextStep}
            prevStep={prevStep}
            isMobile={isMobile}
            calculateTotal={calculateTotalPrice}
            VENDOR_DATA={VENDOR_DATA}
          />
        );
      case 5:
        return (
          <ServiceSelection
            formData={formData}
            onChange={handleFormChange}
            onServiceSelect={handleServiceSelection}
            errors={validationErrors}
            showErrors={showErrors}
            CONFIG={CONFIG}
            VENDOR_DATA={VENDOR_DATA}
            nextStep={nextStep}
            prevStep={prevStep}
            isMobile={isMobile}
          />
        );
      case 6:
        return (
          <ReviewAndPayment
            formData={formData}
            onChange={handleFormChange}
            prevStep={prevStep}
            setConfirmed={() => setSubmissionComplete(true)}
            calculateTotal={calculateTotalPrice}
            getEventTypeColor={(type) => CONFIG.eventTypes.find(e => e.id === type)?.color || 'blue'}
            user={user}
            isMobile={isMobile}
            VENDOR_DATA={VENDOR_DATA}
            CONFIG={CONFIG}
          />
        );
      case 7:
        return (
          <ConfirmationScreen
            formData={formData}
            CONFIG={CONFIG}
            onReset={() => {
              setFormData({
                eventType: 'wedding',
                eventName: '',
                date: '',
                location: '',
                detailedLocation: '',
                guests: 50,
                budget: 50000,
                startTime: { hour: '06', minute: '00', period: 'PM' },
                endTime: { hour: '10', minute: '00', period: 'PM' },
                venueType: 'hotel',
                venue: null,
                packageType: 'standard',
                selectedVendors: [],
                selectedCategories: [],
                selectedTiers: {},
                notes: '',
                termsAccepted: false
              });
              setStep(1);
              setCompletedSteps(new Set());
              setStepProgress({});
              setConfirmed(false);
              setSubmissionComplete(false);
            }}
            formatCurrency={formatCurrency}
            priceDetails={calculateTotalPrice()}
          />
        );
      default:
        return <div>Unknown step</div>;
    }
  };

  return (
    <div className="custom-package-container bg-gray-50 min-h-screen">
      {/* Desktop Progress Bar */}
      {!isMobile && (
        <div className="sticky top-0 z-10 bg-white shadow-md">
          <div className="container mx-auto py-4">
            <ProgressBar 
              step={step} 
              onStepClick={goToStep}
            />
          </div>
        </div>
      )}

      {/* Mobile Progress Bar */}
      {isMobile && (
        <div className="sticky top-0 z-10 bg-white shadow-md">
          <div className="container mx-auto py-2 px-4">
            <div className="flex justify-between items-center">
              <button 
                className="p-2 rounded-full hover:bg-gray-100"
                onClick={() => setShowMobileMenu(!showMobileMenu)}
              >
                {showMobileMenu ? <FiX size={24} /> : <FiMenu size={24} />}
              </button>
              
              <div className="text-center">
                <h2 className="text-lg font-semibold">
                  Step {step}: {
                    ['Event Basics', 'Venue Choice', 'Venue Selection', 'Pricing Model', 'Services', 'Review & Pay', 'Confirmation'][step-1]
                  }
                </h2>
              </div>
              
              <button 
                className="p-2 rounded-full hover:bg-gray-100"
                onClick={() => setShowPriceSummary(!showPriceSummary)}
              >
                <FiStar size={24} />
              </button>
            </div>
            
            {/* Mobile Menu */}
            {showMobileMenu && (
              <div className="bg-white shadow-lg rounded-lg mt-2 p-4">
                <ProgressBar 
                  step={step} 
                  onStepClick={goToStep}
                  completedSteps={completedSteps}
                  stepProgress={stepProgress}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="container mx-auto py-8 px-4">
        <div className={`transition-opacity duration-300 ${animation === 'fade-in' ? 'opacity-100' : 'opacity-0'}`}>
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Step Content */}
            <div className="lg:w-2/3">
              <div className="bg-white rounded-xl shadow-md p-6" ref={cardRef}>
                {renderStep()}
              </div>
            </div>
            
            {/* Real-time Summary */}
            <div className="lg:w-1/3">
              <div className="sticky top-24">
                <RealTimeSummary 
                  form={formData}
                  step={step}
                  completedSteps={completedSteps}
                  stepProgress={stepProgress}
                  calculateTotal={calculateTotalPrice}
                  CONFIG={CONFIG}
                  VENDOR_DATA={VENDOR_DATA}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      {step < 7 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white shadow-lg border-t border-gray-200 p-4">
          <div className="container mx-auto flex justify-between">
            <button
              onClick={prevStep}
              disabled={step === 1}
              className={`flex items-center px-6 py-3 rounded-lg font-medium ${
                step === 1
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <FiChevronLeft className="mr-2" /> Back
            </button>
            
            <button
              onClick={nextStep}
              className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
            >
              {step === 6 ? 'Complete' : 'Continue'} <FiChevronRight className="ml-2" />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      
      {showPresetTemplates && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">Choose a Template</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Template cards would go here */}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowPresetTemplates(false)}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg mr-2"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Floating Buttons */}
      {!isMobile && (
        <>
          <button
            onClick={() => alert('Theme selection coming soon!')}
            className="fixed bottom-24 right-8 bg-white shadow-lg rounded-full p-4 text-blue-600 hover:bg-blue-50"
          >
            <FiLayout size={24} />
            <span className="sr-only">Select Theme</span>
          </button>
          
          <button
            onClick={() => alert('Chat feature coming soon!')}
            className="fixed bottom-8 right-8 bg-blue-600 shadow-lg rounded-full p-4 text-white hover:bg-blue-700"
          >
            <FiMessageCircle size={24} />
            <span className="sr-only">Chat with us</span>
          </button>
        </>
      )}
    </div>
  );
};

// Custom CSS classes for enhanced UI
const customStyles = {
  card: "bg-white rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300",
  heading: "text-xl font-bold bg-gradient-to-r from-[#0B71B9] to-[#001B44] bg-clip-text text-transparent",
  subheading: "text-lg font-semibold text-gray-700",
  button: {
    primary: "px-4 py-2 rounded-lg bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white hover:shadow-md transition-all",
    secondary: "px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 transition-all",
    success: "px-6 py-2 rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:shadow-md transition-all"
  },
  input: "w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-[#0B71B9] focus:ring-2 focus:ring-blue-200 transition-all",
  select: "w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-[#0B71B9] focus:ring-2 focus:ring-blue-200 transition-all",
  label: "block text-sm font-medium text-gray-700 mb-1",
  badge: {
    primary: "px-2 py-1 rounded-full bg-blue-100 text-[#0B71B9] text-xs font-medium",
    success: "px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium",
    warning: "px-2 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-medium"
  }
};

export default CustomPackage;