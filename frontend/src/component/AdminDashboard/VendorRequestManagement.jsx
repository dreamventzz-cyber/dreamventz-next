import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import {
    FiClock,
    FiUser,
    FiPhone,
    FiMail,
    FiMapPin,
    FiTag,
    FiCheckCircle,
    FiMessageSquare,
    FiFilter,
} from "react-icons/fi";

const VendorRequestManagement = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const response = await axios.get(
                `${process.env.NEXT_PUBLIC_BACKEND_URL}/vendor-request`,
                { withCredentials: true }
            );
            setRequests(response.data.data || []);
        } catch (error) {
            console.error("Error fetching vendor requests:", error);
            toast.error("Failed to load vendor requests");
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, newStatus) => {
        try {
            const response = await axios.patch(
                `${process.env.NEXT_PUBLIC_BACKEND_URL}/vendor-request/${id}`,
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
                <p className="mt-4 text-gray-600 font-medium">Loading vendor requests...</p>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-[#001B44]">Vendor Requests</h2>
                    <p className="text-gray-500 text-sm">Requests from users who couldn't find a matching vendor</p>
                </div>
                <div className="bg-blue-50 text-[#0B71B9] px-4 py-2 rounded-lg font-bold border border-blue-100">
                    Total: {requests.length}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {requests.length === 0 ? (
                    <div className="col-span-full py-12 text-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
                        <FiMessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 text-lg">No vendor requests found</p>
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

                                {/* Event & Service Requirements */}
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1">
                                        <FiFilter /> Requirements
                                    </h4>
                                    <div className="space-y-3">
                                        <div className="grid grid-cols-2 gap-2 text-sm">
                                            {request.category && (
                                                <div className="flex items-start gap-2 text-gray-700">
                                                    <FiTag className="text-[#0B71B9] mt-0.5 shrink-0" />
                                                    <span><span className="font-medium">Category:</span><br />{request.category}</span>
                                                </div>
                                            )}
                                            {request.date && (
                                                <div className="flex items-start gap-2 text-gray-700">
                                                    <FiClock className="text-[#0B71B9] mt-0.5 shrink-0" />
                                                    <span><span className="font-medium">Date:</span><br />{new Date(request.date).toLocaleDateString()}</span>
                                                </div>
                                            )}
                                        </div>

                                        {request.cities?.length > 0 && (
                                            <div className="flex items-start gap-2 text-sm text-gray-700">
                                                <FiMapPin className="text-[#0B71B9] mt-0.5 shrink-0" />
                                                <span><span className="font-medium">Cities:</span> {request.cities.join(", ")}</span>
                                            </div>
                                        )}

                                        {request.budget && (
                                            <div className="flex flex-wrap gap-2 pt-1 border-t border-gray-200 mt-2">
                                                <div className="flex-1">
                                                    <span className="block text-xs font-bold text-gray-500 uppercase">Budget</span>
                                                    <span className="text-sm font-semibold text-[#0B71B9]">{request.budget}</span>
                                                </div>
                                            </div>
                                        )}

                                        {request.requirements && (
                                            <div className="pt-2 border-t border-gray-200">
                                                <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Specific Requirements</span>
                                                <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed bg-white p-3 rounded-lg border border-gray-200 italic">
                                                    "{request.requirements}"
                                                </p>
                                            </div>
                                        )}

                                        {/* Fallback for older requests using 'filters' */}
                                        {request.filters && !request.requirements && (
                                            <div className="pt-2">
                                                <span className="block text-xs font-bold text-red-400 uppercase mb-1">Legacy Request Data</span>
                                                <p className="text-xs text-gray-500 font-mono break-all bg-gray-100 p-2 rounded">
                                                    {JSON.stringify(request.filters)}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="p-4 bg-gray-50 border-t flex gap-2">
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

export default VendorRequestManagement;
