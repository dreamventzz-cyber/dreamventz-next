import { useState, useRef, useEffect } from "react";
import toast from "react-hot-toast";
import { FiArrowLeft, FiChevronRight, FiStar, FiUser, FiMail, FiPhone, FiCalendar, FiMapPin, FiDollarSign, FiUsers as FiUserGroup, FiEdit3 } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { selectLoggedInUser } from "../UserLogin/authSlice";

const CoordinationServices = () => {
  const [showCoordinationForm, setShowCoordinationForm] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [coordinationFormData, setCoordinationFormData] = useState({
    name: '',
    email: '',
    phone: '',
    eventDate: '',
    eventType: '',
    guestCount: '',
    location: '',
    budget: '',
    additionalNotes: ''
  });
  const [isFormSubmitting, setIsFormSubmitting] = useState(false);

  const dispatch = useDispatch();
  const user = useSelector(selectLoggedInUser);
  const navigate = useNavigate();
  const location = useLocation();

  const coordinationServices = [
    {
      service: "Event Day Coordination",
      badge: "FLAGSHIP",
      fee: "Starting from ₹1500 / event",
      description: "Single point-of-contact to manage your entire event smoothly",
      image: "https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg",
      accent: "blue",
      details: [
        "Single point-of-contact for entire event",
        "Smooth event management and coordination",
        "Timeline enforcement and crisis management",
        "Vendor coordination and timeline management"
      ]
    },
    {
      service: "Vendor Coordination",
      fee: "Starting from ₹999 / event",
      description: "We handle all vendor communication & confirmations for you",
      image: "https://images.pexels.com/photos/3862593/pexels-photo-3862593.jpeg",
      accent: "orange",
      details: [
        "Handle all vendor communication",
        "Vendor confirmations and check-ins",
        "Ensure vendors deliver as promised",
        "Single point of contact for vendor coordination"
      ]
    },
    {
      service: "Decor & Setup Supervision",
      fee: "Starting from ₹1399 / event",
      description: "Ensure decor is set as planned, on time & hassle-free",
      image: "https://images.pexels.com/photos/169189/pexels-photo-169189.jpeg",
      accent: "#0B71B9",
      details: [
        "Supervise decor setup as planned",
        "Ensure timely completion",
        "Quality check and alignment with vision",
        "Hassle-free decor coordination"
      ]
    },
    {
      service: "Catering & Menu Coordination",
      fee: "Starting from ₹799 / event",
      description: "Menu confirmation, guest count & serving flow management",
      image: "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg",
      accent: "yellow",
      details: [
        "Menu confirmation and finalization",
        "Guest count management",
        "Serving flow coordination",
        "Catering vendor communication"
      ]
    },
    {
      service: "Guest Accommodation Coordination",
      badge: "NEW",
      fee: "Starting from ₹2,000 / event",
      description: "Hotel booking coordination for guests & family members",
      image: "https://images.pexels.com/photos/271639/pexels-photo-271639.jpeg",
      accent: "green",
      details: [
        "Hotel booking coordination",
        "Guest and family accommodation management",
        "Room allocation and check-in coordination",
        "Very useful for weddings, destination events, big gatherings"
      ]
    },
    {
      service: "Travel & Transportation Coordination",
      badge: "NEW",
      fee: "Starting from ₹1,500 / event",
      description: "Guest pickup, drop & vehicle scheduling coordination",
      image: "https://images.pexels.com/photos/1008155/pexels-photo-1008155.jpeg",
      accent: "amber",
      details: [
        "Guest pickup and drop coordination",
        "Vehicle scheduling and management",
        "Transportation logistics planning",
        "Bus / tempo / car handling coordination"
      ]
    }
  ];

  // Ref for coordination services grid
  const coordinationGridRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const faqs = [
    {
      question: "What's included in Event Day Coordination?",
      answer: "Event day coordination includes timeline management, vendor coordination, setup supervision, and being your single point of contact throughout the event."
    },
    {
      question: "How far in advance should I book coordination services?",
      answer: "We recommend booking coordination services 4-6 weeks before your event to ensure proper planning and vendor coordination."
    },
    {
      question: "Can I book multiple coordination services?",
      answer: "Absolutely! Many clients combine multiple services like vendor coordination with decor supervision for comprehensive event management."
    },
    {
      question: "Do you work with my existing vendors?",
      answer: "Yes, we can coordinate with vendors you've already booked or help you find new ones based on your requirements."
    },
    {
      question: "What areas do you serve?",
      answer: "We provide coordination services across Mumbai, Navi Mumbai, Thane, and surrounding areas. Contact us for specific location availability."
    }
  ];

  const handleChoose = async (item) => {
    if (!user) {
      toast.error('Please login to continue with payment');
      navigate('/userlogin', { state: { from: location } });
      return;
    }

    // Open coordination service form modal
    setSelectedService(item);
    setShowCoordinationForm(true);

    // Pre-fill form with user data if available
    setCoordinationFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      eventDate: '',
      eventType: '',
      guestCount: '',
      location: '',
      budget: '',
      additionalNotes: ''
    });
  };

  const handleCoordinationFormSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      toast.error('Please login to continue');
      return;
    }

    setIsFormSubmitting(true);

    try {
      // Validate form
      if (!coordinationFormData.name || !coordinationFormData.email || !coordinationFormData.phone || !coordinationFormData.eventDate) {
        toast.error('Please fill in all required fields');
        setIsFormSubmitting(false);
        return;
      }

      // Extract amount from fee string
      let amount = 0;
      if (selectedService?.fee) {
        const match = selectedService.fee.replace(/[^0-9]/g, "");
        amount = parseInt(match, 10) * 100; // Convert to paise
      }

      if (amount === 0) {
        amount = 50000; // Fallback amount (₹500)
      }

      console.log('Creating payment order...');
      console.log('Amount:', amount, 'paise (₹' + (amount / 100) + ')');
      console.log('User ID:', user._id || user.id);

      // Create order on backend with CORRECT payload structure
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/payment/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          amount: amount, // Amount in paise
          userId: user._id || user.id, // ✅ CRITICAL FIX: Send userId
          packageDetails: {
            service_name: selectedService.service,
            service_type: 'coordination',
            customer_name: coordinationFormData.name,
            customer_email: coordinationFormData.email,
            customer_phone: coordinationFormData.phone,
            event_date: coordinationFormData.eventDate,
            event_type: coordinationFormData.eventType || 'Not specified',
            guest_count: coordinationFormData.guestCount || 'Not specified',
            location: coordinationFormData.location || 'Not specified',
            budget: coordinationFormData.budget || 'Not specified',
            additional_notes: coordinationFormData.additionalNotes || 'None'
          }
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Order creation failed:', errorData);
        throw new Error(errorData.message || 'Failed to create order');
      }

      const orderData = await response.json();
      console.log('Order created successfully:', orderData);

      // Check if Razorpay is loaded
      if (!window.Razorpay) {
        toast.error('Payment gateway not loaded. Please refresh the page.');
        setIsFormSubmitting(false);
        return;
      }

      // Configure Razorpay with correct order structure
      const options = {
        key: orderData.key || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'DreamVentz',
        description: `${selectedService.service} - Coordination Service`,
        image: '/logo.png',
        order_id: orderData.orderId || orderData.order?.id,
        handler: async function (response) {
          try {
            console.log('Payment successful, verifying...');
            console.log('Payment response:', response);

            // Verify payment on backend
            const verifyResponse = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/payment/verify`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${user.token}`,
              },
              body: JSON.stringify({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                userId: user._id || user.id,
                amount: amount / 100, // Convert back to rupees
                service_details: {
                  service_name: selectedService.service,
                  service_type: 'coordination',
                  customer_info: coordinationFormData
                }
              }),
            });

            const verifyData = await verifyResponse.json();
            console.log('Verification response:', verifyData);

            if (verifyResponse.ok && verifyData.success) {
              toast.success('Payment successful! We will contact you soon.');
              setShowCoordinationForm(false);
              setSelectedService(null);
              setCoordinationFormData({
                name: '',
                email: '',
                phone: '',
                eventDate: '',
                eventType: '',
                guestCount: '',
                location: '',
                budget: '',
                additionalNotes: ''
              });
            } else {
              toast.error(verifyData.message || 'Payment verification failed. Please contact support.');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            toast.error('Payment verification failed. Please contact support with your payment ID: ' + response.razorpay_payment_id);
          }
        },
        prefill: {
          name: coordinationFormData.name,
          email: coordinationFormData.email,
          contact: coordinationFormData.phone,
        },
        notes: {
          service_name: selectedService.service,
          customer_name: coordinationFormData.name,
          event_date: coordinationFormData.eventDate
        },
        theme: {
          color: '#0B71B9',
        },
        modal: {
          ondismiss: function() {
            console.log('Payment cancelled by user');
            toast.error('Payment cancelled');
            setIsFormSubmitting(false);
          }
        }
      };

      console.log('Opening Razorpay checkout...');
      const rzp1 = new window.Razorpay(options);
      
      rzp1.on('payment.failed', function (response) {
        console.error('Payment failed:', response.error);
        toast.error('Payment failed: ' + response.error.description);
        setIsFormSubmitting(false);
      });

      rzp1.open();

    } catch (error) {
      console.error('Payment error:', error);
      toast.error(error.message || 'Failed to process payment. Please try again.');
      setIsFormSubmitting(false);
    }
  };

  return (
    <div className="font-sans bg-gradient-to-br from-blue-50/50 to-blue-50 min-h-screen">
      <style>{`
        /* Make action buttons very rounded (scoped) */
        .dv-rounded-buttons button{border-radius:9999px !important}

        /* Themed select / dropdown styles for a subtle, integrated look */
        select {
          -webkit-appearance: none;
          -moz-appearance: none;
          appearance: none;
          padding: 0.6rem 2.25rem 0.6rem 0.9rem;
          border-radius: 0.75rem;
          border: 1px solid rgba(15,23,42,0.08);
          background-color: #ffffff;
          background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M6 9l6 6 6-6' stroke='%236b7280' stroke-width='2' fill='none' stroke-linecap='round' stroke-linejoin='round'/></svg>");
          background-repeat: no-repeat;
          background-position: right 0.75rem center;
          background-size: 1rem;
          font-size: 0.95rem;
          color: #0f172a;
          transition: box-shadow 150ms ease, border-color 150ms ease, transform 150ms ease;
        }

        select:hover { border-color: rgba(99,102,241,0.14); }
        select:focus { outline: none; box-shadow: 0 0 0 6px rgba(11,113,185,0.06); border-color: #0B71B9; }

        /* For select wrappers to control layout */
        .dv-themed-select { display: inline-block; min-width: 160px; }

        /* Make custom dropdown lists (if any) subtle */
        .dv-dropdown, .dv-dropdown-menu {
          background: #fff; border: 1px solid rgba(15,23,42,0.06); border-radius: 0.5rem; box-shadow: 0 8px 24px rgba(15,23,42,0.06);
        }

        /* Ensure small screens have touch-friendly hit areas */
        @media (max-width: 640px) {
          select { padding-left: 0.9rem; padding-right: 2rem; font-size: 1rem; }
        }
      `}</style>

      {/* Header with back button */}
      <section className="py-8 px-4 bg-gradient-to-br from-blue-50/50 to-blue-50">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={() => navigate('/event-planning')}
            className="flex items-center gap-2 text-[#0B71B9] hover:text-[#001B44] font-medium mb-6 transition-colors duration-200"
          >
            <FiArrowLeft className="w-5 h-5" />
            Back to Event Planning
          </button>

          <div className="text-center">
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-5xl font-bold text-[#0B71B9] mb-4">
              DreamVentz Coordination Services
            </h1>
            <p className="text-gray-600 mt-4 max-w-2xl mx-auto text-lg">
              End-to-end coordination. Fees vary by service. Let us handle the details while you enjoy your special day.
            </p>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          {/* MagicBento Styles */}
          <style>
            {`
              .coordination-section {
                --glow-x: 50%;
                --glow-y: 50%;
                --glow-intensity: 0;
                --glow-radius: 200px;
                --glow-color: 11, 113, 185;
                --border-color: #93c5fd;
                --background-light: #ffffff;
                --text-dark: #1f2937;
                --pink-primary: rgb(11, 113, 185);
                --pink-glow: rgba(11, 113, 185, 0.2);
                --pink-border: rgba(11, 113, 185, 0.8);
              }
              
              .coordination-grid {
                display: grid;
                gap: 1rem;
                grid-template-columns: 1fr;
                max-width: 1200px;
                margin: 0 auto;
                padding: 0.75rem;
                justify-items: center; /* center single card on mobile */
              }
              
              @media (min-width: 640px) {
                .coordination-grid {
                  grid-template-columns: repeat(2, 1fr);
                  gap: 1.5rem;
                  padding: 1rem;
                  justify-items: stretch; /* allow columns to fill */
                }
              }
              
              @media (min-width: 1024px) {
                .coordination-grid {
                  grid-template-columns: repeat(3, 1fr);
                  padding: 2rem;
                  justify-items: stretch;
                }
              }

              /* Make each coordination card constrained and centered on small screens */
              .coordination-card {
                width: 100%;
                max-width: 720px;
              }

              @media (max-width: 420px) {
                .coordination-card { min-height: 300px; }
              }
              
              .coordination-card:hover {
                box-shadow: 0 10px 40px rgba(11, 113, 185, 0.1);
              }
              
              .text-clamp-1 {
                display: -webkit-box;
                -webkit-box-orient: vertical;
                -webkit-line-clamp: 1;
                line-clamp: 1;
                overflow: hidden;
                text-overflow: ellipsis;
              }
              
              .text-clamp-2 {
                display: -webkit-box;
                -webkit-box-orient: vertical;
                -webkit-line-clamp: 2;
                line-clamp: 2;
                overflow: hidden;
                text-overflow: ellipsis;
              }
            `}
          </style>

          <div className="coordination-section" ref={coordinationGridRef}>
            <div className="coordination-grid">
              {coordinationServices.map((service, index) => {
                const baseClassName = `coordination-card flex flex-col justify-between relative w-full bg-white rounded-2xl border border-blue-200 overflow-hidden transition duration-300 cursor-pointer`;
                const cardStyle = {
                  backgroundColor: "var(--background-light)",
                  borderColor: "var(--border-color)",
                  color: "var(--text-dark)",
                  minHeight: "380px",
                  "--glow-x": "50%",
                  "--glow-y": "50%",
                  "--glow-intensity": "0",
                  "--glow-radius": "200px",
                };

                return (
                  <div
                    key={index}
                    className={baseClassName}
                    style={cardStyle}
                  >
                    {/* Badge */}
                    {
                      service.badge && (
                        <div className="absolute top-3 right-3 z-10">
                          {service.badge === "FLAGSHIP" ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold rounded-full shadow-lg">
                              <FiStar className="w-3 h-3" />
                              FLAGSHIP
                            </span>
                          ) : service.badge === "NEW" ? (
                            <span className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-green-400 to-emerald-500 text-white text-xs font-bold rounded-full shadow-lg">
                              NEW
                            </span>
                          ) : null}
                        </div>
                      )
                    }

                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={service.image}
                        alt={service.service}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out"
                      />
                    </div>

                    <div className="p-5 flex flex-col flex-grow">
                      <h3 className="font-semibold text-lg mb-2 text-gray-900 text-clamp-1">
                        {service.service}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2 flex-grow text-clamp-2">
                        {service.description}
                      </p>
                      <p className="text-sm font-medium text-[#0B71B9] mb-4">
                        {service.fee}
                      </p>
                      <button
                        onClick={() => handleChoose(service)}
                        className="self-start px-4 py-2 bg-[#0B71B9] text-white rounded-md text-sm shadow hover:bg-[#001B44] transition"
                      >
                        Book Service
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section >

      {/* FAQ Section */}
      < section className="py-16 px-4 bg-gradient-to-br from-gray-50 to-white" >
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Frequently Asked Questions
            </h2>
            <div className="w-20 h-1 bg-gradient-to-r from-[#0B71B9] to-[#001B44] mx-auto"></div>
          </div>

          <div className="space-y-6">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  {faq.question}
                </h3>
                <p className="text-gray-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section >

      {/* Coordination Service Booking Form Modal */}
      {
        showCoordinationForm && selectedService && (
          <>
            <style>{`
            @keyframes fadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            @keyframes slideUp {
              from { 
                opacity: 0;
                transform: translateY(20px);
              }
              to { 
                opacity: 1;
                transform: translateY(0);
              }
            }
          `}</style>
            <div
              className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-start sm:items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto"
              style={{ animation: 'fadeIn 0.2s ease-in-out' }}
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setShowCoordinationForm(false);
                  setSelectedService(null);
                  setCoordinationFormData({
                    name: '',
                    email: '',
                    phone: '',
                    eventDate: '',
                    eventType: '',
                    guestCount: '',
                    location: '',
                    budget: '',
                    additionalNotes: ''
                  });
                }
              }}
            >
              <div className="bg-white rounded-xl sm:rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl my-4 sm:my-8 transform max-h-[95vh] flex flex-col"
                style={{ animation: 'slideUp 0.3s ease-out' }}>
                {/* Header */}
                <div className="bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white p-4 sm:p-6 flex-shrink-0">
                  <div className="flex items-start sm:items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl sm:text-2xl font-bold mb-1 sm:mb-2 leading-tight">Book Coordination Service</h3>
                      <p className="text-blue-100 text-xs sm:text-sm truncate">{selectedService.service}</p>
                      <p className="text-blue-200 text-xs mt-1 sm:mt-1.5">Starting at {selectedService.fee}</p>
                    </div>
                    <button
                      onClick={() => {
                        setShowCoordinationForm(false);
                        setSelectedService(null);
                        setCoordinationFormData({
                          name: '',
                          email: '',
                          phone: '',
                          eventDate: '',
                          eventType: '',
                          guestCount: '',
                          location: '',
                          budget: '',
                          additionalNotes: ''
                        });
                      }}
                      className="text-white hover:text-gray-200 transition-colors p-1.5 sm:p-2 hover:bg-white/10 rounded-lg flex-shrink-0"
                      aria-label="Close modal"
                    >
                      <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Form - Scrollable */}
                <div className="overflow-y-auto flex-1">
                  <form onSubmit={handleCoordinationFormSubmit} className="p-4 sm:p-6 lg:p-8">
                    <div className="space-y-4 sm:space-y-5">
                      {/* Name */}
                      <div>
                        <label className="text-gray-700 font-semibold mb-2 text-sm sm:text-base flex items-center gap-2">
                          <FiUser className="w-4 h-4 text-[#0B71B9]" />
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={coordinationFormData.name}
                          onChange={(e) => setCoordinationFormData({ ...coordinationFormData, name: e.target.value })}
                          className="w-full px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#0B71B9] focus:border-[#0B71B9] transition-all duration-200 text-sm sm:text-base placeholder-gray-400"
                          placeholder="Enter your full name"
                          required
                        />
                      </div>

                      {/* Email */}
                      <div>
                        <label className="text-gray-700 font-semibold mb-2 text-sm sm:text-base flex items-center gap-2">
                          <FiMail className="w-4 h-4 text-[#0B71B9]" />
                          Email Address <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={coordinationFormData.email}
                          onChange={(e) => setCoordinationFormData({ ...coordinationFormData, email: e.target.value })}
                          className="w-full px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#0B71B9] focus:border-[#0B71B9] transition-all duration-200 text-sm sm:text-base placeholder-gray-400"
                          placeholder="your.email@example.com"
                          required
                        />
                      </div>

                      {/* Phone */}
                      <div>
                        <label className="text-gray-700 font-semibold mb-2 text-sm sm:text-base flex items-center gap-2">
                          <FiPhone className="w-4 h-4 text-[#0B71B9]" />
                          Phone Number <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={coordinationFormData.phone}
                          onChange={(e) => setCoordinationFormData({ ...coordinationFormData, phone: e.target.value })}
                          className="w-full px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#0B71B9] focus:border-[#0B71B9] transition-all duration-200 text-sm sm:text-base placeholder-gray-400"
                          placeholder="+91 98765 43210"
                          required
                        />
                      </div>

                      {/* Event Date */}
                      <div>
                        <label className="text-gray-700 font-semibold mb-2 text-sm sm:text-base flex items-center gap-2">
                          <FiCalendar className="w-4 h-4 text-[#0B71B9]" />
                          Event Date <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          name="eventDate"
                          value={coordinationFormData.eventDate}
                          onChange={(e) => setCoordinationFormData({ ...coordinationFormData, eventDate: e.target.value })}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#0B71B9] focus:border-[#0B71B9] transition-all duration-200 text-sm sm:text-base"
                          required
                        />
                      </div>

                      {/* Event Type and Guest Count in a row */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <div>
                          <label className="text-gray-700 font-semibold mb-2 text-sm sm:text-base flex items-center gap-2">
                            <FiCalendar className="w-4 h-4 text-[#0B71B9]" />
                            Event Type
                          </label>
                          <select
                            name="eventType"
                            value={coordinationFormData.eventType}
                            onChange={(e) => setCoordinationFormData({ ...coordinationFormData, eventType: e.target.value })}
                            className="w-full px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#0B71B9] focus:border-[#0B71B9] transition-all duration-200 text-sm sm:text-base bg-white"
                          >
                            <option value="">Select event type</option>
                            <option value="wedding">Wedding</option>
                            <option value="reception">Reception</option>
                            <option value="engagement">Engagement</option>
                            <option value="sangeet">Sangeet</option>
                            <option value="haldi">Haldi</option>
                            <option value="mehendi">Mehendi</option>
                            <option value="other">Other</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-gray-700 font-semibold mb-2 text-sm sm:text-base flex items-center gap-2">
                            <FiUserGroup className="w-4 h-4 text-[#0B71B9]" />
                            Expected Guest Count
                          </label>
                          <input
                            type="number"
                            name="guestCount"
                            value={coordinationFormData.guestCount}
                            onChange={(e) => setCoordinationFormData({ ...coordinationFormData, guestCount: e.target.value })}
                            className="w-full px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#0B71B9] focus:border-[#0B71B9] transition-all duration-200 text-sm sm:text-base placeholder-gray-400"
                            placeholder="e.g., 200"
                            min="1"
                          />
                        </div>
                      </div>

                      {/* Location and Budget in a row */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <div>
                          <label className="text-gray-700 font-semibold mb-2 text-sm sm:text-base flex items-center gap-2">
                            <FiMapPin className="w-4 h-4 text-[#0B71B9]" />
                            Event Location
                          </label>
                          <input
                            type="text"
                            name="location"
                            value={coordinationFormData.location}
                            onChange={(e) => setCoordinationFormData({ ...coordinationFormData, location: e.target.value })}
                            className="w-full px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#0B71B9] focus:border-[#0B71B9] transition-all duration-200 text-sm sm:text-base placeholder-gray-400"
                            placeholder="City, Venue name"
                          />
                        </div>

                        <div>
                          <label className="text-gray-700 font-semibold mb-2 text-sm sm:text-base flex items-center gap-2">
                            <FiDollarSign className="w-4 h-4 text-[#0B71B9]" />
                            Budget Range
                          </label>
                          <select
                            name="budget"
                            value={coordinationFormData.budget}
                            onChange={(e) => setCoordinationFormData({ ...coordinationFormData, budget: e.target.value })}
                            className="w-full px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#0B71B9] focus:border-[#0B71B9] transition-all duration-200 text-sm sm:text-base bg-white"
                          >
                            <option value="">Select budget range</option>
                            <option value="under-5lakh">Under ₹5 Lakh</option>
                            <option value="5-10lakh">₹5-10 Lakh</option>
                            <option value="10-20lakh">₹10-20 Lakh</option>
                            <option value="20-50lakh">₹20-50 Lakh</option>
                            <option value="above-50lakh">Above ₹50 Lakh</option>
                          </select>
                        </div>
                      </div>

                      {/* Additional Notes */}
                      <div>
                        <label className="text-gray-700 font-semibold mb-2 text-sm sm:text-base flex items-center gap-2">
                          <FiEdit3 className="w-4 h-4 text-[#0B71B9]" />
                          Additional Notes or Special Requirements
                        </label>
                        <textarea
                          name="additionalNotes"
                          value={coordinationFormData.additionalNotes}
                          onChange={(e) => setCoordinationFormData({ ...coordinationFormData, additionalNotes: e.target.value })}
                          rows={4}
                          className="w-full px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#0B71B9] focus:border-[#0B71B9] transition-all duration-200 resize-none text-sm sm:text-base placeholder-gray-400"
                          placeholder="Tell us about any specific requirements, preferences, or questions you have..."
                        />
                      </div>
                    </div>

                    {/* Form Actions */}
                    <div className="mt-6 sm:mt-8 flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 sm:pt-6 border-t border-gray-200">
                      <button
                        type="button"
                        onClick={() => {
                          setShowCoordinationForm(false);
                          setSelectedService(null);
                          setCoordinationFormData({
                            name: '',
                            email: '',
                            phone: '',
                            eventDate: '',
                            eventType: '',
                            guestCount: '',
                            location: '',
                            budget: '',
                            additionalNotes: ''
                          });
                        }}
                        className="w-full sm:w-auto px-6 py-2.5 sm:py-3 text-gray-700 font-semibold rounded-lg sm:rounded-xl hover:bg-gray-100 active:bg-gray-200 transition-all duration-200 border-2 border-gray-200 text-sm sm:text-base"
                        disabled={isFormSubmitting}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isFormSubmitting}
                        className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-3 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white font-bold rounded-lg sm:rounded-xl hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2 text-sm sm:text-base"
                      >
                        {isFormSubmitting ? (
                          <>
                            <svg className="animate-spin h-4 w-4 sm:h-5 sm:w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span>Processing...</span>
                          </>
                        ) : (
                          <>
                            <span>Proceed to Payment</span>
                            <FiChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </>
        )
      }
    </div >
  );
};

export default CoordinationServices;