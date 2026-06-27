import { useState, useMemo } from 'react';
import { FiChevronRight, FiMinus, FiPlus, FiCalendar, FiMapPin, FiUsers, FiClock, FiStar, FiCheck, FiHeart, FiHome, FiGift, FiBriefcase, FiMusic, FiArrowRight, FiDollarSign } from 'react-icons/fi';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import './datepicker-custom.css';

function to12Hour(time) {
  if (!time) return { hour: '', minute: '', period: 'AM' };
  // Handle if time is already an object
  if (typeof time === 'object') {
    return time;
  }
  // Handle if time is a string
  if (typeof time === 'string') {
    let [h, m] = time.split(':');
    h = parseInt(h, 10);
    const period = h >= 12 ? 'PM' : 'AM';
    let hour = h % 12;
    if (hour === 0) hour = 12;
    return { hour: hour.toString().padStart(2, '0'), minute: m, period };
  }
  // Default return if time is neither object nor string
  return { hour: '12', minute: '00', period: 'PM' };
}

function to24Hour(hour, minute, period) {
  let h = parseInt(hour, 10);
  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return `${h.toString().padStart(2, '0')}:${minute}`;
}

const hours = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
const minutes = ['00', '15', '30', '45'];
const periods = ['AM', 'PM'];

export default function EventBasics({ formData, onChange, errors, showErrors, CONFIG, nextStep }) {
  const [selectedEventType, setSelectedEventType] = useState(formData?.eventType || '');
  const [selectedLocation, setSelectedLocation] = useState(formData?.location || '');
  const [detailedLocation, setDetailedLocation] = useState(formData?.detailedLocation || '');
  const [guestCount, setGuestCount] = useState(formData?.guests || 50);
  const [selectedDate, setSelectedDate] = useState(formData?.date || '');
  const [startTime, setStartTime] = useState(formData?.startTime || { hour: '06', minute: '00', period: 'PM' });
  const [endTime, setEndTime] = useState(formData?.endTime || { hour: '10', minute: '00', period: 'PM' });
  const [eventName, setEventName] = useState(formData?.eventName || '');
  const [budget, setBudget] = useState(formData?.budget || '');
  const MIN_ADVANCE_DAYS = 7;
  const minBookingDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + MIN_ADVANCE_DAYS);
    return date;
  }, []);

  // No guest limits - user can enter any number
  const GUEST_PRESETS = [10, 50, 100, 200, 500];

  const handleGuestsInput = (e) => {
    const raw = e.target.value.replace(/[^0-9]/g, '');
    if (raw === '') { setGuestCount(''); return; }
    setGuestCount(raw);
  };
  
  const handlePresetGuests = (value) => setGuestCount(value);

  // Convert 24-hour time to 12-hour format for display
  const startTime12 = to12Hour(startTime);
  const endTime12 = to12Hour(endTime);

 const handleNext = () => {
  // Update all form fields individually
  onChange('eventType', selectedEventType);
  onChange('location', selectedLocation);
  onChange('detailedLocation', detailedLocation);
  onChange('guests', guestCount);
  onChange('date', selectedDate);
  onChange('startTime', startTime);
  onChange('endTime', endTime);
  onChange('eventName', eventName);
  onChange('budget', budget);

  // Call nextStep after a brief delay to ensure state updates
  setTimeout(() => {
    if (typeof nextStep === 'function') {
      nextStep();
    } else {
      console.warn("nextStep function not provided");
    }
  }, 0);
};

