import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { FiCheckCircle, FiXCircle, FiTrash2, FiClock, FiMapPin, FiTag, FiCalendar, FiEye, FiX, FiUser, FiPhone, FiMail, FiFileText } from 'react-icons/fi';

const AdminEmergencyRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('all');
    const [selectedRequest, setSelectedRequest] = useState(null);

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get(`${API_BASE_URL}/emergency/all`, {
                withCredentials: true
            });
            setRequests(data);
            setError(null);
        } catch (err) {
            console.error('Error fetching emergency requests:', err);
            setError('Failed to fetch emergency requests.');
            toast.error('Failed to fetch emergency requests');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            await axios.patch(`${API_BASE_URL}/emergency/${id}/status`,
                { status },
                { withCredentials: true }
            );
            setRequests(requests.map((r) =>
                r._id === id ? { ...r, status } : r
            ));
            if (selectedRequest && selectedRequest._id === id) {
                setSelectedRequest({ ...selectedRequest, status });
            }
            toast.success(`Request marked as ${status}`);
        } catch (err) {
            console.error('Error updating request:', err);
            toast.error('Failed to update request status');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this request?')) return;

        try {
            await axios.delete(`${API_BASE_URL}/emergency/${id}`, {
                withCredentials: true
            });
            setRequests(requests.filter((r) => r._id !== id));
            if (selectedRequest && selectedRequest._id === id) {
                setSelectedRequest(null);
            }
            toast.success('Request deleted successfully');
        } catch (err) {
            console.error('Error deleting request:', err);
            toast.error('Failed to delete request');
        }
    };

    const filteredRequests = filter === 'all'
        ? requests
        : requests.filter(r => r.status === filter);

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            case 'resolved':
                return 'bg-green-100 text-green-800';
            case 'cancelled':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const formatDateTime = (date) => {
        return new Date(date).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="p-6 text-center">
                <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading emergency requests...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 text-center text-red-500">
                <p>{error}</p>
                <button
                    onClick={fetchRequests}
                    className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Emergency Services</h2>
                    <p className="text-gray-600">Manage urgent vendor service requests</p>
                </div>

                {/* Filter Tabs */}
                <div className="flex gap-2 flex-wrap">
                    {['all', 'pending', 'resolved', 'cancelled'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === status
                                ? 'bg-red-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                            {status !== 'all' && (
                                <span className="ml-2 px-2 py-0.5 rounded-full bg-white/20 text-xs">
                                    {requests.filter(r => r.status === status).length}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {filteredRequests.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <FiClock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No {filter !== 'all' ? filter : ''} emergency requests found</p>
                </div>
            ) : (
                <div className="overflow-x-auto bg-white rounded-lg shadow">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Submitted
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    User
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Vendor Category
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date & Time
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredRequests.map((request) => (
                                <tr key={request._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <div className="flex items-center gap-2">
                                            <FiClock className="w-4 h-4" />
                                            {formatDateTime(request.createdAt)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            <FiUser className="w-4 h-4 text-blue-600" />
                                            <div>
                                                <span className="text-sm font-medium text-gray-900">
                                                    {request.userName || 'N/A'}
                                                </span>
                                                <p className="text-xs text-gray-500">{request.userPhone || 'No phone'}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            <FiTag className="w-4 h-4 text-red-600" />
                                            <span className="text-sm font-medium text-gray-900">
                                                {request.vendorCategory}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        <div className="flex items-center gap-2">
                                            <FiCalendar className="w-4 h-4 text-gray-500" />
                                            {formatDate(request.date)} at {request.time}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(request.status)}`}>
                                            {request.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => setSelectedRequest(request)}
                                                className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                                                title="View Details"
                                            >
                                                <FiEye className="w-5 h-5" />
                                            </button>
                                            {request.status === 'pending' && (
                                                <>
                                                    <button
                                                        onClick={() => handleStatusUpdate(request._id, 'resolved')}
                                                        className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50"
                                                        title="Mark as Resolved"
                                                    >
                                                        <FiCheckCircle className="w-5 h-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusUpdate(request._id, 'cancelled')}
                                                        className="text-orange-600 hover:text-orange-900 p-1 rounded hover:bg-orange-50"
                                                        title="Cancel Request"
                                                    >
                                                        <FiXCircle className="w-5 h-5" />
                                                    </button>
                                                </>
                                            )}
                                            <button
                                                onClick={() => handleDelete(request._id)}
                                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                                                title="Delete"
                                            >
                                                <FiTrash2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Details Popup Modal */}
            {selectedRequest && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        {/* Header */}
                        <div className="bg-gradient-to-r from-red-600 to-red-700 p-4 rounded-t-2xl flex items-center justify-between">
                            <h3 className="text-xl font-bold text-white">Request Details</h3>
                            <button
                                onClick={() => setSelectedRequest(null)}
                                className="text-white hover:bg-white/20 rounded-full p-1 transition-colors"
                            >
                                <FiX className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-6">
                            {/* User Information Section */}
                            <div>
                                <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                                    User Information
                                </h4>
                                <div className="bg-blue-50 rounded-lg p-4 space-y-3">
                                    <div className="flex items-center gap-3">
                                        <FiUser className="w-5 h-5 text-blue-600" />
                                        <div>
                                            <p className="text-xs text-gray-500">Name</p>
                                            <p className="font-medium text-gray-900">{selectedRequest.userName || 'Not provided'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <FiPhone className="w-5 h-5 text-blue-600" />
                                        <div>
                                            <p className="text-xs text-gray-500">Phone</p>
                                            <a href={`tel:${selectedRequest.userPhone}`} className="font-medium text-blue-600 hover:underline">
                                                {selectedRequest.userPhone || 'Not provided'}
                                            </a>
                                        </div>
                                    </div>
                                    {selectedRequest.userEmail && (
                                        <div className="flex items-center gap-3">
                                            <FiMail className="w-5 h-5 text-blue-600" />
                                            <div>
                                                <p className="text-xs text-gray-500">Email</p>
                                                <a href={`mailto:${selectedRequest.userEmail}`} className="font-medium text-blue-600 hover:underline">
                                                    {selectedRequest.userEmail}
                                                </a>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Request Details Section */}
                            <div>
                                <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                                    Request Details
                                </h4>
                                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                                    <div className="flex items-center gap-3">
                                        <FiTag className="w-5 h-5 text-red-600" />
                                        <div>
                                            <p className="text-xs text-gray-500">Vendor Category</p>
                                            <p className="font-medium text-gray-900">{selectedRequest.vendorCategory}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <FiCalendar className="w-5 h-5 text-gray-600" />
                                        <div>
                                            <p className="text-xs text-gray-500">Date & Time</p>
                                            <p className="font-medium text-gray-900">
                                                {formatDate(selectedRequest.date)} at {selectedRequest.time}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <FiMapPin className="w-5 h-5 text-gray-600" />
                                        <div>
                                            <p className="text-xs text-gray-500">Location</p>
                                            <p className="font-medium text-gray-900">{selectedRequest.location}</p>
                                        </div>
                                    </div>
                                    {selectedRequest.additionalNotes && (
                                        <div className="flex items-start gap-3">
                                            <FiFileText className="w-5 h-5 text-gray-600 mt-0.5" />
                                            <div>
                                                <p className="text-xs text-gray-500">Additional Notes</p>
                                                <p className="font-medium text-gray-900">{selectedRequest.additionalNotes}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Status & Metadata */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs text-gray-500">Status</p>
                                    <span className={`px-3 py-1 inline-flex text-sm font-semibold rounded-full ${getStatusBadgeClass(selectedRequest.status)}`}>
                                        {selectedRequest.status}
                                    </span>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-500">Submitted</p>
                                    <p className="text-sm text-gray-700">{formatDateTime(selectedRequest.createdAt)}</p>
                                </div>
                            </div>

                            {/* Actions */}
                            {selectedRequest.status === 'pending' && (
                                <div className="flex gap-3 pt-2">
                                    <button
                                        onClick={() => handleStatusUpdate(selectedRequest._id, 'resolved')}
                                        className="flex-1 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                                    >
                                        <FiCheckCircle className="w-5 h-5" />
                                        Mark Resolved
                                    </button>
                                    <button
                                        onClick={() => handleStatusUpdate(selectedRequest._id, 'cancelled')}
                                        className="flex-1 py-2 bg-orange-500 text-white font-medium rounded-lg hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
                                    >
                                        <FiXCircle className="w-5 h-5" />
                                        Cancel
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminEmergencyRequests;
