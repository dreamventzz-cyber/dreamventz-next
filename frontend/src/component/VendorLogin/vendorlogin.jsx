import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { setLoggedInUser } from "../UserLogin/authSlice";
import { useDispatch, useSelector } from "react-redux";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaBuilding,
  FaArrowLeft,
} from "react-icons/fa";

const VendorLogin = () => {
  const [credentials, setCredentials] = useState({
    identifier: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // ─── Forgot Password State ─────────────────────────────────────────────
  const [forgotMode, setForgotMode] = useState(false);   // true = show forgot password UI
  const [forgotStep, setForgotStep] = useState(1);        // 1=email, 2=otp, 3=new password
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotAccountType, setForgotAccountType] = useState(""); // "vendor" or "venue"
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [timer, setTimer] = useState(0);
  const inputRefs = useRef([]);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.loggedInUser);
  const baseURL = process.env.NEXT_PUBLIC_BACKEND_URL;

  // ─── Login Handlers ────────────────────────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials({ ...credentials, [name]: value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      let response;
      let userData;

      try {
        // Vendor login
        response = await axios.post(
          `${baseURL}/vendorList/login`,
          credentials,
          { withCredentials: true }
        );

        if (response.data.success) {
          userData = {
            ...response.data.vendor,
            role: "vendor",
            id: response.data.vendor._id,
          };
        }
      } catch (vendorError) {
        // Venue login fallback
        try {
          response = await axios.post(
            `${baseURL}/venue/login`,
            credentials,
            { withCredentials: true }
          );

          if (response.data.success) {
            userData = {
              ...response.data.venue,
              role: "venue",
              id: response.data.venue.id || response.data.venue._id,
            };
          }
        } catch (venueError) {
          throw vendorError;
        }
      }

      if (!userData) throw new Error("Login failed");

      // Include token from API response
      if (response.data.token) {
        userData.token = response.data.token;
      }

      if (
        userData.status &&
        userData.status !== "approved" &&
        userData.status !== "active"
      ) {
        toast.error(`Account is ${userData.status}. Await admin approval.`);
        return;
      }

      // CRITICAL: Store token in localStorage for API calls
      if (response.data.token) {
        const userWithToken = {
          ...userData,
          token: response.data.token
        };
        localStorage.setItem('user', JSON.stringify(userWithToken));
        localStorage.setItem('token', response.data.token);
        dispatch(setLoggedInUser(userWithToken));
      } else {
        dispatch(setLoggedInUser(userData));
      }
      
      toast.success("Login successful!");
      navigate("/unified-dashboard");

    } catch (err) {
      console.error("Login error details:", {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
      });

      const msg =
        err.response?.data?.message ||
        err.message ||
        "An error occurred. Please try again.";

      setError(msg);
      toast.error(msg);

    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && (user.role === "vendor" || user.role === "venue")) {
      navigate("/unified-dashboard");
    }
  }, [user, navigate]);

  // ─── Forgot Password Handlers ──────────────────────────────────────────
  const isEmailValid = (email) =>
    /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email);

  const startResendTimer = () => {
    setResendDisabled(true);
    setTimer(30);
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev === 1) {
          clearInterval(interval);
          setResendDisabled(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Step 1 → Send OTP (try vendor first, then venue)
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!isEmailValid(forgotEmail)) {
      toast.error("Enter a valid email address.");
      return;
    }

    setIsLoading(true);
    try {
      // Try vendor first
      try {
        const res = await axios.post(
          `${baseURL}/vendorList/forgot-password-otp`,
          { email: forgotEmail },
          { withCredentials: true }
        );
        if (res.data.success) {
          setForgotAccountType("vendor");
          setForgotStep(2);
          toast.success("OTP sent to your email!");
          startResendTimer();
          setIsLoading(false);
          return;
        }
      } catch (vendorErr) {
        // If 404 (not found), try venue
        if (vendorErr.response?.status === 404) {
          try {
            const res = await axios.post(
              `${baseURL}/venue/forgot-password-otp`,
              { email: forgotEmail },
              { withCredentials: true }
            );
            if (res.data.success) {
              setForgotAccountType("venue");
              setForgotStep(2);
              toast.success("OTP sent to your email!");
              startResendTimer();
              setIsLoading(false);
              return;
            }
          } catch (venueErr) {
            throw venueErr;
          }
        } else {
          throw vendorErr;
        }
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to send OTP. Please check your email.";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // OTP input handlers
  const handleOtpChange = (e, index) => {
    const value = e.target.value;
    if (/^[0-9]$/.test(value) || value === "") {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      if (value !== "" && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace" && otp[index] === "" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").trim().slice(0, 6);
    if (/^\d+$/.test(pasted)) {
      const digits = pasted.split("");
      const newOtp = [...otp];
      digits.forEach((d, i) => { newOtp[i] = d; });
      setOtp(newOtp);
      const focusIdx = Math.min(digits.length, 5);
      inputRefs.current[focusIdx]?.focus();
    }
  };

  // Step 2 → Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const otpCode = otp.join("");
    if (otpCode.length !== 6) {
      toast.error("Please enter the 6-digit OTP.");
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = forgotAccountType === "vendor"
        ? `${baseURL}/vendorList/verify-forgot-password-otp`
        : `${baseURL}/venue/verify-forgot-password-otp`;

      const res = await axios.post(
        endpoint,
        { email: forgotEmail, otp: otpCode },
        { withCredentials: true }
      );

      if (res.data.success) {
        toast.success("OTP verified successfully!");
        setForgotStep(3);
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Invalid or expired OTP.";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3 → Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = forgotAccountType === "vendor"
        ? `${baseURL}/vendorList/reset-password-with-otp`
        : `${baseURL}/venue/reset-password-with-otp`;

      const res = await axios.post(
        endpoint,
        { email: forgotEmail, otp: otp.join(""), newPassword },
        { withCredentials: true }
      );

      if (res.data.success) {
        toast.success("Password reset successfully! Please login.");
        // Reset and go back to login
        resetForgotState();
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to reset password.";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForgotState = () => {
    setForgotMode(false);
    setForgotStep(1);
    setForgotEmail("");
    setForgotAccountType("");
    setOtp(["", "", "", "", "", ""]);
    setNewPassword("");
    setConfirmPassword("");
    setResendDisabled(false);
    setTimer(0);
    setError("");
  };

  // ─── Render ────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center px-4 
                    bg-gradient-to-br from-[#00040a] via-[#001533] to-[#00081a]">

      <div className="w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl 
                      bg-[#0F172A] border border-gray-800 grid md:grid-cols-2">

        {/* LEFT PANEL */}
        <div className="hidden md:flex flex-col justify-center items-center text-center 
                        p-12 bg-gradient-to-br from-[#001B44] to-[#7A1B4D] 
                        text-white relative">

          <div className="absolute top-6 left-6 flex items-center gap-3">
            <img
              src="/DreamVentz.png"
              alt="Dream Portal"
              className="w-12 h-12 object-contain rounded-lg bg-white p-1 shadow-lg"
            />
            <span className="text-2xl font-extrabold tracking-tight">
              Dream Portal
            </span>
          </div>

        </div>

        {/* RIGHT PANEL */}
        <div className="bg-[#0F172A] text-white p-8 sm:p-12 flex flex-col justify-center">

          {/* Mobile Logo */}
          <div className="md:hidden flex items-center justify-center gap-3 mb-6">
            <img
              src="/DreamVentz.png"
              alt="Dream Portal"
              className="w-10 h-10 object-contain"
            />
            <span className="text-xl font-extrabold">Dream Portal</span>
          </div>

          {/* ═══════════════════════════════════════════════════════════════
              LOGIN MODE
              ═══════════════════════════════════════════════════════════════ */}
          {!forgotMode ? (
            <>
              <h1 className="text-3xl font-extrabold text-center mb-2">
                Vendor & Venue Sign In
              </h1>

              <p className="text-center text-white mb-8">
                Welcome back! Please login to your business account.
              </p>

              {error && (
                <div className="bg-red-500/20 text-red-400 p-3 rounded mb-6 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">

                {/* EMAIL */}
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1 uppercase">
                    Email Address
                  </label>
                  <div className="relative mt-2">
                    <FaEnvelope className="absolute left-4 top-4 text-white" />
                    <input
                      type="text"
                      name="identifier"
                      value={credentials.identifier}
                      onChange={handleChange}
                      required
                      disabled={isLoading}
                      className="w-full pl-10 pr-3 py-3 rounded-lg border border-gray-700 
                                 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 
                                 outline-none text-white bg-gray-800"
                    />
                  </div>
                </div>

                {/* PASSWORD */}
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1 uppercase">
                    Password
                  </label>
                  <div className="relative mt-2">
                    <FaLock className="absolute left-4 top-4 text-white" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={credentials.password}
                      onChange={handleChange}
                      required
                      disabled={isLoading}
                      className="w-full pl-10 pr-12 py-3 rounded-lg border border-gray-700 
                                 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 
                                 outline-none text-white bg-gray-800"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-4 text-white"
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>

                {/* FORGOT PASSWORD LINK */}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(true);
                      setForgotEmail(credentials.identifier || "");
                    }}
                    className="text-sm text-blue-500 hover:text-blue-400 font-medium transition-colors"
                  >
                    Forgot Password?
                  </button>
                </div>

                {/* BUTTON */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full py-3 rounded-lg font-semibold transition-all ${
                    isLoading
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-[#0B71B9] hover:bg-blue-700"
                  }`}
                >
                  {isLoading ? "Signing in..." : "Login"}
                </button>

              </form>

              <div className="mt-6 space-y-3">
                <p className="text-sm text-center">
                  Don't have an account?{" "}
                  <Link to="/signup" className="text-blue-500 hover:underline font-semibold">
                    Vendor Registration
                  </Link>
                </p>

                <p className="text-sm text-center">
                  Are you an existing vendor?{" "}
                  <Link to="/vendor-claim" className="text-blue-500 hover:underline font-semibold">
                    Claim Your Business
                  </Link>
                </p>

                <div className="pt-4 border-t border-gray-800">
                  <p className="text-xs text-center text-white flex items-center justify-center">
                    <FaBuilding className="inline mr-1" />
                    This portal is for vendors and venues only.{" "}
                    <Link to="/userlogin" className="text-blue-500 hover:underline">
                      User login here
                    </Link>
                  </p>
                </div>
              </div>
            </>
          ) : (
            /* ═══════════════════════════════════════════════════════════════
               FORGOT PASSWORD MODE
               ═══════════════════════════════════════════════════════════════ */
            <>
              {/* Header with back button */}
              <div className="flex items-center gap-3 mb-2">
                <button
                  onClick={resetForgotState}
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-800 hover:bg-gray-700 transition-colors"
                >
                  <FaArrowLeft className="text-gray-300 text-sm" />
                </button>
                <h1 className="text-2xl font-extrabold">
                  Forgot Password
                </h1>
              </div>

              {/* Step indicator */}
              <div className="flex items-center gap-2 mb-8 mt-3">
                {[1, 2, 3].map((step) => (
                  <div key={step} className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
                      ${forgotStep >= step 
                        ? "bg-blue-600 text-white" 
                        : "bg-gray-700 text-gray-400"}`}
                    >
                      {forgotStep > step ? "✓" : step}
                    </div>
                    {step < 3 && (
                      <div className={`w-12 h-0.5 transition-all ${
                        forgotStep > step ? "bg-blue-600" : "bg-gray-700"
                      }`} />
                    )}
                  </div>
                ))}
                <span className="ml-3 text-xs text-gray-400">
                  {forgotStep === 1 && "Enter Email"}
                  {forgotStep === 2 && "Verify OTP"}
                  {forgotStep === 3 && "New Password"}
                </span>
              </div>

              {error && (
                <div className="bg-red-500/20 text-red-400 p-3 rounded mb-6 text-sm">
                  {error}
                </div>
              )}

              {/* ─── Step 1: Email ─── */}
              {forgotStep === 1 && (
                <form onSubmit={handleSendOtp} className="space-y-5">
                  <p className="text-gray-400 text-sm mb-4">
                    Enter the email address associated with your vendor or venue account.
                    We'll send a 6-digit OTP to reset your password.
                  </p>
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1 uppercase">
                      Email Address
                    </label>
                    <div className="relative mt-2">
                      <FaEnvelope className="absolute left-3 top-3 text-gray-400" />
                      <input
                        type="email"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        required
                        disabled={isLoading}
                        placeholder="Enter your registered email"
                        className="w-full pl-10 pr-3 py-3 rounded-lg border border-gray-700 
                                   focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 
                                   outline-none text-white bg-gray-800 placeholder-gray-500"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full py-3 rounded-lg font-semibold transition-all ${
                      isLoading
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-blue-600 hover:bg-blue-700"
                    }`}
                  >
                    {isLoading ? "Sending OTP..." : "Send OTP"}
                  </button>
                </form>
              )}

              {/* ─── Step 2: OTP ─── */}
              {forgotStep === 2 && (
                <form onSubmit={handleVerifyOtp} className="space-y-5">
                  <p className="text-gray-400 text-sm mb-2">
                    Enter the 6-digit OTP sent to <span className="text-blue-400 font-medium">{forgotEmail}</span>
                  </p>

                  <div className="flex justify-center gap-2" onPaste={handleOtpPaste}>
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => (inputRefs.current[index] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength="1"
                        value={digit}
                        onChange={(e) => handleOtpChange(e, index)}
                        onKeyDown={(e) => handleOtpKeyDown(e, index)}
                        className="w-12 h-14 text-center text-2xl font-bold bg-gray-800 border border-gray-700 
                                   rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 
                                   outline-none transition-all"
                      />
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full py-3 rounded-lg font-semibold transition-all ${
                      isLoading
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-blue-600 hover:bg-blue-700"
                    }`}
                  >
                    {isLoading ? "Verifying..." : "Verify OTP"}
                  </button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={resendDisabled || isLoading}
                      className={`text-sm font-medium transition-colors ${
                        resendDisabled
                          ? "text-gray-500 cursor-not-allowed"
                          : "text-blue-500 hover:text-blue-400"
                      }`}
                    >
                      {resendDisabled ? `Resend OTP in ${timer}s` : "Resend OTP"}
                    </button>
                  </div>
                </form>
              )}

              {/* ─── Step 3: New Password ─── */}
              {forgotStep === 3 && (
                <form onSubmit={handleResetPassword} className="space-y-5">
                  <p className="text-gray-400 text-sm mb-4">
                    OTP verified! Set your new password below.
                  </p>

                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1 uppercase">
                      New Password
                    </label>
                    <div className="relative mt-2">
                      <FaLock className="absolute left-3 top-3 text-gray-400" />
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        minLength={6}
                        placeholder="Minimum 6 characters"
                        className="w-full pl-10 pr-12 py-3 rounded-lg border border-gray-700 
                                   focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 
                                   outline-none text-white bg-gray-800 placeholder-gray-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-3 text-gray-500"
                      >
                        {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1 uppercase">
                      Confirm Password
                    </label>
                    <div className="relative mt-2">
                      <FaLock className="absolute left-3 top-3 text-gray-400" />
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        minLength={6}
                        placeholder="Re-enter your password"
                        className="w-full pl-10 pr-3 py-3 rounded-lg border border-gray-700 
                                   focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 
                                   outline-none text-white bg-gray-800 placeholder-gray-500"
                      />
                    </div>
                    {confirmPassword && newPassword !== confirmPassword && (
                      <p className="text-xs text-red-400 mt-1">Passwords do not match</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || newPassword !== confirmPassword}
                    className={`w-full py-3 rounded-lg font-semibold transition-all ${
                      isLoading || newPassword !== confirmPassword
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-green-600 hover:bg-green-700"
                    }`}
                  >
                    {isLoading ? "Resetting..." : "Reset Password"}
                  </button>
                </form>
              )}

              {/* Back to login link */}
              <div className="mt-6 text-center">
                <button
                  onClick={resetForgotState}
                  className="text-sm text-gray-400 hover:text-blue-400 transition-colors"
                >
                  ← Back to Sign In
                </button>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
};

export default VendorLogin;
