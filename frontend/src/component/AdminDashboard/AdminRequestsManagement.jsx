import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { FiCheckCircle, FiXCircle, FiClock, FiUser, FiMail, FiAlertTriangle, FiRefreshCw } from 'react-icons/fi';

const AdminRequestsManagement = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [reviewNote, setReviewNote] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const fetchPendingRequests = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/requests/pending`,
        { withCredentials: true }
      );
      setRequests(response.data.requests || []);
    } catch (error) {
      console.error('Error fetching requests:', error);
      toast.error('Failed to fetch admin requests');
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (requestId, action) => {
    if (action === 'reject' && !reviewNote.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    setProcessing(true);
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/requests/${requestId}/review`,
        { action, note: reviewNote },
        { withCredentials: true }
      );
      
      toast.success(`Admin request ${action === 'approve' ? 'approved' : 'rejected'} successfully!`);
      setSelectedRequest(null);
      setReviewNote('');
      fetchPendingRequests();
    } catch (error) {
      console.error('Error reviewing request:', error);
      toast.error(error.response?.data?.message || `Failed to ${action} request`);
    } finally {
      setProcessing(false);
    }
  };

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    
    if (seconds < 60) return `${seconds} seconds ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
            <FiUser className="mr-3 text-purple-600" />
            Admin Registration Requests
          </h2>
          <p className="text-gray-600">Review and approve new admin registrations</p>
        </div>
        <button
          onClick={fetchPendingRequests}
          disabled={loading}
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center transition-colors"
        >
          <FiRefreshCw className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Request Count Badge */}
      {requests.length > 0 && (
        <div className="mb-6 inline-flex items-center px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full font-semibold">
          <FiAlertTriangle className="mr-2" />
          {requests.length} Pending Request{requests.length > 1 ? 's' : ''}
        </div>
      )}

      {requests.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-16 text-center">
          <FiClock className="mx-auto text-6xl text-gray-300 mb-4" />
          <h3 className="text-2xl font-semibold text-gray-600 mb-2">No Pending Requests</h3>
          <p className="text-gray-500">All admin registration requests have been processed.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {requests.map((request) => (
            <div 
              key={request._id} 
              className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:shadow-xl transition-all hover:border-purple-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className="bg-gradient-to-br from-purple-500 to-indigo-600 p-4 rounded-full mr-4 shadow-lg">
                    <FiUser className="text-white text-2xl" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{request.name}</h3>
                    <div className="flex items-center text-sm text-gray-600 mt-1">
                      <FiMail className="mr-1" />
                      {request.email}
                    </div>
                  </div>
                </div>
                <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold rounded-full uppercase tracking-wide">
                  Pending
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4 text-sm bg-gray-50 rounded-lg p-4">
                <div>
                  <p className="text-gray-500 mb-1">Security Code:</p>
                  <p className="font-mono font-bold text-purple-600 text-lg">{request.securityCode}</p>
                </div>
                <div>
                  <p className="text-gray-500 mb-1">Requested:</p>
                  <p className="font-semibold text-gray-900">{getTimeAgo(request.requestedAt)}</p>
                  <p className="text-xs text-gray-500 mt-1">{new Date(request.requestedAt).toLocaleString()}</p>
                </div>
              </div>

              {selectedRequest === request._id ? (
                <div className="border-t-2 border-gray-200 pt-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Review Note {selectedRequest === request._id && <span className="text-red-500">(required for rejection)</span>}
                  </label>
                  <textarea
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    placeholder="Add a note about your decision..."
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg mb-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    rows={3}
                  />
                  <div className="flex space-x-3">
                    <button
                      onClick={() => handleReview(request._id, 'approve')}
                      disabled={processing}
                      className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                    >
                      <FiCheckCircle className="mr-2" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReview(request._id, 'reject')}
                      disabled={processing}
                      className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                    >
                      <FiXCircle className="mr-2" />
                      Reject
                    </button>
                    <button
                      onClick={() => {
                        setSelectedRequest(null);
                        setReviewNote('');
                      }}
                      className="px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setSelectedRequest(request._id)}
                  className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  Review Request
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminRequestsManagement;
