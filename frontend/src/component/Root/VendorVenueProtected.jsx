import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectLoggedInUser } from '../UserLogin/authSlice';

const VendorVenueProtected = ({ children }) => {
  const user = useSelector(selectLoggedInUser);
  const location = useLocation();

  // Check if user is logged in and is a vendor or venue
  if (!user || (user.role !== 'vendor' && user.role !== 'venue')) {
    // Redirect to the appropriate login based on role or requested path
    const loginPath = (user?.role === 'venue' || location.pathname.startsWith('/venue-')) ? '/venue-login' : '/vendorlogin';
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  // Check if user is approved or active
  if (user.status && user.status !== 'approved' && user.status !== 'active') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-6">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100">
              <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="mt-4 text-lg font-medium text-gray-900">Account Pending Approval</h3>
            <p className="mt-2 text-sm text-gray-500">
              Your {user.role} account is currently under review. You will be able to access your dashboard once approved.
            </p>
            <div className="mt-6">
              <button
                onClick={() => window.location.href = user.role === 'venue' ? '/venue-login' : '/vendorlogin'}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
              >
                Back to Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

export default VendorVenueProtected; 