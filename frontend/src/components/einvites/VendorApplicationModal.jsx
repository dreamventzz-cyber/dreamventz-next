import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { toast } from 'react-hot-toast';
import axiosInstance from '../../utils/axiosInstance';
import { useEInvites } from '../../context/EInvitesContext';

const SERVICES = [
  'Photography', 'Videography', 'Decoration', 'Catering',
  'DJ / Music', 'Event Planning', 'Floristry', 'Cake / Bakery',
  'Makeup', 'Venue Arrangement', 'Transportation', 'Security',
];

export default function VendorApplicationModal({ postId, isOpen, onClose }) {
  const { currentUser } = useEInvites();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    message: '',
    quote: '',
    portfolioUrl: '',
    experience: '',
    selectedServices: [],
    availability: 'available',
  });

  useEffect(() => {
    if (isOpen) {
      setStep(0);
      setError('');
      setForm({ message: '', quote: '', portfolioUrl: '', experience: '', selectedServices: [], availability: 'available' });
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEsc = e => { if (e.key === 'Escape') onClose(); };
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, onClose]);

  const toggleService = (s) => {
    setForm(prev => ({
      ...prev,
      selectedServices: prev.selectedServices.includes(s)
        ? prev.selectedServices.filter(x => x !== s)
        : [...prev.selectedServices, s],
    }));
  };

  const handleSubmit = async () => {
    if (!form.message.trim()) { setError('Please write a message to the host'); return; }
    setSubmitting(true);
    setError('');
    try {
      const payload = {
        message: `${form.message}${form.portfolioUrl ? `\n\n🔗 Portfolio: ${form.portfolioUrl}` : ''}${form.experience ? `\n\n⏱ Experience: ${form.experience}` : ''}${form.selectedServices.length ? `\n\n🎯 Services: ${form.selectedServices.join(', ')}` : ''}`,
        quote: form.quote ? Number(form.quote) : null,
      };
      await axiosInstance.post(`/api/einvites/posts/${postId}/apply`, payload);
      toast.success('Proposal submitted successfully! The host will review your application.');
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#001B44]/40 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white w-full sm:max-w-xl sm:rounded-xl rounded-t-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="bg-white p-6 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-[#001B44]">Apply for Event</h2>
            <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-1">Professional Proposal Submission</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-[#001B44] hover:bg-gray-100 rounded-lg transition-all">
            <svg className="w-5 h-5 text-[#001B44]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Step Indicator */}
        <div className="flex border-b border-gray-50">
          {[
            { label: '1. Your Proposal', step: 0 },
            { label: '2. Professional Details', step: 1 }
          ].map((s) => (
            <button
              key={s.step}
              onClick={() => step > s.step && setStep(s.step)}
              className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all ${
                step === s.step 
                  ? 'text-[#001B44] border-b-2 border-[#001B44] bg-[#F8FAFC]' 
                  : 'text-gray-400 bg-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="p-6 max-h-[60vh] overflow-y-auto bg-white">
          {error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-100 text-[#DC2626] rounded-xl text-xs font-bold flex items-center gap-3">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {error}
            </div>
          )}

          {step === 0 && (
            <div className="space-y-6">
              {/* Profile Card */}
              <div className="flex items-center gap-4 bg-[#F8FAFC] p-4 rounded-xl border border-gray-100 shadow-sm">
                <div className="w-12 h-12 rounded-full bg-[#001B44] flex items-center justify-center text-white font-bold text-lg shadow-sm">
                  {(currentUser?.name || 'V').charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-[#001B44] text-sm truncate">{currentUser?.name || 'Professional Vendor'}</p>
                  <p className="text-xs text-gray-500 font-medium truncate">{currentUser?.email}</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                  Professional Message <span className="text-[#DC2626]">*</span>
                </label>
                <textarea
                  value={form.message}
                  onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                  placeholder="Outline your approach, relevant style, and why you are the ideal candidate for this specific event..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-1 focus:ring-[#001B44] focus:border-[#001B44] outline-none text-sm resize-none h-40 transition-all bg-[#F8FAFC]/50"
                />
                <div className="flex justify-between items-center px-1">
                   <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Minimum 50 characters recommended</p>
                   <p className="text-[10px] text-gray-400 font-bold tracking-widest">{form.message.length} / 500</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest">Portfolio / Professional URL</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                  </span>
                  <input
                    type="url"
                    value={form.portfolioUrl}
                    onChange={e => setForm(p => ({ ...p, portfolioUrl: e.target.value }))}
                    placeholder="https://behance.net/username"
                    className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-1 focus:ring-[#001B44] focus:border-[#001B44] outline-none text-sm bg-[#F8FAFC]/50 transition-all"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-8 animate-in fade-in duration-300">
              <div className="space-y-4">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest">Associated Services</label>
                <div className="flex flex-wrap gap-2">
                  {SERVICES.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleService(s)}
                      className={`px-3 py-2 rounded-lg text-[10px] font-bold border transition-all uppercase tracking-wide ${form.selectedServices.includes(s) ? 'bg-[#001B44] text-white border-[#001B44] shadow-sm' : 'bg-white text-gray-600 border-gray-200 hover:border-[#001B44] hover:text-[#001B44]'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest">Experience Range</label>
                  <select
                    value={form.experience}
                    onChange={e => setForm(p => ({ ...p, experience: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-1 focus:ring-[#001B44] focus:border-[#001B44] outline-none text-sm bg-[#F8FAFC]/50 transition-all font-medium appearance-none cursor-pointer"
                  >
                    <option value="">Choose Tenure</option>
                    <option value="Less than 1 year">Associate (&lt; 1 yr)</option>
                    <option value="1-3 years">Professional (1-3 yrs)</option>
                    <option value="3-5 years">Senior (3-5 yrs)</option>
                    <option value="5-10 years">Expert (5-10 yrs)</option>
                    <option value="10+ years">Principal (10+ yrs)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest">Estimated Quote (₹)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">₹</span>
                    <input
                      type="number"
                      value={form.quote}
                      onChange={e => setForm(p => ({ ...p, quote: e.target.value }))}
                      placeholder="Pricing estimate"
                      min={0}
                      className="w-full pl-8 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-1 focus:ring-[#001B44] focus:border-[#001B44] outline-none text-sm bg-[#F8FAFC]/50 transition-all font-bold text-[#059669]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest">Immediate Availability</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { value: 'available', label: 'Confirmed', desc: 'Ready to proceed', active: 'border-[#059669] bg-emerald-50 text-[#059669]' },
                    { value: 'tentative', label: 'Hold Request', desc: 'Subject to schedule', active: 'border-[#D97706] bg-amber-50 text-[#D97706]' },
                    { value: 'need-confirm', label: 'Consult First', desc: 'Review required', active: 'border-gray-400 bg-gray-50 text-gray-600' },
                  ].map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm(p => ({ ...p, availability: opt.value }))}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${form.availability === opt.value ? opt.active : 'border-gray-100 bg-white text-gray-400 hover:border-gray-200'}`}
                    >
                      <p className="text-[10px] font-bold uppercase tracking-widest">{opt.label}</p>
                      <p className="text-[9px] font-medium opacity-70 mt-0.5">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Final Review Segment */}
              <div className="bg-[#001B44] rounded-xl p-5 text-white/90 space-y-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/50">Submission Preview</p>
                <p className="text-xs font-medium leading-relaxed italic line-clamp-2">" {form.message || 'Brief introduction to be included...'} "</p>
                <div className="flex justify-between items-center pt-2 border-t border-white/10">
                   <div className="flex gap-1.5 flex-wrap">
                     {form.selectedServices.slice(0, 3).map(s => <span key={s} className="bg-white/10 text-[9px] px-2 py-0.5 rounded uppercase font-bold">{s}</span>)}
                     {form.selectedServices.length > 3 && <span className="text-[9px] font-bold">+ {form.selectedServices.length - 3} more</span>}
                   </div>
                   {form.quote && <span className="text-sm font-bold text-emerald-400">₹{Number(form.quote).toLocaleString('en-IN')}</span>}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex gap-4">
          {step === 0 ? (
            <>
              <button 
                onClick={onClose} 
                className="flex-1 py-3.5 border border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-white hover:border-[#001B44] hover:text-[#001B44] transition-all text-xs uppercase tracking-widest"
              >
                Discard
              </button>
              <button
                onClick={() => {
                  if (!form.message.trim()) { setError('A professional message is required to proceed.'); return; }
                  setError('');
                  setStep(1);
                }}
                className="flex-1 py-3.5 bg-[#001B44] text-white font-bold rounded-xl hover:bg-[#0B71B9] transition-all text-xs uppercase tracking-widest shadow-md flex items-center justify-center gap-2"
              >
                Proceed to Details
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => setStep(0)} 
                className="flex-1 py-3.5 border border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-white transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-[2] py-3.5 bg-[#001B44] text-white font-bold rounded-xl hover:bg-[#0B71B9] transition-all disabled:opacity-40 text-xs uppercase tracking-widest shadow-md flex items-center justify-center gap-3"
              >
                {submitting ? (
                  <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Validating...</>
                ) : (
                  <>Submit Professional Proposal</>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}