const isFormValid =
  selectedEventType &&
  selectedLocation.trim() !== '' &&
  !!selectedDate &&
  !!startTime &&
  !!endTime &&
  eventName.trim() !== '' &&
  !!budget && budget.toString().trim() !== '';



  const eventTypes = [
    { 
      id: 'wedding', 
      name: 'Wedding', 
      icon: <FiGift />, 
      color: 'bg-gradient-to-br from-pink-100 to-red-100 text-pink-600 border-pink-200',
      description: 'Your special day deserves perfection',
      popular: true
    },
    { 
      id: 'birthday', 
      name: 'Birthday', 
      icon: <FiGift />, 
      color: 'bg-gradient-to-br from-purple-100 to-pink-100 text-purple-600 border-purple-200',
      description: 'Celebrate in style'
    },
    { 
      id: 'corporate', 
      name: 'Corporate', 
      icon: <FiBriefcase />, 
      color: 'bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-600 border-blue-200',
      description: 'Professional events with impact'
    },
    { 
      id: 'social', 
      name: 'Social', 
      icon: <FiUsers />, 
      color: 'bg-gradient-to-br from-green-100 to-emerald-100 text-green-600 border-green-200',
      description: 'Gatherings that bring people together'
    },
    { 
      id: 'concert', 
      name: 'Concert', 
      icon: <FiMusic />, 
      color: 'bg-gradient-to-br from-yellow-100 to-orange-100 text-orange-600 border-orange-200',
      description: 'Unforgettable musical experiences'
    },
    { 
      id: 'engagement', 
      name: 'Engagement', 
      icon: <FiHeart />, 
      color: 'bg-gradient-to-br from-rose-100 to-pink-100 text-rose-600 border-rose-200',
      description: 'The beginning of forever'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
          Let's Plan Your Perfect Event
        </h1>
        <p className="text-gray-600 text-sm md:text-base">
          Tell us about your event and we'll help you create something amazing
        </p>
      </div>

      {/* Event Name */}
      <div className="space-y-4">
        <h2 className="text-lg md:text-xl font-semibold text-black-900 flex items-center gap-2">
          <FiStar className="w-5 h-5 text-pink-500" />
          What's the name of your event?
        </h2>
        <input
          type="text"
          value={eventName}
          onChange={(e) => setEventName(e.target.value)}
          placeholder="Enter your event name"
          /* Added text-black */
          className="w-full p-3 md:p-4 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
        />
      </div>

      {/* Event Type Selection */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg md:text-xl font-semibold text-black-900 flex items-center gap-2">
            <FiGift className="w-5 h-5 text-pink-500" />
            What type of event are you planning?
          </h2>
          <span className="text-sm text-gray-500">1 of 4</span>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
          {eventTypes.map((eventType) => (
            <button
              key={eventType.id}
              onClick={() => setSelectedEventType(eventType.id)}
              className={`relative p-4 md:p-6 rounded-xl border-2 transition-all duration-200 hover:scale-105 ${
                selectedEventType === eventType.id
                  ? `${eventType.color} border-current shadow-lg`
                  : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-md'
              }`}
            >
              {eventType.popular && (
                <div className="absolute -top-2 -right-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                  <FiStar className="w-3 h-3" />
                  Popular
                </div>
              )}
              <div className="flex flex-col items-center text-center space-y-2">
                <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center text-xl md:text-2xl ${
                  selectedEventType === eventType.id ? 'bg-white bg-opacity-20' : 'bg-gray-100'
                }`}>
                  {eventType.icon}
                </div>
                <div>
                  <div className="font-semibold text-sm md:text-base">{eventType.name}</div>
                  <div className="text-xs md:text-sm text-black-500 mt-1">{eventType.description}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Preferred Location */}
      <div className="space-y-4">
        <h2 className="text-lg md:text-xl font-semibold text-gray-900 flex items-center gap-2">
          <FiMapPin className="w-5 h-5 text-pink-500" />
          Preferred location for event
        </h2>
        
        <div className="space-y-3">
          <input
            type="text"
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            placeholder="Enter your preferred city or area (e.g., Mumbai, Navi Mumbai, Thane)"
            /* Added text-black */
            className="w-full p-3 md:p-4 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
          />
          <p className="text-xs text-gray-500">Enter the city or area where you'd like to host your event</p>
        </div>

        {/* Detailed Event Location */}
        <div className="mt-4">
          <h3 className="text-md font-medium text-gray-800 flex items-center gap-2">
            <FiHome className="w-4 h-4 text-pink-500" />
            Specific venue preferences or requirements
          </h3>
          <textarea
            value={detailedLocation}
            onChange={(e) => setDetailedLocation(e.target.value)}
            placeholder="Describe any specific venue requirements, preferred ambiance, or location details..."
            /* Added text-black */
            className="w-full p-3 mt-2 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200 min-h-[80px]"
          />
          <p className="text-xs text-gray-500 mt-1">This helps our team understand your venue preferences and provide appropriate recommendations.</p>
        </div>
      </div>

      {/* Date and Time Selection */}
      <div className="space-y-4">
        <h2 className="text-lg md:text-xl font-semibold text-gray-900 flex items-center gap-2">
          <FiCalendar className="w-5 h-5 text-pink-500" />
          When is your event?
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Date */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Date</label>
            <div className="react-datepicker-wrapper w-full">
              <DatePicker
                selected={selectedDate ? new Date(selectedDate) : null}
                onChange={(date) => setSelectedDate(date ? date.toISOString().split('T')[0] : '')}
                minDate={minBookingDate}
                placeholderText="Select event date"
                /* Added text-black */
                className="w-full p-3 md:p-4 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
                dateFormat="MMMM d, yyyy"
                showPopperArrow={false}
                calendarClassName="shadow-lg rounded-lg"
                onFocus={e => e.target.readOnly = true}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Please choose a date at least {MIN_ADVANCE_DAYS} days from today.
            </p>
          </div>
          
          {/* Start Time */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Start Time</label>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={startTime12.hour}
                onChange={(e) => {
                  const newTime = to24Hour(e.target.value, startTime12.minute, startTime12.period);
                  setStartTime(newTime);
                }}
                /* Added text-black */
                className="p-3 md:p-4 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
              >
                <option value="">Hour</option>
                {hours.map(hour => (
                  <option key={hour} value={hour}>{hour}</option>
                ))}
              </select>
              
              <select
                value={startTime12.minute}
                onChange={(e) => {
                  const newTime = to24Hour(startTime12.hour, e.target.value, startTime12.period);
                  setStartTime(newTime);
                }}
                /* Added text-black */
                className="p-3 md:p-4 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
              >
                <option value="">Min</option>
                {minutes.map(minute => (
                  <option key={minute} value={minute}>{minute}</option>
                ))}
              </select>
              
              <select
                value={startTime12.period}
                onChange={(e) => {
                  const newTime = to24Hour(startTime12.hour, startTime12.minute, e.target.value);
                  setStartTime(newTime);
                }}
                /* Added text-black */
                className="p-3 md:p-4 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
              >
                {periods.map(period => (
                  <option key={period} value={period}>{period}</option>
                ))}
              </select>
            </div>
          </div>
          
          {/* End Time */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">End Time</label>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={endTime12.hour}
                onChange={(e) => {
                  const newTime = to24Hour(e.target.value, endTime12.minute, endTime12.period);
                  setEndTime(newTime);
                }}
                /* Added text-black */
                className="p-3 md:p-4 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
              >
                <option value="">Hour</option>
                {hours.map(hour => (
                  <option key={hour} value={hour}>{hour}</option>
                ))}
              </select>
              
              <select
                value={endTime12.minute}
                onChange={(e) => {
                  const newTime = to24Hour(endTime12.hour, e.target.value, endTime12.period);
                  setEndTime(newTime);
                }}
                /* Added text-black */
                className="p-3 md:p-4 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
              >
                <option value="">Min</option>
                {minutes.map(minute => (
                  <option key={minute} value={minute}>{minute}</option>
                ))}
              </select>
              
              <select
                value={endTime12.period}
                onChange={(e) => {
                  const newTime = to24Hour(endTime12.hour, endTime12.minute, e.target.value);
                  setEndTime(newTime);
                }}
                /* Added text-black */
                className="p-3 md:p-4 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
              >
                {periods.map(period => (
                  <option key={period} value={period}>{period}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Guest Count */}
      <div className="space-y-4">
        <h2 className="text-lg md:text-xl font-semibold text-gray-900 flex items-center gap-2">
          <FiUsers className="w-5 h-5 text-pink-500" />
          How many guests are you expecting?
        </h2>
        
        <div className="space-y-4">
          {/* Professional stepper and numeric input */}
          <div className="flex flex-col md:flex-row items-center gap-3 md:gap-4 w-full">
            <div className="w-full">
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={guestCount}
                onChange={handleGuestsInput}
                placeholder="Enter any number of guests"
                /* Changed text-gray-900 to text-black */
                className="w-full p-3 md:p-4 text-lg font-medium text-black bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-500 transition-all duration-200"
                aria-label="Guest count"
              />
            </div>
          </div>

          {/* Common guest counts */}
          <div className="flex flex-wrap justify-center md:justify-start gap-2">
            <p className="w-full text-sm text-gray-600 mb-1">Common guest counts:</p>
            {GUEST_PRESETS.map(preset => (
              <button
                key={preset}
                onClick={() => handlePresetGuests(preset)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-all ${guestCount == preset ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white border-transparent shadow' : 'bg-white border-gray-300 text-gray-700 hover:border-pink-500 hover:text-pink-600'}`}
              >
                {preset}
              </button>
            ))}
          </div>

          <p className="text-xs md:text-sm text-gray-500 text-center md:text-left">Enter any number of guests you're expecting. Don't worry, you can always change this later.</p>
        </div>
      </div>

      {/* Budget Selection */}
      <div className="space-y-4">
        <h2 className="text-lg md:text-xl font-semibold text-gray-900 flex items-center gap-2">
          <FiDollarSign className="w-5 h-5 text-pink-500" />
          What's your budget for this event?
        </h2>
        
        <div className="space-y-4">
          <div className="w-full">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={budget}
              onChange={(e) => setBudget(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="Enter your budget in ₹"
              /* Changed text-gray-900 to text-black */
              className="w-full p-3 md:p-4 text-lg font-medium text-black bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-500 transition-all duration-200"
              aria-label="Budget amount"
            />
          </div>

          {/* Common budget ranges */}
          <div className="flex flex-wrap justify-center md:justify-start gap-2">
            <p className="w-full text-sm text-gray-600 mb-1">Common budget ranges:</p>
            {[50000, 100000, 200000, 500000, 1000000].map(preset => (
              <button
                key={preset}
                onClick={() => setBudget(preset.toString())}
                className={`px-3 py-1.5 rounded-full text-sm border transition-all ${budget === preset.toString() ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white border-transparent shadow' : 'bg-white border-gray-300 text-gray-700 hover:border-pink-500 hover:text-pink-600'}`}
              >
                ₹{preset.toLocaleString()}
              </button>
            ))}
          </div>

          <p className="text-xs md:text-sm text-gray-500 text-center md:text-left">
            Your budget helps us recommend the best venues and vendors for your event. You can adjust this later.
          </p>
        </div>
      </div>

      {/* Next Button */}
      <div className="pt-6">
        <button
          onClick={handleNext}
          disabled={!isFormValid}
          className={`w-full py-4 md:py-5 px-6 rounded-xl font-semibold text-lg transition-all duration-200 flex items-center justify-center gap-2 ${
            isFormValid
              ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white hover:shadow-lg hover:scale-105'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          Continue to Venue Selection
          <FiArrowRight className="w-5 h-5" />
        </button>
        
        {!isFormValid && (
          <p className="text-sm text-gray-500 text-center mt-2">
            Please fill in all required fields to continue
          </p>
        )}
      </div>

      {/* No additional styles needed */}
    </div>
  );
}

EventBasics.defaultProps = {
  formData: {},
  onChange: () => {},
  errors: {},
  showErrors: false,
  CONFIG: {},
  nextStep: () => console.warn('nextStep function not provided')
};