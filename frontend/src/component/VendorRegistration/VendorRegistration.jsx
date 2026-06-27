import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { FaUpload, FaPlus, FaTrash, FaInfoCircle, FaCheck, FaSpinner, FaEye, FaEyeSlash } from 'react-icons/fa';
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

const VendorRegistration = () => {
  const [showTCModal, setShowTCModal] = useState(false);
  const [tcAccepted, setTcAccepted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    businessName: '',
    description: '',
    location: '',
    businessType: '',
    services: [''],
    pricing: {
      package: '',
      price: ''
    },
    contact: {
      phone: '',
      email: '',
      website: ''
    },
    CoverImage: '',
    businessDetails: {
      experience: '',
      teamSize: '',
      specialties: []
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
    // Photography filter fields
    venueMood: '',
    modes: [],
    // Mehndi filter fields
    mehndiDesignStyle: [],
    mehndiOccasion: [],
    mehndiServiceType: [],
    // Makeup filter fields
    makeupCategory: [],
    makeupStyle: [],
    makeupOccasion: [],
    makeupServiceType: [],
    makeupTrialAvailability: '',
    // Catering filter fields
    cateringCuisineType: [],
    cateringFoodPreference: [],
    cateringMenuType: [],
    cateringOccasion: [],
    cateringGuestCapacity: '',
    cateringServiceType: [],
    cateringStaffProvided: [],
    // DJ/Music filter fields
    djPerformanceType: [],
    djEventSpecialization: [],
    djBandSize: '',
    djLanguage: [],
    djEquipment: [],
    djCrowdSize: '',
    // Decoration filter fields
    decorEventType: [],
    decorCategory: '',
    decorTheme: [],
    decorGuestCapacity: '',
    decorServiceType: [],
    decorCustomization: [],
    // Artist filter fields
    artistCategory: [],
    artistPerformanceStyle: [],
    artistOccasion: [],
    artistCustomPerformance: [],
    artistEquipment: [],
    artistSetupType: [],
    artistLanguage: [],
    // Invite & Gifts filter fields
    inviteType: [],
    inviteDesignStyle: [],
    inviteLanguage: [],
    invitePrintingOption: [],
    inviteCustomization: '',
    giftType: [],
    giftPersonalization: [],
    giftCategory: [],
    giftPackaging: [],
    giftTheme: [],
    bulkOrderSupport: '',
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [portfolioItems, setPortfolioItems] = useState([]); // {type: 'image'|'video', url, caption}
  const [isExistingVendor, setIsExistingVendor] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const navigate = useNavigate();

  const totalSteps = 4;

  // Called by OtpVerificationStep once email is confirmed
  const handleOtpVerified = (verifiedEmail) => {
    setFormData(prev => ({ ...prev, email: verifiedEmail }));
    setOtpVerified(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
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
    toast.loading('Uploading images...', { id: 'img-upload' });
    let uploaded = 0;
    for (const file of files) {
      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        try {
          const cloudinaryUrl = await uploadToCloudinary(file);
          setUploadedImages(prev => [...prev, { cloudinaryUrl, publicUrl: cloudinaryUrl }]);
          uploaded++;
        } catch (err) {
          console.error('Upload error:', err);
          toast.error(`Failed to upload ${file.name}`, { id: 'img-upload' });
        }
      }
    }
    if (uploaded > 0) {
      toast.success(`${uploaded} image(s) uploaded!`, { id: 'img-upload' });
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

  // Toggle item in multiselect array fields
  const toggleMultiSelectItem = (fieldName, value) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: prev[fieldName].includes(value)
        ? prev[fieldName].filter(item => item !== value)
        : [...prev[fieldName], value]
    }));
  };

  // Get multiselect options based on field name
  const getMultiSelectOptions = (fieldName) => {
    const optionsMap = {
      mehndiDesignStyle: ['Bridal Mehndi', 'Arabic Mehndi', 'Indo-Arabic', 'Traditional Indian', 'Minimal / Modern', 'Portrait Mehndi'],
      mehndiOccasion: ['Wedding', 'Engagement', 'Festival', 'Party / Casual'],
      mehndiServiceType: ['Home Service', 'Studio Visit', 'Destination Wedding'],
      makeupCategory: ['Bridal Makeup', 'Party Makeup', 'Engagement Makeup', 'HD Makeup', 'Airbrush Makeup', 'Fashion / Editorial'],
      makeupStyle: ['Natural / Nude', 'Glam / Heavy', 'Matte Look', 'Dewy Look', 'Minimal Look'],
      makeupOccasion: ['Wedding', 'Engagement', 'Reception', 'Pre-wedding Shoot', 'Festival / Party'],
      makeupServiceType: ['Home Service', 'Studio Visit', 'Destination Wedding'],
      cateringCuisineType: ['North Indian', 'South Indian', 'Chinese', 'Italian', 'Continental', 'Multi-cuisine'],
      cateringFoodPreference: ['Veg Only', 'Non-veg', 'Jain Food', 'Vegan Options'],
      cateringMenuType: ['Buffet', 'Plated Service', 'Live Counters', 'Snacks Only', 'Full-course Meals'],
      cateringOccasion: ['Wedding', 'Corporate Event', 'Birthday'],
      cateringServiceType: ['Indoor Catering', 'Outdoor Catering', 'Destination Events'],
      cateringStaffProvided: ['Servers', 'Chefs', 'Event Manager'],
      djPerformanceType: ['DJ', 'Live Band', 'Solo Singer', 'Instrumental Band'],
      djEventSpecialization: ['Wedding DJ', 'Club DJ', 'Corporate Events', 'Private Parties'],
      djLanguage: ['Hindi', 'English', 'Punjabi', 'Marathi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam'],
      djEquipment: ['Light Show', 'Sound System', 'Microphone Setup', 'Smoke Machine', 'LED Display'],
      decorEventType: ['Wedding', 'Engagement', 'Birthday', 'Corporate Events'],
      decorTheme: ['Floral', 'Royal / Palace', 'Minimal / Elegant', 'Rustic / Vintage', 'Modern / Luxury', 'Traditional Indian'],
      decorServiceType: ['Indoor Decor', 'Outdoor Decor', 'Full Setup'],
      decorCustomization: ['Custom Designs', 'Theme-based', 'Budget-friendly', 'Premium'],
      artistCategory: ['Singer', 'Dancer', 'Live Painter', 'Sketch Artist', 'Magician', 'Stand-up Comedian', 'Anchor / MC'],
      artistPerformanceStyle: ['Solo Performance', 'Group Performance', 'Interactive'],
      artistOccasion: ['Wedding', 'Birthday', 'Corporate Event', 'College Event'],
      artistCustomPerformance: ['Bollywood', 'Classical', 'Contemporary', 'Comedy', 'Magic Show'],
      artistEquipment: ['Sound System', 'Lighting', 'Stage Setup', 'Props'],
      artistSetupType: ['Indoor', 'Outdoor'],
      artistLanguage: ['Hindi', 'English', 'Punjabi'],
      inviteType: ['Wedding Invitation', 'Engagement Invite', 'Birthday Invite', 'Corporate Invite'],
      inviteDesignStyle: ['Traditional', 'Modern', 'Minimalist', 'Ethnic', 'Luxe'],
      inviteLanguage: ['English', 'Hindi', 'Regional'],
      invitePrintingOption: ['Digital', 'Print', 'Both'],
      giftType: ['Return Gifts', 'Personalized Gifts', 'Corporate Gifts', 'Wedding Hampers', 'Festive Gifts'],
      giftPersonalization: ['Engraving', 'Custom Packaging', 'Custom Message'],
      giftCategory: ['Jewelry', 'Collectibles', 'Home Decor', 'Food Items', 'Experience'],
      giftPackaging: ['Standard', 'Premium', 'Luxury', 'Eco-friendly'],
      giftTheme: ['Wedding', 'Corporate', 'Festive', 'Personal'],
    };
    return optionsMap[fieldName] || [];
  };

  const handlePortfolioUpload = async (e) => {
    const files = Array.from(e.target.files);
    setIsLoading(true);
    try {
      for (const file of files) {
        if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
          const cloudinaryUrl = await uploadToCloudinary(file);
          setPortfolioItems(prev => [...prev, { 
            type: file.type.startsWith('image/') ? 'image' : 'video', 
            url: cloudinaryUrl, 
            caption: '' 
          }]);

        }
      }
      toast.success('Portfolio items uploaded successfully!');
    } catch (error) {
      toast.error('Failed to upload some items');
      console.error('Portfolio upload error:', error);
    } finally {
      setIsLoading(false);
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

  const handlePreview = () => setShowPreview(true);
  const handleEdit = () => setShowPreview(false);

  const validateStep = (step) => {
    switch (step) {
      case 1:
        return formData.name && formData.email && formData.phone && formData.password && formData.confirmPassword && formData.businessType;
      case 2:
        return formData.businessName && formData.description && formData.location;
      case 3:
        return formData.services[0] && formData.pricing.package && formData.pricing.price;
      case 4:
        return uploadedImages.length > 0 || portfolioItems.length > 0;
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
      // Show specific error message for step 4 (portfolio/images)
      if (currentStep === 4) {
        toast.error("Please upload at least one portfolio image or media to continue", {
          duration: 4000,
          icon: '📸'
        });
      } else {
        toast.error("Please fill in all required fields");
      }
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSaveDraft = () => {
    localStorage.setItem('vendorRegistrationDraft', JSON.stringify({ ...formData, portfolioItems }));
    toast.success('Draft saved!');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Prevent submission if not on last step
    if (currentStep !== totalSteps) return;
    // Prevent submission if no uploaded images or portfolio items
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
    setIsLoading(true);

    // Pre-submit check for required fields
    const requiredFields = [
      { key: 'businessName', label: 'Business Name' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'password', label: 'Password' },
      { key: 'businessType', label: 'Business Type' },
      { key: 'location', label: 'City' },
    ];
    for (const field of requiredFields) {
      if (!formData[field.key] || formData[field.key].trim() === '') {
        toast.error(`${field.label} is required`);
        setIsLoading(false);
        return;
      }
    }

    try {
      // Transform uploadedImages array to extract URL strings
      const photoUrls = uploadedImages.map(img => {
        if (typeof img === 'string') return img;
        return img.cloudinaryUrl || img.publicUrl || '';
      }).filter(url => url !== '');

      // Map fields according to backend expectations
      const submissionData = {
        name: formData.businessName, // Backend expects business name as 'name'
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        businessType: formData.businessType,
        city: formData.location,
        description: formData.description,
        location: formData.location,
        services: formData.services.filter(service => service.trim() !== ''),
        pricing: formData.pricing,
        contact: {
          phone: formData.contact.phone || formData.phone,
          email: formData.contact.email || formData.email,
          website: formData.contact.website || ''
        },
        photos: photoUrls, // Array of URL strings
        CoverImage: photoUrls.length > 0 ? photoUrls[0] : '', // First photo URL as string
        businessDetails: formData.businessDetails,
        businessHours: formData.businessHours,
        socialMedia: formData.socialMedia,
        awards: formData.awards.filter(a => a.trim()),
        certifications: formData.certifications.filter(c => c.trim()),
        testimonials: formData.testimonials.filter(t => t.name && t.text),
        uniqueSellingPoints: formData.uniqueSellingPoints,
        pricingPackages: formData.pricingPackages.filter(p => p.name && p.price),
        portfolio: portfolioItems,
        status: "pending",
        isExistingVendor: isExistingVendor,
        // Category-specific filter fields
        venueMood: formData.venueMood || '',
        modes: formData.modes || [],
        mehndiDesignStyle: formData.mehndiDesignStyle || [],
        mehndiOccasion: formData.mehndiOccasion || [],
        mehndiServiceType: formData.mehndiServiceType || [],
        makeupCategory: formData.makeupCategory || [],
        makeupStyle: formData.makeupStyle || [],
        makeupOccasion: formData.makeupOccasion || [],
        makeupServiceType: formData.makeupServiceType || [],
        makeupTrialAvailability: formData.makeupTrialAvailability || '',
        cateringCuisineType: formData.cateringCuisineType || [],
        cateringFoodPreference: formData.cateringFoodPreference || [],
        cateringMenuType: formData.cateringMenuType || [],
        cateringOccasion: formData.cateringOccasion || [],
        cateringGuestCapacity: formData.cateringGuestCapacity || '',
        cateringServiceType: formData.cateringServiceType || [],
        cateringStaffProvided: formData.cateringStaffProvided || [],
        djPerformanceType: formData.djPerformanceType || [],
        djEventSpecialization: formData.djEventSpecialization || [],
        djBandSize: formData.djBandSize || '',
        djLanguage: formData.djLanguage || [],
        djEquipment: formData.djEquipment || [],
        djCrowdSize: formData.djCrowdSize || '',
        decorEventType: formData.decorEventType || [],
        decorCategory: formData.decorCategory || '',
        decorTheme: formData.decorTheme || [],
        decorGuestCapacity: formData.decorGuestCapacity || '',
        decorServiceType: formData.decorServiceType || [],
        decorCustomization: formData.decorCustomization || [],
        artistCategory: formData.artistCategory || [],
        artistPerformanceStyle: formData.artistPerformanceStyle || [],
        artistOccasion: formData.artistOccasion || [],
        artistCustomPerformance: formData.artistCustomPerformance || [],
        artistEquipment: formData.artistEquipment || [],
        artistSetupType: formData.artistSetupType || [],
        artistLanguage: formData.artistLanguage || [],
        inviteType: formData.inviteType || [],
        inviteDesignStyle: formData.inviteDesignStyle || [],
        inviteLanguage: formData.inviteLanguage || [],
        invitePrintingOption: formData.invitePrintingOption || [],
        inviteCustomization: formData.inviteCustomization || '',
        giftType: formData.giftType || [],
        giftPersonalization: formData.giftPersonalization || [],
        giftCategory: formData.giftCategory || [],
        giftPackaging: formData.giftPackaging || [],
        giftTheme: formData.giftTheme || [],
        bulkOrderSupport: formData.bulkOrderSupport || ''
      };

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/register`,
        submissionData,
        { withCredentials: true }
      );

      if (response.data.success) {
        toast.success(response.data.message || "Registration successful! Your account is pending admin approval.");
        navigate("/vendorlogin");
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Something went wrong.";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const renderStepContent = () => {
    if (showPreview) {
      // Preview step
      return (
        <div className="space-y-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Preview Your Gig</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-bold">Business Name:</h4>
            <p>{formData.businessName}</p>
            <h4 className="font-bold mt-2">Description:</h4>
            <p>{formData.description}</p>
            <h4 className="font-bold mt-2">Unique Selling Points:</h4>
            <p>{formData.uniqueSellingPoints}</p>
            <h4 className="font-bold mt-2">Awards:</h4>
            <ul>{formData.awards.filter(a=>a).map((a,i)=>(<li key={i}>{a}</li>))}</ul>
            <h4 className="font-bold mt-2">Certifications:</h4>
            <ul>{formData.certifications.filter(c=>c).map((c,i)=>(<li key={i}>{c}</li>))}</ul>
            <h4 className="font-bold mt-2">Testimonials:</h4>
            <ul>{formData.testimonials.filter(t=>t.name&&t.text).map((t,i)=>(<li key={i}><b>{t.name}:</b> {t.text}</li>))}</ul>
            <h4 className="font-bold mt-2">Pricing Packages:</h4>
            <ul>{formData.pricingPackages.filter(p=>p.name&&p.price).map((p,i)=>(<li key={i}><b>{p.name}:</b> ₹{p.price} - {p.description}</li>))}</ul>
            <h4 className="font-bold mt-2">Portfolio:</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {portfolioItems.map((item,i)=>(
                <div key={i} className="relative">
                  {item.type==='image' ? (
                    <img
                      src={item.url}
                      alt={`Portfolio ${i+1}`}
                      onError={e => {
                        if (item.publicUrl) e.target.src = item.publicUrl;
                        else e.target.src = '/placeholder.jpg';
                      }}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                  ) : (
                    <iframe
                      src={item.url}
                      title={`Video ${i+1}`}
                      className="w-full h-24 rounded-lg"
                      allowFullScreen
                    ></iframe>
                  )}
                  <div className="text-xs mt-1">{item.caption}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-4 mt-6">
            <button type="button" onClick={handleEdit} className="px-6 py-2 bg-gray-300 hover:bg-gray-400 rounded-lg font-semibold">Edit</button>
            <button type="submit" disabled={isLoading} className="px-6 py-2 bg-gradient-to-r from-blue-600 to-[#0B71B9] hover:from-blue-700 hover:to-[#0B71B9]/80 text-white rounded-lg font-semibold shadow-lg flex items-center">{isLoading ? (<><FaSpinner className="animate-spin mr-2" />Submitting...</>) : 'Submit'}</button>
          </div>
        </div>
      );
    }
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-gradient-to-r from-blue-600 to-[#0B71B9] rounded-full flex items-center justify-center text-white font-bold">1</span>
              Basic Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all bg-gray-50"
                  placeholder="Your full name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all bg-gray-50"
                  placeholder="your@email.com"
                  required
                />
                <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">Email Address *</label>
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    readOnly
                    className="w-full px-4 py-3 pr-12 border border-green-400 rounded-lg bg-green-50 text-gray-700 outline-none cursor-not-allowed"
                    placeholder="your@email.com"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600 text-xs font-bold flex items-center gap-1">
                    <FaCheck /> Verified
                  </span>
                </div>
                <p className="text-xs text-green-600 mt-1">✓ Email verified via OTP</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all bg-gray-50"
                  placeholder="+91 98765 43210"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">Business Type *</label>
                <select
                  name="businessType"
                  value={formData.businessType}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all bg-gray-50"
                  required
                >
                  <option value="">Select business type</option>
                  <option value="photography">Photography</option>
                  <option value="mehndi">Mehndi</option>
                  <option value="makeup">Makeup & Beauty</option>
                  <option value="catering">Catering</option>
                  <option value="music">Music & Entertainment</option>
                  <option value="decoration">Decoration</option>
                  <option value="artist">Artist</option>
                  <option value="invite-gifts">Invites & Gifts</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">Password *</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all bg-gray-50"
                    placeholder="Create a password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">Confirm Password *</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all bg-gray-50"
                    placeholder="Confirm your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-[#0B71B9]/10 rounded-lg border-l-4 border-blue-500">
              <div className="flex items-start">
                <FaInfoCircle className="text-blue-600 mt-1 mr-3 flex-shrink-0 text-lg" />
                <div>
                  <h4 className="font-semibold text-blue-900">Are you an existing vendor?</h4>
                  <p className="text-sm text-blue-700 mt-1">
                    If you're already listed on our platform, check this to expedite your registration process.
                  </p>
                  <label className="flex items-center mt-3">
                    <input
                      type="checkbox"
                      checked={isExistingVendor}
                      onChange={(e) => setIsExistingVendor(e.target.checked)}
                      className="mr-2 w-4 h-4 text-blue-600 rounded"
                    />
                    <span className="text-sm">I am an existing vendor on your platform</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-gradient-to-r from-blue-600 to-[#0B71B9] rounded-full flex items-center justify-center text-white font-bold">2</span>
              Business Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">Business Name *</label>
                <input
                  type="text"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all bg-gray-50"
                  placeholder="Your business name"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">Location *</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all bg-gray-50"
                  placeholder="City, State"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all bg-gray-50"
                  placeholder="Tell us about your business, experience, and what makes you unique..."
                  required
                />
              </div>

              {/* PHOTOGRAPHY FIELDS */}
              {formData.businessType === 'photography' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Venue Mood</label>
                    <select value={formData.venueMood} onChange={(e) => handleChange({target: {name: 'venueMood', value: e.target.value}})} className="w-full px-3 py-2 border rounded-md">
                      <option value="">Select mood</option>
                      <option value="wedding">Wedding</option>
                      <option value="corporate">Corporate</option>
                      <option value="both">Both</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Photography Modes</label>
                    <div className="space-y-2">
                      {['traditional photography', 'traditional videography', 'cinematography', 'drone', 'candid'].map(mode => (
                        <label key={mode} className="flex items-center">
                          <input type="checkbox" checked={formData.modes.includes(mode)} onChange={(e) => setFormData(prev => ({...prev, modes: e.target.checked ? [...prev.modes, mode] : prev.modes.filter(m => m !== mode)}))} className="mr-2" />
                          {mode}
                        </label>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* MEHNDI FIELDS */}
              {formData.businessType === 'mehndi' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Design Style (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('mehndiDesignStyle').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.mehndiDesignStyle.includes(option)} onChange={() => toggleMultiSelectItem('mehndiDesignStyle', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.mehndiDesignStyle.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.mehndiDesignStyle.map(item => (
                          <span key={item} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('mehndiDesignStyle', item)} className="text-blue-600 hover:text-blue-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Occasion (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('mehndiOccasion').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.mehndiOccasion.includes(option)} onChange={() => toggleMultiSelectItem('mehndiOccasion', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.mehndiOccasion.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.mehndiOccasion.map(item => (
                          <span key={item} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('mehndiOccasion', item)} className="text-blue-600 hover:text-blue-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Service Type (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('mehndiServiceType').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.mehndiServiceType.includes(option)} onChange={() => toggleMultiSelectItem('mehndiServiceType', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.mehndiServiceType.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.mehndiServiceType.map(item => (
                          <span key={item} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('mehndiServiceType', item)} className="text-blue-600 hover:text-blue-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* MAKEUP FIELDS */}
              {formData.businessType === 'makeup' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Makeup Category (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('makeupCategory').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.makeupCategory.includes(option)} onChange={() => toggleMultiSelectItem('makeupCategory', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.makeupCategory.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.makeupCategory.map(item => (
                          <span key={item} className="bg-pink-100 text-pink-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('makeupCategory', item)} className="text-pink-600 hover:text-pink-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Makeup Style (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('makeupStyle').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.makeupStyle.includes(option)} onChange={() => toggleMultiSelectItem('makeupStyle', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.makeupStyle.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.makeupStyle.map(item => (
                          <span key={item} className="bg-pink-100 text-pink-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('makeupStyle', item)} className="text-pink-600 hover:text-pink-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Occasion (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('makeupOccasion').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.makeupOccasion.includes(option)} onChange={() => toggleMultiSelectItem('makeupOccasion', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.makeupOccasion.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.makeupOccasion.map(item => (
                          <span key={item} className="bg-pink-100 text-pink-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('makeupOccasion', item)} className="text-pink-600 hover:text-pink-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Service Type (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('makeupServiceType').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.makeupServiceType.includes(option)} onChange={() => toggleMultiSelectItem('makeupServiceType', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.makeupServiceType.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.makeupServiceType.map(item => (
                          <span key={item} className="bg-pink-100 text-pink-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('makeupServiceType', item)} className="text-pink-600 hover:text-pink-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Trial Availability</label>
                    <select value={formData.makeupTrialAvailability} onChange={(e) => handleChange({target: {name: 'makeupTrialAvailability', value: e.target.value}})} className="w-full px-3 py-2 border rounded-md">
                      <option value="">Select trial option</option>
                      <option value="trial_included">Trial Included</option>
                      <option value="paid_trial">Paid Trial</option>
                      <option value="no_trial">No Trial</option>
                    </select>
                  </div>
                </>
              )}

              {/* CATERING FIELDS */}
              {formData.businessType === 'catering' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Cuisine Type (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('cateringCuisineType').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.cateringCuisineType.includes(option)} onChange={() => toggleMultiSelectItem('cateringCuisineType', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.cateringCuisineType.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.cateringCuisineType.map(item => (
                          <span key={item} className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('cateringCuisineType', item)} className="text-orange-600 hover:text-orange-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Food Preference (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('cateringFoodPreference').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.cateringFoodPreference.includes(option)} onChange={() => toggleMultiSelectItem('cateringFoodPreference', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.cateringFoodPreference.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.cateringFoodPreference.map(item => (
                          <span key={item} className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('cateringFoodPreference', item)} className="text-orange-600 hover:text-orange-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Menu Type (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('cateringMenuType').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.cateringMenuType.includes(option)} onChange={() => toggleMultiSelectItem('cateringMenuType', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.cateringMenuType.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.cateringMenuType.map(item => (
                          <span key={item} className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('cateringMenuType', item)} className="text-orange-600 hover:text-orange-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Occasion (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('cateringOccasion').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.cateringOccasion.includes(option)} onChange={() => toggleMultiSelectItem('cateringOccasion', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.cateringOccasion.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.cateringOccasion.map(item => (
                          <span key={item} className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('cateringOccasion', item)} className="text-orange-600 hover:text-orange-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Guest Capacity</label>
                    <select value={formData.cateringGuestCapacity} onChange={(e) => handleChange({target: {name: 'cateringGuestCapacity', value: e.target.value}})} className="w-full px-3 py-2 border rounded-md">
                      <option value="">Select capacity</option>
                      <option value="small">Small (10-50)</option>
                      <option value="medium">Medium (50-200)</option>
                      <option value="large">Large (200+)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Service Type (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('cateringServiceType').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.cateringServiceType.includes(option)} onChange={() => toggleMultiSelectItem('cateringServiceType', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.cateringServiceType.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.cateringServiceType.map(item => (
                          <span key={item} className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('cateringServiceType', item)} className="text-orange-600 hover:text-orange-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Staff Provided (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('cateringStaffProvided').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.cateringStaffProvided.includes(option)} onChange={() => toggleMultiSelectItem('cateringStaffProvided', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.cateringStaffProvided.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.cateringStaffProvided.map(item => (
                          <span key={item} className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('cateringStaffProvided', item)} className="text-orange-600 hover:text-orange-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* MUSIC FIELDS */}
              {formData.businessType === 'music' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Performance Type (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('djPerformanceType').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.djPerformanceType.includes(option)} onChange={() => toggleMultiSelectItem('djPerformanceType', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.djPerformanceType.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.djPerformanceType.map(item => (
                          <span key={item} className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('djPerformanceType', item)} className="text-purple-600 hover:text-purple-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Event Specialization (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('djEventSpecialization').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.djEventSpecialization.includes(option)} onChange={() => toggleMultiSelectItem('djEventSpecialization', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.djEventSpecialization.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.djEventSpecialization.map(item => (
                          <span key={item} className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('djEventSpecialization', item)} className="text-purple-600 hover:text-purple-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Band Size</label>
                    <select value={formData.djBandSize} onChange={(e) => handleChange({target: {name: 'djBandSize', value: e.target.value}})} className="w-full px-3 py-2 border rounded-md">
                      <option value="">Select size</option>
                      <option value="solo_performer">Solo Performer</option>
                      <option value="duo">Duo</option>
                      <option value="small_band">Small Band (3-5)</option>
                      <option value="large_band">Large Band (6+)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Languages (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('djLanguage').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.djLanguage.includes(option)} onChange={() => toggleMultiSelectItem('djLanguage', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.djLanguage.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.djLanguage.map(item => (
                          <span key={item} className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('djLanguage', item)} className="text-purple-600 hover:text-purple-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Equipment (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('djEquipment').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.djEquipment.includes(option)} onChange={() => toggleMultiSelectItem('djEquipment', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.djEquipment.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.djEquipment.map(item => (
                          <span key={item} className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('djEquipment', item)} className="text-purple-600 hover:text-purple-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* DECORATION FIELDS */}
              {formData.businessType === 'decoration' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Event Type (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('decorEventType').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.decorEventType.includes(option)} onChange={() => toggleMultiSelectItem('decorEventType', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.decorEventType.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.decorEventType.map(item => (
                          <span key={item} className="bg-rose-100 text-rose-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('decorEventType', item)} className="text-rose-600 hover:text-rose-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Theme / Style (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('decorTheme').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.decorTheme.includes(option)} onChange={() => toggleMultiSelectItem('decorTheme', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.decorTheme.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.decorTheme.map(item => (
                          <span key={item} className="bg-rose-100 text-rose-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('decorTheme', item)} className="text-rose-600 hover:text-rose-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Service Type (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('decorServiceType').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.decorServiceType.includes(option)} onChange={() => toggleMultiSelectItem('decorServiceType', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.decorServiceType.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.decorServiceType.map(item => (
                          <span key={item} className="bg-rose-100 text-rose-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('decorServiceType', item)} className="text-rose-600 hover:text-rose-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Customization (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('decorCustomization').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.decorCustomization.includes(option)} onChange={() => toggleMultiSelectItem('decorCustomization', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.decorCustomization.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.decorCustomization.map(item => (
                          <span key={item} className="bg-rose-100 text-rose-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('decorCustomization', item)} className="text-rose-600 hover:text-rose-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* ARTIST FIELDS */}
              {formData.businessType === 'artist' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Artist Category (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('artistCategory').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.artistCategory.includes(option)} onChange={() => toggleMultiSelectItem('artistCategory', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.artistCategory.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.artistCategory.map(item => (
                          <span key={item} className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('artistCategory', item)} className="text-yellow-600 hover:text-yellow-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Performance Style (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('artistPerformanceStyle').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.artistPerformanceStyle.includes(option)} onChange={() => toggleMultiSelectItem('artistPerformanceStyle', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.artistPerformanceStyle.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.artistPerformanceStyle.map(item => (
                          <span key={item} className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('artistPerformanceStyle', item)} className="text-yellow-600 hover:text-yellow-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Occasion (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('artistOccasion').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.artistOccasion.includes(option)} onChange={() => toggleMultiSelectItem('artistOccasion', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.artistOccasion.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.artistOccasion.map(item => (
                          <span key={item} className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('artistOccasion', item)} className="text-yellow-600 hover:text-yellow-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Custom Performance Types (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('artistCustomPerformance').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.artistCustomPerformance.includes(option)} onChange={() => toggleMultiSelectItem('artistCustomPerformance', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.artistCustomPerformance.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.artistCustomPerformance.map(item => (
                          <span key={item} className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('artistCustomPerformance', item)} className="text-yellow-600 hover:text-yellow-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Equipment (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('artistEquipment').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.artistEquipment.includes(option)} onChange={() => toggleMultiSelectItem('artistEquipment', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.artistEquipment.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.artistEquipment.map(item => (
                          <span key={item} className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('artistEquipment', item)} className="text-yellow-600 hover:text-yellow-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Setup Type (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('artistSetupType').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.artistSetupType.includes(option)} onChange={() => toggleMultiSelectItem('artistSetupType', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.artistSetupType.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.artistSetupType.map(item => (
                          <span key={item} className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('artistSetupType', item)} className="text-yellow-600 hover:text-yellow-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Languages (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('artistLanguage').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.artistLanguage.includes(option)} onChange={() => toggleMultiSelectItem('artistLanguage', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.artistLanguage.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.artistLanguage.map(item => (
                          <span key={item} className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('artistLanguage', item)} className="text-yellow-600 hover:text-yellow-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* INVITE & GIFTS FIELDS */}
              {formData.businessType === 'invite-gifts' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Invitation Type (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('inviteType').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.inviteType.includes(option)} onChange={() => toggleMultiSelectItem('inviteType', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.inviteType.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.inviteType.map(item => (
                          <span key={item} className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('inviteType', item)} className="text-teal-600 hover:text-teal-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Design Style (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('inviteDesignStyle').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.inviteDesignStyle.includes(option)} onChange={() => toggleMultiSelectItem('inviteDesignStyle', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.inviteDesignStyle.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.inviteDesignStyle.map(item => (
                          <span key={item} className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('inviteDesignStyle', item)} className="text-teal-600 hover:text-teal-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Languages (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('inviteLanguage').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.inviteLanguage.includes(option)} onChange={() => toggleMultiSelectItem('inviteLanguage', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.inviteLanguage.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.inviteLanguage.map(item => (
                          <span key={item} className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('inviteLanguage', item)} className="text-teal-600 hover:text-teal-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Printing Option (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('invitePrintingOption').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.invitePrintingOption.includes(option)} onChange={() => toggleMultiSelectItem('invitePrintingOption', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.invitePrintingOption.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.invitePrintingOption.map(item => (
                          <span key={item} className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('invitePrintingOption', item)} className="text-teal-600 hover:text-teal-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Gift Type (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('giftType').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.giftType.includes(option)} onChange={() => toggleMultiSelectItem('giftType', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.giftType.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.giftType.map(item => (
                          <span key={item} className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('giftType', item)} className="text-teal-600 hover:text-teal-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Personalization Options (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('giftPersonalization').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.giftPersonalization.includes(option)} onChange={() => toggleMultiSelectItem('giftPersonalization', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.giftPersonalization.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.giftPersonalization.map(item => (
                          <span key={item} className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('giftPersonalization', item)} className="text-teal-600 hover:text-teal-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Gift Category (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('giftCategory').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.giftCategory.includes(option)} onChange={() => toggleMultiSelectItem('giftCategory', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.giftCategory.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.giftCategory.map(item => (
                          <span key={item} className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('giftCategory', item)} className="text-teal-600 hover:text-teal-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Packaging (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('giftPackaging').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.giftPackaging.includes(option)} onChange={() => toggleMultiSelectItem('giftPackaging', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.giftPackaging.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.giftPackaging.map(item => (
                          <span key={item} className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('giftPackaging', item)} className="text-teal-600 hover:text-teal-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Gift Theme (Select Multiple)</label>
                    <div className="space-y-2">
                      {getMultiSelectOptions('giftTheme').map(option => (
                        <label key={option} className="flex items-center">
                          <input type="checkbox" checked={formData.giftTheme.includes(option)} onChange={() => toggleMultiSelectItem('giftTheme', option)} className="mr-2 w-4 h-4" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                    {formData.giftTheme.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.giftTheme.map(item => (
                          <span key={item} className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            {item}
                            <button type="button" onClick={() => toggleMultiSelectItem('giftTheme', item)} className="text-teal-600 hover:text-teal-900">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">Years of Experience</label>
                <input
                  type="text"
                  value={formData.businessDetails.experience}
                  onChange={(e) => handleNestedChange('businessDetails', 'experience', e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                  placeholder="e.g., 5+ years"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Team Size</label>
                <input
                  type="text"
                  value={formData.businessDetails.teamSize}
                  onChange={(e) => handleNestedChange('businessDetails', 'teamSize', e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                  placeholder="e.g., 10-15 people"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Unique Selling Points <span className="text-gray-400" title="What makes your business stand out?">(?)</span></label>
              <textarea
                value={formData.uniqueSellingPoints}
                onChange={e => setFormData(prev => ({ ...prev, uniqueSellingPoints: e.target.value }))}
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Why should customers book you? What makes you unique?"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Awards <span className="text-gray-400" title="Add any awards your business has received">(?)</span></label>
              {formData.awards.map((award, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input type="text" value={award} onChange={e => handleArrayFieldChange('awards', i, e.target.value)} className="flex-1 px-3 py-2 border rounded-md" placeholder="e.g., Best Wedding Photographer 2023" />
                  {formData.awards.length > 1 && <button type="button" onClick={() => removeArrayFieldItem('awards', i)} className="px-3 py-2 text-red-600 hover:text-red-800"><FaTrash /></button>}
                </div>
              ))}
              <button type="button" onClick={() => addArrayFieldItem('awards', '')} className="flex items-center text-blue-600 hover:text-blue-800"><FaPlus className="mr-1" />Add another award</button>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Certifications <span className="text-gray-400" title="Add any certifications your business has">(?)</span></label>
              {formData.certifications.map((cert, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input type="text" value={cert} onChange={e => handleArrayFieldChange('certifications', i, e.target.value)} className="flex-1 px-3 py-2 border rounded-md" placeholder="e.g., ISO 9001 Certified" />
                  {formData.certifications.length > 1 && <button type="button" onClick={() => removeArrayFieldItem('certifications', i)} className="px-3 py-2 text-red-600 hover:text-red-800"><FaTrash /></button>}
                </div>
              ))}
              <button type="button" onClick={() => addArrayFieldItem('certifications', '')} className="flex items-center text-blue-600 hover:text-blue-800"><FaPlus className="mr-1" />Add another certification</button>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Testimonials <span className="text-gray-400" title="Add testimonials from your clients">(?)</span></label>
              {formData.testimonials.map((t, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input type="text" value={t.name} onChange={e => handleArrayFieldChange('testimonials', i, e.target.value, 'name')} className="w-1/4 px-3 py-2 border rounded-md" placeholder="Client Name" />
                  <input type="text" value={t.text} onChange={e => handleArrayFieldChange('testimonials', i, e.target.value, 'text')} className="flex-1 px-3 py-2 border rounded-md" placeholder="Testimonial" />
                  {formData.testimonials.length > 1 && <button type="button" onClick={() => removeArrayFieldItem('testimonials', i)} className="px-3 py-2 text-red-600 hover:text-red-800"><FaTrash /></button>}
                </div>
              ))}
              <button type="button" onClick={() => addArrayFieldItem('testimonials', { name: '', text: '', photo: '' })} className="flex items-center text-blue-600 hover:text-blue-800"><FaPlus className="mr-1" />Add another testimonial</button>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Services & Pricing</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Services Offered *</label>
                {formData.services.map((service, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={service}
                      onChange={(e) => handleArrayChange('services', index, e.target.value)}
                      className="flex-1 px-3 py-2 border rounded-md"
                      placeholder="e.g., Wedding Photography"
                      required
                    />
                    {formData.services.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeArrayItem('services', index)}
                        className="px-3 py-2 text-red-600 hover:text-red-800"
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem('services')}
                  className="flex items-center text-blue-600 hover:text-blue-800"
                >
                  <FaPlus className="mr-1" />
                  Add another service
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Package Name *</label>
                  <input
                    type="text"
                    value={formData.pricing.package}
                    onChange={(e) => handleNestedChange('pricing', 'package', e.target.value)}
                    className="w-full px-3 py-2 border rounded-md"
                    placeholder="e.g., Premium Wedding Package"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price *</label>
                  <input
                    type="text"
                    value={formData.pricing.price}
                    onChange={(e) => handleNestedChange('pricing', 'price', e.target.value)}
                    className="w-full px-3 py-2 border rounded-md"
                    placeholder="e.g., ₹50,000 or Contact for pricing"
                    required
                  />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Pricing Packages <span className="text-gray-400" title="Add multiple pricing packages">(?)</span></label>
              {formData.pricingPackages.map((p, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input type="text" value={p.name} onChange={e => handleArrayFieldChange('pricingPackages', i, e.target.value, 'name')} className="w-1/4 px-3 py-2 border rounded-md" placeholder="Package Name" />
                  <input type="text" value={p.price} onChange={e => handleArrayFieldChange('pricingPackages', i, e.target.value, 'price')} className="w-1/4 px-3 py-2 border rounded-md" placeholder="Price" />
                  <input type="text" value={p.description} onChange={e => handleArrayFieldChange('pricingPackages', i, e.target.value, 'description')} className="flex-1 px-3 py-2 border rounded-md" placeholder="Description" />
                  {formData.pricingPackages.length > 1 && <button type="button" onClick={() => removeArrayFieldItem('pricingPackages', i)} className="px-3 py-2 text-red-600 hover:text-red-800"><FaTrash /></button>}
                </div>
              ))}
              <button type="button" onClick={() => addArrayFieldItem('pricingPackages', { name: '', price: '', description: '' })} className="flex items-center text-blue-600 hover:text-blue-800"><FaPlus className="mr-1" />Add another package</button>
            </div>
          </div>
        );

      case 4:
        // Enhanced portfolio section
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Portfolio & Media</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Upload Portfolio Images</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <input type="file" multiple accept="image/*" onChange={handlePortfolioUpload} className="hidden" id="portfolio-image-upload" />
                  <label htmlFor="portfolio-image-upload" className="cursor-pointer">
                    <FaUpload className="mx-auto text-gray-400 text-3xl mb-2" />
                    <p className="text-gray-600">Click to upload images or drag and drop</p>
                    <p className="text-sm text-gray-500">PNG, JPG, JPEG up to 10MB each</p>
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Add Video Link (YouTube/Vimeo)</label>
                <div className="flex gap-2 mb-2">
                  <input type="text" placeholder="Paste video link here" className="flex-1 px-3 py-2 border rounded-md" id="video-link-input" />
                  <button type="button" onClick={() => {
                    const input = document.getElementById('video-link-input');
                    if (input.value) { handleAddVideoLink(input.value); input.value = ''; }
                  }} className="px-3 py-2 bg-blue-500 text-white rounded-md">Add Video</button>
                </div>
              </div>
              {portfolioItems.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Portfolio Items ({portfolioItems.length})</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {portfolioItems.map((item, i) => (
                      <div key={i} className="relative">
                        {item.type === 'image' ? (
                        <img
                            src={item.url}
                            alt={`Portfolio ${i + 1}`}
                            onError={e => {
                              if (item.publicUrl) e.target.src = item.publicUrl;
                              else e.target.src = '/placeholder.jpg';
                            }}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                        ) : (
                          <iframe
                            src={item.url}
                            title={`Video ${i + 1}`}
                            className="w-full h-24 rounded-lg"
                            allowFullScreen
                          ></iframe>
                        )}
                        <input type="text" value={item.caption} onChange={e => handlePortfolioCaptionChange(i, e.target.value)} className="w-full mt-1 px-2 py-1 border rounded text-xs" placeholder="Add caption/description" />
                        <button type="button" onClick={() => removePortfolioItem(i)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"><FaTrash /></button>
                        {i > 0 && <button type="button" onClick={() => handlePortfolioReorder(i, i - 1)} className="absolute -top-2 left-0 bg-gray-300 text-gray-700 rounded-full w-6 h-6 flex items-center justify-center text-xs">↑</button>}
                        {i < portfolioItems.length - 1 && <button type="button" onClick={() => handlePortfolioReorder(i, i + 1)} className="absolute -bottom-2 left-0 bg-gray-300 text-gray-700 rounded-full w-6 h-6 flex items-center justify-center text-xs">↓</button>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-4 mt-6">
              <button type="button" onClick={handlePreview} className="px-6 py-2 bg-gradient-to-r from-blue-600 to-[#0B71B9] hover:from-blue-700 hover:to-[#0B71B9]/80 text-white rounded-lg font-semibold shadow-md">Preview</button>
              <button type="button" onClick={handleSaveDraft} className="px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-semibold shadow-md">Save as Draft</button>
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
        type="vendor"
        onVerified={handleOtpVerified}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-[#0B71B9]/10 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Logo and Title Header */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <img src="/DreamVentz.png" alt="Dream Portal" className="w-12 h-12 object-contain rounded-lg shadow-lg bg-white p-1" />
          <span className="text-3xl font-extrabold text-white tracking-tight">Dream Partner Portal</span>
        </div>

        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-10">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-[#0B71B9] bg-clip-text text-transparent mb-2">Vendor Registration</h1>
            <p className="text-gray-600">Join our platform and showcase your services to couples planning their dream events</p>
          </div>

          {/* Enhanced Progress Bar with Step Labels */}
          <div className="mb-10">
            <div className="flex items-center justify-between mb-4">
              {[1, 2, 3, 4].map((step) => (
                <div key={step} className="flex flex-col items-center flex-1">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                    step <= currentStep 
                      ? 'bg-gradient-to-r from-blue-600 to-[#0B71B9] text-white shadow-lg' 
                      : 'bg-gray-200 text-gray-500'
                  }`}>
                    {step < currentStep ? <FaCheck /> : step}
                  </div>
                  <span className={`text-xs mt-2 font-medium ${
                    step <= currentStep ? 'text-blue-600' : 'text-gray-400'
                  }`}>
                    {step === 1 && 'Basic Info'}
                    {step === 2 && 'Business Details'}
                    {step === 3 && 'Additional Info'}
                    {step === 4 && 'Portfolio'}
                  </span>
                </div>
              ))}
            </div>
            <div className="relative">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-600 to-[#0B71B9] h-2 rounded-full transition-all duration-300 shadow-md"
                  style={{ width: `${(currentStep / totalSteps) * 100}%` }}
                ></div>
              </div>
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
                      I agree to the Terms & Conditions and accept the vendor agreement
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
                          ? 'bg-gradient-to-r from-blue-600 to-[#0B71B9] hover:from-blue-700 hover:to-[#0B71B9]/80 shadow-lg'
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
                className={`px-8 py-3 rounded-lg font-semibold transition-all shadow-md ${
                  currentStep === 1
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-gray-700 text-white hover:bg-gray-800 hover:shadow-lg'
                }`}
              >
                Previous
              </button>

              {currentStep < totalSteps ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-[#0B71B9] text-white rounded-lg font-semibold hover:from-blue-700 hover:to-[#0B71B9]/80 shadow-lg hover:shadow-xl transition-all"
                >
                  Next
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`px-8 py-3 rounded-lg flex items-center font-semibold shadow-lg transition-all ${
                    isLoading
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-600 to-[#0B71B9] hover:from-blue-700 hover:to-[#0B71B9]/80 hover:shadow-xl'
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
              )}
            </div>
          </form>

          {/* Footer Links */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-center text-sm text-gray-600">
            <p>
              Already have an account?{' '}
              <a href="/vendorlogin" className="text-blue-600 hover:text-blue-700 font-semibold hover:underline">
                Sign in here
              </a>
            </p>
            <p className="mt-2">
              Are you an existing vendor?{' '}
              <a href="/vendor-claim" className="text-blue-600 hover:text-blue-700 font-semibold hover:underline">
                Claim your business
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorRegistration;
