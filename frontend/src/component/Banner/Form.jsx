import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

function CollegeFestForm() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);


  const [form, setForm] = useState({
    college: "", event: "", date: "", crowd: "", budget: "",
    needs: [], priorities: [], name: "", whatsapp: "", email: "",
    role: "", referral: "", refName: "", consent: false
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox" && (name === "needs" || name === "priorities")) {
      const current = form[name];
      const updated = checked
        ? [...current, value]
        : current.filter((v) => v !== value);
      setForm({ ...form, [name]: updated });
    } else {
      setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log("Submitted:", form);
    setIsSubmitting(false);
    // You can add success handling here
  };

  const nextStep = () => {
    if (canProceedToNextStep()) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };
  
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));
  
  const goToStep = (stepNumber) => {
    if (stepNumber >= 1 && stepNumber <= 4) {
      setCurrentStep(stepNumber);
    }
  };

  // Validation functions for each step
  const canProceedToNextStep = () => {
    switch (currentStep) {
      case 1:
        return form.college && form.event && form.date && form.crowd;
      case 2:
        return form.needs.length > 0;
      case 3:
        return form.name && form.whatsapp;
      case 4:
        return form.consent;
      default:
        return false;
    }
  };

  const isStepComplete = (stepNumber) => {
    switch (stepNumber) {
      case 1:
        return form.college && form.event && form.date && form.crowd;
      case 2:
        return form.needs.length > 0;
      case 3:
        return form.name && form.whatsapp;
      case 4:
        return form.consent;
      default:
        return false;
    }
  };

  // Keyboard navigation
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      e.preventDefault();
      nextStep();
    } else if (e.key === 'ArrowRight' && e.ctrlKey) {
      e.preventDefault();
      nextStep();
    } else if (e.key === 'ArrowLeft' && e.ctrlKey) {
      e.preventDefault();
      prevStep();
    } else if (e.key >= '1' && e.key <= '4' && e.ctrlKey) {
      e.preventDefault();
      goToStep(parseInt(e.key));
    }
  };

  // Auto-advance when step is complete
  useEffect(() => {
    const timer = setTimeout(() => {
      if (canProceedToNextStep() && currentStep < 4) {
        // Auto-advance after 2 seconds if step is complete
        nextStep();
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [form, currentStep]);

  // Auto-focus on first field of each step
  useEffect(() => {
    const firstField = document.querySelector(`[data-step="${currentStep}"] input, [data-step="${currentStep}"] select`);
    if (firstField) {
      firstField.focus();
    }
  }, [currentStep]);

  const steps = [
    { title: "Event Details", icon: "🎓" },
    { title: "Support Needs", icon: "🎯" },
    { title: "Contact Info", icon: "📞" },
    { title: "Submit", icon: "✅" }
  ];

  const needsOptions = [
    { value: "Vendor", icon: "🏢", description: "Find reliable vendors" },
    { value: "Sponsor", icon: "💰", description: "Connect with sponsors" },
    { value: "Budget Toolkit", icon: "📊", description: "Budget planning tools" },
    { value: "Artist/Booking", icon: "🎤", description: "Artist & performer booking" },
    { value: "Event Add-ons", icon: "🎨", description: "Decor & additional services" },
    { value: "Consultation", icon: "💡", description: "Expert guidance" }
  ];

  const prioritiesOptions = [
    { value: "Crowd Engagement", icon: "👥" },
    { value: "Decor", icon: "🎨" },
    { value: "Artist Performance", icon: "🎤" },
    { value: "Budget", icon: "💰" },
    { value: "Sponsors", icon: "🏆" },
    { value: "Smooth Execution", icon: "⚡" }
  ];

  return (
    <>
      <SEO {...seoData} />
      <div 
        className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-12 px-4"
        onKeyDown={handleKeyPress}
        tabIndex={0}
      >
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4"
          >
            🎓 College Event Support Form
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-lg text-gray-600 max-w-2xl mx-auto"
          >
            Tell us about your event and we'll provide personalized support to make it a success!
          </motion.p>
        </div>

        {/* Progress Bar */}
        <motion.div 
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.6 }}
          className="mb-8"
        >
          <div className="flex justify-between items-center mb-4">
            {steps.map((step, index) => (
              <motion.div 
                key={index} 
                className="flex flex-col items-center cursor-pointer"
                onClick={() => goToStep(index + 1)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold transition-all duration-300 ${
                  index + 1 <= currentStep 
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg' 
                    : isStepComplete(index + 1)
                    ? 'bg-green-500 text-white shadow-lg'
                    : 'bg-gray-200 text-gray-500'
                }`}>
                  {isStepComplete(index + 1) && index + 1 < currentStep ? '✓' : step.icon}
                </div>
                <span className={`text-sm mt-2 font-medium ${
                  index + 1 <= currentStep ? 'text-indigo-600' : isStepComplete(index + 1) ? 'text-green-600' : 'text-gray-500'
                }`}>
                  {step.title}
                </span>
                {isStepComplete(index + 1) && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-2 h-2 bg-green-500 rounded-full mt-1"
                  />
                )}
              </motion.div>
            ))}
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div 
              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full"
              initial={{ width: "25%" }}
              animate={{ width: `${(currentStep / 4) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          
          {/* Step counter and keyboard shortcuts */}
          <div className="text-center mt-4 space-y-2">
            <div className="text-sm text-gray-600">
              Step {currentStep} of {steps.length} • {Math.round((currentStep / steps.length) * 100)}% complete
            </div>
           
        </div>
        </motion.div>

        {/* Form Container */}
        <motion.div 
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-white rounded-2xl shadow-2xl p-8 md:p-12"
        >
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Step 1: Event Details */}
            {currentStep === 1 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
                data-step="1"
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">📅 Event Details</h2>
                  <p className="text-gray-600">Let's start with the basics of your event</p>
                  {canProceedToNextStep() && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="mt-4 inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-medium"
                    >
                      <span>✓</span>
                      <span>Step complete! Auto-advancing in 2 seconds...</span>
                    </motion.div>
                  )}
        </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      🏫 College Name *
                    </label>
                    <input 
                      name="college" 
                      required 
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200"
                      placeholder="Enter your college name"
                    />
                  </motion.div>

                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      🎉 Event Name *
                    </label>
                    <input 
                      name="event" 
                      required 
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200"
                      placeholder="e.g., Annual Tech Fest"
                    />
                  </motion.div>

                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      📅 Event Date *
                    </label>
                    <input 
                      type="date" 
                      name="date" 
                      required 
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200"
                    />
                  </motion.div>

                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      👥 Expected Crowd Size *
                    </label>
                    <select 
                      name="crowd" 
                      required 
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200"
                    >
                      <option value="">Select crowd size...</option>
                      <option value="<100">Less than 100</option>
                      <option value="100-300">100 - 300</option>
                      <option value="300-500">300 - 500</option>
            <option value="500+">500+</option>
          </select>
                  </motion.div>

                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="md:col-span-2"
                  >
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      💰 Estimated Budget (₹)
                    </label>
                    <input 
                      name="budget" 
                      type="number" 
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200"
                      placeholder="Enter your budget (optional)"
                    />
                  </motion.div>
        </div>
              </motion.div>
            )}

            {/* Step 2: Support Needs */}
            {currentStep === 2 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
                data-step="2"
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">🎯 What Do You Need Help With?</h2>
                  <p className="text-gray-600">Select all the areas where you need support</p>
      </div>

                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  {needsOptions.map((option, index) => (
                    <motion.label 
                      key={option.value}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`relative flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-md ${
                        form.needs.includes(option.value)
                          ? 'border-indigo-500 bg-indigo-50 shadow-md'
                          : 'border-gray-200 hover:border-indigo-300'
                      }`}
                    >
                      <input 
                        type="checkbox" 
                        name="needs" 
                        value={option.value}
                        onChange={handleChange} 
                        className="sr-only"
                      />
                      <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center mr-3 transition-all duration-200 ${
                        form.needs.includes(option.value)
                          ? 'border-indigo-500 bg-indigo-500'
                          : 'border-gray-300'
                      }`}>
                        {form.needs.includes(option.value) && (
                          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{option.icon}</span>
                          <span className="font-semibold text-gray-800">{option.value}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{option.description}</p>
                      </div>
                    </motion.label>
                  ))}
                </motion.div>

                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="mt-8"
                >
                  <h3 className="font-semibold text-lg mb-4 text-gray-800">🎯 Your Event Priorities (Optional)</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {prioritiesOptions.map((option, index) => (
                      <motion.label 
                        key={option.value}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.7 + index * 0.05 }}
                        className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-sm ${
                          form.priorities.includes(option.value)
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-gray-200 hover:border-purple-300'
                        }`}
                      >
                        <input 
                          type="checkbox" 
                          name="priorities" 
                          value={option.value}
                          onChange={handleChange} 
                          className="mr-2 accent-purple-600"
                        />
                        <span className="mr-2">{option.icon}</span>
                        <span className="text-sm font-medium">{option.value}</span>
                      </motion.label>
            ))}
        </div>
                </motion.div>
              </motion.div>
            )}

            {/* Step 3: Contact Info */}
            {currentStep === 3 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
                data-step="3"
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">📞 Contact Information</h2>
                  <p className="text-gray-600">How can we reach you with your personalized toolkit?</p>
      </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      👤 Your Name *
                    </label>
                    <input 
                      name="name" 
                      required 
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200"
                      placeholder="Enter your full name"
                    />
                  </motion.div>

                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      📱 WhatsApp Number *
                    </label>
                    <input 
                      name="whatsapp" 
                      required 
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200"
                      placeholder="+91 98765 43210"
                    />
                  </motion.div>

                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="md:col-span-2"
                  >
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      📧 Email Address
                    </label>
                    <input 
                      name="email" 
                      type="email" 
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200"
                      placeholder="your.email@college.edu"
                    />
                  </motion.div>

                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      🎭 Your Role
                    </label>
                    <select 
                      name="role" 
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200"
                    >
                      <option value="">Select your role</option>
                      <option value="CR">Class Representative</option>
                      <option value="Event Head">Event Head</option>
                      <option value="Volunteer">Volunteer</option>
                      <option value="Faculty">Faculty</option>
                      <option value="Other">Other</option>
                    </select>
                  </motion.div>

                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      🔗 How did you hear about us?
                    </label>
                    <select 
                      name="referral" 
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200"
                    >
                      <option value="">Select source</option>
                      <option value="Instagram">Instagram</option>
                      <option value="Friend">Friend</option>
                      <option value="WhatsApp Forward">WhatsApp Forward</option>
                      <option value="At College">At College</option>
                      <option value="Dreamventz Team">Dreamventz Team</option>
                    </select>
                  </motion.div>

                  {form.referral === "Friend" && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="md:col-span-2"
                    >
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        👥 Friend's Name
              </label>
                      <input 
                        name="refName" 
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200"
                        placeholder="Enter your friend's name"
                      />
                    </motion.div>
                  )}
        </div>
              </motion.div>
            )}

            {/* Step 4: Submit */}
            {currentStep === 4 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center space-y-6"
                data-step="4"
              >
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">✅ Almost Done!</h2>
                  <p className="text-gray-600">Review your information and submit to get your personalized toolkit</p>
      </div>

                {/* Summary */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gray-50 rounded-xl p-6 text-left"
                >
                  <h3 className="font-semibold text-lg mb-4 text-gray-800">📋 Summary</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div>
                      <p><strong>College:</strong> {form.college || 'Not provided'}</p>
                      <p><strong>Event:</strong> {form.event || 'Not provided'}</p>
                      <p><strong>Date:</strong> {form.date || 'Not provided'}</p>
                      <p><strong>Crowd:</strong> {form.crowd || 'Not provided'}</p>
        </div>
        <div>
                      <p><strong>Name:</strong> {form.name || 'Not provided'}</p>
                      <p><strong>WhatsApp:</strong> {form.whatsapp || 'Not provided'}</p>
                      <p><strong>Needs:</strong> {form.needs.length > 0 ? form.needs.join(', ') : 'None selected'}</p>
        </div>
      </div>
                </motion.div>

                {/* Consent */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="flex items-start space-x-3 p-4 bg-blue-50 rounded-xl border border-blue-200"
                >
                  <input 
                    type="checkbox" 
                    name="consent" 
                    required
                    onChange={handleChange} 
                    className="mt-1 accent-blue-600"
                  />
                  <div className="text-left">
                    <p className="font-medium text-gray-800">I agree to be contacted via WhatsApp</p>
                    <p className="text-sm text-gray-600 mt-1">We'll send you your personalized fest toolkit and provide ongoing support for your event.</p>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* Navigation Buttons */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-between pt-6"
            >
              {currentStep > 1 && (
                <motion.button
                  type="button"
                  onClick={prevStep}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:border-gray-400 transition-all duration-200"
                >
                  ← Previous
                </motion.button>
              )}
              
              {currentStep < 4 ? (
                <motion.button
                  type="button"
                  onClick={nextStep}
                  disabled={!canProceedToNextStep()}
                  whileHover={{ scale: canProceedToNextStep() ? 1.05 : 1 }}
                  whileTap={{ scale: canProceedToNextStep() ? 0.95 : 1 }}
                  className={`ml-auto px-8 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg ${
                    canProceedToNextStep()
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:from-indigo-600 hover:to-purple-600'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <span>Next</span>
                    {canProceedToNextStep() ? (
                      <span>→</span>
                    ) : (
                      <span className="text-xs">(Complete required fields)</span>
                    )}
        </div>
                </motion.button>
              ) : (
                <motion.button
                  type="submit"
                  disabled={isSubmitting || !form.consent}
                  whileHover={{ scale: (isSubmitting || !form.consent) ? 1 : 1.05 }}
                  whileTap={{ scale: (isSubmitting || !form.consent) ? 1 : 0.95 }}
                  className={`ml-auto px-8 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg ${
                    form.consent && !isSubmitting
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {isSubmitting ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Submitting...</span>
        </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <span>🎉 Get My Fest Toolkit + Support</span>
          </div>
        )}
                </motion.button>
              )}
            </motion.div>
          </form>
        </motion.div>
      </motion.div>
      </div>
    </>
  );
}

export default CollegeFestForm;
