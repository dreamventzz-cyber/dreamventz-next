import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FaEnvelope, FaShieldAlt, FaRedo, FaArrowRight, FaCheckCircle, FaSpinner } from 'react-icons/fa';

/**
 * OtpVerificationStep
 *
 * Props:
 *   type         – 'user' | 'vendor' | 'venue'
 *   onVerified   – callback(verifiedEmail) when OTP is confirmed
 *   initialEmail – pre-fill the email field (optional)
 */
const OtpVerificationStep = ({ type = 'user', onVerified, initialEmail = '' }) => {
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL;

  const [email, setEmail]           = useState(initialEmail);
  const [otp, setOtp]               = useState(['', '', '', '', '', '']);
  const [stage, setStage]           = useState('email'); // 'email' | 'otp' | 'verified'
  const [sending, setSending]       = useState(false);
  const [verifying, setVerifying]   = useState(false);
  const [countdown, setCountdown]   = useState(0);

  const otpRefs = useRef([]);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const typeLabels = { user: 'User', vendor: 'Vendor', venue: 'Venue' };
  const typeLabel  = typeLabels[type] || 'User';

  /* ---------- Send OTP ---------- */
  const handleSendOtp = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) { toast.error('Please enter your email address'); return; }
    const emailRegex = /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/;
    if (!emailRegex.test(trimmed)) { toast.error('Please enter a valid email address'); return; }

    setSending(true);
    try {
      const { data } = await axios.post(
        `${BACKEND}/otp/send-registration-otp`,
        { email: trimmed, type },
        { withCredentials: true }
      );
      if (data.success) {
        toast.success(`OTP sent to ${trimmed}!`);
        setStage('otp');
        setCountdown(60);
        setOtp(['', '', '', '', '', '']);
        setTimeout(() => otpRefs.current[0]?.focus(), 150);
      } else {
        toast.error(data.message || 'Failed to send OTP');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP. Try again.');
    } finally {
      setSending(false);
    }
  };

  /* ---------- OTP box input ---------- */
  const handleOtpChange = (index, value) => {
    if (!/^\d?$/.test(value)) return; // only single digit
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
    if (e.key === 'Enter') handleVerifyOtp();
  };

  const handleOtpPaste = (e) => {
    const pasted = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pasted)) {
      setOtp(pasted.split(''));
      otpRefs.current[5]?.focus();
    }
    e.preventDefault();
  };

  /* ---------- Verify OTP ---------- */
  const handleVerifyOtp = async () => {
    const otpString = otp.join('');
    if (otpString.length < 6) { toast.error('Please enter the complete 6-digit OTP'); return; }

    setVerifying(true);
    try {
      const { data } = await axios.post(
        `${BACKEND}/otp/verify-registration-otp`,
        { otp: otpString, email: email.trim().toLowerCase() },
        { withCredentials: true }
      );
      if (data.success) {
        setStage('verified');
        toast.success('Email verified successfully! 🎉');
        setTimeout(() => onVerified(data.verifiedEmail || email.trim().toLowerCase()), 900);
      } else {
        toast.error(data.message || 'Incorrect OTP');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed. Try again.');
    } finally {
      setVerifying(false);
    }
  };

  /* ---------- Resend ---------- */
  const handleResend = () => {
    setStage('email');
    setOtp(['', '', '', '', '', '']);
    setCountdown(0);
    // Keep email so user doesn't have to re-type
  };

  /* ===== Render ===== */
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-blue-950 px-4 py-12">
      <div className="w-full max-w-md">

        {/* Logo row */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <img
            src="/DreamVentz.png"
            alt="DreamVentz"
            className="w-11 h-11 rounded-lg shadow-lg bg-white object-contain p-1"
          />
          <span className="text-2xl font-extrabold text-white tracking-tight">DreamVentz</span>
        </div>

        {/* Card */}
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl overflow-hidden">

          {/* Blue accent band */}
          <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700" />

          <div className="p-8">

            {/* -------- SUCCESS -------- */}
            {stage === 'verified' && (
              <div className="flex flex-col items-center text-center py-6">
                <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-5 animate-bounce">
                  <FaCheckCircle className="text-green-500 text-4xl" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Email Verified!</h2>
                <p className="text-gray-500 text-sm">Redirecting to registration form…</p>
              </div>
            )}

            {/* -------- EMAIL ENTRY -------- */}
            {stage === 'email' && (
              <>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <FaEnvelope className="text-blue-600 text-lg" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">{typeLabel} Registration</h2>
                    <p className="text-sm text-gray-500">Verify your email to get started</p>
                  </div>
                </div>

                <div className="mb-5">
                  <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSendOtp()}
                    placeholder="yourname@example.com"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all bg-gray-50 text-gray-800"
                    disabled={sending}
                  />
                </div>

                <button
                  onClick={handleSendOtp}
                  disabled={sending}
                  className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all shadow-md
                    bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {sending
                    ? <><FaSpinner className="animate-spin" /> Sending OTP…</>
                    : <><FaArrowRight /> Send Verification OTP</>}
                </button>

                <p className="text-center text-xs text-gray-400 mt-4">
                  We'll send a 6-digit code to your email to confirm ownership.
                </p>
              </>
            )}

            {/* -------- OTP ENTRY -------- */}
            {stage === 'otp' && (
              <>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <FaShieldAlt className="text-blue-600 text-lg" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">Enter OTP</h2>
                    <p className="text-sm text-gray-500">Check your inbox</p>
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-6 bg-blue-50 border border-blue-100 rounded-lg px-4 py-2">
                  A 6-digit code was sent to{' '}
                  <strong className="text-blue-700">{email}</strong>
                </p>

                {/* 6-box OTP input */}
                <div className="flex gap-2 justify-center mb-6" onPaste={handleOtpPaste}>
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={el => (otpRefs.current[i] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleOtpChange(i, e.target.value)}
                      onKeyDown={e => handleOtpKeyDown(i, e)}
                      className={`w-12 h-14 text-center text-2xl font-bold border-2 rounded-xl outline-none transition-all
                        ${digit
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 bg-gray-50 text-gray-800'}
                        focus:border-blue-500 focus:ring-2 focus:ring-blue-100`}
                    />
                  ))}
                </div>

                <button
                  onClick={handleVerifyOtp}
                  disabled={verifying || otp.join('').length < 6}
                  className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all shadow-md mb-3
                    bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {verifying
                    ? <><FaSpinner className="animate-spin" /> Verifying…</>
                    : <><FaCheckCircle /> Verify & Continue</>}
                </button>

                {/* Resend / change email */}
                <div className="flex items-center justify-between text-sm mt-2">
                  <button
                    onClick={handleResend}
                    className="text-gray-500 hover:text-gray-700 flex items-center gap-1 transition-colors"
                  >
                    <FaRedo className="text-xs" /> Change email
                  </button>

                  {countdown > 0 ? (
                    <span className="text-gray-400">Resend in {countdown}s</span>
                  ) : (
                    <button
                      onClick={handleSendOtp}
                      disabled={sending}
                      className="text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 transition-colors disabled:opacity-50"
                    >
                      {sending ? <FaSpinner className="animate-spin text-xs" /> : <FaRedo className="text-xs" />}
                      Resend OTP
                    </button>
                  )}
                </div>

                <p className="text-center text-xs text-gray-400 mt-4">
                  The OTP expires in 10 minutes. Check your spam folder if not received.
                </p>
              </>
            )}
          </div>
        </div>

        {/* Step indicator dots below card */}
        <div className="flex justify-center gap-2 mt-6">
          {['email', 'otp', 'verified'].map((s, i) => (
            <div
              key={s}
              className={`h-2 rounded-full transition-all duration-300 ${
                s === stage
                  ? 'w-6 bg-blue-400'
                  : i < ['email', 'otp', 'verified'].indexOf(stage)
                  ? 'w-2 bg-blue-600'
                  : 'w-2 bg-gray-600'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default OtpVerificationStep;
