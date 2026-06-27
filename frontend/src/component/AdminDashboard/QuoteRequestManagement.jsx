import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { FiClock, FiMapPin, FiUser, FiCheckCircle, FiXCircle, FiMessageSquare, FiAlertCircle } from 'react-icons/fi';

const QuoteRequestManagement = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [actionType, setActionType] = useState(null); // 'Approved' or 'Rejected'
    const [adminResponse, setAdminResponse] = useState("");
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/quote-request`, {
                withCredentials: true
            });
            setRequests(response.data.data || []);
        } catch (error) {
            console.error('Error fetching quote requests:', error);
            toast.error('Failed to load quote requests');
        } finally {
            setLoading(false);
        }
    };

    const openActionModal = (request, type) => {
        setSelectedRequest(request);
        setActionType(type);
        setAdminResponse("");
        setModalOpen(true);
    };

    const handleStatusUpdate = async () => {
        if (!selectedRequest || !actionType) return;
        if (!adminResponse.trim()) {
            toast.error("Please add a response note");
            return;
        }

        setProcessing(true);
        try {
            await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/quote-request/${selectedRequest._id}`, {
                status: actionType,
                adminResponse
            }, {
                withCredentials: true
            });
            toast.success(`Request ${actionType}`);
            setModalOpen(false);
            fetchRequests();
        } catch (error) {
            console.error('Error updating status:', error);
            toast.error('Failed to update status');
        } finally {
            setProcessing(false);
        }
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading requests...</p>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Quote Requests</h2>
                <div className="text-sm text-gray-600">
                    Total Requests: {requests.length}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {requests.map((request) => (
                    <div key={request._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col h-full">
                        {/* Header / Status */}
                        <div className={`px-6 py-4 border-b border-gray-100 flex justify-between items-center ${request.status === 'Pending' ? 'bg-yellow-50' :
                                request.status === 'Approved' ? 'bg-green-50' :
                                    request.status === 'Rejected' ? 'bg-red-50' : 'bg-gray-50'
                            }`}>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${request.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                                    request.status === 'Approved' ? 'bg-green-100 text-green-800' :
                                        request.status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                                }`}>
                                {request.status}
                            </span>
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                                <FiClock className="w-3 h-3" />
                                {new Date(request.createdAt).toLocaleDateString()}
                            </span>
                        </div>

                        <div className="p-6 space-y-4 flex-grow">
                            {/* User Info */}
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-gray-100 rounded-lg text-gray-500">
                                    <FiUser className="w-5 h-5" />
                                </div>
                                <div>
                                    <h4 className="font-semibold text-gray-900">{request.userId?.name || 'Unknown User'}</h4>
                                    <p className="text-sm text-gray-500">{request.userId?.email}</p>
                                    <p className="text-sm text-gray-500">{request.userId?.phoneNumber}</p>
                                </div>
                            </div>

                            {/* Venue Info */}
                            <div className="items-start gap-3 border-t border-gray-100 pt-3">
                                <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Venue Interest</h5>
                                <h4 className="font-medium text-purple-700">{request.venueId?.name || 'Unknown Venue'}</h4>
                                <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                                    <FiMapPin className="w-3 h-3" />
                                    {request.venueId?.location}
                                </p>
                            </div>

                            {/* Event Details */}
                            <div className="border-t border-gray-100 pt-3">
                                <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Event Details</h5>
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div className="bg-gray-50 p-2 rounded">
                                        <span className="block text-xs text-gray-500">Type</span>
                                        <span className="font-medium text-gray-900">{request.eventDetails?.eventType || 'N/A'}</span>
                                    </div>
                                    <div className="bg-gray-50 p-2 rounded">
                                        <span className="block text-xs text-gray-500">Date</span>
                                        <span className="font-medium text-gray-900">{request.eventDetails?.eventDate || 'N/A'}</span>
                                    </div>
                                    <div className="bg-gray-50 p-2 rounded">
                                        <span className="block text-xs text-gray-500">Guests</span>
                                        <span className="font-medium text-gray-900">{request.eventDetails?.guestCount || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Admin Response Display */}
                            {request.adminResponse && (
                                <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm">
                                    <span className="font-semibold block mb-1">Admin Response:</span>
                                    <p className="text-gray-600">{request.adminResponse}</p>
                                </div>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex gap-2">
                            {request.status === 'Pending' ? (
                                <>
                                    <button
                                        onClick={() => openActionModal(request, 'Approved')}
                                        className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                                    >
                                        <FiCheckCircle className="w-4 h-4" />
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => openActionModal(request, 'Rejected')}
                                        className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                                    >
                                        <FiXCircle className="w-4 h-4" />
                                        Reject
                                    </button>
                                </>
                            ) : (
                                <div className="w-full text-center text-xs text-gray-500 font-medium py-2">
                                    Action taken on {new Date(request.updatedAt).toLocaleDateString()}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Action Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 animate-scaleIn">
                        <h3 className={`text-xl font-bold mb-2 ${actionType === 'Approved' ? 'text-green-600' : 'text-red-600'}`}>
                            {actionType === 'Approved' ? 'Approve Request' : 'Reject Request'}
                        </h3>
                        <p className="text-gray-600 text-sm mb-4">
                            Add a note for the user. This will be visible on their dashboard.
                        </p>

                        <textarea
                            className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none h-32"
                            placeholder={actionType === 'Approved' ? "Enter approval details, pricing, etc..." : "Enter reason for rejection..."}
                            value={adminResponse}
                            onChange={(e) => setAdminResponse(e.target.value)}
                        />

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => setModalOpen(false)}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleStatusUpdate}
                                disabled={processing}
                                className={`flex-1 px-4 py-2 rounded-lg text-white font-medium flex justify-center items-center gap-2 ${actionType === 'Approved' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                                    }`}
                            >
                                {processing ? (
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : 'Confirm'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default QuoteRequestManagement;
