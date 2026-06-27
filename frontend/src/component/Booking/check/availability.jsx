import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectLoggedInUser } from "../../UserLogin/authSlice";
import { FiCalendar, FiPhone, FiUser, FiClock, FiCheckCircle, FiMapPin, FiMail, FiDollarSign } from "react-icons/fi";

const Availability = ({ vendorName, vendorId, venueId, hideTitle = false }) => {
  const navigate = useNavigate();
  const { vendorId: urlVendorId, venueId: urlVenueId, category: urlCategory } = useParams();
  const user = useSelector(selectLoggedInUser);

  // Use prop vendorId/venueId if provided, otherwise use URL param
  const finalVendorId = vendorId || urlVendorId || null;
  const finalVenueId = venueId || urlVenueId || null;

  // Add availability check state
  const [availabilityStatus, setAvailabilityStatus] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);

  const [formData, setFormData] = useState({
    eventDate: "",
    eventType: "",
    guestCount: "",
    venue: "",
    specialRequirements: "",
    customerName: "",
    phone: "",
    // Initialize all category-specific fields to prevent uncontrolled to controlled warnings
    coverageHours: "",
    photoStyle: "",
    albumRequired: false,
    numberOfPeople: "",
    makeupStyle: "",
    trialRequired: false,
    numberOfHands: "",
    designStyle: "",
    naturalHenna: false,
    eventDuration: "",
    musicGenre: "",
    equipmentProvided: false,
    mealType: "",
    dietaryRestrictions: "",
    venueSize: "",
    theme: "",
    floralArrangements: false,
    address: "", // Added for venues
    city: "", // Added for venues
    venueHours: "" // Added for venues
  });
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [entityDetails, setEntityDetails] = useState(null);
  const [isVenue, setIsVenue] = useState(false);

  // Category-specific form fields
  const getCategoryFields = (category) => {
    // Base fields that are common to all categories
    const baseFields = {
      eventDate: "",
      eventType: "",
      venue: "",
      specialRequirements: "",
      guestCount: "",
      customerName: "",
      phone: ""
    };

    // All possible category-specific fields with default values
    const allFields = {
      ...baseFields,
      coverageHours: "",
      photoStyle: "",
      albumRequired: false,
      numberOfPeople: "",
      makeupStyle: "",
      trialRequired: false,
      numberOfHands: "",
      designStyle: "",
      naturalHenna: false,
      eventDuration: "",
      musicGenre: "",
      equipmentProvided: false,
      mealType: "",
      dietaryRestrictions: "",
      venueSize: "",
      theme: "",
      floralArrangements: false,
      venueHours: "" // Added for venues
    };

    // Return all fields to ensure no uncontrolled to controlled warnings
    return {
      ...allFields,
      venueHours: "" // Only keep venueHours for venues
    };
  };

  // Initialize form data when component mounts or category changes
  useEffect(() => {
    setFormData(getCategoryFields(urlCategory));
  }, [urlCategory]);

  // Fetch vendor or venue details when component mounts
  useEffect(() => {
    const fetchDetails = async () => {
      try {
        let response;
        if (finalVendorId) {
          // Fetch vendor details
          let vendorCategory = urlCategory;
          if (!vendorCategory) {
            // Try to fetch vendor by ID without category
            response = await axios.get(
              `${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/${finalVendorId}`
            );
          } else {
            response = await axios.get(
              `${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/${vendorCategory}/${finalVendorId}`
            );
          }
          setIsVenue(false);
        } else if (finalVenueId) {
          // Fetch venue details
          response = await axios.get(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/venueDetails/${finalVenueId}`
          );
          setIsVenue(true);
        }

        if (response && response.data) {
          // Handle different response structures
          const entityData = response.data.data || response.data;
          console.log('Fetched entity details:', entityData);

          // Validate entity data
          if (!entityData || !entityData._id) {
            console.error('Invalid entity data received:', entityData);
            toast.error("Failed to load vendor/venue details. Please refresh the page.");
            return;
          }

          // Validate entity ID format
          if (typeof entityData._id !== 'string' || entityData._id.length !== 24) {
            console.error('Invalid entity ID format:', entityData._id);
            toast.error("Invalid vendor/venue ID. Please refresh the page.");
            return;
          }

          setEntityDetails(entityData);
        } else {
          console.error('No response data received');
          toast.error("Failed to load vendor/venue details. Please refresh the page.");
        }
      } catch (error) {
        console.error("Error fetching details:", error);
        console.error("Error response:", error.response?.data);
        toast.error("Failed to load vendor/venue details. Please refresh the page.");
      }
    };

    if (finalVendorId || finalVenueId) {
      fetchDetails();
    }
  }, [finalVendorId, finalVenueId, urlCategory]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (value || '')
    }));

    // Check availability when event date changes
    if (name === 'eventDate' && value) {
      checkAvailability(value);
    }
  };

  const checkAvailability = async (date) => {
    if (!finalVendorId && !finalVenueId) return;

    setCheckingAvailability(true);
    try {
      const endpoint = finalVendorId
        ? `/dashboard/vendor/check-availability/${finalVendorId}?date=${date}`
        : `/dashboard/venue/check-availability/${finalVenueId}?date=${date}`;

      console.log('Checking availability for:', endpoint);
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}${endpoint}`);

      if (response.data.success) {
        setAvailabilityStatus(response.data);
        console.log('Availability status:', response.data);
      } else {
        setAvailabilityStatus({ available: false, reason: 'Unable to check availability' });
      }
    } catch (error) {
      console.error('Error checking availability:', error);
      // Don't block booking if availability check fails
      setAvailabilityStatus({ available: true, reason: 'Availability check unavailable' });
    } finally {
      setCheckingAvailability(false);
    }
  };

  const validateForm = () => {
    if (!formData.eventDate) {
      toast.error("Please select an event date");
      return false;
    }

    // Validate event date (should be in future)
    const selectedDate = new Date(formData.eventDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate <= today) {
      toast.error("Event date must be in the future");
      return false;
    }

    if (!formData.eventType.trim()) {
      toast.error("Please select an event type");
      return false;
    }

    // New: Validate customerName and phone
    if (!formData.customerName || !formData.customerName.trim()) {
      toast.error("Please enter your name");
      return false;
    }
    if (!formData.phone || !formData.phone.trim()) {
      toast.error("Please enter your phone number");
      return false;
    }

    // Category-specific validations
    const category = urlCategory?.toLowerCase();
    if (category === 'caterers' && !formData.guestCount) {
      toast.error("Please enter expected guest count");
      return false;
    }

    if (category === 'makeup' && !formData.numberOfPeople) {
      toast.error("Please enter number of people for makeup");
      return false;
    }

    if (category === 'mehndi' && !formData.numberOfHands) {
      toast.error("Please enter number of hands for mehndi");
      return false;
    }

    if (category === 'dj' && !formData.eventDuration) {
      toast.error("Please enter event duration");
      return false;
    }

    if (isVenue) {
      if (!formData.venueHours || isNaN(Number(formData.venueHours)) || Number(formData.venueHours) <= 0) {
        toast.error("Please enter the number of hours you want the venue.");
        return false;
      }
    } else {
      if (!formData.location || !formData.location.trim()) {
        toast.error("Service area/location is required for vendors.");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (!user) {
      toast.error("Please login to make a booking");
      navigate("/userlogin");
      return;
    }

    if (!finalVendorId && !finalVenueId) {
      toast.error("Vendor or Venue information is missing. Please try again.");
      return;
    }

    if (!entityDetails || !entityDetails._id) {
      toast.error("Vendor or Venue details could not be loaded. Please try again.");
      setIsLoading(false);
      return;
    }

    // Validate entity ID format
    const entityId = entityDetails._id;
    if (!entityId || typeof entityId !== 'string' || entityId.length !== 24) {
      toast.error("Invalid vendor/venue ID. Please refresh the page and try again.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setMessage("");

    // Always include userId in booking data
    const userId = user._id || user.id;
    if (!userId) {
      toast.error("User information is missing. Please login again.");
      setIsLoading(false);
      return;
    }

    // Prepare booking data with user info and category-specific data
    const bookingData = {
      userId, // Always include userId
      customerName: formData.customerName.trim(),
      phone: formData.phone.trim(),
      email: user.email || "",
      eventDate: formData.eventDate,
      eventType: formData.eventType.trim(),
      venue: formData.venue.trim(),
      specialRequirements: formData.specialRequirements.trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
      // Set vendorId or venueId based on entity type
      ...(isVenue ? { venueId: entityDetails._id } : { vendorId: entityDetails._id }),
      // Category-specific data
      categorySpecificData: {
        ...(formData.guestCount && { guestCount: parseInt(formData.guestCount) }),
        ...(formData.numberOfPeople && { numberOfPeople: parseInt(formData.numberOfPeople) }),
        ...(formData.numberOfHands && { numberOfHands: parseInt(formData.numberOfHands) }),
        ...(formData.eventDuration && { eventDuration: formData.eventDuration }),
        ...(formData.coverageHours && { coverageHours: formData.coverageHours }),
        ...(formData.photoStyle && { photoStyle: formData.photoStyle }),
        ...(formData.makeupStyle && { makeupStyle: formData.makeupStyle }),
        ...(formData.designStyle && { designStyle: formData.designStyle }),
        ...(formData.musicGenre && { musicGenre: formData.musicGenre }),
        ...(formData.mealType && { mealType: formData.mealType }),
        ...(formData.dietaryRestrictions && { dietaryRestrictions: formData.dietaryRestrictions }),
        ...(formData.venueSize && { venueSize: formData.venueSize }),
        ...(formData.theme && { theme: formData.theme }),
        // Boolean fields
        ...(formData.albumRequired !== undefined && { albumRequired: formData.albumRequired }),
        ...(formData.trialRequired !== undefined && { trialRequired: formData.trialRequired }),
        ...(formData.naturalHenna !== undefined && { naturalHenna: formData.naturalHenna }),
        ...(formData.equipmentProvided !== undefined && { equipmentProvided: formData.equipmentProvided }),
        ...(formData.floralArrangements !== undefined && { floralArrangements: formData.floralArrangements }),
        ...(isVenue ? { venueHours: formData.venueHours } : {})
      },
      // Add address/city for venues, location for vendors
      ...(isVenue ? {} : { location: formData.location })
    };

    console.log("Booking data being sent:", bookingData);
    console.log("Entity details:", entityDetails);
    console.log("Is venue:", isVenue);
    console.log("User data:", user);
    console.log("Final vendor ID:", finalVendorId);
    console.log("Final venue ID:", finalVenueId);
    console.log("URL category:", urlCategory);

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/booking/create`,
        bookingData,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        }
      );

      console.log("Booking response:", response.data);

      if (response.data.success) {
        toast.success("Booking request sent successfully! The vendor/venue will contact you soon.");
        setFormData(getCategoryFields(urlCategory));
        setMessage("Your booking request has been sent. They will contact you within 24-48 hours.");

        // Redirect to user dashboard after 3 seconds
        setTimeout(() => {
          navigate("/user-dashboard");
        }, 3000);
      } else {
        setMessage(response.data.message || "Failed to create booking.");
        toast.error(response.data.message || "Failed to create booking.");
      }
    } catch (error) {
      console.error("Booking error:", error);
      console.error("Error response data:", error.response?.data);
      console.error("Error response status:", error.response?.status);
      console.error("Error response headers:", error.response?.headers);
      console.error("Request data that was sent:", bookingData);
      const errorMessage = error.response?.data?.message || "An error occurred. Please try again.";
      setMessage(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const options = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    return new Date(dateString).toLocaleDateString('en-IN', options);
  };

  const eventTypes = [
    "Wedding",
    "Engagement",
    "Birthday",
    "Corporate Event",
    "Anniversary",
    "Baby Shower",
    "Graduation",
    "Other"
  ];

  const getCategoryTitle = (category) => {
    switch (category?.toLowerCase()) {
      case 'photographer': return 'Photography Booking';
      case 'makeup': return 'Makeup Artist Booking';
      case 'mehndi': return 'Mehndi Artist Booking';
      case 'dj': return 'DJ & Music Booking';
      case 'caterers': return 'Catering Booking';
      case 'decorators': return 'Decoration Booking';
      default: return 'Vendor Booking';
    }
  };

  const renderCategorySpecificFields = () => {
    const category = urlCategory?.toLowerCase();

    switch (category) {
      case 'photographer':
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="coverageHours">
                  Coverage Hours
                </label>
                <select
                  className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
                  id="coverageHours"
                  name="coverageHours"
                  value={formData.coverageHours}
                  onChange={handleChange}
                >
                  <option value="">Select coverage hours</option>
                  <option value="4-6 hours">4-6 hours</option>
                  <option value="6-8 hours">6-8 hours</option>
                  <option value="8-10 hours">8-10 hours</option>
                  <option value="Full day">Full day</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="photoStyle">
                  Photography Style
                </label>
                <select
                  className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
                  id="photoStyle"
                  name="photoStyle"
                  value={formData.photoStyle}
                  onChange={handleChange}
                >
                  <option value="">Select style</option>
                  <option value="Traditional">Traditional</option>
                  <option value="Contemporary">Contemporary</option>
                  <option value="Candid">Candid</option>
                  <option value="Artistic">Artistic</option>
                  <option value="Documentary">Documentary</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="albumRequired"
                  checked={formData.albumRequired}
                  onChange={handleChange}
                  className="mr-2"
                />
                <span className="text-gray-700">Album required</span>
              </label>
            </div>
          </>
        );

      case 'makeup':
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="numberOfPeople">
                  Number of People
                </label>
                <input
                  className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
                  id="numberOfPeople"
                  name="numberOfPeople"
                  type="number"
                  placeholder="e.g., 2"
                  value={formData.numberOfPeople}
                  onChange={handleChange}
                  min="1"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="makeupStyle">
                  Makeup Style
                </label>
                <select
                  className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
                  id="makeupStyle"
                  name="makeupStyle"
                  value={formData.makeupStyle}
                  onChange={handleChange}
                >
                  <option value="">Select style</option>
                  <option value="Natural">Natural</option>
                  <option value="Glamorous">Glamorous</option>
                  <option value="Bridal">Bridal</option>
                  <option value="Party">Party</option>
                  <option value="Traditional">Traditional</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="trialRequired"
                  checked={formData.trialRequired}
                  onChange={handleChange}
                  className="mr-2"
                />
                <span className="text-gray-700">Trial required</span>
              </label>
            </div>
          </>
        );

      case 'mehndi':
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="numberOfHands">
                  Number of Hands
                </label>
                <input
                  className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
                  id="numberOfHands"
                  name="numberOfHands"
                  type="number"
                  placeholder="e.g., 2"
                  value={formData.numberOfHands}
                  onChange={handleChange}
                  min="1"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="designStyle">
                  Design Style
                </label>
                <select
                  className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
                  id="designStyle"
                  name="designStyle"
                  value={formData.designStyle}
                  onChange={handleChange}
                >
                  <option value="">Select style</option>
                  <option value="Traditional">Traditional</option>
                  <option value="Modern">Modern</option>
                  <option value="Arabic">Arabic</option>
                  <option value="Indo-Arabic">Indo-Arabic</option>
                  <option value="Minimalist">Minimalist</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="naturalHenna"
                  checked={formData.naturalHenna}
                  onChange={handleChange}
                  className="mr-2"
                />
                <span className="text-gray-700">Natural henna only</span>
              </label>
            </div>
          </>
        );

      case 'dj':
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="eventDuration">
                  Event Duration
                </label>
                <select
                  className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
                  id="eventDuration"
                  name="eventDuration"
                  value={formData.eventDuration}
                  onChange={handleChange}
                >
                  <option value="">Select duration</option>
                  <option value="2-3 hours">2-3 hours</option>
                  <option value="4-5 hours">4-5 hours</option>
                  <option value="6-8 hours">6-8 hours</option>
                  <option value="Full day">Full day</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="musicGenre">
                  Music Genre
                </label>
                <select
                  className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
                  id="musicGenre"
                  name="musicGenre"
                  value={formData.musicGenre}
                  onChange={handleChange}
                >
                  <option value="">Select genre</option>
                  <option value="Bollywood">Bollywood</option>
                  <option value="Punjabi">Punjabi</option>
                  <option value="English">English</option>
                  <option value="Classical">Classical</option>
                  <option value="Mix">Mix</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="equipmentProvided"
                  checked={formData.equipmentProvided}
                  onChange={handleChange}
                  className="mr-2"
                />
                <span className="text-gray-700">Equipment provided by vendor</span>
              </label>
            </div>
          </>
        );

      case 'caterers':
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="guestCount">
                  Expected Guest Count *
                </label>
                <input
                  className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
                  id="guestCount"
                  name="guestCount"
                  type="number"
                  placeholder="e.g., 100"
                  value={formData.guestCount}
                  onChange={handleChange}
                  required
                  min="1"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="mealType">
                  Meal Type
                </label>
                <select
                  className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
                  id="mealType"
                  name="mealType"
                  value={formData.mealType}
                  onChange={handleChange}
                >
                  <option value="">Select meal type</option>
                  <option value="Breakfast">Breakfast</option>
                  <option value="Lunch">Lunch</option>
                  <option value="Dinner">Dinner</option>
                  <option value="Snacks">Snacks</option>
                  <option value="Full course">Full course</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-gray-700 font-bold mb-2" htmlFor="dietaryRestrictions">
                Dietary Restrictions
              </label>
              <textarea
                className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-red-500"
                id="dietaryRestrictions"
                name="dietaryRestrictions"
                rows="2"
                placeholder="e.g., Vegetarian, Jain, Halal, etc."
                value={formData.dietaryRestrictions}
                onChange={handleChange}
              />
            </div>
          </>
        );

      case 'decorators':
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="venueSize">
                  Venue Size
                </label>
                <select
                  className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
                  id="venueSize"
                  name="venueSize"
                  value={formData.venueSize}
                  onChange={handleChange}
                >
                  <option value="">Select venue size</option>
                  <option value="Small (50-100 guests)">Small (50-100 guests)</option>
                  <option value="Medium (100-300 guests)">Medium (100-300 guests)</option>
                  <option value="Large (300+ guests)">Large (300+ guests)</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="theme">
                  Theme Preference
                </label>
                <select
                  className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
                  id="theme"
                  name="theme"
                  value={formData.theme}
                  onChange={handleChange}
                >
                  <option value="">Select theme</option>
                  <option value="Traditional">Traditional</option>
                  <option value="Modern">Modern</option>
                  <option value="Rustic">Rustic</option>
                  <option value="Luxury">Luxury</option>
                  <option value="Minimalist">Minimalist</option>
                  <option value="Floral">Floral</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="floralArrangements"
                  checked={formData.floralArrangements}
                  onChange={handleChange}
                  className="mr-2"
                />
                <span className="text-gray-700">Include floral arrangements</span>
              </label>
            </div>
          </>
        );

      default:
        return null;
    }
  };

  const renderVenueOrVendorFields = () => {
    if (isVenue) {
      return (
        <>
          <div className="mt-4">
            <label className="block text-gray-700 font-bold mb-2" htmlFor="venueHours">
              Number of Hours *
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-red-500"
              id="venueHours"
              name="venueHours"
              type="number"
              min="1"
              placeholder="e.g., 4"
              value={formData.venueHours || ''}
              onChange={handleChange}
              required
            />
          </div>
        </>
      );
    } else {
      return (
        <div className="mb-6">
          <label className="block text-gray-700 font-bold mb-2" htmlFor="location">
            Service Area / Location *
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-red-500"
            id="location"
            name="location"
            type="text"
            placeholder="Enter your service area or city"
            value={formData.location || ''}
            onChange={handleChange}
            required
          />
        </div>
      );
    }
  };

  return (
    <div className="flex flex-col justify-center w-full p-8 pt-0 md:w-10/12 md:mx-auto lg:w-full lg:px-0 xl:px-0">
      {!hideTitle && (
        <div className="text-2xl py-4 px-6 bg-red-700 text-white text-center font-bold uppercase">
          <FiCalendar className="inline mr-2" />
          {getCategoryTitle(urlCategory)}
        </div>
      )}

      {/* Vendor/Venue Details Card */}
      {entityDetails && (
        <div className="bg-gray-50 p-4 mb-4 rounded-lg border">
          <h3 className="font-semibold text-gray-800 mb-2">
            {isVenue ? 'Venue' : 'Vendor'} Details:
          </h3>
          <div className="text-sm text-gray-600 space-y-1">
            <p><strong>Name:</strong> {entityDetails.name || entityDetails.businessName}</p>
            <p><strong>Type:</strong> {entityDetails.type || entityDetails.category}</p>
            <p><strong>Location:</strong> {entityDetails.location}</p>
            {entityDetails.pricing && (
              <p>
                <strong>Starting Price:</strong> ₹
                {entityDetails.pricing.price1 ||
                  entityDetails.pricing.price2 ||
                  entityDetails.pricing.price3 ||
                  "Not available"}
              </p>
            )}
          </div>
        </div>
      )}

      <form className="py-4 px-6 bg-white rounded-lg shadow-sm" onSubmit={handleSubmit}>
        {/* Event Details */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Event Details</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-gray-700 font-bold mb-2 flex items-center" htmlFor="eventDate">
                <FiCalendar className="mr-2" />
                Event Date *
              </label>
              <input
                className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
                id="eventDate"
                name="eventDate"
                type="date"
                value={formData.eventDate}
                onChange={handleChange}
                required
                min={new Date().toISOString().split('T')[0]}
                max={new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
              />
              {formData.eventDate && (
                <p className="text-sm text-gray-600 mt-1">
                  Selected: {formatDate(formData.eventDate)}
                </p>
              )}

              {/* Availability Status */}
              {checkingAvailability && (
                <div className="mt-2 flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#0B71B9] mr-2"></div>
                  <span className="text-sm text-gray-600">Checking availability...</span>
                </div>
              )}

              {availabilityStatus && !checkingAvailability && (
                <div className={`mt-2 p-2 rounded-lg text-sm ${availabilityStatus.available
                  ? 'bg-green-50 text-green-700 border border-green-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
                  }`}>
                  <div className="flex items-center">
                    {availabilityStatus.available ? (
                      <FiCheckCircle className="mr-2 text-green-600" />
                    ) : (
                      <FiClock className="mr-2 text-red-600" />
                    )}
                    <span className="font-medium">
                      {availabilityStatus.available ? 'Available' : 'Not Available'}
                    </span>
                  </div>
                  {availabilityStatus.reason && (
                    <p className="mt-1 text-xs">{availabilityStatus.reason}</p>
                  )}
                  {availabilityStatus.existingBookings > 0 && (
                    <p className="mt-1 text-xs">
                      {availabilityStatus.existingBookings} existing booking(s) on this date
                    </p>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="text-gray-700 font-bold mb-2 flex items-center" htmlFor="eventType">
                <FiCalendar className="mr-2" />
                Event Type *
              </label>
              <select
                className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
                id="eventType"
                name="eventType"
                value={formData.eventType}
                onChange={handleChange}
                required
              >
                <option value="">Select event type</option>
                {eventTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>

          {renderVenueOrVendorFields()}
        </div>

        {/* Customer Information */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Customer Information</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-gray-700 font-bold mb-2 flex items-center" htmlFor="customerName">
                <FiUser className="mr-2" />
                Full Name *
              </label>
              <input
                className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
                id="customerName"
                name="customerName"
                type="text"
                placeholder="Enter your full name"
                value={formData.customerName}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="text-gray-700 font-bold mb-2 flex items-center" htmlFor="phone">
                <FiPhone className="mr-2" />
                Phone Number *
              </label>
              <input
                className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
                id="phone"
                name="phone"
                type="tel"
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </div>

        {/* Category Specific Fields */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">
            {urlCategory
              ? `${urlCategory.charAt(0).toUpperCase()}${urlCategory.slice(1)} Specific Requirements`
              : isVenue
                ? 'Venue Specific Requirements'
                : 'Service Specific Requirements'
            }
          </h3>
          {renderCategorySpecificFields()}
        </div>

        {/* Special Requirements */}
        <div className="mb-6">
          <label className="block text-gray-700 font-bold mb-2" htmlFor="specialRequirements">
            Special Requirements
          </label>
          <textarea
            className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-[#0B71B9]"
            id="specialRequirements"
            name="specialRequirements"
            rows="3"
            placeholder="Any special requirements or preferences"
            value={formData.specialRequirements}
            onChange={handleChange}
          />
        </div>

        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start">
            <FiCheckCircle className="text-blue-600 mt-1 mr-3 flex-shrink-0" />
            <div className="text-sm text-blue-800">
              <p className="font-semibold mb-1">What happens next?</p>
              <ul className="space-y-1">
                <li>• Your booking request will be sent directly to {vendorName || (isVenue ? 'the venue' : 'the vendor')}</li>
                <li>• They will contact you within 24-48 hours</li>
                <li>• They will confirm availability and discuss details</li>
                <li>• You can track your booking status in your dashboard</li>
                <li>• Payment and final confirmation will be handled directly</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center mb-4">
          <button
            className={`py-3 px-8 rounded-lg focus:outline-none focus:shadow-outline transition-all duration-200 flex items-center ${isLoading || (availabilityStatus && !availabilityStatus.available)
              ? 'opacity-50 cursor-not-allowed bg-gray-400 text-white'
              : 'bg-[#0B71B9] text-white hover:bg-[#001B44] hover:scale-105'
              }`}
            type="submit"
            disabled={isLoading || (availabilityStatus && !availabilityStatus.available)}
          >
            {isLoading ? (
              <>
                <FiClock className="mr-2 animate-spin" />
                Sending Request...
              </>
            ) : availabilityStatus && !availabilityStatus.available ? (
              <>
                <FiClock className="mr-2" />
                Not Available
              </>
            ) : (
              <>
                <FiCheckCircle className="mr-2" />
                Send Booking Request
              </>
            )}
          </button>
        </div>

        {message && (
          <div className={`text-center mt-4 p-3 rounded-lg ${message.includes('successfully')
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
            {message}
          </div>
        )}
      </form>
    </div>
  );
};

export default Availability;
