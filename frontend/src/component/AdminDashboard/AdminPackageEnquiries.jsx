import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { FiCheckCircle, FiClock, FiPhone, FiCalendar, FiMessageSquare, FiFileText } from "react-icons/fi";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL;

const AdminPackageEnquiries = () => {
    const [activeTab, setActiveTab] = useState("inquiries"); // 'inquiries' | 'quotations'
    const [inquiries, setInquiries] = useState([]);
    const [quotations, setQuotations] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [inqRes, quoRes] = await Promise.all([
                axios.get(`${BACKEND}/pre-designed-packages/admin/enquiries`, { withCredentials: true }),
                axios.get(`${BACKEND}/pre-designed-packages/admin/quotations`, { withCredentials: true })
            ]);
            setInquiries(inqRes.data.data || []);
            setQuotations(quoRes.data.data || []);
        } catch (error) {
            toast.error("Failed to load data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleMarkContacted = async (id, type) => {
        try {
            const endpoint = type === 'inquiry' ? 'enquiries' : 'quotations';
            await axios.put(
                `${BACKEND}/pre-designed-packages/admin/${endpoint}/${id}`,
                { status: "Contacted" },
                { withCredentials: true }
            );
            toast.success(`${type === 'inquiry' ? 'Inquiry' : 'Quotation'} marked as Contacted`);
            fetchData();
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    const renderTable = (data, type) => (
        <div className="bg-white rounded-xl shadow border border-gray-100 overflow-hidden mt-4">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50/80">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                Customer
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                Package
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                {type === 'inquiry' ? 'Function Date' : 'Requested On'}
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                Action
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                        {data.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="px-6 py-12 text-center text-gray-400">
                                    <div className="flex flex-col items-center">
                                        <FiClock className="w-10 h-10 text-gray-200 mb-3" />
                                        <p className="font-medium text-gray-500">No {type === 'inquiry' ? 'inquiries' : 'quotations'} found</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            data.map((item) => (
                                <tr key={item._id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="font-bold text-gray-900">{item.customerName}</div>
                                        <div className="text-sm text-gray-500 flex items-center gap-1.5 mt-1">
                                            <FiPhone className="text-[#0B71B9]" />
                                            <a href={`tel:${item.phoneNumber}`} className="hover:text-[#0B71B9] hover:underline transition">
                                                {item.phoneNumber}
                                            </a>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-bold text-gray-800 max-w-[200px] truncate" title={item.packageTitle}>
                                            {item.packageTitle}
                                        </div>
                                        {item.packageId?.category && (
                                            <div className="text-[10px] font-bold text-gray-500 mt-1 px-2 py-0.5 bg-gray-100 rounded inline-block uppercase tracking-wider">
                                                {item.packageId.category}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {type === 'inquiry' ? (
                                            <>
                                                <div className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                                                    <FiCalendar className="text-[#0B71B9]" />
                                                    {new Date(item.functionDate).toLocaleDateString("en-IN", {
                                                        day: "numeric",
                                                        month: "short",
                                                        year: "numeric",
                                                    })}
                                                </div>
                                                <div className="text-[11px] text-gray-400 mt-1">
                                                    Enquired on: {new Date(item.createdAt).toLocaleDateString("en-IN")}
                                                </div>
                                            </>
                                        ) : (
                                            <div className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                                                <FiCalendar className="text-[#0B71B9]" />
                                                {new Date(item.createdAt).toLocaleDateString("en-IN", {
                                                    day: "numeric",
                                                    month: "short",
                                                    year: "numeric",
                                                })}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span
                                            className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full ${item.status === "Contacted"
                                                    ? "bg-green-50 text-green-700 border border-green-200"
                                                    : "bg-amber-50 text-amber-700 border border-amber-200"
                                                }`}
                                        >
                                            {item.status === "Contacted" ? <FiCheckCircle className="w-3.5 h-3.5" /> : <FiClock className="w-3.5 h-3.5" />}
                                            {item.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        {item.status === "Pending" ? (
                                            <button
                                                onClick={() => handleMarkContacted(item._id, type)}
                                                className="bg-blue-50 text-[#0B71B9] hover:bg-blue-100 hover:text-blue-800 px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 font-bold border border-blue-200 shadow-sm"
                                            >
                                                <FiCheckCircle className="w-4 h-4" />
                                                Mark Contacted
                                            </button>
                                        ) : (
                                            <span className="text-gray-400 flex items-center gap-1.5 text-xs font-bold bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 w-max">
                                                <FiCheckCircle className="w-3.5 h-3.5" /> Contacted
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Inquiries & Quotations</h2>
                {/* Tabs */}
                <div className="flex bg-gray-100 p-1 rounded-xl">
                    <button
                        onClick={() => setActiveTab("inquiries")}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${activeTab === "inquiries"
                                ? "bg-white text-[#0B71B9] shadow-sm"
                                : "text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        <FiMessageSquare className="w-4 h-4" />
                        Inquiries
                        <span className="bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full text-xs">{inquiries.length}</span>
                    </button>
                    <button
                        onClick={() => setActiveTab("quotations")}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${activeTab === "quotations"
                                ? "bg-white text-[#0B71B9] shadow-sm"
                                : "text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        <FiFileText className="w-4 h-4" />
                        Quotations
                        <span className="bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full text-xs">{quotations.length}</span>
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="p-6 text-center">
                    <div className="w-8 h-8 border-4 border-[#0B71B9] border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="mt-2 text-gray-600">Loading data...</p>
                </div>
            ) : (
                <>
                    {activeTab === "inquiries" && renderTable(inquiries, 'inquiry')}
                    {activeTab === "quotations" && renderTable(quotations, 'quotation')}
                </>
            )}
        </div>
    );
};

export default AdminPackageEnquiries;
