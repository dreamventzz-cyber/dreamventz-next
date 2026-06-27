import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FaBuilding, FaMapMarkerAlt, FaPhone, FaEnvelope, FaGlobe, FaUsers, FaUpload, FaPlus, FaTrash, FaInfoCircle, FaCheck, FaSpinner, FaEye, FaEyeSlash } from 'react-icons/fa';
import OtpVerificationStep from '../common/OtpVerificationStep';

// Upload via server endpoint (avoids needing an unsigned Cloudinary preset)
async function uploadToCloudinary(file) {
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL;
  const formData = new FormData();
  formData.append('image', file);
  const res = await fetch(`${BACKEND}/upload/image`, { method: 'POST', body: formData });
  const data = await res.json();
  if (!data.success) throw new Error(data.message || 'Upload failed');
  return data.url;
}

const VenueRegistration = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    location: '',
    capacity: '',
    venueType: '',
    description: '',
    website: '',
    address: '',
    amenities: [''],
    pricing: {
      basePrice: '',
      perPerson: '',
      packages: [{
        name: 'Standard Package',
        price: '',
        description: ''
      }]
    },
    businessHours: {
      monday: { open: '09:00', close: '18:00', closed: false },
      tuesday: { open: '09:00', close: '18:00', closed: false },
      wednesday: { open: '09:00', close: '18:00', closed: false },
      thursday: { open: '09:00', close: '18:00', closed: false },
      friday: { open: '09:00', close: '18:00', closed: false },
      saturday: { open: '09:00', close: '18:00', closed: false },
      sunday: { open: '09:00', close: '18:00', closed: true }
    },
    socialMedia: {
      facebook: '',
      instagram: '',
      twitter: '',
      linkedin: ''
    },
    awards: [''],
    certifications: [''],
    testimonials: [{ name: '', text: '', photo: '' }],
    uniqueSellingPoints: '',
    pricingPackages: [{ name: '', price: '', description: '' }],
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [isExistingVenue, setIsExistingVenue] = useState(false);
  const [portfolioItems, setPortfolioItems] = useState([]); // {type: 'image'|'video', url, caption}
  const [showPreview, setShowPreview] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showTCModal, setShowTCModal] = useState(false);
  const [tcAccepted, setTcAccepted] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);

  // Called by OtpVerificationStep once email is confirmed
  const handleOtpVerified = (verifiedEmail) => {
    setFormData(prev => ({ ...prev, email: verifiedEmail }));
    setOtpVerified(true);
  };

  const totalSteps = 4;

  // Venue types for dropdown
  const venueTypes = [
    'Banquet Hall', 'Resort', 'Beachfront', 'Garden', 'Hotel', 'Community Hall', 'Farmhouse', 'Rooftop', 'Palace', 'Other'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleNestedChange = (parent, field, value) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  const handleArrayChange = (field, index, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayItem = (field) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeArrayItem = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  // Update image/video upload handler
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    toast.loading('Uploading images...', { id: 'upload' });
    
    try {
      const uploadPromises = [];
      
      for (const file of files) {
        if (file.type.startsWith('image/')) {
          uploadPromises.push(uploadToCloudinary(file));
        } else {
          toast.error(`${file.name} is not an image file`);
        }
      }
      
      const urls = await Promise.all(uploadPromises);
      const validUrls = urls.filter(url => typeof url === 'string' && url.trim() !== '');
      if (validUrls.length === 0) {
        toast.error('Upload failed — no images were saved. Check Cloudinary config.', { id: 'upload' });
        return;
      }
      setUploadedImages(prev => [...prev, ...validUrls]);
      toast.success(`${validUrls.length} image(s) uploaded successfully!`, { id: 'upload' });
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload images', { id: 'upload' });
    }
  };

  const removeImage = (index) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleArrayFieldChange = (field, index, value, subfield) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) =>
        i === index ? (subfield ? { ...item, [subfield]: value } : value) : item
      )
    }));
  };
  const addArrayFieldItem = (field, defaultValue) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], defaultValue]
    }));
  };
  const removeArrayFieldItem = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const handlePortfolioUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    toast.loading('Uploading portfolio images...', { id: 'portfolio-upload' });
    
    try {
      const uploadPromises = [];
      
      for (const file of files) {
        if (file.type.startsWith('image/')) {
          uploadPromises.push(uploadToCloudinary(file));
        } else {
          toast.error(`${file.name} is not an image file`);
        }
      }
      
      const urls = await Promise.all(uploadPromises);
      urls.forEach(url => {
        setPortfolioItems(prev => [...prev, { type: 'image', url: url, caption: '' }]);
      });
      
      toast.success('Portfolio images uploaded successfully!', { id: 'portfolio-upload' });
    } catch (error) {
      console.error('Portfolio upload error:', error);
      toast.error('Failed to upload portfolio images', { id: 'portfolio-upload' });
    }
  };
  const handleAddVideoLink = (link) => {
    setPortfolioItems(prev => [...prev, { type: 'video', url: link, caption: '' }]);
  };
  const handlePortfolioCaptionChange = (index, caption) => {
    setPortfolioItems(prev => prev.map((item, i) => i === index ? { ...item, caption } : item));
  };
  const handlePortfolioReorder = (from, to) => {
    setPortfolioItems(prev => {
      const items = [...prev];
      const [moved] = items.splice(from, 1);
      items.splice(to, 0, moved);
      return items;
    });
  };
  const removePortfolioItem = (index) => {
    setPortfolioItems(prev => prev.filter((_, i) => i !== index));
  };

  const validateStep = (step) => {
    switch (step) {
      case 1:
        return formData.name && formData.email && formData.password && formData.confirmPassword && formData.phone && formData.venueType;
      case 2:
        return formData.location && formData.capacity && formData.description;
      case 3:
        return formData.pricing.basePrice && formData.amenities[0];
      case 4:
        return uploadedImages.length > 0;
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep === 1 && formData.password !== formData.confirmPassword) {
        toast.error("Passwords don't match");
        return;
      }
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    } else {
      toast.error("Please fill in all required fields");
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Venue name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    if (!formData.capacity) {
      newErrors.capacity = 'Capacity is required';
    }

    if (!formData.venueType) {
      newErrors.venueType = 'Venue type is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePreview = () => setShowPreview(true);
  const handleEdit = () => setShowPreview(false);

  const handleSaveDraft = () => {
    localStorage.setItem('venueRegistrationDraft', JSON.stringify({ ...formData, portfolioItems }));
    toast.success('Draft saved!');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (currentStep !== totalSteps) return;
    if (uploadedImages.length === 0 && portfolioItems.length === 0) {
      toast.error('Please upload at least one portfolio image or video.');
      return;
    }
    // Check if T&C is accepted
    if (!tcAccepted) {
      setShowTCModal(true);
      toast.error('Please accept the Terms & Conditions to proceed.');
      return;
    }
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setIsLoading(true);

    try {
      // Transform uploadedImages array to extract URL strings
      const photoUrls = uploadedImages.filter(url => url && url.trim() !== '');

      // Validate venueType is not empty
      if (!formData.venueType || formData.venueType.trim() === '') {
        toast.error('Please select a venue type');
        setIsLoading(false);
        return;
      }

      const submissionData = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          location: formData.location,
          city: formData.location, // Backend expects 'city' field
          capacity: parseInt(formData.capacity),
          venueType: formData.venueType, // Backend expects 'venueType' not 'type'
          type: formData.venueType.toLowerCase().replace(/\s+/g, '-'), // Also send as 'type' for model compatibility
          description: formData.description,
          website: formData.website,
          address: formData.address,
          amenities: formData.amenities.filter(amenity => amenity.trim() !== ''),
          pricing: formData.pricing,
          businessHours: formData.businessHours,
          socialMedia: formData.socialMedia,
          photos: photoUrls, // Array of URL strings
          CoverImage: photoUrls.length > 0 ? photoUrls[0] : '', // First photo URL as string
        awards: formData.awards.filter(a => a.trim()),
        certifications: formData.certifications.filter(c => c.trim()),
        testimonials: formData.testimonials.filter(t => t.name && t.text),
        uniqueSellingPoints: formData.uniqueSellingPoints,
        pricingPackages: formData.pricingPackages.filter(p => p.name && p.price),
        portfolio: portfolioItems,
          status: "pending",
          isExistingVenue: isExistingVenue
      };

      console.log('=== Submitting Venue Registration ===');
      console.log('VenueType:', formData.venueType);
      console.log('Photos array:', photoUrls);
      console.log('CoverImage:', submissionData.CoverImage);
      console.log('Full submission data:', submissionData);

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/register`,
        submissionData
      );

      if (response.data.success) {
        toast.success(response.data.message || "Registration successful! Your account is pending admin approval.");
        navigate("/venue-login");
      } else {
        throw new Error(response.data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Registration failed';
      toast.error(errorMessage);
      
      // Set specific field errors if provided by the server
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Basic Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Venue Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter venue name"
                />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Venue Type *</label>
                <select
                  name="venueType"
                  value={formData.venueType}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.venueType ? 'border-red-500' : 'border-gray-300'}`}
                  required
                >
                  <option value="">Select venue type</option>
                  {venueTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                {errors.venueType && <p className="text-red-500 text-sm mt-1">{errors.venueType}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    readOnly
                    className="w-full px-4 py-3 pr-28 border border-green-400 rounded-lg bg-green-50 text-gray-700 outline-none cursor-not-allowed"
                    placeholder="venue@example.com"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600 text-xs font-bold flex items-center gap-1">
                    <FaCheck /> Verified
                  </span>
                </div>
                <p className="text-xs text-green-600 mt-1">✓ Email verified via OTP</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.phone ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="+91 98765 43210"
                />
                {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 pr-12 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.password ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Create a password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 pr-12 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-start">
                <FaInfoCircle className="text-blue-500 mt-1 mr-2 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-blue-900">Are you an existing venue?</h4>
                  <p className="text-sm text-blue-700 mt-1">
                    If you're already listed on our platform, check this to expedite your registration process.
                  </p>
                  <label className="flex items-center mt-2">
                    <input
                      type="checkbox"
                      checked={isExistingVenue}
                      onChange={(e) => setIsExistingVenue(e.target.checked)}
                      className="mr-2"
                    />
                    <span className="text-sm">I am an existing venue on your platform</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Venue Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location *
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.location ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="City, State"
                />
                {errors.location && <p className="text-red-500 text-sm mt-1">{errors.location}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Capacity *
                </label>
                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.capacity ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Maximum number of guests"
                />
                {errors.capacity && <p className="text-red-500 text-sm mt-1">{errors.capacity}</p>}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Full address"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Website
                </label>
                <input
                  type="url"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://yourvenue.com"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.description ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Describe your venue, its unique features, and what makes it special..."
                />
                {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Amenities & Pricing</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amenities *</label>
                {formData.amenities.map((amenity, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={amenity}
                      onChange={(e) => handleArrayChange('amenities', index, e.target.value)}
                      className="flex-1 px-3 py-2 border rounded-md"
                      placeholder="e.g., Parking, Catering, Decoration"
                      required
                    />
                    {formData.amenities.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeArrayItem('amenities', index)}
                        className="px-3 py-2 text-red-600 hover:text-red-800"
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem('amenities')}
                  className="flex items-center text-blue-600 hover:text-blue-800"
                >
                  <FaPlus className="mr-1" />
                  Add another amenity
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Base Price *</label>
                  <input
                    type="text"
                    value={formData.pricing.basePrice}
                    onChange={(e) => handleNestedChange('pricing', 'basePrice', e.target.value)}
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., ₹50,000"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Per Person Cost</label>
                  <input
                    type="text"
                    value={formData.pricing.perPerson}
                    onChange={(e) => handleNestedChange('pricing', 'perPerson', e.target.value)}
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., ₹500 per person"
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Venue Images</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Upload Venue Images *</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <input
                    type="file"
                    multiple
                    accept="image/*,video/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                  />
                  <label htmlFor="image-upload" className="cursor-pointer">
                    <FaUpload className="mx-auto text-gray-400 text-3xl mb-2" />
                    <p className="text-gray-600">Click to upload images or drag and drop</p>
                    <p className="text-sm text-gray-500">PNG, JPG, JPEG up to 10MB each</p>
                  </label>
                </div>
              </div>

              {uploadedImages.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Uploaded Images ({uploadedImages.length})</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {uploadedImages.map((image, index) => (
                      <div key={index} className="relative">
                        <img
                          src={typeof image === 'string' ? image : image?.cloudinaryUrl || image?.publicUrl}
                          alt={`Venue ${index + 1}`}
                          onError={e => { e.target.src = '/placeholder.jpg'; }}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 p-4 bg-green-50 rounded-lg">
              <div className="flex items-start">
                <FaCheck className="text-green-500 mt-1 mr-2 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-green-900">Almost Done!</h4>
                  <p className="text-sm text-green-700 mt-1">
                    After registration, you'll be able to log in and complete your portfolio with additional details, business hours, and social media links.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Show OTP verification screen before the registration form
  if (!otpVerified) {
    return (
      <OtpVerificationStep
        type="venue"
        onVerified={handleOtpVerified}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="bg-blue-100 p-3 rounded-full">
                <FaBuilding className="text-blue-600 text-3xl" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Register Your Venue</h1>
            <p className="text-gray-600">Join our platform and showcase your beautiful venue to couples</p>
          </div>

          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Step {currentStep} of {totalSteps}</span>
              <span className="text-sm text-gray-500">{Math.round((currentStep / totalSteps) * 100)}% Complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(currentStep / totalSteps) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Terms & Conditions Modal */}
          {showTCModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col">
                {/* Modal Header */}
                <div className="flex items-center justify-between p-6 border-b">
                  <h2 className="text-2xl font-bold text-gray-800">Terms & Conditions</h2>
                  <button
                    type="button"
                    onClick={() => setShowTCModal(false)}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    ×
                  </button>
                </div>

                {/* Modal Content - Scrollable */}
                <div className="flex-1 overflow-y-auto p-6 text-sm text-gray-700 leading-relaxed space-y-5">
                  <div className="text-center border-b pb-4 mb-2">
                    <h3 className="text-xl font-extrabold text-gray-900 uppercase tracking-wide leading-tight">
                      Dreamventz Contract
                    </h3>
                  </div>

                  <div>
                    <h4 className="font-bold text-gray-900 mb-1 text-base">1. Engagement</h4>
                    <p>Photographer will provide event photography services for assignments given by DreamVentz only. Work will be offered on an event-to-event basis.</p>
                  </div>

                  <div>
                    <h4 className="font-bold text-gray-900 mb-1 text-base">2. No Direct Client Contact / No Bypass</h4>
                    <p className="mb-2">The Photographer shall not:</p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>Contact DreamVentz clients directly</li>
                      <li> Share personal contact details</li>
                      <li>Accept private bookings from DreamVentz clients</li>
                    </ul>
                    <p className="mt-3 font-bold text-gray-900">Penalty for violation: 3× the event value.</p>
                  </div>

                  <div>
                    <h4 className="font-bold text-gray-900 mb-1 text-base">3. Communication</h4>
                    <p>All communication with clients must happen only through DreamVentz.<br />No private calls, WhatsApp, or social media contact.</p>
                  </div>

                  <div>
                    <h4 className="font-bold text-gray-900 mb-1 text-base">4. Payment Terms</h4>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>All client payments are collected exclusively by DreamVentz.</li>
                      <li>The Photographer must not accept any payment directly from clients.</li>
                      <li>Payment will be released only after:
                        <ul className="list-[circle] list-inside ml-4 mt-1 space-y-1">
                          <li>The event is fully completed, and within the payout schedule decided by DreamVentz</li>
                          <li>All deliverables are submitted as required</li>
                        </ul>
                      </li>
                      <li>DreamVentz reserves the right to withhold or cancel payment if the Photographer violates any rules, fails to complete work, or engages in unprofessional conduct.</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-bold text-gray-900 mb-1 text-base">5. Deliverables</h4>
                    <p>Photographer must submit all photos/edits as instructed by DreamVentz within the required timeline.</p>
                  </div>

                  <div>
                    <h4 className="font-bold text-gray-900 mb-1 text-base">6. Professional Conduct</h4>
                    <p className="mb-1">Photographer must:</p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>Arrive on time</li>
                      <li>Use proper equipment</li>
                      <li>Behave professionally</li>
                      <li>Follow DreamVentz instructions</li>
                      <li>Inform DreamVentz immediately in case of emergency</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-bold text-gray-900 mb-1 text-base">7. Cancellation & No-Show</h4>
                    <p className="mb-1">Cancellation within 24 hours:</p>
                    <p className="ml-2 mb-3">Penalty ₹2,000–₹5,000 + possible removal.</p>
                    <p className="mb-1">No-show or uninformed absence:<br />Permanent removal + penalty equal to full event payout.</p>
                  </div>

                  <div>
                    <h4 className="font-bold text-gray-900 mb-1 text-base">8. Confidentiality</h4>
                    <p>All client information shared by DreamVentz is confidential and cannot be reused or stored for personal business.</p>
                  </div>

                  <div>
                    <h4 className="font-bold text-gray-900 mb-1 text-base">9. Liability</h4>
                    <p>Photographer is responsible for own equipment, conduct, and any damages.<br />DreamVentz is not liable for performance issues caused by Photographer.</p>
                  </div>

                  <div>
                    <h4 className="font-bold text-gray-900 mb-1 text-base">10. Termination</h4>
                    <p className="mb-1">DreamVentz may terminate immediately for:</p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>Direct dealing with clients</li>
                      <li>Unprofessional behaviour</li>
                      <li>Rule violations</li>
                      <li>Complaints or repeated delays</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-bold text-gray-900 mb-1 text-base">11. Governing Law</h4>
                    <p>This Agreement is governed by the laws of India.<br />Jurisdiction: <strong>Mumbai, Maharashtra</strong> .</p>
                  </div>



                  <div className="border-t pt-4 mt-2 text-xs text-gray-500 text-center">
                    <p>By accepting, you acknowledge that you have read and agree to all the terms outlined above.</p>
                  </div>
                </div>

                {/* Modal Footer - Checkbox & Buttons */}
                <div className="border-t p-6 bg-gray-50">
                  <label className="flex items-start gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={tcAccepted}
                      onChange={(e) => setTcAccepted(e.target.checked)}
                      className="w-5 h-5 mt-1 text-blue-600 rounded cursor-pointer"
                    />
                    <span className="text-sm text-gray-700">
                      I agree to the Terms & Conditions and accept the venue partner agreement
                    </span>
                  </label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowTCModal(false);
                        setTcAccepted(false);
                      }}
                      className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (tcAccepted) {
                          setShowTCModal(false);
                          // Resume form submission
                          handleSubmit({ preventDefault: () => {} });
                        } else {
                          toast.error('Please accept the terms to continue');
                        }
                      }}
                      disabled={!tcAccepted}
                      className={`flex-1 px-4 py-2 rounded-lg text-white font-semibold ${
                        tcAccepted
                          ? 'bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 shadow-lg'
                          : 'bg-gray-400 cursor-not-allowed'
                      }`}
                    >
                      Accept & Continue
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step Content */}
          <form onSubmit={handleSubmit}>
            {renderStepContent()}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8">
              <button
                type="button"
                onClick={prevStep}
                disabled={currentStep === 1}
                className={`px-6 py-2 rounded-md ${
                  currentStep === 1
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-gray-600 text-white hover:bg-gray-700'
                }`}
              >
                Previous
              </button>

              {currentStep < totalSteps ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-md hover:from-blue-600 hover:to-indigo-600"
                >
                  Next
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="px-6 py-2 rounded-md bg-gray-200 text-gray-700 hover:bg-gray-300"
                  >
                    Save as Draft
                  </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`px-6 py-2 rounded-md flex items-center ${
                    isLoading
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600'
                  } text-white`}
                >
                  {isLoading ? (
                    <>
                      <FaSpinner className="animate-spin mr-2" />
                      Submitting...
                    </>
                  ) : (
                    'Complete Registration'
                  )}
                </button>
                </div>
              )}
            </div>
          </form>

          {/* Footer Links */}
          <div className="mt-8 text-center text-sm text-gray-600">
            <p>
              Already have an account?{' '}
              <a href="/venue-login" className="text-blue-600 hover:text-blue-500">
                Sign in here
              </a>
            </p>
            <p className="mt-2">
              Are you an existing venue?{' '}
              <a href="/venue-claim" className="text-blue-600 hover:text-blue-500">
                Claim your venue
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VenueRegistration; 