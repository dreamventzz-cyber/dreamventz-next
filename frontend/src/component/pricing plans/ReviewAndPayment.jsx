import React, { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FiChevronLeft, FiCalendar, FiMapPin, FiClock, FiUser, FiMail, FiPhone, FiCheck, FiCreditCard, FiArrowRight, FiArrowLeft, FiStar, FiHome, FiCoffee, FiDroplet, FiCamera, FiMusic, FiPlus, FiTruck, FiEdit3, FiEdit2, FiShield, FiLock, FiInfo, FiCheckCircle, FiAward } from 'react-icons/fi';
import toast, { Toaster } from 'react-hot-toast';

function getDuration(start, end) {
  if (!start || !end) return 0;

  // Handle both string format "18:00" and object format { hour, minute, period }
  let startStr, endStr;

  if (typeof start === 'string') {
    startStr = start;
  } else if (start.hour && start.minute) {
    // Convert 12-hour format to 24-hour format
    let hour = parseInt(start.hour);
    if (start.period === 'PM' && hour !== 12) hour += 12;
    if (start.period === 'AM' && hour === 12) hour = 0;
    startStr = `${hour}:${start.minute}`;
  } else {
    return 0;
  }

  if (typeof end === 'string') {
    endStr = end;
  } else if (end.hour && end.minute) {
    // Convert 12-hour format to 24-hour format
    let hour = parseInt(end.hour);
    if (end.period === 'PM' && hour !== 12) hour += 12;
    if (end.period === 'AM' && hour === 12) hour = 0;
    endStr = `${hour}:${end.minute}`;
  } else {
    return 0;
  }

  const [sh, sm] = startStr.split(':').map(Number);
  const [eh, em] = endStr.split(':').map(Number);
  let startMins = sh * 60 + sm;
  let endMins = eh * 60 + em;
  if (endMins < startMins) endMins += 24 * 60; // handle overnight events
  return (endMins - startMins) / 60;
}

function formatTimeDisplay(time) {
  if (!time) return '--';
  if (typeof time === 'string') {
    return time;
  }

  const hour = time.hour ?? time.hours;
  const minute = time.minute ?? time.minutes;
  if (hour == null || minute == null) {
    return '--';
  }

  const period = (time.period || '').toUpperCase();
  const paddedHour = String(hour).padStart(2, '0');
  const paddedMinute = String(minute).padStart(2, '0');
  return `${paddedHour}:${paddedMinute}${period ? ` ${period}` : ''}`;
}

