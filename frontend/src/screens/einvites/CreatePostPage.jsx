import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axiosInstance from '../../utils/axiosInstance';
import { toast } from 'react-hot-toast';
import { selectLoggedInUser } from '../../component/UserLogin/authSlice';

const EINVITE_DRAFT_KEY = 'einvite_draft_dreamventz_v1';

const EVENT_TYPES = [
  { value: 'wedding', label: 'Wedding', desc: 'Premium matrimonial celebrations' },
  { value: 'birthday', label: 'Birthday', desc: 'Milestone personal anniversaries' },
  { value: 'corporate', label: 'Corporate', desc: 'Enterprise summits and galas' },
  { value: 'engagement', label: 'Engagement', desc: 'Formal union announcements' },
  { value: 'baby_shower', label: 'Baby Shower', desc: 'Intimate family gatherings' },
  { value: 'festival', label: 'Festival', desc: 'Large scale cultural events' },
  { value: 'other', label: 'Other', desc: 'Custom professional arrangements' },
];

const VENDOR_OPTIONS = [
  'Photography', 'Videography', 'Decoration', 'Catering',
  'DJ / Music', 'Event Planning', 'Floristry', 'Cake / Bakery',
  'Makeup', 'Venue Arrangement', 'Transportation', 'Security',
];

const formatBudget = (n) => {
  if (!n && n !== 0) return '0';
  const num = Number(n);
  if (isNaN(num)) return '0';
  if (num >= 100000) return `${(num / 100000).toFixed(num % 100000 === 0 ? 0 : 1)}L`;
  if (num >= 1000) return `${(num / 1000).toFixed(num % 1000 === 0 ? 0 : 1)}K`;
  return String(num);
};

const STEPS = [
  { label: 'Classification', desc: 'Define your event type' },
  { label: 'Logistics', desc: 'Date, location and budget' },
  { label: 'Directives', desc: 'Description and requirements' },
  { label: 'Media', desc: 'Visual assets and finalize' },
];

