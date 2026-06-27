import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { selectLoggedInUser } from '../UserLogin/authSlice';
import { toast } from 'react-hot-toast';
import { FiClock, FiMapPin, FiCalendar, FiUsers, FiMessageSquare } from 'react-icons/fi';

const UserQuoteRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = useSelector(selectLoggedInUser);

    useEffect(() => {
        const fetchRequests = async () => {
            try {
                const token = user?.token;
                const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/quote-request/my-requests`, {
                    headers: { Authorization: `Bearer ${token}` },
                    withCredentials: true
                });
                if (response.data.success) {
                    setRequests(response.data.data);
                }
            } catch (error) {
                console.error("Error fetching quote requests:", error);
                toast.error("Failed to load quote requests");
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchRequests();
        }
    }, [user]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'Approved': return 'bg-green-100 text-green-800 border-green-200';
            case 'Rejected': return 'bg-red-100 text-red-800 border-red-200';
            case 'Contacted': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'Resolved': return 'bg-purple-100 text-purple-800 border-purple-200';
            default: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#0B71B9]"></div>
            </div>
        );
    }

    if (requests.length === 0) {
        return (
            <div className="text-center py-10 bg-white rounded-lg shadow-sm border border-gray-100">
                <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FiMessageSquare className="text-2xl text-[#0B71B9]" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No Quote Requests</h3>
                <p className="text-gray-500">You haven't requested any quotes yet.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-semibold text-gray-800">My Quote Requests</h2>
                <div className="text-sm text-gray-500">
                    Total Requests: <span className="font-medium text-gray-900">{requests.length}</span>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {requests.map((request) => (
                    <div key={request._id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200">
                        <div className="flex flex-col md:flex-row">
                            {/* Venue Image */}
                            <div className="md:w-48 h-48 md:h-auto relative">
                                <img
                                    src={request.venueId?.coverImgSrc || "https://images.unsplash.com/photo-1519167758481-83f29da8c8d0?w=500"}
                                    alt={request.venueId?.name || "Venue"}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute top-3 left-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(request.status)}`}>
                                        {request.status}
                                    </span>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 p-6">
                                <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-1">
                                            {request.venueId?.name || "Unknown Venue"}
                                        </h3>
                                        <div className="flex items-center text-gray-600 text-sm mb-2">
                                            <FiMapPin className="mr-1.5" />
                                            {request.venueId?.location || request.eventDetails?.location || "No location"}
                                        </div>
                                    </div>
                                    <div className="text-xs text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                                        Requested on {new Date(request.createdAt).toLocaleDateString()}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                                    <div className="bg-blue-50/50 p-3 rounded-lg">
                                        <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                                            <FiCalendar size={12} /> Event Date
                                        </div>
                                        <div className="font-semibold text-gray-800">
                                            {request.eventDetails?.eventDate ? new Date(request.eventDetails.eventDate).toLocaleDateString() : "N/A"}
                                        </div>
                                    </div>
                                    <div className="bg-purple-50/50 p-3 rounded-lg">
                                        <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                                            <FiUsers size={12} /> Guests
                                        </div>
                                        <div className="font-semibold text-gray-800">
                                            {request.eventDetails?.guestCount || "N/A"}
                                        </div>
                                    </div>
                                    <div className="bg-pink-50/50 p-3 rounded-lg">
                                        <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                                            <FiClock size={12} /> Type
                                        </div>
                                        <div className="font-semibold text-gray-800">
                                            {request.eventDetails?.eventType || "Event"}
                                        </div>
                                    </div>
                                </div>

                                {/* Admin Response Section */}
                                {request.adminResponse && (
                                    <div className={`mt-4 p-4 rounded-lg border flex items-start gap-3 ${request.status === 'Approved' ? 'bg-green-50 border-green-100' :
                                            request.status === 'Rejected' ? 'bg-red-50 border-red-100' :
                                                'bg-gray-50 border-gray-100'
                                        }`}>
                                        <div className={`mt-1 p-1.5 rounded-full ${request.status === 'Approved' ? 'bg-green-200 text-green-700' :
                                                request.status === 'Rejected' ? 'bg-red-200 text-red-700' :
                                                    'bg-gray-200 text-gray-700'
                                            }`}>
                                            <FiMessageSquare size={14} />
                                        </div>
                                        <div>
                                            <div className="text-sm font-semibold mb-1">
                                                {request.status === 'Approved' ? 'Admin Approval Note' :
                                                    request.status === 'Rejected' ? 'Rejection Reason' :
                                                        'Admin Response'}
                                            </div>
                                            <p className="text-sm text-gray-700 leading-relaxed">
                                                {request.adminResponse}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default UserQuoteRequests;