export default function ReviewAndPayment({ formData = {}, onChange = () => { }, prevStep, setConfirmed, calculateTotal, getEventTypeColor, user, isMobile, VENDOR_DATA, CONFIG }) {
  const { total } = calculateTotal();
  const advanceAmount = Math.round(total * 0.2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [shippingDetails, setShippingDetails] = useState({
    fullName: formData.contactInfo?.name || '',
    phone: formData.contactInfo?.phone || '',
    email: formData.contactInfo?.email || '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    landmark: ''
  });
  const [isEditingShipping, setIsEditingShipping] = useState(false);
  const duration = getDuration(formData.startTime, formData.endTime);
  const confirmationRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL.replace(/\/$/, '');
  const authHeaders = user?.token ? { Authorization: `Bearer ${user.token}` } : {};

  // Move all delivery/event details here
  const handleInput = (field, value) => {
    onChange('contactInfo', {
      ...formData.contactInfo,
      [field]: value
    });
  };
  const handleEventDetail = (field, value) => {
    onChange(field, value);
  };

  const handleShippingInput = (field, value) => {
    setShippingDetails(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const saveShippingDetails = () => {
    setIsEditingShipping(false);
    // You can save shipping details to form state if needed
    onChange('shippingDetails', shippingDetails);
  };

  const MIN_ADVANCE_DAYS = 7;

  const isEventDateEligible = () => {
    const eventDateString = formData?.date;
    if (!eventDateString) return false;
    const eventDate = new Date(eventDateString);
    if (Number.isNaN(eventDate.getTime())) return false;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const eventDay = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate());
    const diffDays = (eventDay - startOfToday) / (1000 * 60 * 60 * 24);
    return diffDays >= MIN_ADVANCE_DAYS;
  };

  // Updated Razorpay payment logic
  const handlePayment = async () => {
    if (!user) {
      toast.error('Please login to continue with payment');
      navigate('/userlogin', { state: { from: location } });
      return;
    }

    if (!isEventDateEligible()) {
      toast.error(`Bookings must be made at least ${MIN_ADVANCE_DAYS} days before the event date.`);
      return;
    }

    if (!termsAccepted) {
      toast.error('Please accept the terms and conditions');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Exclude CONFIG from form before sending
      const { CONFIG: _ignoredConfig, ...packageDetails } = formData || {};

      // 1. Create order on backend
      const response = await fetch(`${API_BASE_URL}/payment/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders
        },
        credentials: 'include',
        body: JSON.stringify({
          amount: advanceAmount * 100, // Amount in paise
          userId: user?._id,
          packageDetails
        })
      });

      if (!response.ok) throw new Error(`Failed with status: ${response.status}`);

      const data = await response.json();
      if (data?.orderId && data?.key) {
        handlePaymentVerify(data);
      } else {
        throw new Error(data?.message || 'Unable to create order');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Payment failed');
      toast.error(err.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentVerify = (orderData) => {
    if (!window.Razorpay) {
      toast.error("Payment gateway is not available.");
      return;
    }

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: orderData.amount, // Razorpay expects the original order amount in paise
      currency: orderData.currency || 'INR',
      name: 'Dream Ventz',
      description: 'Event Advance Payment',
      order_id: orderData.orderId,
      handler: async function (response) {
        try {
          // 3. Verify payment on backend
          const verifyRes = await fetch(`${API_BASE_URL}/payment/verify`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...authHeaders
            },
            credentials: 'include',
            body: JSON.stringify({
              orderId: orderData.orderId,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature
            })
          });

          if (!verifyRes.ok) throw new Error('Payment verification failed');

          const verifyData = await verifyRes.json();
          if (!verifyData.success) throw new Error('Payment verification failed');

          // 4. Save custom package to backend
          const { CONFIG: _ignoredConfig, ...packageDetails } = formData || {};
          const payload = {
            ...packageDetails,
            userId: user?._id,
            paymentId: orderData.orderId,
            totalAmount: total,
            advanceAmount: advanceAmount,
            remainingAmount: total - advanceAmount,
            paymentStatus: 'advance_paid'
          };

          const saveRes = await fetch(`${API_BASE_URL}/custom-package`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...authHeaders
            },
            credentials: 'include',
            body: JSON.stringify(payload)
          });

          if (!saveRes.ok) throw new Error('Failed to save package');

          toast.success('Payment successful! Your booking has been confirmed.');
          setConfirmed(true);
          setTimeout(() => {
            if (confirmationRef.current) {
              confirmationRef.current.scrollIntoView({ behavior: 'smooth' });
            }
          }, 200);
        } catch (error) {
          console.error(error);
          toast.error('Payment verification failed.');
        }
      },
      prefill: {
        name: formData?.contactInfo?.name || '',
        email: formData?.contactInfo?.email || '',
        contact: formData?.contactInfo?.phone || ''
      },
      theme: { color: '#0B71B9' }
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const getEventTypeName = (eventTypeId) => {
    if (!CONFIG || !CONFIG.eventTypes) return eventTypeId;
    const eventType = CONFIG.eventTypes.find(e => e.id === eventTypeId);
    return eventType ? eventType.name : eventTypeId;
  };

  const getVenueTypeName = (venueTypeId) => {
    if (!CONFIG || !CONFIG.venueTypes) return venueTypeId;
    const venueType = CONFIG.venueTypes.find(v => v.id === venueTypeId);
    return venueType ? venueType.name : venueTypeId;
  };

  return (
    <div className="space-y-6">
      <Toaster />
      {/* Header Section */}
      <div className="text-center space-y-2 bg-gradient-to-r from-orange-500 to-pink-500 text-white p-6 rounded-xl shadow-md">
        <h1 className="text-2xl md:text-3xl font-bold">
          Review & Complete Booking
        </h1>
        <p className="text-white text-sm md:text-base opacity-90">
          You're almost there! Review your selections and confirm your booking
        </p>
      </div>

      {/* Event Summary */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="bg-orange-50 p-4 border-b border-orange-100">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FiCalendar className="w-5 h-5 text-orange-500" />
            Event Details
          </h2>
        </div>

        <div className="p-4 md:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              {/* Event Type */}
              <div className="flex items-start gap-3 p-3 bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg border border-orange-200">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getEventTypeColor()} shrink-0 mt-1`}>
                  <FiStar className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="font-bold text-gray-900 text-lg">{getEventTypeName(formData.eventType)}</div>
                  <div className="text-sm text-gray-600">Event Type</div>
                </div>
              </div>

              {/* Date */}
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:border-orange-200 transition-colors duration-200">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                  <FiCalendar className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <div className="font-medium text-gray-900">{formData.date}</div>
                  <div className="text-sm text-gray-600">Event Date</div>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:border-orange-200 transition-colors duration-200">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                  <FiMapPin className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <div className="font-medium text-gray-900">{formData.location}</div>
                  <div className="text-sm text-gray-600">Event Location</div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {/* Guest Count */}
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:border-orange-200 transition-colors duration-200">
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                  <FiUser className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <div className="font-medium text-gray-900">{formData.guests} guests</div>
                  <div className="text-sm text-gray-600">Guest Count</div>
                </div>
              </div>

              {/* Time */}
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:border-orange-200 transition-colors duration-200">
                <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center shrink-0">
                  <FiClock className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <div className="font-medium text-gray-900">{`${formatTimeDisplay(formData.startTime)} - ${formatTimeDisplay(formData.endTime)}`}</div>
                  <div className="text-sm text-gray-600">{duration} hour{duration !== 1 ? 's' : ''} duration</div>
                </div>
              </div>

              {/* Edit Button */}
              <div className="flex justify-end mt-2">
                <button
                  onClick={() => setStep(1)}
                  className="flex items-center gap-1 text-orange-500 hover:text-orange-600 font-medium text-sm"
                >
                  <FiEdit2 className="w-4 h-4" /> Edit Event Details
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Shipping Details */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FiTruck className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-pink-500`} />
            Shipping Details
          </h2>
          <button
            onClick={() => setIsEditingShipping(!isEditingShipping)}
            className="flex items-center gap-1 text-pink-600 hover:text-pink-700 text-sm font-medium"
          >
            <FiEdit3 className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'}`} />
            {isEditingShipping ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {isEditingShipping ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={shippingDetails.fullName}
                  onChange={(e) => handleShippingInput('fullName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                  placeholder="Enter full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                <input
                  type="tel"
                  value={shippingDetails.phone}
                  onChange={(e) => handleShippingInput('phone', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                  placeholder="Enter phone number"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
              <input
                type="email"
                value={shippingDetails.email}
                onChange={(e) => handleShippingInput('email', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                placeholder="Enter email address"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Complete Address *</label>
              <textarea
                value={shippingDetails.address}
                onChange={(e) => handleShippingInput('address', e.target.value)}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-500 resize-none"
                placeholder="Enter complete address (House/Flat No., Street, Area)"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                <input
                  type="text"
                  value={shippingDetails.city}
                  onChange={(e) => handleShippingInput('city', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                  placeholder="Enter city"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                <input
                  type="text"
                  value={shippingDetails.state}
                  onChange={(e) => handleShippingInput('state', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                  placeholder="Enter state"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pincode *</label>
                <input
                  type="text"
                  value={shippingDetails.pincode}
                  onChange={(e) => handleShippingInput('pincode', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                  placeholder="Enter pincode"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Landmark (Optional)</label>
              <input
                type="text"
                value={shippingDetails.landmark}
                onChange={(e) => handleShippingInput('landmark', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                placeholder="Nearby landmark for easy location"
              />
            </div>

            <div className="flex justify-end">
              <button
                onClick={saveShippingDetails}
                className="px-6 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
              >
                Save Details
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FiUser className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-gray-400`} />
              <div>
                <div className="font-medium text-gray-900">{shippingDetails.fullName || 'Not provided'}</div>
                <div className="text-sm text-gray-600">Full Name</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <FiPhone className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-gray-400`} />
              <div>
                <div className="font-medium text-gray-900">{shippingDetails.phone || 'Not provided'}</div>
                <div className="text-sm text-gray-600">Phone Number</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <FiMail className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-gray-400`} />
              <div>
                <div className="font-medium text-gray-900">{shippingDetails.email || 'Not provided'}</div>
                <div className="text-sm text-gray-600">Email Address</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <FiMapPin className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-gray-400 mt-0.5`} />
              <div>
                <div className="font-medium text-gray-900">
                  {shippingDetails.address ? (
                    <>
                      {shippingDetails.address}
                      {shippingDetails.city && <>, {shippingDetails.city}</>}
                      {shippingDetails.state && <>, {shippingDetails.state}</>}
                      {shippingDetails.pincode && <> - {shippingDetails.pincode}</>}
                      {shippingDetails.landmark && (
                        <div className="text-sm text-gray-500 mt-1">
                          Near: {shippingDetails.landmark}
                        </div>
                      )}
                    </>
                  ) : (
                    'Address not provided'
                  )}
                </div>
                <div className="text-sm text-gray-600">Shipping Address</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Venue Details */}
      {formData.needsVenue && formData.venueDetails.type && (
        <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FiHome className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-pink-500`} />
            Venue Details
          </h2>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center">
                <FiHome className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'} text-pink-600`} />
              </div>
              <div>
                <div className="font-medium text-gray-900">{getVenueTypeName(formData.venueDetails.type)}</div>
                <div className="text-sm text-gray-600">Venue Type</div>
              </div>
            </div>

            {formData.venueDetails.amenities.length > 0 && (
              <div>
                <div className="text-sm font-medium text-gray-700 mb-2">Amenities:</div>
                <div className="flex flex-wrap gap-2">
                  {formData.venueDetails.amenities.map((amenity) => (
                    <span key={amenity} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Services Summary */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6">
        <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FiStar className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-pink-500`} />
          Selected Services
        </h2>

        <div className="space-y-4">
          {/* Catering */}
          {formData.selectedServices.catering.type && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
                <FiCoffee className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-pink-600`} />
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">Catering</div>
                <div className="text-sm text-gray-600">
                  {formData.CONFIG.cateringOptions.find(c => c.id === formData.selectedServices.catering.type)?.name}
                </div>
              </div>
            </div>
          )}

          {/* Decor */}
          {formData.selectedServices.decor.theme && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
                <FiDroplet className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-pink-600`} />
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">Decor</div>
                <div className="text-sm text-gray-600">
                  {formData.CONFIG.decorThemes.find(d => d.id === formData.selectedServices.decor.theme)?.name}
                </div>
              </div>
            </div>
          )}

          {/* Photography */}
          {formData.selectedServices.photography.package && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
                <FiCamera className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-pink-600`} />
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">Photography</div>
                <div className="text-sm text-gray-600">
                  {formData.CONFIG.photographyPackages.find(p => p.id === formData.selectedServices.photography.package)?.name}
                </div>
              </div>
            </div>
          )}

          {/* Entertainment */}
          {formData.selectedServices.entertainment.ids?.length > 0 && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
                <FiMusic className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-pink-600`} />
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">Entertainment</div>
                <div className="text-sm text-gray-600">
                  {formData.selectedServices.entertainment.ids.map(id =>
                    formData.CONFIG.entertainmentOptions.find(e => e.id === id)?.name
                  ).join(', ')}
                </div>
              </div>
            </div>
          )}

          {/* Other Services */}
          {formData.selectedServices.other.ids?.length > 0 && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
                <FiPlus className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-pink-600`} />
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">Additional Services</div>
                <div className="text-sm text-gray-600">
                  {formData.selectedServices.other.ids.map(id =>
                    formData.CONFIG.otherServices.find(o => o.id === id)?.name
                  ).join(', ')}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Payment Summary */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="bg-orange-50 p-4 border-b border-orange-100">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FiCreditCard className="w-5 h-5 text-orange-500" />
            Payment Summary
          </h2>
        </div>

        <div className="p-4 md:p-6 space-y-4">
          <div className="bg-gray-50 rounded-lg overflow-hidden border border-gray-200">
            <div className="p-4 space-y-3">
              <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">₹{Math.round(total * 0.95).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-600">Service Fee (5%):</span>
                <span className="font-medium">₹{Math.round(total * 0.05).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                <span className="text-lg font-semibold text-gray-900">Total:</span>
                <span className="text-lg font-bold text-orange-600">₹{total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center mt-2 bg-orange-50 p-2 rounded-lg">
                <div className="flex items-center gap-1">
                  <span className="text-gray-700">Advance Payment</span>
                  <div className="px-2 py-0.5 bg-orange-100 text-orange-800 text-xs rounded-full">Required now</div>
                </div>
                <span className="font-bold text-orange-600">₹{advanceAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Secure Payment Options */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-blue-50 p-3 border-b border-blue-100">
              <h3 className="font-medium text-blue-800 flex items-center gap-2">
                <FiShield className="w-4 h-4" />
                Secure Payment Options
              </h3>
            </div>

            <div className="p-4">
              <div className="space-y-3">
                {/* Payment Method Selection */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  <div className="border border-gray-200 hover:border-orange-300 rounded-lg p-3 cursor-pointer bg-white hover:bg-orange-50 transition-colors flex flex-col items-center justify-center gap-1 relative">
                    <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-orange-500 border-2 border-white"></div>
                    <img src="https://cdn.razorpay.com/static/assets/logo/payment/razorpay.svg" alt="Razorpay" className="h-6 object-contain" />
                    <span className="text-xs text-gray-600">Credit/Debit</span>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-3 cursor-pointer bg-white hover:bg-gray-50 transition-colors flex flex-col items-center justify-center gap-1">
                    <img src="https://cdn.razorpay.com/static/assets/logo/payment/upi.svg" alt="UPI" className="h-6 object-contain" />
                    <span className="text-xs text-gray-600">UPI</span>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-3 cursor-pointer bg-white hover:bg-gray-50 transition-colors flex flex-col items-center justify-center gap-1">
                    <img src="https://cdn.razorpay.com/static/assets/logo/payment/netbanking.svg" alt="Net Banking" className="h-6 object-contain" />
                    <span className="text-xs text-gray-600">Net Banking</span>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-3 cursor-pointer bg-white hover:bg-gray-50 transition-colors flex flex-col items-center justify-center gap-1">
                    <img src="https://cdn.razorpay.com/static/assets/logo/payment/wallet.svg" alt="Wallet" className="h-6 object-contain" />
                    <span className="text-xs text-gray-600">Wallets</span>
                  </div>
                </div>

                {/* Security Features */}
                <div className="flex flex-wrap items-center justify-center gap-3 mt-4 pt-3 border-t border-gray-200">
                  <div className="flex items-center gap-1">
                    <FiLock className="w-3 h-3 text-green-600" />
                    <span className="text-xs text-gray-600">256-bit SSL</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <FiShield className="w-3 h-3 text-green-600" />
                    <span className="text-xs text-gray-600">PCI DSS Compliant</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <FiCreditCard className="w-3 h-3 text-green-600" />
                    <span className="text-xs text-gray-600">Secure Checkout</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <FiCheck className="w-3 h-3 text-green-600" />
                    <span className="text-xs text-gray-600">Verified by Visa</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Plans */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-green-50 p-3 border-b border-green-100">
              <h3 className="font-medium text-green-800 flex items-center gap-2">
                <FiCreditCard className="w-4 h-4" />
                Flexible Payment Plans
              </h3>
            </div>

            <div className="p-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg">
                  <input
                    type="radio"
                    id="standard"
                    name="paymentPlan"
                    checked={true}
                    className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500"
                  />
                  <label htmlFor="standard" className="flex-1">
                    <div className="font-medium text-gray-900">Standard Plan</div>
                    <div className="text-sm text-gray-600">Advance payment now, balance after event</div>
                  </label>
                  <div className="text-right">
                    <div className="font-medium text-gray-900">₹{advanceAmount.toLocaleString()}</div>
                    <div className="text-xs text-gray-500">now</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg opacity-60">
                  <input
                    type="radio"
                    id="installment"
                    name="paymentPlan"
                    disabled
                    className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500"
                  />
                  <label htmlFor="installment" className="flex-1">
                    <div className="font-medium text-gray-900">Installment Plan</div>
                    <div className="text-sm text-gray-600">Pay in 3 equal installments</div>
                    <div className="text-xs text-blue-600 mt-1">Coming soon</div>
                  </label>
                  <div className="text-right">
                    <div className="font-medium text-gray-900">₹{Math.round(total / 3).toLocaleString()}</div>
                    <div className="text-xs text-gray-500">per installment</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Terms and Conditions with Security Information */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6">
        <div className="flex items-start gap-3 bg-blue-50 p-3 rounded-lg border border-blue-100">
          <input
            type="checkbox"
            id="terms"
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="mt-1 w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
          />
          <label htmlFor="terms" className="text-sm text-gray-700">
            I agree to the <a href="#" className="text-orange-600 hover:underline font-medium">Terms and Conditions</a> and
            <a href="#" className="text-orange-600 hover:underline font-medium"> Privacy Policy</a>. I understand that this is an advance payment and the remaining balance will be due after event completion.
          </label>
        </div>

        {/* Security Badges */}
        <div className="mt-4 border-t border-gray-100 pt-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3 text-center">Secure Payment Processing</h4>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg">
              <FiLock className="w-4 h-4 text-green-600" />
              <span className="text-xs text-gray-700">256-bit SSL Encryption</span>
            </div>
            <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg">
              <FiShield className="w-4 h-4 text-green-600" />
              <span className="text-xs text-gray-700">PCI DSS Compliant</span>
            </div>
            <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg">
              <FiCheck className="w-4 h-4 text-green-600" />
              <span className="text-xs text-gray-700">Fraud Protection</span>
            </div>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
          <div className="flex flex-col items-center justify-center p-2">
            <FiCheck className="w-5 h-5 text-green-500 mb-1" />
            <span className="text-xs text-gray-600">100% Secure Payment</span>
          </div>
          <div className="flex flex-col items-center justify-center p-2">
            <FiClock className="w-5 h-5 text-green-500 mb-1" />
            <span className="text-xs text-gray-600">Instant Confirmation</span>
          </div>
          <div className="flex flex-col items-center justify-center p-2">
            <FiShield className="w-5 h-5 text-green-500 mb-1" />
            <span className="text-xs text-gray-600">Money-Back Guarantee</span>
          </div>
          <div className="flex flex-col items-center justify-center p-2">
            <FiUser className="w-5 h-5 text-green-500 mb-1" />
            <span className="text-xs text-gray-600">24/7 Customer Support</span>
          </div>
        </div>

        {/* Payment Partners */}
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500 mb-2">Trusted Payment Partners</p>
          <div className="flex items-center justify-center gap-3 opacity-70">
            <img src="https://cdn.razorpay.com/static/assets/logo/payment/visa.svg" alt="Visa" className="h-6" />
            <img src="https://cdn.razorpay.com/static/assets/logo/payment/mastercard.svg" alt="Mastercard" className="h-6" />
            <img src="https://cdn.razorpay.com/static/assets/logo/payment/rupay.svg" alt="RuPay" className="h-6" />
            <img src="https://cdn.razorpay.com/static/assets/logo/payment/upi.svg" alt="UPI" className="h-6" />
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-2">
          <FiX className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 pt-6">
        <button
          onClick={prevStep}
          className="flex-1 sm:flex-none py-4 md:py-5 px-6 rounded-xl font-semibold text-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all duration-200 flex items-center justify-center gap-2"
        >
          <FiArrowLeft className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'}`} />
          Back
        </button>

        <button
          onClick={handlePayment}
          disabled={!termsAccepted || loading || !user}
          className={`flex-1 sm:flex-none py-4 md:py-5 px-6 rounded-xl font-semibold text-lg transition-all duration-200 flex items-center justify-center gap-2 ${termsAccepted && !loading && user
              ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white hover:shadow-lg hover:scale-105'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Processing Payment...
            </>
          ) : (
            <>
              Pay Advance
              <FiArrowRight className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'}`} />
            </>
          )}
        </button>
      </div>

      {!user && (
        <div className="text-center p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800 text-sm">
            Please login to proceed with payment
          </p>
        </div>
      )}

      <div ref={confirmationRef}></div>
    </div>
  );
}
