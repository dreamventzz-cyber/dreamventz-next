import axios from "axios";
import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
// OAuth temporarily disabled
import { useGoogleLogin } from '@react-oauth/google';
import { FcGoogle } from 'react-icons/fc';
import { useDispatch, useSelector } from 'react-redux';
import { setLoggedInUser, selectLoggedInUser } from "./authSlice";
import { FaEnvelope, FaLock, FaPhone, FaShieldAlt, FaRedo, FaCheckCircle, FaSpinner, FaArrowRight } from 'react-icons/fa';
import { registerServiceWorker } from "../../utils/registerServiceWorker";
// import { generateFcmToken } from "../../utils/fcmToken";
// import { requestNotificationPermission } from "../../utils/notificationPermission";


const UserAuth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState(null);
  const [phoneError, setPhoneError] = useState(null);
  const [passwordError, setPasswordError] = useState(null);

  // OTP signup flow states
  const [signupStage, setSignupStage] = useState('form');   // 'form' | 'otp' | 'verified'
  const [otpValues, setOtpValues] = useState(['','','','','','']);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);
  const otpRefs = useRef([]);

  // Login OTP two-step verification states
  const [loginStage, setLoginStage] = useState('credentials'); // 'credentials' | 'otp'
  const [loginOtpValues, setLoginOtpValues] = useState(['','','','','','']);
  const [loginOtpCountdown, setLoginOtpCountdown] = useState(0);
  const [loginEmail, setLoginEmail] = useState('');
  const loginOtpRefs = useRef([]);

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const user = useSelector(selectLoggedInUser);

  // Countdown for OTP resend
  useEffect(() => {
    if (otpCountdown <= 0) return;
    const t = setTimeout(() => setOtpCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [otpCountdown]);

  // Countdown for login OTP resend
  useEffect(() => {
    if (loginOtpCountdown <= 0) return;
    const t = setTimeout(() => setLoginOtpCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [loginOtpCountdown]);

  // Scroll to top when component mounts or route changes
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    return () => {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "auto";
      }
    };
  }, [location.pathname]);


  // Reset signup OTP state when toggling login/signup
  const resetSignupOtp = () => {
    setSignupStage('form');
    setOtpValues(['','','','','','']);
    setOtpCountdown(0);
  };


  // Capture intended route when landing on login page
  useEffect(() => {
    // If we have a 'from' in location.state, store it
    const fromPath = location.state?.from;
    if (fromPath) {
      sessionStorage.setItem('returnToUrl', fromPath);
    }
  }, [location]);

  // Redirect if user is already logged in
  useEffect(() => {
    if (user) {
      const redirectTo = location.state?.redirectTo;
      const bookingData = location.state?.bookingData;
      const fromPath = location.state?.from;

      if (redirectTo && bookingData) {
        // User is logged in and has booking data, redirect to test-booking
        const finalBookingData = {
          ...bookingData,
          eventPagePath: redirectTo,
        };
        navigate("/test-booking", { state: finalBookingData, replace: true });
      } else {
        // User is logged in but no booking data, redirect to intended url or home
        const intendedUrl = fromPath || sessionStorage.getItem('returnToUrl') || "/";
        sessionStorage.removeItem('returnToUrl');
        navigate(intendedUrl, { replace: true });
      }
    }
  }, [user, location.state, navigate]);

  const handleInputChange = (setter) => (e) => setter(e.target.value);

  const isPhoneValid = (phone) => !phone || /^[6-9]\d{9}$/.test(phone);
  const isEmailValid = (email) =>
    /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email);

  /* ---- Send OTP for signup ---- */
  const handleSendSignupOtp = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!isEmailValid(trimmed)) {
      setEmailError('Enter a valid email address.');
      toast.error('Enter a valid email address.');
      return;
    }
    setOtpSending(true);
    try {
      const { data } = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/otp/send-registration-otp`,
        { email: trimmed, type: 'user' },
        { withCredentials: true }
      );
      if (data.success) {
        toast.success(`OTP sent to ${trimmed}`);
        setSignupStage('otp');
        setOtpCountdown(60);
        setOtpValues(['','','','','','']);
        setTimeout(() => otpRefs.current[0]?.focus(), 150);
      } else {
        toast.error(data.message || 'Failed to send OTP');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setOtpSending(false);
    }
  };

  /* ---- OTP box handlers ---- */
  const handleOtpBoxChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otpValues];
    next[i] = val;
    setOtpValues(next);
    if (val && i < 5) otpRefs.current[i + 1]?.focus();
  };
  const handleOtpBoxKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otpValues[i] && i > 0) otpRefs.current[i - 1]?.focus();
    if (e.key === 'Enter') handleVerifySignupOtp();
  };
  const handleOtpPaste = (e) => {
    const pasted = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pasted)) {
      setOtpValues(pasted.split(''));
      otpRefs.current[5]?.focus();
    }
    e.preventDefault();
  };

  /* ---- Verify OTP for signup ---- */
  const handleVerifySignupOtp = async () => {
    const otpStr = otpValues.join('');
    if (otpStr.length < 6) { toast.error('Enter the complete 6-digit OTP'); return; }
    setOtpVerifying(true);
    try {
      const { data } = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/otp/verify-registration-otp`,
        { otp: otpStr, email: email.trim().toLowerCase() },
        { withCredentials: true }
      );
      if (data.success) {
        toast.success('Email verified! Complete your registration.');
        setSignupStage('verified');
      } else {
        toast.error(data.message || 'Incorrect OTP');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    setEmailError(null);
    setPhoneError(null);
    setPasswordError(null);

    try {
      // Validate email
      if (!isEmailValid(email)) {
        setEmailError("Enter a valid email address.");
        toast.error("Enter a valid email address.");
        setIsLoading(false);
        return;
      }

      // Validate phone for signup
      if (!isLogin && phone && !isPhoneValid(phone)) {
        setPhoneError("Enter a valid 10-digit phone number.");
        toast.error("Enter a valid phone number.");
        setIsLoading(false);
        return;
      }

      // Validate password
      if (!password || password.length < 6) {
        setPasswordError("Password must be at least 6 characters.");
        toast.error("Password must be at least 6 characters.");
        setIsLoading(false);
        return;
      }

      let response;
      const baseURL = process.env.NEXT_PUBLIC_BACKEND_URL;

      if (isLogin) {
        // Login request
        response = await axios.post(`${baseURL}/user/login`, {
          identifier: email,
          password,
        }, { withCredentials: true });
      } else {
        // Signup request — only allowed if OTP verified
        if (signupStage !== 'verified') {
          toast.error('Please verify your email with OTP first.');
          setIsLoading(false);
          return;
        }
        response = await axios.post(`${baseURL}/user/signup`, {
          email,
          password,
          phoneNumber: phone || undefined,
        }, { withCredentials: true });
      }

      const { data } = response;
      if (data.success) {
        // Check if server requires OTP verification (two-step login)
        if (isLogin && data.requireOtp) {
          setLoginEmail(data.email);
          setLoginStage('otp');
          setLoginOtpValues(['','','','','','']);
          setLoginOtpCountdown(60);
          toast.success(data.message || 'OTP sent to your email!');
          setTimeout(() => loginOtpRefs.current[0]?.focus(), 150);
          setIsLoading(false);
          return;
        }

        // Direct login success (admin or signup)
        completeLogin(data);
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || error.message || "Something went wrong.";
      console.error("Login error:", error);
      toast.error(errorMessage);
      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Shared login completion logic
  const completeLogin = (data) => {
    const userWithLoginTime = { ...data.user, token: data.token, loginTime: Date.now() };
    dispatch(setLoggedInUser(userWithLoginTime));
    localStorage.setItem("user", JSON.stringify(userWithLoginTime));

    toast.success(isLogin ? "Logged in successfully!" : "Registered successfully!");
    const isAdmin = data.user.email.endsWith('@admin.com');
    const redirectTo = location.state?.redirectTo;
    const bookingData = location.state?.bookingData;

    if (isAdmin) {
      navigate("/admin/dashboard", { replace: true });
    } else if (redirectTo && bookingData) {
      const finalBookingData = { ...bookingData, eventPagePath: redirectTo };
      navigate("/test-booking", { state: finalBookingData, replace: true });
    } else {
      const intendedUrl = location.state?.from || sessionStorage.getItem('returnToUrl') || "/";
      sessionStorage.removeItem('returnToUrl');
      navigate(intendedUrl, { replace: true });
    }
    if (!isLogin) {
      setIsLogin(true);
      resetSignupOtp();
      setEmail(""); setPhone(""); setPassword("");
    }
    setLoginStage('credentials');
  };

  /* ---- Login OTP box handlers ---- */
  const handleLoginOtpBoxChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...loginOtpValues];
    next[i] = val;
    setLoginOtpValues(next);
    if (val && i < 5) loginOtpRefs.current[i + 1]?.focus();
  };
  const handleLoginOtpBoxKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !loginOtpValues[i] && i > 0) loginOtpRefs.current[i - 1]?.focus();
    if (e.key === 'Enter') handleVerifyLoginOtp();
  };
  const handleLoginOtpPaste = (e) => {
    const pasted = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pasted)) {
      setLoginOtpValues(pasted.split(''));
      loginOtpRefs.current[5]?.focus();
    }
    e.preventDefault();
  };

  /* ---- Verify login OTP (Step 2) ---- */
  const handleVerifyLoginOtp = async () => {
    const otpStr = loginOtpValues.join('');
    if (otpStr.length < 6) { toast.error('Enter the complete 6-digit OTP'); return; }
    setIsLoading(true);
    try {
      const baseURL = process.env.NEXT_PUBLIC_BACKEND_URL;
      const { data } = await axios.post(`${baseURL}/user/verify-login-otp`, {
        otp: otpStr,
        email: loginEmail,
      }, { withCredentials: true });
      if (data.success) {
        completeLogin(data);
      } else {
        toast.error(data.message || 'OTP verification failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  /* ---- Resend login OTP ---- */
  const handleResendLoginOtp = async () => {
    setIsLoading(true);
    try {
      const baseURL = process.env.NEXT_PUBLIC_BACKEND_URL;
      const { data } = await axios.post(`${baseURL}/user/login`, {
        identifier: email,
        password,
      }, { withCredentials: true });
      if (data.success && data.requireOtp) {
        toast.success('OTP resent to your email!');
        setLoginOtpValues(['','','','','','']);
        setLoginOtpCountdown(60);
        setTimeout(() => loginOtpRefs.current[0]?.focus(), 150);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setIsLoading(true);
      try {
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/user/googleAuth?code=${tokenResponse.code}`, {}, { withCredentials: true }
        );
        const { data } = response;
        if (data.success) {
          const userWithLoginTime = { ...data.user, token: data.token, loginTime: Date.now() };
          dispatch(setLoggedInUser(userWithLoginTime));
          localStorage.setItem("user", JSON.stringify(userWithLoginTime));

          // STEP 4C: Register service worker after successful auth
          // registerServiceWorker();

          toast.success("Google login successful!");

          // Check for booking redirect
          const redirectTo = location.state?.redirectTo;
          const bookingData = location.state?.bookingData;
          const isAdmin = data.user.email.endsWith('@admin.com');

          if (isAdmin) {
            navigate("/admin/dashboard", { replace: true });
          } else if (redirectTo && bookingData) {
            // Redirect to test-booking page with booking data, replace login page in history
            // Ensure eventPagePath is preserved in bookingData
            const finalBookingData = {
              ...bookingData,
              eventPagePath: redirectTo,
            };
            navigate("/test-booking", { state: finalBookingData, replace: true });
          } else {
            const intendedUrl = location.state?.from || sessionStorage.getItem('returnToUrl') || "/";
            sessionStorage.removeItem('returnToUrl');
            navigate(intendedUrl, { replace: true });
          }

          if (!isLogin) {
            setIsLogin(true);
            setEmail("");
            setPhone("");
            setPassword("");
          }
        }
      } catch (error) {
        console.error("Google login error:", error);
        toast.error("Google login failed. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    onError: () => {
      alert('Google login failed');
      toast.error("Google login failed. Please try again.");
    },
    flow: 'auth-code',
  })

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#00040a] via-[#001533] to-[#00081a]">
      <div className="w-full max-w-4xl m-6 bg-gray-900 rounded-3xl shadow-2xl flex flex-col md:flex-row overflow-hidden border border-gray-800">
        {/* Left Panel (Brand) */}
        <div className="hidden md:flex flex-col justify-center items-center bg-gradient-to-br from-[#00040a] via-[#001533] to-[#00081a] text-white w-1/2 p-10 relative">
          <div className="absolute top-8 left-8 flex items-center gap-3">
            <img src="/DreamVentz.png" alt="Dream Portal" className="w-12 h-12 object-contain rounded-lg shadow-lg bg-white p-1" />
            <span className="text-2xl font-extrabold tracking-tight">Dream Portal</span>
          </div>
          <div className="flex-1 flex flex-col justify-center items-center">
            <h2 className="text-4xl font-extrabold mb-4 text-blue-400 drop-shadow-lg">Welcome!</h2>
            <p className="text-lg font-medium text-gray-200 mb-8 text-center max-w-xs">Plan your dream event with the best venues and vendors in Mumbai & Navi Mumbai.</p>
            <div className="w-32 h-1 rounded-full bg-blue-500 mb-4" />
            <span className="text-sm text-white opacity-80">Your one-stop event solution</span>
          </div>
        </div>
        {/* Right Panel (Form) */}
        <div className="flex-1 flex flex-col justify-center p-8 sm:p-12 relative bg-gray-900">
          <h1 className="text-2xl font-extrabold text-center text-white mb-2">
            {isLogin ? (loginStage === 'otp' ? "Verify OTP" : "Sign In") : "Sign Up"}
          </h1>
          <p className="text-center text-gray-300 mb-6">{isLogin ? (loginStage === 'otp' ? "A verification code has been sent to your email." : "Welcome back! Please login to your account.") : "Create your account to get started."}</p>
          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1 tracking-wide uppercase">Phone Number</label>
                <div className="relative">
                  <FaPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-white" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={handleInputChange(setPhone)}
                    className={`w-full pl-10 pr-3 py-2 rounded-lg border bg-gray-800 border-gray-700 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none ${phoneError ? 'border-red-500' : 'border-gray-700'}`}
                    placeholder="Enter 10-digit phone number (optional)"
                  />
                </div>
                {phoneError && <p className="text-xs text-red-500 mt-1">{phoneError}</p>}
              </div>
            )}

            {/* ── Email field — hidden during login OTP stage ── */}
            {!(isLogin && loginStage === 'otp') && (
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1 tracking-wide uppercase">Email Address</label>
              <div className="relative">
                <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-white" />
                <input
                  type="email"
                  value={email}
                  onChange={e => { handleInputChange(setEmail)(e); if (!isLogin) { setSignupStage('form'); setOtpValues(['','','','','','']); } }}
                  readOnly={!isLogin && signupStage === 'otp'}
                  className={`w-full pl-10 pr-3 py-2 rounded-lg border bg-gray-800 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none
                    ${emailError ? 'border-red-500' : (!isLogin && signupStage !== 'form') ? 'border-green-500' : 'border-gray-700'}`}
                  placeholder="Enter your email"
                  required
                />
                {!isLogin && signupStage === 'verified' && (
                  <FaCheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400" />
                )}
              </div>
              {emailError && <p className="text-xs text-red-500 mt-1">{emailError}</p>}
            </div>
            )}

            {/* ── Signup OTP section ── */}
            {!isLogin && signupStage === 'form' && (
              <button
                type="button"
                onClick={handleSendSignupOtp}
                disabled={otpSending}
                className="w-full py-2.5 rounded-lg font-semibold text-white flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {otpSending
                  ? <><FaSpinner className="animate-spin" /> Sending OTP…</>
                  : <><FaArrowRight /> Send Verification OTP</>}
              </button>
            )}

            {!isLogin && signupStage === 'otp' && (
              <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-blue-400 text-sm font-semibold">
                  <FaShieldAlt /> Enter the 6-digit OTP sent to your email
                </div>
                <div className="flex gap-2 justify-center" onPaste={handleOtpPaste}>
                  {otpValues.map((digit, i) => (
                    <input
                      key={i}
                      ref={el => (otpRefs.current[i] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleOtpBoxChange(i, e.target.value)}
                      onKeyDown={e => handleOtpBoxKeyDown(i, e)}
                      className={`w-10 h-12 text-center text-xl font-bold rounded-lg border-2 outline-none transition-all bg-gray-900
                        ${digit ? 'border-blue-500 text-blue-300' : 'border-gray-600 text-white'} focus:border-blue-400 focus:ring-1 focus:ring-blue-400`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleVerifySignupOtp}
                  disabled={otpVerifying || otpValues.join('').length < 6}
                  className="w-full py-2.5 rounded-lg font-semibold text-white flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {otpVerifying
                    ? <><FaSpinner className="animate-spin" /> Verifying…</>
                    : <><FaCheckCircle /> Verify Email</>}
                </button>
                <div className="flex justify-between text-xs text-gray-400 pt-1">
                  <button type="button" onClick={() => { setSignupStage('form'); setOtpValues(['','','','','','']); }} className="hover:text-gray-200 transition-colors">
                    ← Change email
                  </button>
                  {otpCountdown > 0
                    ? <span>Resend in {otpCountdown}s</span>
                    : <button type="button" onClick={handleSendSignupOtp} disabled={otpSending} className="text-blue-400 hover:text-blue-300 font-semibold disabled:opacity-50">
                        {otpSending ? 'Sending…' : 'Resend OTP'}
                      </button>}
                </div>
              </div>
            )}

            {!isLogin && signupStage === 'verified' && (
              <div className="flex items-center gap-2 text-green-400 text-sm bg-green-900/30 border border-green-700 rounded-lg px-3 py-2">
                <FaCheckCircle /> Email verified! Set your password to complete registration.
              </div>
            )}

            {/* ── Login OTP Verification (Step 2) ── */}
            {isLogin && loginStage === 'otp' && (
              <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 space-y-4">
                <div className="text-center">
                  <div className="w-14 h-14 bg-blue-900/50 rounded-full flex items-center justify-center mx-auto mb-3">
                    <FaShieldAlt className="text-blue-400 text-2xl" />
                  </div>
                  <h3 className="text-white font-bold text-lg">Two-Step Verification</h3>
                  <p className="text-gray-400 text-sm mt-1">
                    Enter the 6-digit OTP sent to <span className="text-blue-400 font-medium">{loginEmail}</span>
                  </p>
                </div>
                <div className="flex gap-2 justify-center" onPaste={handleLoginOtpPaste}>
                  {loginOtpValues.map((digit, i) => (
                    <input
                      key={i}
                      ref={el => (loginOtpRefs.current[i] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleLoginOtpBoxChange(i, e.target.value)}
                      onKeyDown={e => handleLoginOtpBoxKeyDown(i, e)}
                      className={`w-10 h-12 text-center text-xl font-bold rounded-lg border-2 outline-none transition-all bg-gray-900
                        ${digit ? 'border-blue-500 text-blue-300' : 'border-gray-600 text-white'} focus:border-blue-400 focus:ring-1 focus:ring-blue-400`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleVerifyLoginOtp}
                  disabled={isLoading || loginOtpValues.join('').length < 6}
                  className="w-full py-2.5 rounded-lg font-semibold text-white flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isLoading
                    ? <><FaSpinner className="animate-spin" /> Verifying…</>
                    : <><FaCheckCircle /> Verify & Login</>}
                </button>
                <div className="flex justify-between text-xs text-gray-400 pt-1">
                  <button type="button" onClick={() => { setLoginStage('credentials'); setLoginOtpValues(['','','','','','']); }} className="hover:text-gray-200 transition-colors">
                    ← Back to login
                  </button>
                  {loginOtpCountdown > 0
                    ? <span>Resend in {loginOtpCountdown}s</span>
                    : <button type="button" onClick={handleResendLoginOtp} disabled={isLoading} className="text-blue-400 hover:text-blue-300 font-semibold disabled:opacity-50">
                        {isLoading ? 'Sending…' : 'Resend OTP'}
                      </button>}
                </div>
              </div>
            )}

            {/* ── Password — for login (credentials stage), or signup after OTP verified ── */}
            {((isLogin && loginStage === 'credentials') || (!isLogin && signupStage === 'verified')) && (
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1 tracking-wide uppercase">Password</label>
                <div className="relative">
                  <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-white" />
                  <input
                    type="password"
                    value={password}
                    onChange={handleInputChange(setPassword)}
                    className={`w-full pl-10 pr-3 py-2 rounded-lg border bg-gray-800 border-gray-700 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none ${passwordError ? 'border-red-500' : 'border-gray-700'}`}
                    placeholder={isLogin ? "Enter your password" : "Set a password (min 6 chars)"}
                    required
                  />
                </div>
                {passwordError && <p className="text-xs text-red-500 mt-1">{passwordError}</p>}
              </div>
            )}

            {/* ── Submit — login (credentials stage), signup only after OTP verified ── */}
            {((isLogin && loginStage === 'credentials') || (!isLogin && signupStage === 'verified')) && (
              <button
                data-event="click_login"
                type="submit"
                className={`w-full py-3 rounded-lg text-white font-semibold transition-all ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 shadow-lg'}`}
                disabled={isLoading}
              >
                {isLoading ? "Processing..." : isLogin ? "Login" : "Create Account"}
              </button>
            )}

            {/* ── Google login — only show when NOT in login OTP stage ── */}
            {!(isLogin && loginStage === 'otp') && (
              <>
                <div className="flex items-center my-4">
                  <div className="flex-1 h-px bg-gray-700" />
                  <span className="mx-4 text-white font-semibold text-xs opacity-90">OR</span>
                  <div className="flex-1 h-px bg-gray-700" />
                </div>
                <button
                  type="button"
                  onClick={() => handleGoogleLogin()}
                  className="flex items-center gap-3 bg-white text-black mx-auto px-6 py-3 rounded-xl shadow hover:shadow-md border border-gray-300 transition-all duration-300 w-full justify-center"
                >
                  <FcGoogle size={24} />
                  <span className="text-sm font-medium">Continue with Google</span>
                </button>
              </>
            )}

          </form>
          {isLogin && loginStage === 'credentials' && (
            <p className="text-sm mt-4 text-center">
              <Link to="/forgotpassword" className="text-blue-500 hover:underline font-semibold">Forgot Password?</Link>
            </p>
          )}
          <p className="text-sm text-center text-white mt-4">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                resetSignupOtp();
                setLoginStage('credentials');
                setLoginOtpValues(['','','','','','']);
                setEmail("");
                setPhone("");
                setPassword("");
              }}
              className="text-blue-500 hover:underline font-semibold"
            >
              {isLogin ? "Register" : "Login"}
            </button>
          </p>
          <div className="h-6" />
        </div>
      </div>
    </div>
  );
};

export default UserAuth;
