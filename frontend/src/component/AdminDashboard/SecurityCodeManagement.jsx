import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { FiKey, FiClock, FiCopy, FiRefreshCw, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

const SecurityCodeManagement = () => {
  const [activeCode, setActiveCode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [purpose, setPurpose] = useState('registration');
  const [timeRemaining, setTimeRemaining] = useState(null);

  useEffect(() => {
    fetchActiveCode();
  }, [purpose]);

  useEffect(() => {
    let interval;
    if (activeCode && activeCode.expiresAt) {
      interval = setInterval(() => {
        const now = new Date();
        const expiryTime = new Date(activeCode.expiresAt);
        const diff = expiryTime - now;
        
        if (diff <= 0) {
          setTimeRemaining('Expired');
          clearInterval(interval);
          fetchActiveCode();
        } else {
          const minutes = Math.floor(diff / 60000);
          const seconds = Math.floor((diff % 60000) / 1000);
          setTimeRemaining(`${minutes}m ${seconds}s`);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeCode]);

  const fetchActiveCode = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/active-code?purpose=${purpose}`,
        { withCredentials: true }
      );
      if (response.data.hasActiveCode) {
        setActiveCode(response.data);
      } else {
        setActiveCode(null);
      }
    } catch (error) {
      console.error('Error fetching active code:', error);
      setActiveCode(null);
    }
  };

  const generateNewCode = async () => {
    setLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/generate-code`,
        { purpose },
        { withCredentials: true }
      );
      toast.success('Security code generated successfully!');
      setActiveCode(response.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate code');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Code copied to clipboard!');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
          <FiKey className="mr-3 text-purple-600" />
          Security Code Management
        </h2>
        <p className="text-gray-600">Generate time-limited security codes for new admin registration or password reset</p>
      </div>

      {/* Purpose Selection */}
      <div className="mb-6 bg-white rounded-lg shadow-md p-6">
        <label className="block text-sm font-semibold text-gray-700 mb-3">Select Purpose</label>
        <select
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          className="w-full md:w-96 px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
        >
          <option value="registration">New Admin Registration</option>
          <option value="password-reset">Password Reset</option>
        </select>
      </div>

      {/* Active Code Display */}
      {activeCode && activeCode.hasActiveCode && timeRemaining !== 'Expired' ? (
        <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl shadow-2xl p-8 mb-6 text-white">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold flex items-center">
              <FiCheckCircle className="mr-2" />
              Active Security Code
            </h3>
            <span className="flex items-center text-sm bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
              <FiClock className="mr-2" />
              Expires in: <span className="font-bold ml-2">{timeRemaining}</span>
            </span>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm text-white/80 mb-2">Security Code:</p>
                <p className="text-5xl font-mono font-black tracking-wider">{activeCode.code}</p>
              </div>
              <button
                onClick={() => copyToClipboard(activeCode.code)}
                className="px-6 py-3 bg-white text-purple-600 rounded-lg hover:bg-purple-50 transition-all flex items-center font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <FiCopy className="mr-2" />
                Copy
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <div>
              <p className="text-white/70 mb-1">Purpose:</p>
              <p className="font-semibold text-lg capitalize">{activeCode.purpose}</p>
            </div>
            <div>
              <p className="text-white/70 mb-1">Generated:</p>
              <p className="font-semibold">{new Date(activeCode.generatedAt).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-white/70 mb-1">Expires At:</p>
              <p className="font-semibold">{new Date(activeCode.expiresAt).toLocaleString()}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-12 mb-6 text-center">
          <FiKey className="mx-auto text-6xl text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No Active Security Code</h3>
          <p className="text-gray-500">Generate a new security code to allow admin registration or password reset</p>
        </div>
      )}

      {/* Generate Button */}
      <div className="mb-8">
        <button
          onClick={generateNewCode}
          disabled={loading}
          className="w-full md:w-auto px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-105"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
              Generating...
            </>
          ) : (
            <>
              <FiRefreshCw className="mr-3" />
              Generate New Security Code
            </>
          )}
        </button>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border-l-4 border-blue-500 rounded-lg p-6">
        <div className="flex items-start">
          <FiAlertCircle className="text-blue-500 text-2xl mr-4 flex-shrink-0 mt-1" />
          <div>
            <h4 className="font-bold text-blue-900 mb-3 text-lg">How to use Security Codes:</h4>
            <ol className="list-decimal list-inside space-y-2 text-blue-800">
              <li>Click <strong>"Generate New Security Code"</strong> button above</li>
              <li>Copy the generated code and share it securely with the person who needs access</li>
              <li>For <strong>registration</strong>: They will use this code at <code className="bg-blue-100 px-2 py-1 rounded">/admin/register</code></li>
              <li>For <strong>password reset</strong>: They will use this code to reset their password</li>
              <li><strong>Important:</strong> Code expires after <span className="font-bold">10 minutes</span></li>
              <li>Each code can only be used <span className="font-bold">once</span></li>
              <li>After registration, you must approve the request in "Admin Requests" tab</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityCodeManagement;
