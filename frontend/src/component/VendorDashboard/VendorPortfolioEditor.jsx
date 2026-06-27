import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { 
  FaEdit, FaSave, FaUpload, FaPlus, FaTrash, FaInfoCircle, 
  FaMapMarkerAlt, FaPhone, FaEnvelope, FaGlobe, FaClock,
  FaFacebook, FaInstagram, FaTwitter, FaLinkedin
} from 'react-icons/fa';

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

const VendorPortfolioEditor = () => {
  const [vendor, setVendor] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({});
  const [newImages, setNewImages] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchVendorProfile();
  }, []);

  const fetchVendorProfile = async () => {
    try {
      const token = getToken();
      if (!token) {
        toast.error('Please login to access your portfolio');
        navigate('/vendor/login');
        return;
      }

      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/profile`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        withCredentials: true
      });

      if (response.data.success) {
        setVendor(response.data.vendor);
        setFormData(response.data.vendor);
      }
    } catch (error) {
      console.error('Error fetching vendor profile:', error);
      toast.error('Failed to load profile');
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
        ...prev[parent],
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
      
      const updatedData = {
        ...formData,
        photos: [...(formData.photos || []), ...newImages]
      };

      const response = await axios.put(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/profile`,
        updatedData,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true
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
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-8 text-white">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">{vendor.businessName || vendor.name}</h1>
              <p className="text-blue-100 mt-2">{vendor.businessType}</p>
              <div className="flex items-center mt-2">
                <FaMapMarkerAlt className="mr-2" />
                <span>{vendor.location}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{vendor.status}</div>
              <div className="text-blue-100 text-sm">Account Status</div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Action Buttons */}
          <div className="flex justify-end mb-6">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg flex items-center gap-2"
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
                  className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
                >
                  <FaSave />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </div>

          {/* Portfolio Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Information */}
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Information */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-xl font-semibold mb-4">Basic Information</h3>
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
                <h3 className="text-xl font-semibold mb-4">Services</h3>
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
                      <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">>
                        {service}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Pricing */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-xl font-semibold mb-4">Pricing</h3>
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
                <h3 className="text-xl font-semibold mb-4">Contact Information</h3>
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
              </div>

              {/* Photos */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-xl font-semibold mb-4">Portfolio Photos</h3>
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
    </div>
  );
};

export default VendorPortfolioEditor; 