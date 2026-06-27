import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  FiUsers, FiDollarSign, FiCalendar, FiPhone, FiMail,
  FiCheckCircle, FiXCircle, FiClock, FiEye, FiEdit,
  FiDownload, FiFilter, FiSearch, FiRefreshCw, FiAward
} from 'react-icons/fi';

const AdminVIPPassManagement = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    paid: 0,
    new: 0,
    contacted: 0,
    converted: 0,
    totalRevenue: 0
  });

  useEffect(() => {
    fetchLeads();
  }, []);

  useEffect(() => {
    calculateStats();
  }, [leads]);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      // Fetch from main backend VIP API (NOT localhost:3001)
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8001/api';
      const username = 'admin';
      const password = process.env.NEXT_PUBLIC_VIP_ADMIN_PASSWORD || 'dreamventz2024';
      
      console.log('Fetching VIP leads from:', `${backendUrl}/vip/leads`);
      
      const response = await axios.get(`${backendUrl}/vip/leads`, {
        withCredentials: true
      });

      if (response.data.success) {
        setLeads(response.data.leads || []);
        toast.success(`Loaded ${response.data.leads?.length || 0} VIP leads`);
      } else {
        setLeads([]);
        toast.info('No VIP leads found yet');
      }
    } catch (error) {
      console.error('Error fetching VIP leads:', error);
      
      // More detailed error messages
      if (error.response) {
        // Server responded with error
        if (error.response.status === 401) {
          toast.error('Authentication failed. Check VIP admin password');
        } else if (error.response.status === 404) {
          toast.error('VIP API endpoint not found. Contact support.');
        } else {
          toast.error(`Server error: ${error.response.data?.error || error.message}`);
        }
      } else if (error.request) {
        // Request made but no response
        toast.error('Cannot connect to backend server. Check if server is running.');
      } else {
        // Something else happened
        toast.error(`Error: ${error.message}`);
      }
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const total = leads.length;
    const paid = leads.filter(l => l.payment_status).length;
    const newLeads = leads.filter(l => l.status === 'New').length;
    const contacted = leads.filter(l => l.status === 'Contacted').length;
    const converted = leads.filter(l => l.status === 'Converted').length;
    const totalRevenue = paid * 399; // ₹399 per VIP pass

    setStats({
      total,
      paid,
      new: newLeads,
      contacted,
      converted,
      totalRevenue
    });
  };

  const handleStatusUpdate = async (leadId, newStatus) => {
    try {
      // Use main backend VIP API (NOT localhost:3001)
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8001/api';
      const username = 'admin';
      const password = process.env.NEXT_PUBLIC_VIP_ADMIN_PASSWORD || 'dreamventz2024';
      
      const response = await axios.patch(
        `${backendUrl}/vip/leads/${leadId}`,
        { status: newStatus },
        {
          headers: {
            'Authorization': `Basic ${btoa(`${username}:${password}`)}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.success) {
        setLeads(leads.map(lead =>
          lead._id === leadId ? { ...lead, status: newStatus } : lead
        ));
        toast.success('Status updated successfully');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      if (error.response?.status === 401) {
        toast.error('Authentication failed');
      } else {
        toast.error('Failed to update status');
      }
    }
  };

  const exportToCSV = () => {
    const headers = ['Name', 'WhatsApp', 'Event Type', 'Perks', 'Payment Status', 'Voucher Code', 'Status', 'Created At'];
    const csvData = leads.map(lead => [
      lead.name,
      lead.whatsapp,
      lead.event_type,
      lead.selected_perks.join('; '),
      lead.payment_status ? 'Paid' : 'Pending',
      lead.voucher_code || 'N/A',
      lead.status,
      new Date(lead.created_at).toLocaleDateString()
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vip-leads-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('CSV exported successfully');
  };

  const filteredLeads = leads.filter(lead => {
    const matchesStatus = filterStatus === 'All' || lead.status === filterStatus;
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.whatsapp.includes(searchTerm) ||
      (lead.voucher_code && lead.voucher_code.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'New': return 'bg-blue-100 text-blue-800';
      case 'Contacted': return 'bg-yellow-100 text-yellow-800';
      case 'Converted': return 'bg-green-100 text-green-800';
      case 'Inactive': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading VIP Pass data...</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <FiAward className="text-yellow-500" />
            VIP Pass Management
          </h2>
          <p className="text-gray-600 mt-1">Manage exclusive VIP pass holders and leads</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchLeads}
            className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            <FiRefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <FiDownload className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Leads</p>
              <p className="text-3xl font-bold">{stats.total}</p>
            </div>
            <FiUsers className="w-10 h-10 opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Paid</p>
              <p className="text-3xl font-bold">{stats.paid}</p>
            </div>
            <FiCheckCircle className="w-10 h-10 opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-lg shadow-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">New</p>
              <p className="text-3xl font-bold">{stats.new}</p>
            </div>
            <FiClock className="w-10 h-10 opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Contacted</p>
              <p className="text-3xl font-bold">{stats.contacted}</p>
            </div>
            <FiPhone className="w-10 h-10 opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-lg shadow-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Converted</p>
              <p className="text-3xl font-bold">{stats.converted}</p>
            </div>
            <FiAward className="w-10 h-10 opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg shadow-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Revenue</p>
              <p className="text-2xl font-bold">₹{stats.totalRevenue.toLocaleString()}</p>
            </div>
            <FiDollarSign className="w-10 h-10 opacity-80" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <FiFilter className="text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filter:</span>
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
          >
            <option value="All">All Status</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Converted">Converted</option>
            <option value="Inactive">Inactive</option>
          </select>

          <div className="flex-1 max-w-md">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, phone, or voucher code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
              />
            </div>
          </div>

          <div className="text-sm text-gray-600">
            Showing {filteredLeads.length} of {leads.length} leads
          </div>
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Event Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Selected Perks
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Payment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Voucher Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredLeads.map((lead) => (
                <tr key={lead._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{lead.name}</div>
                      <div className="text-sm text-gray-500 flex items-center gap-1">
                        <FiPhone className="w-3 h-3" />
                        +91 {lead.whatsapp}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">{lead.event_type}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {lead.selected_perks.map((perk, idx) => (
                        <div key={idx} className="text-xs bg-gray-100 px-2 py-1 rounded mb-1">
                          {perk}
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {lead.payment_status ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        <FiCheckCircle className="w-3 h-3" />
                        Paid ₹399
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                        <FiXCircle className="w-3 h-3" />
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {lead.voucher_code ? (
                      <span className="text-sm font-mono font-bold text-yellow-600">
                        {lead.voucher_code}
                      </span>
                    ) : (
                      <span className="text-sm text-gray-400">N/A</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={lead.status}
                      onChange={(e) => handleStatusUpdate(lead._id, e.target.value)}
                      className={`text-xs font-semibold rounded-full px-3 py-1 ${getStatusColor(lead.status)} border-0 cursor-pointer`}
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Converted">Converted</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(lead.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => {
                        setSelectedLead(lead);
                        setShowDetailModal(true);
                      }}
                      className="text-yellow-600 hover:text-yellow-900 flex items-center gap-1"
                    >
                      <FiEye className="w-4 h-4" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredLeads.length === 0 && (
          <div className="text-center py-12">
            <FiUsers className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No VIP leads found</p>
            <p className="text-gray-400 text-sm">Leads will appear here once customers purchase VIP passes</p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {showDetailModal && selectedLead && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowDetailModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">VIP Pass Details</h3>
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <FiXCircle className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Name</label>
                      <p className="text-lg font-semibold text-gray-900">{selectedLead.name}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">WhatsApp</label>
                      <p className="text-lg font-semibold text-gray-900">+91 {selectedLead.whatsapp}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Event Type</label>
                      <p className="text-lg font-semibold text-gray-900">{selectedLead.event_type}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">UTM Source</label>
                      <p className="text-lg font-semibold text-gray-900">{selectedLead.utm_source}</p>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-500">Selected Perks</label>
                    <div className="mt-2 space-y-2">
                      {selectedLead.selected_perks.map((perk, idx) => (
                        <div key={idx} className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                          <p className="text-sm font-medium text-gray-900">{perk}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Payment Status</label>
                      <p className={`text-lg font-semibold ${selectedLead.payment_status ? 'text-green-600' : 'text-red-600'}`}>
                        {selectedLead.payment_status ? 'Paid ₹399' : 'Pending'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Payment ID</label>
                      <p className="text-sm font-mono text-gray-900">{selectedLead.payment_id || 'N/A'}</p>
                    </div>
                  </div>

                  {selectedLead.voucher_code && (
                    <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-2 border-yellow-300 rounded-lg p-4">
                      <label className="text-sm font-medium text-gray-700">Voucher Code</label>
                      <p className="text-2xl font-bold text-yellow-700 font-mono">{selectedLead.voucher_code}</p>
                      {selectedLead.expiry_date && (
                        <p className="text-sm text-gray-600 mt-2">
                          Valid until: {new Date(selectedLead.expiry_date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Status</label>
                      <p className="text-lg font-semibold text-gray-900">{selectedLead.status}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Created At</label>
                      <p className="text-lg font-semibold text-gray-900">
                        {new Date(selectedLead.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminVIPPassManagement;
