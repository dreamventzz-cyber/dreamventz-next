import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { toast } from 'react-hot-toast';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.55, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] } }),
};
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.6, ease: 'easeOut' } },
};

const Section = ({ children, className = '', id }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.section id={id} ref={ref} initial="hidden" animate={inView ? 'visible' : 'hidden'} variants={fadeIn} className={className}>
      {children}
    </motion.section>
  );
};

const STEPS = [
  { num: '01', title: 'Share Requirements', desc: 'Tell us your event type, date, location and budget. Takes under 2 minutes.' },
  { num: '02', title: 'Expert Matching', desc: 'We contact 10+ verified vendors on your behalf, negotiate prices, and send you the best options within 24 hours.' },
  { num: '03', title: 'Book & Save', desc: 'Choose your vendor and book. Your ₹999 is fully deducted from the final vendor payment — you pay nothing extra.' },
];

const PAIN_POINTS = [
  { icon: '😩', text: 'Calling 10+ vendors just to get quotes' },
  { icon: '😤', text: 'Hidden charges revealed on event day' },
  { icon: '😰', text: 'Running around while guests wait' },
];

const VALUE_STACK = [
  { icon: '✅', title: '3 Verified Vendor Quotes', desc: 'We shortlist only trusted, reviewed vendors for your event' },
  { icon: '✅', title: 'Price Negotiation Handled by Us', desc: 'We bargain on your behalf — you get the best rate, guaranteed' },
  { icon: '✅', title: 'Budget Comparison Sheet', desc: 'Clear side-by-side comparison so you make the right choice' },
  { icon: '✅', title: 'On-Call Expert Support', desc: 'A dedicated coordinator available throughout your planning' },
];

const EVENT_TYPES = ['Wedding', 'Engagement', 'Birthday Party', 'Corporate Event', 'Anniversary', 'Baby Shower', 'Farewell', 'Other'];
const ALL_PERK_IDS = ['blueprint', 'discount', 'film', 'coordinator'];

