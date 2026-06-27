import { useState, useEffect } from 'react';
import {
  FiHome,
  FiArrowRight,
  FiArrowLeft,
  FiCheck,
  FiMapPin,
  FiDollarSign,
  FiCoffee,
  FiEdit,
} from 'react-icons/fi';

export default function VenueChoice(props) {
  const {
    formData = {},
    onChange = () => {},
    nextStep = () => {},
    prevStep = () => {},
    isMobile = false,
  } = props || {};

  // ✅ Initialize safe defaults
  const [needsVenue, setNeedsVenue] = useState(formData?.needsVenue ?? false);
  const [venueType, setVenueType] = useState(formData?.venueType ?? '');
  const [inHouseCatering, setInHouseCatering] = useState(formData?.inHouseCatering ?? false);
  const [includeCoordinationCharge, setIncludeCoordinationCharge] = useState(
    formData?.includeCoordinationCharge ?? false
  );
  const [additionalRequirements, setAdditionalRequirements] = useState(
    formData?.additionalRequirements ?? ''
  );
  const [loading, setLoading] = useState(false);

  // ✅ Handle form updates safely
  useEffect(() => {
    if (formData && typeof formData === 'object') {
      setNeedsVenue(formData.needsVenue ?? false);
      setVenueType(formData.venueType ?? '');
      setInHouseCatering(formData.inHouseCatering ?? false);
      setIncludeCoordinationCharge(formData.includeCoordinationCharge ?? false);
      setAdditionalRequirements(formData.additionalRequirements ?? '');
    }
  }, [formData]);

  const venueTypes = [
    { id: 'banquet', name: 'Banquet Hall', icon: <FiHome /> },
    { id: 'restaurant', name: 'Restaurant', icon: <FiCoffee /> },
    { id: 'cafe', name: 'Cafe', icon: <FiCoffee /> },
    { id: 'bar', name: 'Bar/Lounge', icon: <FiDollarSign /> },
    { id: 'hotel', name: 'Hotel', icon: <FiHome /> },
    { id: 'outdoor', name: 'Outdoor Space', icon: <FiMapPin /> },
    { id: 'other', name: 'Other', icon: <FiEdit /> },
  ];

  const handleNext = () => {
    setLoading(true);
    setTimeout(() => {
      // Update form data using onChange
      onChange('needsVenue', needsVenue);
      onChange('venueType', needsVenue ? venueType : '');
      onChange('inHouseCatering', needsVenue ? inHouseCatering : false);
      onChange('includeCoordinationCharge', needsVenue ? includeCoordinationCharge : false);
      onChange('additionalRequirements', additionalRequirements);
      onChange('coordinationCharge', 1500);

      setLoading(false);
      if (typeof nextStep === 'function') nextStep();
    }, 800);
  };

  const isNextDisabled = () => needsVenue && !venueType;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Venue Requirements</h1>
        <p className="text-gray-600 text-sm md:text-base">
          Let us know your venue needs for your event
        </p>
      </div>

      {/* Venue Choice */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        <button
          onClick={() => setNeedsVenue(true)}
          className={`p-6 rounded-xl border-2 transition-all duration-200 hover:scale-105 ${
            needsVenue
              ? 'bg-gradient-to-br from-pink-100 to-purple-100 border-pink-500 shadow-lg'
              : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-md'
          }`}
        >
          <div className="flex items-center space-x-4">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center text-xl ${
                needsVenue ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              <FiHome />
            </div>
            <div className="flex-1 text-left">
              <div className="font-semibold text-gray-900 text-lg">Yes, I need a venue</div>
              <div className="text-sm text-gray-600 mt-1">
                Help me find the perfect location for my event
              </div>
            </div>
            {needsVenue && (
              <div className="w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center">
                <FiCheck className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
        </button>

        <button
          onClick={() => setNeedsVenue(false)}
          className={`p-6 rounded-xl border-2 transition-all duration-200 hover:scale-105 ${
            !needsVenue
              ? 'bg-gradient-to-br from-pink-100 to-purple-100 border-pink-500 shadow-lg'
              : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-md'
          }`}
        >
          <div className="flex items-center space-x-4">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center text-xl ${
                !needsVenue ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              <FiCheck />
            </div>
            <div className="flex-1 text-left">
              <div className="font-semibold text-gray-900 text-lg">No, I have a venue</div>
              <div className="text-sm text-gray-600 mt-1">
                I already have a location for my event
              </div>
            </div>
            {!needsVenue && (
              <div className="w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center">
                <FiCheck className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
        </button>
      </div>

      {/* Venue Type */}
      {needsVenue && (
        <div className="mt-8 space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">
            What type of venue are you looking for?
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {venueTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => setVenueType(type.id)}
                className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                  venueType === type.id
                    ? 'bg-gradient-to-br from-pink-100 to-purple-100 border-pink-500 shadow-md'
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex flex-col items-center text-center space-y-2">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      venueType === type.id
                        ? 'bg-pink-500 text-white'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {type.icon}
                  </div>
                  <div className="font-medium text-sm">{type.name}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* In-house Catering */}
      {needsVenue && (
        <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
          <div className="flex items-start space-x-3">
            <input
              type="checkbox"
              id="inHouseCatering"
              checked={inHouseCatering}
              onChange={(e) => setInHouseCatering(e.target.checked)}
              className="w-5 h-5 text-pink-500 rounded focus:ring-pink-500"
            />
            <label
              htmlFor="inHouseCatering"
              className="font-medium text-gray-900 cursor-pointer"
            >
              I prefer venues with in-house catering
            </label>
          </div>
        </div>
      )}

      {/* Additional Notes */}
      <div className="mt-6">
        <h3 className="font-medium text-gray-900 mb-2">Additional Requirements</h3>
        <textarea
          value={additionalRequirements}
          onChange={(e) => setAdditionalRequirements(e.target.value)}
          placeholder="Please specify any other venue requirements or preferences..."
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200 min-h-[100px]"
        />
      </div>

      {/* Navigation */}
      <div className="flex flex-col sm:flex-row gap-4 pt-6">
        <button
          onClick={prevStep}
          className="flex-1 sm:flex-none py-4 px-6 rounded-xl font-semibold text-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all duration-200 flex items-center justify-center gap-2"
        >
          <FiArrowLeft className="w-5 h-5" />
          Back
        </button>

        <button
          onClick={handleNext}
          disabled={loading || isNextDisabled()}
          className={`flex-1 sm:flex-none py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-200 flex items-center justify-center gap-2 ${
            loading || isNextDisabled()
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-pink-500 to-purple-600 text-white hover:shadow-lg hover:scale-105'
          }`}
        >
          {loading ? 'Processing...' : 'Continue'}
          {!loading && <FiArrowRight className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}