export default function CreatePostPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);
  const user = useSelector(selectLoggedInUser);

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  // Load saved draft from localStorage on mount
  const [form, setForm] = useState(() => {
    try {
      const saved = localStorage.getItem(EINVITE_DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // images/previews cannot be serialized (File objects), so reset them
        return { ...parsed, images: [], previews: [] };
      }
    } catch (e) { /* ignore */ }
    return {
      eventType: '',
      description: '',
      date: '',
      location: { address: '', city: '', state: '' },
      budget: { min: '', max: '' },
      guestCount: '',
      vendorsNeeded: [],
      images: [],
      previews: [],
      isUrgent: false,
    };
  });

  // Persist form data to localStorage on every change (excluding File objects)
  useEffect(() => {
    try {
      const { images, previews, ...serializable } = form;
      localStorage.setItem(EINVITE_DRAFT_KEY, JSON.stringify(serializable));
    } catch (e) { /* ignore */ }
  }, [form]);

  const handleInputChange = (path, value) => {
    const parts = path.split('.');
    if (parts.length === 2) {
      setForm(prev => ({
        ...prev,
        [parts[0]]: { ...prev[parts[0]], [parts[1]]: value },
      }));
    } else {
      setForm(prev => ({ ...prev, [path]: value }));
    }
  };

  const toggleVendor = (v) => {
    setForm(prev => ({
      ...prev,
      vendorsNeeded: prev.vendorsNeeded.includes(v)
        ? prev.vendorsNeeded.filter(x => x !== v)
        : [...prev.vendorsNeeded, v],
    }));
  };

  const processFiles = useCallback((files) => {
    const fileArr = Array.from(files);
    if (form.images.length + fileArr.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }
    const valid = fileArr.filter(f => {
      if (!f.type.match(/image\/(jpeg|jpg|png|webp)/)) {
        toast.error(`${f.name}: Use JPEG, PNG or WebP only`);
        return false;
      }
      if (f.size > 10 * 1024 * 1024) {
        toast.error(`${f.name}: Max 10MB per image`);
        return false;
      }
      return true;
    });

    const newPreviews = [];
    valid.forEach(f => {
      const reader = new FileReader();
      reader.onload = e => {
        newPreviews.push(e.target.result);
        if (newPreviews.length === valid.length) {
          setForm(prev => ({
            ...prev,
            images: [...prev.images, ...valid],
            previews: [...prev.previews, ...newPreviews],
          }));
        }
      };
      reader.readAsDataURL(f);
    });
  }, [form.images.length]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    processFiles(e.dataTransfer.files);
  }, [processFiles]);

  const removeImage = (idx) => {
    setForm(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
      previews: prev.previews.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async () => {
    if (!form.eventType || !form.description.trim() || !form.date) {
      return toast.error('Please complete all required fields');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (new Date(form.date) < today) {
      return toast.error('Event date cannot be in the past');
    }

    // Auth guard: redirect to login and preserve current page + draft
    if (!user) {
      toast('Please log in to publish your event listing', { icon: '🔐' });
      navigate('/userlogin', { state: { from: location } });
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('eventType', form.eventType);
      formData.append('description', form.description);
      formData.append('date', form.date);

      const addressParts = [
        form.location.address,
        form.location.city,
        form.location.state,
      ].filter(Boolean);
      if (addressParts.length) formData.append('address', addressParts.join(', '));

      if (form.budget.min) formData.append('budgetMin', form.budget.min);
      if (form.budget.max) formData.append('budgetMax', form.budget.max);
      if (form.guestCount) formData.append('guestCount', form.guestCount);
      if (form.vendorsNeeded.length) {
        formData.append('vendorsNeeded', JSON.stringify(form.vendorsNeeded));
      }
      if (form.isUrgent) formData.append('isUrgent', 'true');
      form.images.forEach(img => formData.append('images', img));

      await axiosInstance.post('/api/einvites/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Clear saved draft on successful publish
      localStorage.removeItem(EINVITE_DRAFT_KEY);
      toast.success('Event post published successfully');
      navigate('/e-invites');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to publish post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-20 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="mb-10 text-center">
          <button
            onClick={() => navigate('/e-invites')}
            className="flex items-center gap-2 text-gray-400 hover:text-[#001B44] mb-6 transition-colors text-sm font-medium mx-auto"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Feed
          </button>
          <h1 className="text-3xl font-bold text-[#001B44] tracking-tight">Post New Event</h1>
          <p className="text-[#6B7280] mt-2 font-medium">
            Create a professional listing to attract the best vendors
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex justify-between items-center mb-12 relative px-4">
          <div className="absolute top-5 left-0 w-full h-0.5 bg-gray-200 z-0" />
          <div
            className="absolute top-5 left-0 h-0.5 bg-[#001B44] z-0 transition-all duration-500"
            style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
          />
          {STEPS.map((s, i) => (
            <div key={i} className="relative z-10 flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all duration-300 ${
                i < step
                  ? 'bg-[#059669] border-[#059669] text-white'
                  : i === step
                  ? 'bg-[#001B44] border-[#001B44] text-white'
                  : 'bg-white border-gray-200 text-gray-400'
              }`}>
                {i < step ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (i + 1)}
              </div>
              <div className="absolute top-12 whitespace-nowrap text-center">
                <p className={`text-[10px] font-bold uppercase tracking-widest ${
                  i <= step ? 'text-[#001B44]' : 'text-gray-400'
                }`}>
                  {s.label}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-8 sm:p-12">

            {/* Step 0 — Event Type */}
            {step === 0 && (
              <div>
                <h2 className="text-xl font-bold text-[#001B44] mb-2 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[#001B44]/5 text-[#001B44] flex items-center justify-center text-sm font-bold">01</span>
                  Select Event Classification
                </h2>
                <p className="text-gray-400 text-sm mb-8 ml-11">
                  Choose the category that best describes your event
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {EVENT_TYPES.map(t => (
                    <button
                      key={t.value}
                      onClick={() => handleInputChange('eventType', t.value)}
                      className={`p-6 rounded-xl border-2 text-left transition-all ${
                        form.eventType === t.value
                          ? 'border-[#001B44] bg-[#001B44]/5'
                          : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <p className={`font-bold text-sm ${
                        form.eventType === t.value ? 'text-[#001B44]' : 'text-gray-700'
                      }`}>
                        {t.label}
                      </p>
                      <p className="text-xs text-gray-400 mt-1 font-medium">{t.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 1 — Logistics */}
            {step === 1 && (
              <div className="space-y-7">
                <h2 className="text-xl font-bold text-[#001B44] mb-2 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[#001B44]/5 text-[#001B44] flex items-center justify-center text-sm font-bold">02</span>
                  Logistical Specifications
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2">
                      Event Date <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      type="date"
                      value={form.date}
                      onChange={e => handleInputChange('date', e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-1 focus:ring-[#001B44] focus:border-[#001B44] outline-none text-sm font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2">
                      Expected Guest Count
                    </label>
                    <select
                      value={form.guestCount}
                      onChange={e => handleInputChange('guestCount', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-1 focus:ring-[#001B44] focus:border-[#001B44] outline-none text-sm font-medium bg-white"
                    >
                      <option value="">Select range</option>
                      <option value="1-25">1 – 25 guests</option>
                      <option value="25-50">25 – 50 guests</option>
                      <option value="50-100">50 – 100 guests</option>
                      <option value="100-200">100 – 200 guests</option>
                      <option value="200-500">200 – 500 guests</option>
                      <option value="500+">500+ guests</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2">
                    Venue / Address
                  </label>
                  <input
                    type="text"
                    placeholder="Full street address or venue name"
                    value={form.location.address}
                    onChange={e => handleInputChange('location.address', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-1 focus:ring-[#001B44] focus:border-[#001B44] outline-none text-sm font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2">
                      City <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Mumbai"
                      value={form.location.city}
                      onChange={e => handleInputChange('location.city', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-1 focus:ring-[#001B44] focus:border-[#001B44] outline-none text-sm font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2">
                      State
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Maharashtra"
                      value={form.location.state}
                      onChange={e => handleInputChange('location.state', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-1 focus:ring-[#001B44] focus:border-[#001B44] outline-none text-sm font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2">
                    Budget Range (INR)
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">₹</span>
                      <input
                        type="number"
                        placeholder="Minimum"
                        value={form.budget.min}
                        onChange={e => handleInputChange('budget.min', e.target.value)}
                        min={0}
                        className="w-full pl-8 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-1 focus:ring-[#001B44] focus:border-[#001B44] outline-none text-sm font-bold text-[#059669]"
                      />
                    </div>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">₹</span>
                      <input
                        type="number"
                        placeholder="Maximum"
                        value={form.budget.max}
                        onChange={e => handleInputChange('budget.max', e.target.value)}
                        min={0}
                        className="w-full pl-8 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-1 focus:ring-[#001B44] focus:border-[#001B44] outline-none text-sm font-bold text-[#059669]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2 — Directives */}
            {step === 2 && (
              <div className="space-y-7">
                <h2 className="text-xl font-bold text-[#001B44] mb-2 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[#001B44]/5 text-[#001B44] flex items-center justify-center text-sm font-bold">03</span>
                  Operational Directives
                </h2>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2">
                    Comprehensive Description <span className="text-[#DC2626]">*</span>
                  </label>
                  <div className="relative">
                    <textarea
                      placeholder="Provide a detailed overview of your requirements, desired themes, and any specific expectations from vendors..."
                      value={form.description}
                      onChange={e => handleInputChange('description', e.target.value)}
                      className="w-full px-5 py-4 border border-gray-200 rounded-xl focus:ring-1 focus:ring-[#001B44] focus:border-[#001B44] outline-none text-sm min-h-[200px] leading-relaxed resize-none"
                      maxLength={500}
                    />
                    <span className={`absolute bottom-3 right-4 text-xs font-bold ${
                      form.description.length > 450 ? 'text-[#DC2626]' : 'text-gray-300'
                    }`}>
                      {form.description.length}/500
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-400 font-medium mt-2">
                    Clearly defined descriptions receive significantly more professional proposals
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-3">
                    Required Professional Domains
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {VENDOR_OPTIONS.map(v => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => toggleVendor(v)}
                        className={`px-4 py-2 text-[11px] font-bold rounded-lg border transition-all uppercase tracking-wide ${
                          form.vendorsNeeded.includes(v)
                            ? 'bg-[#001B44] text-white border-[#001B44]'
                            : 'bg-white text-gray-600 border-gray-200 hover:border-[#001B44] hover:text-[#001B44]'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className="flex items-start gap-4 cursor-pointer p-4 rounded-xl border-2 border-dashed border-gray-200 hover:border-amber-400 transition-all"
                  onClick={() => handleInputChange('isUrgent', !form.isUrgent)}
                >
                  <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
                    form.isUrgent ? 'bg-amber-500 border-amber-500' : 'border-gray-300 bg-white'
                  }`}>
                    {form.isUrgent && (
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-700 uppercase tracking-tight">
                      Mark as Urgent Attention Required
                    </p>
                    <p className="text-xs text-gray-400 font-medium mt-0.5">
                      Flag this post for immediate review by professional vendors
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3 — Media */}
            {step === 3 && (
              <div className="space-y-7">
                <h2 className="text-xl font-bold text-[#001B44] mb-2 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[#001B44]/5 text-[#001B44] flex items-center justify-center text-sm font-bold">04</span>
                  Visual Assets and Finalize
                </h2>

                {/* Drop Zone */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-3">
                    Event Reference Images (Max 5)
                  </label>
                  <div
                    onDrop={handleDrop}
                    onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${
                      dragOver
                        ? 'border-[#001B44] bg-[#001B44]/5'
                        : 'border-gray-200 hover:border-[#001B44] hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={e => processFiles(e.target.files)}
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      multiple
                      className="hidden"
                    />
                    <svg className="w-10 h-10 text-gray-200 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="font-semibold text-gray-500 text-sm">Drag and drop images here</p>
                    <p className="text-xs text-gray-300 mt-1">or click to browse — JPEG, PNG, WebP — max 10MB each</p>
                  </div>
                </div>

                {/* Previews */}
                {form.previews.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                    {form.previews.map((src, i) => (
                      <div
                        key={i}
                        className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 group shadow-sm"
                      >
                        <img src={src} className="w-full h-full object-cover" alt="Preview" />
                        <button
                          type="button"
                          onClick={() => removeImage(i)}
                          className="absolute top-2 right-2 bg-white text-gray-600 p-1.5 rounded-lg shadow hover:bg-[#DC2626] hover:text-white transition-all opacity-0 group-hover:opacity-100"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                        {i === 0 && (
                          <span className="absolute bottom-2 left-2 bg-[#001B44] text-white text-[9px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                            Cover
                          </span>
                        )}
                      </div>
                    ))}
                    {form.images.length < 5 && (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-[#001B44] hover:bg-gray-50 transition-all text-gray-300 hover:text-[#001B44]"
                      >
                        <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        <span className="text-[10px] font-bold uppercase tracking-tight">Add More</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Summary */}
                <div className="bg-[#001B44] rounded-xl p-8 text-white">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-6">
                    Listing Summary
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-5">
                      <div>
                        <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-1">Event Type</p>
                        <p className="text-base font-bold">
                          {EVENT_TYPES.find(t => t.value === form.eventType)?.label || 'Not selected'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-1">Date</p>
                        <p className="text-base font-bold">
                          {form.date
                            ? new Date(form.date).toLocaleDateString('en-IN', {
                                day: 'numeric', month: 'long', year: 'numeric',
                              })
                            : 'Not specified'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-1">Location</p>
                        <p className="text-base font-bold">
                          {[form.location.city, form.location.state].filter(Boolean).join(', ') || 'Not specified'}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-5">
                      <div>
                        <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-1">Budget Range</p>
                        <p className="text-base font-bold text-emerald-400">
                          ₹{formatBudget(form.budget.min)} – ₹{formatBudget(form.budget.max)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-1">Photos</p>
                        <p className="text-base font-bold">{form.images.length} uploaded</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-1">
                          Description
                        </p>
                        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mt-2">
                          <div
                            className="h-full bg-emerald-400 transition-all duration-700"
                            style={{
                              width: `${Math.min(100, (form.description.length / 200) * 100)}%`,
                            }}
                          />
                        </div>
                        <p className="text-[10px] text-white/30 mt-1">
                          {form.description.length}/500 characters
                        </p>
                      </div>
                    </div>
                  </div>

                  {form.vendorsNeeded.length > 0 && (
                    <div className="mt-6 pt-6 border-t border-white/10">
                      <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-3">
                        Vendors Required
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {form.vendorsNeeded.map(v => (
                          <span
                            key={v}
                            className="bg-white/10 text-white/80 text-[10px] px-3 py-1 rounded font-bold uppercase tracking-wide"
                          >
                            {v}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-8 py-6 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
            <button
              onClick={() => step === 0 ? navigate('/e-invites') : setStep(s => s - 1)}
              className="px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-widest hover:text-[#001B44] transition-colors flex items-center gap-2 rounded-lg hover:bg-gray-100"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              {step === 0 ? 'Cancel' : 'Previous'}
            </button>

            <button
              onClick={() => step === STEPS.length - 1 ? handleSubmit() : setStep(s => s + 1)}
              disabled={loading || (step === 0 && !form.eventType)}
              className="px-10 py-3 bg-[#001B44] text-white font-bold rounded-lg hover:bg-[#0B71B9] transition-all text-xs uppercase tracking-widest shadow-sm flex items-center gap-3 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Publishing...
                </>
              ) : step === STEPS.length - 1 ? (
                'Publish Listing'
              ) : (
                <>
                  Continue
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}