const VIPLandingPage = () => {
  const [searchParams] = useSearchParams();
  const [formData, setFormData] = useState({ name: '', whatsapp: '', eventType: '', eventDate: '', location: '', budget: '', requirements: '' });
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [leadData, setLeadData] = useState(null);
  const [pageContent, setPageContent] = useState(null);
  const [stickyVisible, setStickyVisible] = useState(false);
  const formRef = useRef(null);

  const defaultContent = {
    urgencyBar: { enabled: true, message: 'Limited Time Offer — Lock Your Event Slot @ ₹999 Only' },
  };

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);

    const loadContent = async () => {
      try {
        const saved = localStorage.getItem('vipModuleContent');
        if (saved) { setPageContent(JSON.parse(saved)); return; }
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8001/api';
        const res = await fetch(`${backendUrl}/vip/get-content`);
        const data = await res.json();
        if (data.success && data.content) setPageContent(data.content);
        else setPageContent(defaultContent);
      } catch { setPageContent(defaultContent); }
    };
    loadContent();

    const onScroll = () => setStickyVisible(window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (script.parentNode) document.body.removeChild(script);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const validateIndianPhone = (p) => /^[6-9]\d{9}$/.test(p);

  const validateForm = () => {
    const e = {};
    if (!formData.name.trim()) e.name = 'Name is required';
    if (!formData.whatsapp) e.whatsapp = 'WhatsApp number is required';
    else if (!validateIndianPhone(formData.whatsapp)) e.whatsapp = 'Enter a valid 10-digit mobile number';
    if (!formData.eventType) e.eventType = 'Please select your event type';
    if (!formData.eventDate) e.eventDate = 'Event date is required';
    if (!formData.location.trim()) e.location = 'Event location is required';
    if (!formData.budget) e.budget = 'Please select your budget range';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePayment = async () => {
    if (!validateForm()) { toast.error('Please fill all required fields'); return; }
    if (!agreedToTerms) { toast.error('Please agree to the Terms & Conditions'); return; }
    setIsProcessing(true);
    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8001/api';

      fetch(`${backendUrl}/vip/notify-form-submit`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formData.name, whatsapp: formData.whatsapp }),
      }).catch(() => {});

      const orderRes = await fetch(`${backendUrl}/vip/create-order`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const orderData = await orderRes.json();
      if (!orderData.success) throw new Error('Failed to create order');

      const options = {
        key: orderData.key_id, amount: orderData.amount, currency: orderData.currency,
        order_id: orderData.order_id, name: 'Dreamventz', description: 'Vendor Match Service — ₹999',
        prefill: { name: formData.name, contact: formData.whatsapp },
        theme: { color: '#001B44' },
        handler: async (response) => {
          try {
            // Corrected endpoint path to include /vip
            const verifyRes = await fetch(`${backendUrl}/vip/verify-payment`, {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                leadData: {
                  name: formData.name, whatsapp: formData.whatsapp,
                  eventType: formData.eventType, eventDate: formData.eventDate,
                  location: formData.location, budget: formData.budget,
                  requirements: formData.requirements,
                  selectedPerks: ALL_PERK_IDS,
                  utmSource: searchParams.get('utm_source') || 'direct',
                },
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              setLeadData(verifyData.lead);
              setShowConfirmation(true);
              toast.success('Payment successful!');
            } else {
              toast.error('Payment verification failed. Please contact support.');
            }
          } catch { toast.error('Something went wrong. Please contact support.'); }
          finally { setIsProcessing(false); }
        },
        modal: { ondismiss: () => setIsProcessing(false) },
      };
      new window.Razorpay(options).open();
    } catch {
      toast.error('Failed to initiate payment. Please try again.');
      setIsProcessing(false);
    }
  };

  const canProceed = formData.name && formData.whatsapp && formData.eventType &&
    formData.eventDate && formData.location && formData.budget && agreedToTerms;

  const scrollToForm = () => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  if (showConfirmation && leadData) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-6">
        <Fonts />
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}
          className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl border border-[#E8E0D4] p-12 text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 160, damping: 14 }}
            className="w-20 h-20 mx-auto mb-8 bg-[#001B44] rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </motion.div>
          <h1 className="text-4xl font-bold text-[#001B44] mb-2" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Booking Confirmed!</h1>
          <p className="text-gray-500 mb-10 font-medium">Your Vendor Matching has started.</p>
          <div className="bg-[#001B44] rounded-2xl p-8 mb-8">
            <p className="text-white/60 text-xs uppercase tracking-[0.2em] mb-3 font-semibold">Your Voucher Code</p>
            <p className="text-5xl font-black text-white tracking-wider mb-3" style={{ fontFamily: "'Courier New', monospace" }}>{leadData.voucherCode}</p>
            <p className="text-white/70 text-sm">₹999 fully deducted from your final vendor payment</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-8">
            <p className="text-emerald-800 font-semibold text-sm">We'll send you 3 vendor quotes on WhatsApp within 24 hours ✓</p>
          </div>
          <button onClick={() => (window.location.href = '/')}
            className="bg-[#001B44] text-white font-semibold py-4 px-12 rounded-xl hover:bg-[#002a6b] transition-colors duration-300">
            Back to Home
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-gray-900 overflow-x-hidden">
      <Fonts />

      {(pageContent?.urgencyBar?.enabled ?? defaultContent.urgencyBar.enabled) && (
        <div className="bg-[#001B44] text-white text-center py-3 px-4 text-sm font-medium tracking-wide">
          ✦&nbsp; {pageContent?.urgencyBar?.message || defaultContent.urgencyBar.message} &nbsp;✦
        </div>
      )}

      <section className="relative overflow-hidden bg-[#001B44] text-white">
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-[#C9A227] opacity-[0.08] blur-[100px] rounded-full" />
        <div className="relative max-w-5xl mx-auto px-6 pt-20 pb-24 text-center">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 border border-white/20 rounded-full px-5 py-2 mb-8 text-xs tracking-[0.25em] font-semibold text-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9A227] animate-pulse" />
            MUMBAI'S TRUSTED EVENT MATCHING SERVICE
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl sm:text-6xl md:text-[76px] font-bold leading-[1.05] tracking-tight mb-6"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            Stop Overpaying for Vendors.
            <br />
            <span className="text-[#C9A227]">Get Mumbai's Best Event Deals in 24 Hours.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.25 }}
            className="text-lg sm:text-xl text-white/70 max-w-2xl mx-auto mb-10 leading-relaxed">
            We talk to 10+ verified vendors, negotiate prices, and deliver the best quotes straight to your WhatsApp — all for ₹999.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.38 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <button onClick={scrollToForm}
              className="group bg-[#C9A227] hover:bg-[#b8911f] text-[#001B44] font-bold text-base px-10 py-4 rounded-xl transition-all duration-300 shadow-lg shadow-[#C9A227]/30 hover:shadow-[#C9A227]/50 hover:-translate-y-0.5">
              Get Started @ ₹999
              <span className="ml-2 inline-block group-hover:translate-x-1 transition-transform">→</span>
            </button>
            <span className="text-white/50 text-sm">₹999 fully deducted from final vendor payment</span>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.55 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/10 rounded-2xl overflow-hidden border border-white/10">
            {[{ value: '20+', label: 'Events Executed' }, { value: '10+', label: 'Vendors Contacted' }, { value: '24hr', label: 'Quote Delivery' }, { value: '100%', label: 'Refunded on Final Bill' }].map((s) => (
              <div key={s.label} className="bg-white/5 px-6 py-5 text-center">
                <p className="text-2xl font-bold text-white mb-0.5" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{s.value}</p>
                <p className="text-white/50 text-xs tracking-wide">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <Section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.p variants={fadeUp} className="text-[#C9A227] text-sm font-semibold tracking-[0.2em] uppercase mb-4">Sound Familiar?</motion.p>
          <motion.h2 variants={fadeUp} custom={1} className="text-3xl sm:text-4xl font-bold text-[#001B44] mb-4" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Planning an event is exhausting.</motion.h2>
          <motion.p variants={fadeUp} custom={2} className="text-gray-500 mb-12 max-w-xl mx-auto">Most people waste weeks chasing vendors instead of enjoying their milestone moments.</motion.p>
          <div className="grid sm:grid-cols-3 gap-6">
            {PAIN_POINTS.map((p, i) => (
              <motion.div key={p.text} variants={fadeUp} custom={i + 3} className="flex items-start gap-4 bg-red-50 border border-red-100 rounded-2xl p-6 text-left">
                <span className="text-2xl flex-shrink-0">{p.icon}</span>
                <p className="text-gray-700 font-medium leading-snug">{p.text}</p>
              </motion.div>
            ))}
          </div>
          <motion.div variants={fadeUp} custom={6} className="mt-10 inline-block bg-emerald-50 border border-emerald-200 rounded-xl px-6 py-4">
            <p className="text-emerald-800 font-semibold">✓ &nbsp;With Dreamventz — we handle all of this. You just show up.</p>
          </motion.div>
        </div>
      </Section>

      {/* 3. WHAT YOU GET — Value Stack */}
      <Section className="py-20 px-6 bg-[#FAF8F3]">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <motion.div 
              variants={fadeUp} 
              className="inline-block bg-[#C9A227]/10 text-[#C9A227] px-4 py-1 rounded-full text-xs font-bold tracking-widest uppercase mb-4"
            >
              Unbeatable Value
            </motion.div>
            <motion.h2 variants={fadeUp} custom={1} className="text-4xl sm:text-5xl font-bold text-[#001B44] mb-3" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
              The Premium Experience <br className="hidden sm:block" />
              <span className="text-[#C9A227]">for just ₹999</span>
            </motion.h2>
            <motion.p variants={fadeUp} custom={2} className="text-gray-500 text-base max-w-xl mx-auto">
              We provide the full support of a professional event planner at a fraction of the cost.
            </motion.p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {VALUE_STACK.map((item, i) => (
              <motion.div
                key={item.title}
                variants={fadeUp}
                custom={i + 3}
                whileHover={{ 
                  scale: 1.02, 
                  y: -5,
                  backgroundColor: "#ffffff",
                  boxShadow: "0 20px 40px rgba(0,27,68,0.08)"
                }}
                className="group relative flex items-start gap-5 bg-white/60 border border-[#E8E0D4] rounded-2xl p-8 transition-all duration-300 overflow-hidden cursor-default"
              >
                {/* Visual Highlight on Hover */}
                <div className="absolute top-0 left-0 w-1 h-full bg-[#C9A227] scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-top" />
                
                <motion.div 
                  className="text-3xl flex-shrink-0 bg-[#FAF8F3] group-hover:bg-[#C9A227]/10 w-12 h-12 flex items-center justify-center rounded-xl transition-colors"
                  whileHover={{ rotate: [0, -10, 10, 0] }}
                >
                  {item.icon}
                </motion.div>
                
                <div>
                  <h4 className="font-bold text-[#001B44] text-lg mb-2 group-hover:text-[#C9A227] transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                
                {/* "Included" Badge that appears on hover */}
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-[10px] font-bold text-[#C9A227] uppercase tracking-tighter bg-[#C9A227]/10 px-2 py-1 rounded">
                    Included ✓
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div variants={fadeUp} custom={7} className="mt-12 text-center">
            <div className="inline-flex flex-col items-center gap-4">
               <button 
                onClick={scrollToForm} 
                className="group relative bg-[#001B44] text-white font-bold px-12 py-5 rounded-2xl hover:bg-[#002a6b] transition-all duration-300 shadow-xl overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Secure This Value @ ₹999
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </span>
                <motion.div 
                  className="absolute inset-0 bg-[#C9A227]/20"
                  initial={{ x: "-100%" }}
                  whileHover={{ x: "100%" }}
                  transition={{ duration: 0.6 }}
                />
              </button>
              <p className="text-xs text-gray-400 font-medium italic">
                *Total market value of these services exceeds ₹5,000. You pay only ₹999.
              </p>
            </div>
          </motion.div>
        </div>
      </Section>

      <Section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <motion.p variants={fadeUp} className="text-[#C9A227] text-sm font-semibold tracking-[0.2em] uppercase mb-4">Simple Process</motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="text-3xl sm:text-4xl font-bold text-[#001B44]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>How It Works</motion.h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-8 relative">
            <div className="hidden sm:block absolute top-10 left-[calc(16.67%+1px)] right-[calc(16.67%+1px)] h-px bg-[#001B44]/10" />
            {STEPS.map((step, i) => (
              <motion.div key={step.num} variants={fadeUp} custom={i + 2} className="relative text-center">
                <div className="w-14 h-14 mx-auto mb-5 bg-[#001B44] rounded-2xl flex items-center justify-center shadow-lg">
                  <span className="text-[#C9A227] text-lg font-bold" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{step.num}</span>
                </div>
                <h3 className="font-bold text-[#001B44] text-lg mb-2">{step.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      <Section className="py-20 px-6 bg-[#FAF8F3]">
        <div ref={formRef} className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <motion.p variants={fadeUp} className="text-[#C9A227] text-sm font-semibold tracking-[0.2em] uppercase mb-4">Lock Your Slot</motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="text-3xl sm:text-4xl font-bold text-[#001B44]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>One Payment. Lifetime Memories.</motion.h2>
          </div>
          <div className="grid lg:grid-cols-2 gap-8 items-start">

            <motion.div variants={fadeUp} custom={2} className="bg-[#001B44] rounded-3xl p-8 text-white lg:sticky lg:top-6">
              <div className="text-center mb-8 pb-8 border-b border-white/10">
                <p className="text-white/50 text-sm mb-2 tracking-wide">Vendor Match Service</p>
                <p className="text-7xl font-black text-white" style={{ fontFamily: "'Cormorant Garamond', serif" }}>₹999</p>
                <p className="text-[#C9A227] text-sm font-semibold mt-2">100% Deducted from Final Vendor Payment</p>
              </div>
              <div className="space-y-4 mb-8">
                {VALUE_STACK.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-[#C9A227] flex items-center justify-center flex-shrink-0">
                      <svg className="w-3 h-3 text-[#001B44]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="text-white/80 text-sm font-medium">{item.title}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-xs leading-relaxed">⭐⭐⭐⭐⭐&nbsp; Successfully executed <strong className="text-white">20+ events</strong> across Mumbai, Pune & Bangalore</p>
              </div>
            </motion.div>

            <motion.div variants={fadeUp} custom={3} className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
              <h3 className="text-xl font-bold text-[#001B44] mb-2">Your Event Details</h3>
              <p className="text-gray-400 text-sm mb-7">Fill in your details — we'll send vendor quotes within 24 hours.</p>

              <div className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[#001B44] text-sm font-semibold mb-2">Full Name <span className="text-red-400">*</span></label>
                    <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Your full name"
                      className={`w-full border rounded-xl px-4 py-3.5 text-gray-900 text-sm placeholder:text-gray-300 outline-none transition-all duration-200 focus:ring-2 focus:ring-[#001B44]/20 focus:border-[#001B44] ${errors.name ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50/50'}`} />
                    {errors.name && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-[#001B44] text-sm font-semibold mb-2">WhatsApp Number <span className="text-red-400">*</span></label>
                    <div className="flex">
                      <span className="flex items-center border border-r-0 border-gray-200 bg-gray-50 rounded-l-xl px-4 text-gray-500 text-sm font-medium">+91</span>
                      <input type="tel" value={formData.whatsapp} onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="10-digit number" maxLength={10}
                        className={`flex-1 border border-l-0 rounded-r-xl px-4 py-3.5 text-gray-900 text-sm placeholder:text-gray-300 outline-none transition-all duration-200 focus:ring-2 focus:ring-[#001B44]/20 focus:border-[#001B44] ${errors.whatsapp ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50/50'}`} />
                    </div>
                    {errors.whatsapp && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.whatsapp}</p>}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[#001B44] text-sm font-semibold mb-2">Event Type <span className="text-red-400">*</span></label>
                    <select value={formData.eventType} onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
                      className={`w-full border rounded-xl px-4 py-3.5 text-gray-900 text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-[#001B44]/20 focus:border-[#001B44] ${errors.eventType ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50/50'}`}>
                      <option value="">Select event type</option>
                      {EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    {errors.eventType && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.eventType}</p>}
                  </div>
                  <div>
                    <label className="block text-[#001B44] text-sm font-semibold mb-2">Event Date <span className="text-red-400">*</span></label>
                    <input type="date" value={formData.eventDate} min={new Date().toISOString().split('T')[0]} onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                      className={`w-full border rounded-xl px-4 py-3.5 text-gray-900 text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-[#001B44]/20 focus:border-[#001B44] ${errors.eventDate ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50/50'}`} />
                    {errors.eventDate && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.eventDate}</p>}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[#001B44] text-sm font-semibold mb-2">Event Location <span className="text-red-400">*</span></label>
                    <input type="text" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="City / Area"
                      className={`w-full border rounded-xl px-4 py-3.5 text-gray-900 text-sm placeholder:text-gray-300 outline-none transition-all duration-200 focus:ring-2 focus:ring-[#001B44]/20 focus:border-[#001B44] ${errors.location ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50/50'}`} />
                    {errors.location && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.location}</p>}
                  </div>
                  <div>
                    <label className="block text-[#001B44] text-sm font-semibold mb-2">Budget Range <span className="text-red-400">*</span></label>
                    <select value={formData.budget} onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      className={`w-full border rounded-xl px-4 py-3.5 text-gray-900 text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-[#001B44]/20 focus:border-[#001B44] ${errors.budget ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50/50'}`}>
                      <option value="">Select range</option>
                      <option value="Under ₹1L">Under ₹1 Lakh</option>
                      <option value="₹1L–₹3L">₹1L – ₹3 Lakh</option>
                      <option value="₹3L–₹5L">₹3L – ₹5 Lakh</option>
                      <option value="₹5L–₹10L">₹5L – ₹10 Lakh</option>
                      <option value="₹10L+">₹10 Lakh+</option>
                    </select>
                    {errors.budget && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.budget}</p>}
                  </div>
                </div>

                <div className="flex items-start gap-3 mt-6">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    className="mt-1 accent-[#001B44] cursor-pointer"
                  />
                  <label htmlFor="terms" className="text-xs text-gray-500 leading-relaxed">
                    I agree to the <Link to="/terms" target="_blank" className="text-[#001B44] font-semibold underline hover:text-blue-700">Terms & Conditions</Link>.
                  </label>
                </div>
              </div>

              <button onClick={handlePayment} disabled={!canProceed || isProcessing}
                className={`w-full mt-7 py-4 rounded-xl font-bold text-base tracking-wide transition-all duration-300
                  ${canProceed && !isProcessing
                    ? 'bg-[#001B44] text-white hover:bg-[#002a6b] shadow-lg shadow-[#001B44]/20 hover:-translate-y-0.5 hover:shadow-xl cursor-pointer'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
                {isProcessing ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Processing...
                  </span>
                ) : 'Get Started @ ₹999'}
              </button>
              <p className="text-center text-gray-400 text-xs mt-4">🔒 Secure payment via Razorpay · SSL Encrypted</p>
            </motion.div>
          </div>
        </div>
      </Section>

      <Section className="py-20 px-6 bg-white">
        <div className="max-w-3xl mx-auto text-center">
          <motion.h2 variants={fadeUp} className="text-4xl sm:text-5xl font-bold text-[#001B44] mb-4 leading-tight" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            Don't let overpaying ruin your special day.
          </motion.h2>
          <motion.p variants={fadeUp} custom={1} className="text-gray-500 mb-8 max-w-lg mx-auto">
            Let us find you the best vendors in Mumbai — quotes delivered in 24 hours.
          </motion.p>
          <motion.button variants={fadeUp} custom={2} onClick={scrollToForm}
            className="bg-[#C9A227] hover:bg-[#b8911f] text-[#001B44] font-bold text-base px-10 py-4 rounded-xl transition-all duration-300 shadow-lg shadow-[#C9A227]/30 hover:-translate-y-0.5">
            Get Started @ ₹999 →
          </motion.button>
          <motion.p variants={fadeUp} custom={3} className="text-gray-400 text-xs mt-5">
            ₹999 fully deducted from final vendor payment · Quotes within 24 hours
          </motion.p>
        </div>
      </Section>

      <footer className="bg-[#FAF8F3] border-t border-gray-100 py-8 px-6 text-center">
        <p className="text-gray-400 text-xs">© {new Date().getFullYear()} Dreamventz · All rights reserved · 🔒 Payments secured by Razorpay</p>
      </footer>

      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: stickyVisible ? 0 : 100, opacity: stickyVisible ? 1 : 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="fixed bottom-0 left-0 right-0 z-50 sm:hidden bg-white border-t border-gray-100 px-5 py-4 shadow-2xl">
        <button onClick={scrollToForm} className="w-full bg-[#001B44] text-white font-bold py-4 rounded-xl text-sm tracking-wide">
          Get Started @ ₹999
        </button>
      </motion.div>
    </div>
  );
};

const Fonts = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=DM+Sans:wght@400;500;600;700&display=swap');
    body, * { font-family: 'DM Sans', -apple-system, sans-serif; }
    input::placeholder, textarea::placeholder { color: #9ca3af; }
    input:focus, textarea:focus, select:focus { outline: none; }
  `}</style>
);

export default VIPLandingPage;