import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { setLoggedInUser } from '../UserLogin/authSlice';
import { useDispatch } from 'react-redux';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

const VenueLogin = () => {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials({ ...credentials, [name]: value });
    setError('');
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Make the login request with correct field names
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/login`,
        {
          email: credentials.email,
          password: credentials.password
        },
        { withCredentials: true }
      );

      const { data } = response;

      if (data.success) {
        // Store auth data with role information
        const venueWithRole = {
          ...data.venue,
          role: 'venue'
        };
        dispatch(setLoggedInUser(venueWithRole));
        // Save user and token to localStorage for robust session
        if (data.token) {
          localStorage.setItem('user', JSON.stringify({ ...venueWithRole, token: data.token }));
        } else {
          localStorage.setItem('user', JSON.stringify(venueWithRole));
        }
        // Show success message
        toast.success('Login successful!');

        // Navigate to the unified dashboard
        navigate('/unified-dashboard');
      } else {
        throw new Error(data.message || 'Login failed');
      }
    } catch (err) {
      console.error('Login error details:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status
      });

      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        'An error occurred. Please check your connection and try again.';

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
<div className="min-h-screen flex items-center justify-center 
                bg-gradient-to-br from-[#00040a] via-[#001533] to-[#00081a]">

  <div className="w-full max-w-md bg-[#0F172A] border border-gray-800 
                  backdrop-blur-md rounded-2xl shadow-2xl p-8">

    <h2 className="text-3xl font-bold text-center mb-2 text-white">
      Dream Portal
    </h2>

    <h3 className="text-lg font-medium text-center mb-8 text-gray-400">
      Venue Sign In
    </h3>
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Email Address
            </label>
            <input
              type="text"
              name="email"
              value={credentials.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              className="w-full px-4 py-3 border border-gray-700 bg-gray-800 text-white rounded-md focus:border-blue-500 focus:ring focus:ring-blue-500/20 transition-colors"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={credentials.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                className="w-full px-4 py-3 pr-12 border border-gray-700 bg-gray-800 text-white rounded-md focus:border-blue-500 focus:ring focus:ring-blue-500/20 transition-colors"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mb-4">
            <div className="text-sm">
              <a
                href="/forgot-password?type=venue"
                className="text-blue-500 hover:text-blue-400 font-medium"
              >
                Forgot Password?
              </a>
            </div>
          </div>

          <button
            type="submit"
            className={`w-full py-3 ${isLoading
              ? 'bg-blue-300 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-500'
              } text-white font-semibold rounded-md transition-colors text-lg`}
            disabled={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>

          <div className="mt-4 text-center">
            <p className="text-sm text-gray-400">
              Don't have an account?{' '}
              <a href="/venue-registration" className="text-blue-600 hover:text-blue-500">
                Register here
              </a>
            </p>
            <p className="text-sm text-gray-400 mt-2">
              Are you an existing venue?{' '}
              <a href="/venue-claim" className="text-blue-500 hover:text-blue-400 font-medium">
                Claim Your Business
              </a>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VenueLogin; 