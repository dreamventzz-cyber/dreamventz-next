import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiExternalLink, FiCopy, FiCheck } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import QRCode from 'qrcode';
import { useNavigate } from 'react-router-dom';

const VIPModuleAccess = () => {
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();
  
  // Get the VIP module URL - always use the integrated route
  const getVIPModuleURL = () => {
    // Use the current domain with /vip path (integrated route)
    return `${window.location.protocol}//${window.location.hostname}${window.location.port ? ':' + window.location.port : ''}/vip`;
  };

  const vipModuleURL = getVIPModuleURL();

  useEffect(() => {
    generateQRCode();
  }, []);

  const generateQRCode = async () => {
    try {
      const url = await QRCode.toDataURL(vipModuleURL, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });
      setQrCodeUrl(url);
    } catch (error) {
      console.error('Error generating QR code:', error);
      toast.error('Failed to generate QR code');
    }
  };

  const handleCopyURL = () => {
    navigator.clipboard.writeText(vipModuleURL);
    setCopied(true);
    toast.success('URL copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenVIPModule = () => {
    // Navigate to the integrated VIP route instead of opening external URL
    navigate('/vip');
  };

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">VIP Module Access</h2>
          <p className="text-gray-600">Scan QR code or click button to access the VIP Pass landing page</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* QR Code Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-2xl p-8 border-2 border-yellow-300 shadow-lg"
          >
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Scan QR Code</h3>
              <p className="text-sm text-gray-600 mb-6">
                Use your phone camera to scan and access the VIP module instantly
              </p>
              
              {qrCodeUrl ? (
                <div className="bg-white p-6 rounded-xl shadow-inner inline-block">
                  <img src={qrCodeUrl} alt="VIP Module QR Code" className="w-64 h-64" />
                </div>
              ) : (
                <div className="bg-white p-6 rounded-xl shadow-inner inline-block">
                  <div className="w-64 h-64 flex items-center justify-center">
                    <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                </div>
              )}

              <p className="text-xs text-gray-500 mt-4">
                Works on both localhost and production
              </p>
            </div>
          </motion.div>

          {/* Direct Access Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8 border-2 border-gray-300 shadow-lg"
          >
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Direct Access</h3>
              <p className="text-sm text-gray-600 mb-6">
                Click the button below to open the VIP module in a new tab
              </p>

              {/* URL Display */}
              <div className="bg-white rounded-lg p-4 mb-6 border border-gray-200">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm text-gray-700 font-mono truncate flex-1">
                    {vipModuleURL}
                  </p>
                  <button
                    onClick={handleCopyURL}
                    className="flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Copy URL"
                  >
                    {copied ? (
                      <FiCheck className="w-5 h-5 text-green-600" />
                    ) : (
                      <FiCopy className="w-5 h-5 text-gray-600" />
                    )}
                  </button>
                </div>
              </div>

              {/* Access Button */}
              <button
                onClick={handleOpenVIPModule}
                className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-black font-bold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 group"
              >
                <span>Open VIP Module</span>
                <FiExternalLink className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <div className="mt-6 space-y-2">
                <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span>Integrated VIP Module</span>
                </div>
                <p className="text-xs text-gray-500">
                  Direct access within the application
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Info Cards */}
        <div className="grid md:grid-cols-3 gap-4 mt-8">
          <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Mobile Friendly</h4>
                <p className="text-sm text-gray-600">Scan QR code with any smartphone camera</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Secure Access</h4>
                <p className="text-sm text-gray-600">Direct link to official VIP module</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Instant Access</h4>
                <p className="text-sm text-gray-600">No login required for customers</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VIPModuleAccess;
