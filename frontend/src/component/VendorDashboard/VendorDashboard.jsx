import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { 
  FaEdit, FaSave, FaUpload, FaPlus, FaTrash, FaInfoCircle, 
  FaMapMarkerAlt, FaPhone, FaEnvelope, FaGlobe, FaClock,
  FaFacebook, FaInstagram, FaTwitter, FaLinkedin, FaSignOutAlt,
  FaUser, FaChartBar, FaCalendar, FaStar
} from 'react-icons/fa';
import VendorAvailabilityCalendarFixed from './VendorAvailabilityCalendarFixed.jsx';
import VendorPaymentHistory from './VendorPaymentHistory.jsx';

function getToken() {
  const userString = localStorage.getItem('user');
  if (userString) {
    try {
      const userObj = JSON.parse(userString);
      if (userObj.token) return userObj.token;
    } catch (e) {}
  }
  return null;
}

const VendorDashboard = () => {
  const [vendor, setVendor] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({});
  const [newImages, setNewImages] = useState([]);
  const navigate = useNavigate();
  const loggedInUser = useSelector(state => state.auth.loggedInUser);

  useEffect(() => {
    fetchVendorProfile();
  }, []);

  const fetchVendorProfile = async () => {
    try {
      const token = getToken();
      if (!token) {
        toast.error('Please login to access your dashboard');
        navigate('/vendor/login');
        return;
      }

      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/dashboard/vendor/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setVendor(response.data.vendor);
        setFormData(response.data.vendor);
      }
    } catch (error) {
      console.error('Error fetching vendor profile:', error);
      if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.');
        navigate('/vendor/login');
      } else {
        toast.error('Failed to load profile');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNestedChange = (parent, field, value) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...(prev[parent] || {}),
        [field]: value
      }
    }));
  };

  const handleArrayChange = (field, index, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayItem = (field) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...(prev[field] || []), '']
    }));
  };

  const removeArrayItem = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    imageFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImages(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index, isNew = false) => {
    if (isNew) {
      setNewImages(prev => prev.filter((_, i) => i !== index));
    } else {
      setFormData(prev => ({
        ...prev,
        photos: prev.photos.filter((_, i) => i !== index)
      }));
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const token = getToken();
      
      // Ensure nested objects are properly initialized
      const updatedData = {
        ...formData,
        photos: [...(formData.photos || []), ...newImages],
        contact: {
          phone: formData.contact?.phone || formData.phone || '',
          email: formData.contact?.email || formData.email || '',
          website: formData.contact?.website || ''
        },
        socialMedia: {
          facebook: formData.socialMedia?.facebook || '',
          instagram: formData.socialMedia?.instagram || '',
          twitter: formData.socialMedia?.twitter || '',
          linkedin: formData.socialMedia?.linkedin || ''
        }
      };

      const response = await axios.put(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/dashboard/vendor/profile`,
        updatedData,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        toast.success('Portfolio updated successfully!');
        setVendor(response.data.vendor);
        setFormData(response.data.vendor);
        setNewImages([]);
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Error updating portfolio:', error);
      toast.error('Failed to update portfolio');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('vendorToken');
    toast.success('Logged out successfully');
    navigate('/vendor/login');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">No vendor profile found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Vendor Dashboard</h1>
              <p className="text-gray-600">Welcome back, {vendor.businessName || vendor.name}</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm text-gray-500">Account Status</div>
                <div className={`text-lg font-semibold ${
                  vendor.status === 'approved' ? 'text-green-600' : 
                  vendor.status === 'pending' ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {vendor.status}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
              >
                <FaSignOutAlt />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FaUser className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                <p className="text-2xl font-semibold text-gray-900">0</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <FaStar className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Rating</p>
                <p className="text-2xl font-semibold text-gray-900">{vendor.rating || '0.0'}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <FaChartBar className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Revenue</p>
                <p className="text-2xl font-semibold text-gray-900">₹0</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <FaCalendar className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">This Month</p>
                <p className="text-2xl font-semibold text-gray-900">0</p>
              </div>
            </div>
          </div>
        </div>

        {/* Portfolio Section */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">Portfolio Management</h2>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                >
                  <FaEdit />
                  Edit Portfolio
                </button>
              ) : (
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setFormData(vendor);
                      setNewImages([]);
                    }}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
                  >
                    <FaSave />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Information */}
              <div className="lg:col-span-2 space-y-6">
                {/* Basic Information */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
                      {isEditing ? (
                        <input
                          type="text"
                          name="businessName"
                          value={formData.businessName || ''}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border rounded-md"
                        />
                      ) : (
                        <p className="text-gray-900">{vendor.businessName}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Business Type</label>
                      {isEditing ? (
                        <select
                          name="businessType"
                          value={formData.businessType || ''}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border rounded-md"
                        >
                          <option value="photography">Photography</option>
                          <option value="cinematography">Cinematography</option>
                          <option value="catering">Catering</option>
                          <option value="decoration">Decoration</option>
                          <option value="music">Music & Entertainment</option>
                          <option value="makeup">Makeup & Beauty</option>
                          <option value="transportation">Transportation</option>
                          <option value="jewelry">Jewelry</option>
                          <option value="clothing">Clothing & Attire</option>
                          <option value="planning">Event Planning</option>
                          <option value="other">Other</option>
                        </select>
                      ) : (
                        <p className="text-gray-900">{vendor.businessType}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                      {isEditing ? (
                        <input
                          type="text"
                          name="location"
                          value={formData.location || ''}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border rounded-md"
                        />
                      ) : (
                        <p className="text-gray-900">{vendor.location}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      {isEditing ? (
                        <textarea
                          name="description"
                          value={formData.description || ''}
                          onChange={handleChange}
                          rows={3}
                          className="w-full px-3 py-2 border rounded-md"
                        />
                      ) : (
                        <p className="text-gray-900">{vendor.description}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Services */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Services</h3>
                  {isEditing ? (
                    <div>
                      {(formData.services || []).map((service, index) => (
                        <div key={index} className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={service}
                            onChange={(e) => handleArrayChange('services', index, e.target.value)}
                            className="flex-1 px-3 py-2 border rounded-md"
                            placeholder="Service name"
                          />
                          <button
                            onClick={() => removeArrayItem('services', index)}
                            className="bg-red-500 text-white px-3 py-2 rounded-md"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => addArrayItem('services')}
                        className="bg-blue-500 text-white px-4 py-2 rounded-md flex items-center gap-2"
                      >
                        <FaPlus />
                        Add Service
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {(vendor.services || []).map((service, index) => (
                        <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                          {service}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Tags */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Tags</h3>
                  {isEditing ? (
                    <div>
                      {(formData.tags || []).map((tag, index) => (
                        <div key={index} className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={tag}
                            onChange={(e) => handleArrayChange('tags', index, e.target.value)}
                            className="flex-1 px-3 py-2 border rounded-md"
                            placeholder="Tag (e.g., Wedding, Corporate)"
                          />
                          <button
                            onClick={() => removeArrayItem('tags', index)}
                            className="bg-red-500 text-white px-3 py-2 rounded-md"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => addArrayItem('tags')}
                        className="bg-blue-500 text-white px-4 py-2 rounded-md flex items-center gap-2"
                      >
                        <FaPlus />
                        Add Tag
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {(vendor.tags || []).map((tag, index) => (
                        <span key={index} className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Pricing */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Pricing</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Package Name</label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.pricing?.package || ''}
                          onChange={(e) => handleNestedChange('pricing', 'package', e.target.value)}
                          className="w-full px-3 py-2 border rounded-md"
                        />
                      ) : (
                        <p className="text-gray-900">{vendor.pricing?.package}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.pricing?.price || ''}
                          onChange={(e) => handleNestedChange('pricing', 'price', e.target.value)}
                          className="w-full px-3 py-2 border rounded-md"
                        />
                      ) : (
                        <p className="text-gray-900">₹{vendor.pricing?.price}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Contact Information */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
                  {isEditing ? (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          <FaPhone className="inline text-blue-500 mr-2" />
                          Phone
                        </label>
                        <input
                          type="tel"
                          value={formData.contact?.phone || formData.phone || ''}
                          onChange={(e) => handleNestedChange('contact', 'phone', e.target.value)}
                          className="w-full px-3 py-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          <FaEnvelope className="inline text-blue-500 mr-2" />
                          Email
                        </label>
                        <input
                          type="email"
                          value={formData.contact?.email || formData.email || ''}
                          onChange={(e) => handleNestedChange('contact', 'email', e.target.value)}
                          className="w-full px-3 py-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          <FaGlobe className="inline text-blue-500 mr-2" />
                          Website
                        </label>
                        <input
                          type="url"
                          value={formData.contact?.website || ''}
                          onChange={(e) => handleNestedChange('contact', 'website', e.target.value)}
                          className="w-full px-3 py-2 border rounded-md"
                          placeholder="https://yourwebsite.com"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <FaPhone className="text-blue-500" />
                        <span>{vendor.contact?.phone || vendor.phone}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <FaEnvelope className="text-blue-500" />
                        <span>{vendor.contact?.email || vendor.email}</span>
                      </div>
                      {vendor.contact?.website && (
                        <div className="flex items-center gap-3">
                          <FaGlobe className="text-blue-500" />
                          <span>{vendor.contact.website}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Social Media */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Social Media</h3>
                  {isEditing ? (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          <FaFacebook className="inline text-blue-600 mr-2" />
                          Facebook
                        </label>
                        <input
                          type="url"
                          value={formData.socialMedia?.facebook || ''}
                          onChange={(e) => handleNestedChange('socialMedia', 'facebook', e.target.value)}
                          className="w-full px-3 py-2 border rounded-md"
                          placeholder="Facebook profile URL"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          <FaInstagram className="inline text-pink-600 mr-2" />
                          Instagram
                        </label>
                        <input
                          type="url"
                          value={formData.socialMedia?.instagram || ''}
                          onChange={(e) => handleNestedChange('socialMedia', 'instagram', e.target.value)}
                          className="w-full px-3 py-2 border rounded-md"
                          placeholder="Instagram profile URL"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          <FaTwitter className="inline text-blue-400 mr-2" />
                          Twitter
                        </label>
                        <input
                          type="url"
                          value={formData.socialMedia?.twitter || ''}
                          onChange={(e) => handleNestedChange('socialMedia', 'twitter', e.target.value)}
                          className="w-full px-3 py-2 border rounded-md"
                          placeholder="Twitter profile URL"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          <FaLinkedin className="inline text-blue-700 mr-2" />
                          LinkedIn
                        </label>
                        <input
                          type="url"
                          value={formData.socialMedia?.linkedin || ''}
                          onChange={(e) => handleNestedChange('socialMedia', 'linkedin', e.target.value)}
                          className="w-full px-3 py-2 border rounded-md"
                          placeholder="LinkedIn profile URL"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {vendor.socialMedia?.facebook && (
                        <div className="flex items-center gap-3">
                          <FaFacebook className="text-blue-600" />
                          <a href={vendor.socialMedia.facebook} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            Facebook
                          </a>
                        </div>
                      )}
                      {vendor.socialMedia?.instagram && (
                        <div className="flex items-center gap-3">
                          <FaInstagram className="text-pink-600" />
                          <a href={vendor.socialMedia.instagram} target="_blank" rel="noopener noreferrer" className="text-pink-600 hover:underline">
                            Instagram
                          </a>
                        </div>
                      )}
                      {vendor.socialMedia?.twitter && (
                        <div className="flex items-center gap-3">
                          <FaTwitter className="text-blue-400" />
                          <a href={vendor.socialMedia.twitter} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                            Twitter
                          </a>
                        </div>
                      )}
                      {vendor.socialMedia?.linkedin && (
                        <div className="flex items-center gap-3">
                          <FaLinkedin className="text-blue-700" />
                          <a href={vendor.socialMedia.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">
                            LinkedIn
                          </a>
                        </div>
                      )}
                      {!vendor.socialMedia?.facebook && !vendor.socialMedia?.instagram && !vendor.socialMedia?.twitter && !vendor.socialMedia?.linkedin && (
                        <p className="text-gray-500 text-sm">No social media links added</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Photos */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Portfolio Photos</h3>
                  {isEditing && (
                    <div className="mb-4">
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="w-full"
                      />
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    {(formData.photos || []).map((photo, index) => (
                      <div key={index} className="relative">
                        <img
                          src={photo}
                          alt={`Portfolio ${index + 1}`}
                          className="w-full h-24 object-cover rounded"
                        />
                        {isEditing && (
                          <button
                            onClick={() => removeImage(index)}
                            className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full text-xs"
                          >
                            <FaTrash />
                          </button>
                        )}
                      </div>
                    ))}
                    {newImages.map((photo, index) => (
                      <div key={`new-${index}`} className="relative">
                        <img
                          src={photo}
                          alt={`New ${index + 1}`}
                          className="w-full h-24 object-cover rounded"
                        />
                        {isEditing && (
                          <button
                            onClick={() => removeImage(index, true)}
                            className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full text-xs"
                          >
                            <FaTrash />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Availability Calendar Section */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mt-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Availability Calendar</h2>
            <p className="text-sm text-gray-600 mt-1">Manage your availability for bookings</p>
          </div>
          <div className="p-6">
            <VendorAvailabilityCalendarFixed 
              vendorId={vendor._id || vendor.id} 
              mode="edit"
            />
          </div>
        </div>

        {/* Payment History Section */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mt-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Payment History</h2>
            <p className="text-sm text-gray-600 mt-1">View your payment records and earnings</p>
          </div>
          <div className="p-6">
            <VendorPaymentHistory vendorId={vendor._id || vendor.id} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorDashboard; 