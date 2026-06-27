import { useState } from 'react';
import { FiCheck, FiChevronLeft, FiChevronRight, FiHeart, FiImage, FiMapPin, FiMusic, FiPlay, FiStar, FiUsers, FiX } from 'react-icons/fi';
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useWishlist } from '../../context/WishlistContext';
import { selectLoggedInUser } from "../UserLogin/authSlice";
import PaymentSelectionModal from '../../components/PaymentSelectionModal';

const recommendedAddOnsByType = {
  college: [1, 2, 3],
  birthday: [3, 4],
  wedding: [2, 4, 5],
  family: [4, 5],
  corporate: [1, 5, 6],
};

const Packages = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [guestSize, setGuestSize] = useState('');
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [expandedPackage, setExpandedPackage] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    eventDate: '',
    location: '',
    notes: ''
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const user = useSelector(selectLoggedInUser);
  const navigate = useNavigate();
  const { addToWishlist, isInWishlist } = useWishlist();
  const [showVendorGallery, setShowVendorGallery] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [currentGalleryIndex, setCurrentGalleryIndex] = useState(0);
  const [galleryVendor, setGalleryVendor] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [pendingBookingData, setPendingBookingData] = useState(null);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

  const areas = ['All','Vashi','Nerul','Seawoods','Kharghar','Andheri','Bandra','Powai'];
  const [selectedArea, setSelectedArea] = useState('All');
  const venueTypes = ['All','Restaurant','Cafe','Club','Banquet','Resort'];
  const [selectedVenueType, setSelectedVenueType] = useState('All');
  const venueTypeMap = { Restaurant: 'restaurants', Cafe: 'cafes', Club: 'clubs', Banquet: 'banquet', Resort: 'resort' };

  const restaurantPackages = [
    {
      id: 'pkg_birthday_cafe_aroma_vashi',
      venueType: 'restaurants',
      packageType: 'birthday',
      restaurant: 'Café Aroma',
      area: 'Vashi',
      title: 'Birthday Package – Café Aroma, Vashi',
      capacityText: 'Best for 20–50 guests',
      startingBase: 11999,
      vegPerPlate: 650,
      nonvegPerPlate: 750,
      image: 'https://images.pexels.com/photos/260922/pexels-photo-260922.jpeg',
      seatingCapacity: 60,
      timings: '11am–11pm',
      parking: 'Valet',
      included: [
        'Backdrop (5×7 ft)',
        'Balloon decorations',
        'Neon “Happy Birthday”',
        'Table decoration',
        '1kg customized cake',
        'Photography 2 hours',
        'Coordinator'
      ]
    }
  ];

  const filteredRestaurantPackages = restaurantPackages.filter(p => (
    (selectedArea === 'All' || p.area === selectedArea) &&
    (selectedVenueType === 'All' || p.venueType === venueTypeMap[selectedVenueType])
  ));

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <label className="text-sm text-gray-700">Area</label>
              <select value={selectedArea} onChange={e => { setSelectedArea(e.target.value); }} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2">
                {areas.map(a => (<option key={a} value={a}>{a}</option>))}
              </select>
            </div>
            <div className="md:col-span-1">
              <label className="text-sm text-gray-700">Venue Type</label>
              <select value={selectedVenueType} onChange={e => { setSelectedVenueType(e.target.value); }} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2">
                {venueTypes.map(t => (<option key={t} value={t}>{t}</option>))}
              </select>
            </div>
          </div>

          {/* 🔥 COMING SOON SECTION HERE */}
          <div className="w-full py-20 flex flex-col items-center justify-center text-center bg-gray-50 rounded-2xl border border-dashed border-gray-300">
            <h2 className="text-3xl font-bold text-gray-800">🎉 Coming Soon</h2>
            <p className="text-gray-600 mt-3 text-lg">
              Our curated predefined event packages are on the way. Stay tuned!
            </p>
          </div>

        </>
      </div>
    </div>
  );
};

export default Packages;
