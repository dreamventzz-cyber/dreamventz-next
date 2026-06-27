import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { FiMapPin } from "react-icons/fi";
import {
    FiClock,
    FiUser,
    FiPhone,
    FiMail,
    FiCheckCircle,
    FiMessageSquare,
    FiCalendar,
    FiUsers,
    FiInfo,
} from "react-icons/fi";
import { FaRupeeSign } from "react-icons/fa";

const CustomPackageRequestManagement = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const response = await axios.get(
                `${process.env.NEXT_PUBLIC_BACKEND_URL}/custom-package-request`,
                { withCredentials: true }
            );
            setRequests(response.data.data || []);
        } catch (error) {
            console.error("Error fetching custom package requests:", error);
            toast.error("Failed to load custom package requests");
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, newStatus) => {
        try {
            const response = await axios.patch(
                `${process.env.NEXT_PUBLIC_BACKEND_URL}/custom-package-request/${id}`,
                { status: newStatus },
                { withCredentials: true }
            );
            if (response.data.success) {
                toast.success(`Request marked as ${newStatus}`);
                fetchRequests();
            }
        } catch (error) {
            console.error("Error updating status:", error);
            toast.error("Failed to update status");
        }
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="w-8 h-8 border-4 border-[#0B71B9] border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="mt-4 text-gray-600 font-medium">Loading requests...</p>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-[#001B44]">Customized Package Requests</h2>
                    <p className="text-gray-500 text-sm">Detailed requirements from users for custom event packages</p>
                </div>
                <div className="bg-blue-50 text-[#0B71B9] px-4 py-2 rounded-lg font-bold border border-blue-100">
                    Total: {requests.length}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {requests.length === 0 ? (
                    <div className="col-span-full py-12 text-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
                        <FiMessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 text-lg">No customized requests found</p>
                    </div>
                ) : (
                    requests.map((request) => (
                        <div
                            key={request._id}
                            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col h-full"
                        >
                            {/* Status Header */}
                            <div
                                className={`px-4 py-3 border-b flex justify-between items-center ${request.status === "Pending"
                                    ? "bg-yellow-50 border-yellow-100"
                                    : request.status === "Contacted"
                                        ? "bg-blue-50 border-blue-100"
                                        : "bg-green-50 border-green-100"
                                    }`}
                            >
                                <span
                                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${request.status === "Pending"
                                        ? "bg-yellow-100 text-yellow-800"
                                        : request.status === "Contacted"
                                            ? "bg-blue-100 text-blue-800"
                                            : "bg-green-100 text-green-800"
                                        }`}
                                >
                                    {request.status}
                                </span>
                                <span className="text-xs text-gray-500 flex items-center gap-1 font-medium">
                                    <FiClock />
                                    {new Date(request.createdAt).toLocaleDateString()}
                                </span>
                            </div>

                            <div className="p-5 flex-grow space-y-4">
                                {/* Requester Info */}
                                <div>
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Requester</h4>
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2 text-gray-900 font-semibold">
                                            <FiUser className="text-[#0B71B9]" /> {request.name}
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <FiPhone className="text-[#0B71B9]" /> {request.phone}
                                        </div>
                                        {request.email && (
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <FiMail className="text-[#0B71B9]" /> {request.email}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Event Details */}
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-3">
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                                        <FiCalendar /> Event Details
                                    </h4>
                                    <div className="grid grid-cols-1 gap-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Type:</span>
                                            <span className="font-semibold text-gray-800">{request.eventType || 'Not specified'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Date:</span>
                                            <span className="font-semibold text-gray-800">{request.eventDate || 'TBD'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Guests:</span>
                                            <span className="font-semibold text-gray-800">
                                                <FiUsers className="inline mr-1" />
                                                {request.guestCount || 'Not specified'}
                                            </span>
                                        </div>
                                        {request.cities && request.cities.length > 0 && (
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Cities:</span>
                                                <span className="font-semibold text-gray-800">
                                                    <FiMapPin className="inline mr-1 text-[#0B71B9]" />
                                                    {request.cities.map(c => c.value || c).join(', ')}
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Budget:</span>
                                            <span className="font-semibold text-gray-800">
                                                <FaRupeeSign className="inline mr-1" />
                                                {request.budget || 'Open'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Requirements */}
                                <div>
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                                        <FiInfo /> Specific Requirements
                                    </h4>
                                    <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-50 text-sm text-gray-700 whitespace-pre-wrap italic">
                                        "{request.requirements}"
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="p-4 bg-gray-50 border-t flex gap-2 mt-auto">
                                {request.status === "Pending" && (
                                    <button
                                        onClick={() => updateStatus(request._id, "Contacted")}
                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                                    >
                                        Mark Contacted
                                    </button>
                                )}
                                {(request.status === "Pending" || request.status === "Contacted") && (
                                    <button
                                        onClick={() => updateStatus(request._id, "Resolved")}
                                        className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                                    >
                                        <FiCheckCircle /> Mark Resolved
                                    </button>
                                )}
                                {request.status === "Resolved" && (
                                    <div className="w-full text-center text-xs text-gray-500 font-bold py-2">
                                        ✓ Request Resolved
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default CustomPackageRequestManagement;
