import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  FiEdit, FiCheckCircle, FiXCircle, FiEye, FiStar, FiMail,
  FiPhone, FiMapPin, FiClock, FiAward, FiSettings, FiAlertCircle,
  FiUser, FiDollarSign, FiCalendar, FiImage, FiLock, FiKey, FiGlobe
} from 'react-icons/fi';
import EditVendorModal from './Modals/EditVendorModal';

const VendorManagement = () => {
  const [vendors, setVendors] = useState([]);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);
  const [activeTab, setActiveTab] = useState('vendors');
  const [filters, setFilters] = useState({
    status: 'all',
    category: 'all',
    search: ''
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  // 1. Add state for feedback and status filter
  const [adminFeedback, setAdminFeedback] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // List of known vendor types
  const vendorTypes = [
    'photographer',
    'caterer',
    'decorator',
    'dj',
    'makeup',
    'mehndi'
  ];

  useEffect(() => {
    fetchVendors();
    fetchVenues();
  }, []);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/vendors`, {
        withCredentials: true
      });
      setVendors(response.data.vendors || []);
    } catch (error) {
      console.error('Error fetching vendors:', error);
      toast.error('Failed to fetch vendors');
    } finally {
      setLoading(false);
    }
  };

  const fetchVenues = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/venues`, {
        withCredentials: true
      });
      setVenues(response.data.venues || []);
    } catch (error) {
      console.error('Error fetching venues:', error);
      toast.error('Failed to fetch venues');
    }
  };

  const handleVendorAction = async (vendorId, action) => {
    try {
      const response = await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/vendors/${vendorId}/status`, {
        status: action === 'approve' ? 'approved' :
          action === 'activate' ? 'active' :
            action === 'reject' ? 'rejected' : 'suspended'
      }, {
        withCredentials: true
      });

      if (response.data.success) {
        fetchVendors();
        toast.success(`Vendor ${action}d successfully`);
      }
    } catch (error) {
      console.error('Error performing vendor action:', error);
      toast.error('Failed to perform action');
    }
  };

  const handleVenueAction = async (venueId, action) => {
    try {
      const response = await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/venues/${venueId}/status`, {
        status: action === 'approve' ? 'approved' :
          action === 'activate' ? 'active' :
            action === 'reject' ? 'rejected' : 
              action === 'suspend' ? 'suspended' : 'rejected'
      }, {
        withCredentials: true
      });

      if (response.data.success) {
        fetchVenues();
        toast.success(`Venue ${action}d successfully`);
      }
    } catch (error) {
      console.error('Error performing venue action:', error);
      toast.error('Failed to perform action');
    }
  };

  const handleEditVendor = (vendor) => {
    setSelectedVendor(vendor);
    setShowEditModal(true);
  };

  const handleViewProfile = (vendor) => {
    setSelectedVendor(vendor);
    setShowProfileModal(true);
  };

  const handleManageCredentials = (entity, type) => {
    if (type === 'vendor') {
      setSelectedVendor(entity);
    } else {
      setSelectedVenue(entity);
    }
    setShowCredentialsModal(true);
  };

  // 3. Filter vendors by status
  const filteredVendors = statusFilter === 'all' ? vendors : vendors.filter(v => v.status === statusFilter);

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-2 text-gray-600">Loading vendors...</p>
      </div>
    );
  }

  console.log('VendorManagement: vendors to render', vendors);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Vendor & Venue Management</h2>
        <div className="text-sm text-gray-600">
          Total Vendors: {vendors.length} | Total Venues: {venues.length}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
        <button
          onClick={() => setActiveTab('vendors')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${activeTab === 'vendors'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
            }`}
        >
          Vendors ({vendors.length})
        </button>
        <button
          onClick={() => setActiveTab('venues')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${activeTab === 'venues'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
            }`}
        >
          Venues ({venues.length})
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <input
              type="text"
              placeholder="Search vendors/venues..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={filters.category}
              onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Categories</option>
              <option value="photographer">Photographer</option>
              <option value="caterer">Caterer</option>
              <option value="decorator">Decorator</option>
              <option value="dj">DJ/Band</option>
              <option value="makeup">Makeup Artist</option>
              <option value="mehndi">Mehndi Artist</option>
            </select>
          </div>
        </div>
      </div>

      {/* Vendors Table */}
      {activeTab === 'vendors' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Vendor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rating
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredVendors.map((vendor, idx) => (
                  <tr key={vendor._id || idx} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0">
                          <img
                            className="h-10 w-10 rounded-full object-cover"
                            src={vendor.CoverImage || vendor.profileImage || 'https://via.placeholder.com/40x40?text=V'}
                            alt={typeof vendor.name === 'string' ? vendor.name : 'Vendor'}
                          />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{typeof vendor.name === 'string' ? vendor.name : 'Vendor Name'}</div>
                          <div className="text-sm text-gray-500">{vendor.email}</div>
                          <div className="text-xs text-gray-400">{vendor.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {vendor.businessType || vendor.category || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {vendor.location || vendor.city || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${vendor.status === 'approved' ? 'bg-green-100 text-green-800' :
                          vendor.status === 'active' ? 'bg-blue-100 text-blue-800' :
                            vendor.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              vendor.status === 'suspended' ? 'bg-orange-100 text-orange-800' :
                              vendor.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                'bg-gray-100 text-gray-800'
                        }`}>
                        {vendor.status || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <FiStar className="w-4 h-4 text-yellow-400 mr-1" />
                        {typeof vendor.rating === 'number' ? vendor.rating : (typeof vendor.averageRating === 'number' ? vendor.averageRating : '0.0')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleViewProfile(vendor)}
                          className="text-blue-600 hover:text-blue-900"
                          title="View Profile"
                        >
                          <FiEye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEditVendor(vendor)}
                          className="text-green-600 hover:text-green-900"
                          title="Edit Vendor"
                        >
                          <FiEdit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleManageCredentials(vendor, 'vendor')}
                          className="text-purple-600 hover:text-purple-900"
                          title="Manage Credentials"
                        >
                          <FiKey className="w-4 h-4" />
                        </button>
                        {vendor.status === 'pending' && (
                          <>
                            <button onClick={() => handleVendorActionWithFeedback(vendor._id, 'approve')} className="text-green-600 hover:text-green-900" title="Approve"><FiCheckCircle className="w-4 h-4" /></button>
                            <button onClick={() => handleVendorActionWithFeedback(vendor._id, 'reject')} className="text-red-600 hover:text-red-900" title="Reject"><FiXCircle className="w-4 h-4" /></button>
                            <button onClick={() => handleVendorActionWithFeedback(vendor._id, 'changes_requested')} className="text-yellow-600 hover:text-yellow-900" title="Request Changes"><FiAlertCircle className="w-4 h-4" /></button>
                            <input type="text" value={adminFeedback} onChange={e => setAdminFeedback(e.target.value)} placeholder="Feedback (required for reject/changes)" className="ml-2 px-2 py-1 border rounded text-xs" />
                          </>
                        )}
                        {vendor.status === 'approved' && (
                          <>
                            <button
                              onClick={() => handleVendorAction(vendor._id, 'activate')}
                              className="text-green-600 hover:text-green-900"
                              title="Activate"
                            >
                              <FiCheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleVendorAction(vendor._id, 'suspend')}
                              className="text-orange-600 hover:text-orange-900"
                              title="Suspend"
                            >
                              <FiAlertCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {vendor.status === 'active' && (
                          <button
                            onClick={() => handleVendorAction(vendor._id, 'suspend')}
                            className="text-orange-600 hover:text-orange-900"
                            title="Suspend"
                          >
                            <FiAlertCircle className="w-4 h-4" />
                          </button>
                        )}
                        {(vendor.status === 'suspended' || vendor.status === 'rejected') && (
                          <button
                            onClick={() => handleVendorAction(vendor._id, 'activate')}
                            className="text-green-600 hover:text-green-900"
                            title="Reactivate"
                          >
                            <FiCheckCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Venues Table */}
      {activeTab === 'venues' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Venue
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rating
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {venues.map((venue) => (
                  <tr key={venue._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0">
                          <img
                            className="h-10 w-10 rounded-full object-cover"
                            src={venue.CoverImage || 'https://via.placeholder.com/40x40?text=V'}
                            alt={venue.name}
                          />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{venue.name}</div>
                          <div className="text-sm text-gray-500">{venue.email}</div>
                          <div className="text-xs text-gray-400">{venue.contact?.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {venue.location}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${venue.status === 'approved' ? 'bg-green-100 text-green-800' :
                          venue.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                        }`}>
                        {venue.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <FiStar className="w-4 h-4 text-yellow-400 mr-1" />
                        {venue.averageRating || '0.0'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleManageCredentials(venue, 'venue')}
                          className="text-purple-600 hover:text-purple-900"
                          title="Manage Credentials"
                        >
                          <FiKey className="w-4 h-4" />
                        </button>
                        {venue.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleVenueAction(venue._id, 'approve')}
                              className="text-green-600 hover:text-green-900"
                              title="Approve"
                            >
                              <FiCheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleVenueAction(venue._id, 'reject')}
                              className="text-red-600 hover:text-red-900"
                              title="Reject"
                            >
                              <FiXCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {venue.status === 'approved' && (
                          <>
                            <button
                              onClick={() => handleVenueAction(venue._id, 'activate')}
                              className="text-green-600 hover:text-green-900"
                              title="Activate"
                            >
                              <FiCheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleVenueAction(venue._id, 'suspend')}
                              className="text-orange-600 hover:text-orange-900"
                              title="Suspend"
                            >
                              <FiAlertCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {venue.status === 'active' && (
                          <button
                            onClick={() => handleVenueAction(venue._id, 'suspend')}
                            className="text-orange-600 hover:text-orange-900"
                            title="Suspend"
                          >
                            <FiAlertCircle className="w-4 h-4" />
                          </button>
                        )}
                        {(venue.status === 'suspended' || venue.status === 'rejected') && (
                          <button
                            onClick={() => handleVenueAction(venue._id, 'activate')}
                            className="text-green-600 hover:text-green-900"
                            title="Reactivate"
                          >
                            <FiCheckCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Vendor Modal */}
      {showEditModal && selectedVendor && (
        <EditVendorModal
          vendor={selectedVendor}
          onClose={() => {
            setShowEditModal(false);
            setSelectedVendor(null);
          }}
          onSuccess={() => {
            setShowEditModal(false);
            setSelectedVendor(null);
            fetchVendors();
          }}
        />
      )}

      {/* View Profile Modal */}
      {showProfileModal && selectedVendor && (
        <ViewProfileModal
          vendor={selectedVendor}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {/* Credentials Modal */}
      {showCredentialsModal && (
        <CredentialsModal
          entity={activeTab === 'vendors' ? selectedVendor : selectedVenue}
          type={activeTab === 'vendors' ? 'vendor' : 'venue'}
          onClose={() => setShowCredentialsModal(false)}
          onUpdate={activeTab === 'vendors' ? fetchVendors : fetchVenues}
        />
      )}

      {/* Create Vendor Modal */}
      {showCreateModal && <CreateVendorModal onClose={() => setShowCreateModal(false)} onCreated={fetchVendors} />}
    </div>
  );
};

// Credentials Management Modal Component
const CredentialsModal = ({ entity, type, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    email: entity.email || '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (!formData.email && !formData.password) {
      toast.error('Please provide either email or password');
      return;
    }
    setLoading(true);
    try {
      const endpoint = type === 'vendor'
        ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/vendors/${entity._id}/credentials`
        : `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/venues/${entity._id}/credentials`;
      const updateData = {};
      if (formData.email) updateData.email = formData.email;
      if (formData.password) updateData.password = formData.password;
      await axios.put(endpoint, updateData, { withCredentials: true });
      toast.success(`${type === 'vendor' ? 'Vendor' : 'Venue'} credentials updated successfully`);
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error updating credentials:', error);
      toast.error(error.response?.data?.message || 'Failed to update credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Manage {type === 'vendor' ? 'Vendor' : 'Venue'} Credentials
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <FiXCircle className="w-6 h-6" />
            </button>
          </div>

          <div className="mb-4">
            <p className="text-sm text-gray-600">
              {type === 'vendor' ? 'Vendor' : 'Venue'}: <strong>{entity.name}</strong>
            </p>
          </div>

          <div className="mb-2">
            <span className="text-xs text-gray-400">Vendor ID: {entity._id}</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter new email (optional)"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter new password (optional)"
                  className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? <FiEye className="w-4 h-4 text-gray-400" /> : <FiLock className="w-4 h-4 text-gray-400" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm new password"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div className="flex space-x-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Update Credentials'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 font-bold py-2 px-4 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// EditVendorModal is now imported from ./Modals/EditVendorModal

// View Profile Modal Component
const ViewProfileModal = ({ vendor, onClose }) => (
  <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
    <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium text-gray-900">Vendor Profile</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">X</button>
      </div>
      <div className="space-y-2">
        <div><b>Business Name:</b> {vendor.businessName || vendor.name}</div>
        <div><b>Email:</b> {vendor.email}</div>
        <div><b>Phone:</b> {vendor.phone}</div>
        <div><b>Location:</b> {vendor.location || vendor.city}</div>
        <div><b>Description:</b> {vendor.description}</div>
        <div><b>Unique Selling Points:</b> {vendor.uniqueSellingPoints}</div>
        <div><b>Awards:</b> <ul>{(vendor.awards || []).map((a, i) => (<li key={i}>{a}</li>))}</ul></div>
        <div><b>Certifications:</b> <ul>{(vendor.certifications || []).map((c, i) => (<li key={i}>{c}</li>))}</ul></div>
        <div><b>Testimonials:</b> <ul>{(vendor.testimonials || []).map((t, i) => (<li key={i}><b>{t.name}:</b> {t.text}</li>))}</ul></div>
        <div><b>Pricing Packages:</b> <ul>{(vendor.pricingPackages || []).map((p, i) => (<li key={i}><b>{p.name}:</b> ₹{p.price} - {p.description}</li>))}</ul></div>
        <div><b>Portfolio:</b>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
            {(vendor.portfolio || []).map((item, i) => (
              <div key={i} className="relative">
                {item.type === 'image' ? (
                  <img src={item.url} alt={`Portfolio ${i + 1}`} className="w-full h-20 object-cover rounded" />
                ) : (
                  <iframe src={item.url} title={`Video ${i + 1}`} className="w-full h-20 rounded" allowFullScreen></iframe>
                )}
                <div className="text-xs mt-1">{item.caption}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4 flex gap-2 justify-end">
        <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Close</button>
      </div>
    </div>
  </div>
);

// Create Vendor Modal Component
const CreateVendorModal = ({ onClose, onCreated }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    location: '',
    category: '',
    pricing: { price: '' },
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('pricing.')) {
      setFormData({
        ...formData,
        pricing: { ...formData.pricing, price: value }
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/vendors`, formData, { withCredentials: true });
      toast.success('Vendor created successfully');
      onCreated();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create vendor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">Create Vendor</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">X</button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input name="name" value={formData.name} onChange={handleChange} placeholder="Name" required className="w-full px-3 py-2 border rounded" />
            <input name="email" value={formData.email} onChange={handleChange} placeholder="Email" type="email" required className="w-full px-3 py-2 border rounded" />
            <input name="password" value={formData.password} onChange={handleChange} placeholder="Password" type="password" required className="w-full px-3 py-2 border rounded" />
            <input name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone" required className="w-full px-3 py-2 border rounded" />
            <input name="location" value={formData.location} onChange={handleChange} placeholder="Location" required className="w-full px-3 py-2 border rounded" />
            <input name="category" value={formData.category} onChange={handleChange} placeholder="Category" required className="w-full px-3 py-2 border rounded" />
            <input name="pricing.price" value={formData.pricing.price} onChange={handleChange} placeholder="Price" required className="w-full px-3 py-2 border rounded" />
            <div className="flex space-x-3">
              <button type="submit" disabled={loading} className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50">
                {loading ? 'Creating...' : 'Create Vendor'}
              </button>
              <button type="button" onClick={onClose} className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 font-bold py-2 px-4 rounded-lg transition-colors">Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// 6. Add feedback/comment field and require for reject/changes
const handleVendorActionWithFeedback = async (vendorId, action) => {
  if ((action === 'reject' || action === 'changes_requested') && !adminFeedback.trim()) {
    toast.error('Please provide feedback for this action.');
    return;
  }
  try {
    const response = await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/vendors/${vendorId}/status`, {
      status: action === 'approve' ? 'approved' :
        action === 'activate' ? 'active' :
          action === 'reject' ? 'rejected' :
            action === 'changes_requested' ? 'changes_requested' : 'suspended',
      feedback: adminFeedback
    }, {
      withCredentials: true
    });
    if (response.data.success) {
      fetchVendors();
      toast.success(`Vendor ${action}d successfully`);
      setAdminFeedback('');
    }
  } catch (error) {
    console.error('Error performing vendor action:', error);
    toast.error('Failed to perform action');
  }
};

export default VendorManagement; 