import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { 
  FaUpload, FaPlus, FaTrash, FaEdit, FaSave, FaTimes,
  FaMapMarkerAlt, FaPhone, FaEnvelope, FaGlobe, FaCamera,
  FaFacebook, FaInstagram, FaTwitter, FaLinkedin, FaClock,
  FaComments, FaUser, FaBox, FaRupeeSign, FaCheck, FaBuilding
} from 'react-icons/fa';
import ImageWithFallback from '../common/ImageWithFallback';
import { useChat } from '../../context/ChatContext';
import { format } from 'date-fns';

const VenueProfile = () => {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    address: '',
    city: '',
    type: '',
    description: '',
    CoverImage: '',
    photos: [],
    capacity: '',
    additionalEmails: [],
    additionalPhones: [],
    packages: [],
    pricing: { basePrice: '', perPerson: '', packages: [] },
    contact: { phone: '', email: '', website: '' },
    amenities: [],
    businessHours: {},
    socialMedia: { facebook: '', instagram: '', twitter: '', linkedin: '' }
  });

  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeSection, setActiveSection] = useState('profile');
  const [newPackage, setNewPackage] = useState({ name: '', price: '', description: '', features: [] });
  const [newFeature, setNewFeature] = useState('');
  const [newAmenity, setNewAmenity] = useState('');

  const { conversations, unreadCount, fetchConversations, markAsRead } = useChat();
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingMessages, setLoadingMessages] = useState(false);

  useEffect(() => {
    fetchProfile();
    fetchConversations();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/dashboard/venue/profile`,
        { withCredentials: true }
      );
      if (response.data.success) {
        const venueData = response.data.venue || response.data;
        setProfile(prev => ({
          ...prev, ...venueData,
          additionalEmails: venueData.additionalEmails || [],
          additionalPhones: venueData.additionalPhones || [],
          packages: venueData.packages || venueData.pricing?.packages || [],
          amenities: venueData.amenities || []
        }));
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleNestedChange = (parent, field, value) => {
    setProfile(prev => ({ ...prev, [parent]: { ...prev[parent], [field]: value } }));
  };

  // Email management
  const addEmail = () => setProfile(prev => ({ ...prev, additionalEmails: [...(prev.additionalEmails || []), ''] }));
  const updateEmail = (index, value) => setProfile(prev => ({
    ...prev, additionalEmails: prev.additionalEmails.map((email, i) => i === index ? value : email)
  }));
  const removeEmail = (index) => setProfile(prev => ({
    ...prev, additionalEmails: prev.additionalEmails.filter((_, i) => i !== index)
  }));

  // Phone management
  const addPhone = () => setProfile(prev => ({ ...prev, additionalPhones: [...(prev.additionalPhones || []), ''] }));
  const updatePhone = (index, value) => setProfile(prev => ({
    ...prev, additionalPhones: prev.additionalPhones.map((phone, i) => i === index ? value : phone)
  }));
  const removePhone = (index) => setProfile(prev => ({
    ...prev, additionalPhones: prev.additionalPhones.filter((_, i) => i !== index)
  }));

  // Package management
  const addPackage = () => {
    if (!newPackage.name || !newPackage.price) {
      toast.error('Package name and price are required');
      return;
    }
    setProfile(prev => ({ ...prev, packages: [...(prev.packages || []), { ...newPackage, id: Date.now() }] }));
    setNewPackage({ name: '', price: '', description: '', features: [] });
    toast.success('Package added!');
  };
  const removePackage = (index) => setProfile(prev => ({ ...prev, packages: prev.packages.filter((_, i) => i !== index) }));
  const addFeatureToNewPackage = () => {
    if (!newFeature.trim()) return;
    setNewPackage(prev => ({ ...prev, features: [...prev.features, newFeature.trim()] }));
    setNewFeature('');
  };
  const removeFeatureFromNewPackage = (index) => setNewPackage(prev => ({
    ...prev, features: prev.features.filter((_, i) => i !== index)
  }));

  // Amenity management
  const addAmenity = () => {
    if (!newAmenity.trim()) return;
    setProfile(prev => ({ ...prev, amenities: [...(prev.amenities || []), newAmenity.trim()] }));
    setNewAmenity('');
  };
  const removeAmenity = (index) => setProfile(prev => ({ ...prev, amenities: prev.amenities.filter((_, i) => i !== index) }));

  const handleImageUpload = async (e, type = 'cover') => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach(file => formData.append('images', file));
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/images`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' }, withCredentials: true }
      );
      if (type === 'cover') {
        setProfile(prev => ({ ...prev, CoverImage: response.data.urls[0] }));
      } else {
        setProfile(prev => ({ ...prev, photos: [...(prev.photos || []), ...response.data.urls] }));
      }
      toast.success('Images uploaded successfully!');
    } catch (error) {
      console.error('Error uploading images:', error);
      toast.error('Failed to upload images');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index, type = 'photos') => {
    if (type === 'cover') setProfile(prev => ({ ...prev, CoverImage: '' }));
    else setProfile(prev => ({ ...prev, photos: prev.photos.filter((_, i) => i !== index) }));
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/dashboard/venue/profile`, profile, { withCredentials: true });
      toast.success('Profile updated successfully!');
      setEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  // Chat functions
  const loadMessages = async (conversationId) => {
    try {
      setLoadingMessages(true);
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/messages/${conversationId}`, { withCredentials: true });
      if (response.data.success) {
        setMessages(response.data.messages);
        markAsRead(conversationId);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
      toast.error('Failed to load messages');
    } finally {
      setLoadingMessages(false);
    }
  };

  const selectConversation = (conv) => {
    setSelectedConversation(conv);
    loadMessages(conv._id);
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/send`,
        { conversationId: selectedConversation._id, content: newMessage.trim() },
        { withCredentials: true }
      );
      if (response.data.success) {
        setMessages(prev => [...prev, response.data.message]);
        setNewMessage('');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to send message');
    }
  };

  if (loading && !profile.name) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        <button onClick={() => setActiveSection('profile')}
          className={`px-6 py-3 font-medium ${activeSection === 'profile' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
          <FaBuilding className="inline mr-2" />Profile
        </button>
        <button onClick={() => setActiveSection('packages')}
          className={`px-6 py-3 font-medium ${activeSection === 'packages' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
          <FaBox className="inline mr-2" />Packages
        </button>
        <button onClick={() => setActiveSection('chat')}
          className={`px-6 py-3 font-medium relative ${activeSection === 'chat' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
          <FaComments className="inline mr-2" />Client Messages
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{unreadCount}</span>
          )}
        </button>
      </div>

      {/* Profile Section */}
      {activeSection === 'profile' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-800">Venue Profile</h1>
            <div className="flex gap-2">
              {editing ? (
                <>
                  <button onClick={handleSave} disabled={loading}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center">
                    {loading ? <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div> : <FaSave className="mr-2" />}Save
                  </button>
                  <button onClick={() => setEditing(false)} className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 flex items-center">
                    <FaTimes className="mr-2" />Cancel
                  </button>
                </>
              ) : (
                <button onClick={() => setEditing(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center">
                  <FaEdit className="mr-2" />Edit Profile
                </button>
              )}
            </div>
          </div>

          {/* Basic Information */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Venue Name</label>
                <input type="text" name="name" value={profile.name || ''} onChange={handleChange} disabled={!editing}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Venue Type</label>
                <input type="text" name="type" value={profile.type || ''} onChange={handleChange} disabled={!editing}
                  placeholder="e.g., Banquet Hall, Garden, Hotel"
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                <input type="text" name="city" value={profile.city || ''} onChange={handleChange} disabled={!editing}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Capacity (Guests)</label>
                <input type="number" name="capacity" value={profile.capacity || ''} onChange={handleChange} disabled={!editing}
                  placeholder="Maximum number of guests"
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Address</label>
                <input type="text" name="address" value={profile.address || ''} onChange={handleChange} disabled={!editing}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea name="description" value={profile.description || ''} onChange={handleChange} disabled={!editing} rows={4}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50" />
              </div>
            </div>
          </div>

          {/* Email Addresses */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4"><FaEnvelope className="inline mr-2" />Email Addresses</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Primary Email</label>
                <input type="email" name="email" value={profile.email || ''} onChange={handleChange} disabled={!editing}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Additional Emails (Optional)</label>
                {(profile.additionalEmails || []).map((email, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input type="email" value={email} onChange={(e) => updateEmail(index, e.target.value)} disabled={!editing}
                      placeholder="additional@email.com" className="flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50" />
                    {editing && (
                      <button onClick={() => removeEmail(index)} className="bg-red-500 text-white px-3 py-2 rounded-md hover:bg-red-600"><FaTrash /></button>
                    )}
                  </div>
                ))}
                {editing && (
                  <button onClick={addEmail} className="text-blue-600 hover:text-blue-700 flex items-center text-sm">
                    <FaPlus className="mr-1" /> Add Another Email
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Phone Numbers */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4"><FaPhone className="inline mr-2" />Phone Numbers</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Primary Phone</label>
                <input type="tel" name="phone" value={profile.phone || ''} onChange={handleChange} disabled={!editing}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Additional Phone Numbers (Optional)</label>
                {(profile.additionalPhones || []).map((phone, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input type="tel" value={phone} onChange={(e) => updatePhone(index, e.target.value)} disabled={!editing}
                      placeholder="+91 9876543210" className="flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50" />
                    {editing && (
                      <button onClick={() => removePhone(index)} className="bg-red-500 text-white px-3 py-2 rounded-md hover:bg-red-600"><FaTrash /></button>
                    )}
                  </div>
                ))}
                {editing && (
                  <button onClick={addPhone} className="text-blue-600 hover:text-blue-700 flex items-center text-sm">>
                    <FaPlus className="mr-1" /> Add Another Phone
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Website & Social Media */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Website & Social Media</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2"><FaGlobe className="inline mr-2" />Website</label>
                <input type="url" value={profile.contact?.website || ''} onChange={(e) => handleNestedChange('contact', 'website', e.target.value)} disabled={!editing}
                  placeholder="https://yourwebsite.com" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2"><FaFacebook className="inline mr-2 text-blue-600" />Facebook</label>
                <input type="url" value={profile.socialMedia?.facebook || ''} onChange={(e) => handleNestedChange('socialMedia', 'facebook', e.target.value)} disabled={!editing}
                  placeholder="https://facebook.com/yourpage" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2"><FaInstagram className="inline mr-2 text-blue-600" />Instagram</label>
                <input type="url" value={profile.socialMedia?.instagram || ''} onChange={(e) => handleNestedChange('socialMedia', 'instagram', e.target.value)} disabled={!editing}
                  placeholder="https://instagram.com/yourprofile" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2"><FaTwitter className="inline mr-2 text-blue-400" />Twitter</label>
                <input type="url" value={profile.socialMedia?.twitter || ''} onChange={(e) => handleNestedChange('socialMedia', 'twitter', e.target.value)} disabled={!editing}
                  placeholder="https://twitter.com/yourprofile" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2"><FaLinkedin className="inline mr-2 text-blue-700" />LinkedIn</label>
                <input type="url" value={profile.socialMedia?.linkedin || ''} onChange={(e) => handleNestedChange('socialMedia', 'linkedin', e.target.value)} disabled={!editing}
                  placeholder="https://linkedin.com/company/yourcompany" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50" />
              </div>
            </div>
          </div>

          {/* Amenities */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Amenities</h3>
            <div className="flex flex-wrap gap-2 mb-4">
              {(profile.amenities || []).map((amenity, index) => (
                <div key={index} className="flex items-center bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                  <span>{amenity}</span>
                  {editing && (
                    <button onClick={() => removeAmenity(index)} className="ml-2 text-blue-600 hover:text-blue-800"><FaTimes /></button>
                  )}
                </div>
              ))}
            </div>
            {editing && (
              <div className="flex gap-2">
                <input type="text" value={newAmenity} onChange={(e) => setNewAmenity(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addAmenity()}
                  placeholder="e.g., Parking, AC, DJ, Catering"
                  className="flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-pink-300" />
                <button onClick={addAmenity} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"><FaPlus /></button>
              </div>
            )}
          </div>

          {/* Images */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Images</h3>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Cover Image</label>
              <div className="relative">
                {profile.CoverImage ? (
                  <div className="relative">
                    <ImageWithFallback src={profile.CoverImage} alt="Cover" className="w-full h-48 object-cover rounded-lg"
                      fallbackSrc="https://via.placeholder.com/400x300?text=Cover+Image" loading="lazy" />
                    {editing && (
                      <button onClick={() => removeImage(0, 'cover')} className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"><FaTrash /></button>
                    )}
                  </div>
                ) : (
                  <div className="w-full h-48 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                    <div className="text-center"><FaCamera className="text-gray-400 text-3xl mx-auto mb-2" /><p className="text-gray-500">No cover image</p></div>
                  </div>
                )}
                {editing && (
                  <label className="absolute bottom-2 right-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 cursor-pointer">>
                    <FaUpload className="inline mr-2" />Upload Cover
                    <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'cover')} className="hidden" />
                  </label>
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Gallery Images</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {(profile.photos || []).map((photo, index) => (
                  <div key={index} className="relative">
                    <ImageWithFallback src={photo} alt={`Gallery ${index + 1}`} className="w-full h-32 object-cover rounded-lg"
                      fallbackSrc="https://via.placeholder.com/400x300?text=Image" loading="lazy" />
                    {editing && (
                      <button onClick={() => removeImage(index)} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"><FaTrash className="text-xs" /></button>
                    )}
                  </div>
                ))}
                {editing && (
                  <label className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-blue-300">
                    <div className="text-center"><FaUpload className="text-gray-400 text-2xl mx-auto mb-1" /><p className="text-gray-500 text-sm">Add Photo</p>
                      <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                    </div>
                  </label>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Packages Section */}
      {activeSection === 'packages' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-800">Venue Packages</h1>
          </div>

          {/* Base Pricing */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Base Pricing</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Base Price (₹)</label>
                <input type="text" value={profile.pricing?.basePrice || ''} onChange={(e) => handleNestedChange('pricing', 'basePrice', e.target.value)}
                  placeholder="e.g., 50,000" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Per Person Price (₹)</label>
                <input type="text" value={profile.pricing?.perPerson || ''} onChange={(e) => handleNestedChange('pricing', 'perPerson', e.target.value)}
                  placeholder="e.g., 1,200" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(profile.packages || []).map((pkg, index) => (
              <div key={pkg.id || index} className="bg-white rounded-xl shadow-md p-6 border-2 border-gray-100 hover:border-blue-200 transition-colors">>
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-xl font-semibold text-gray-800">{pkg.name}</h3>
                  <button onClick={() => removePackage(index)} className="text-red-500 hover:text-red-600"><FaTrash /></button>
                </div>
                <div className="text-2xl font-bold text-blue-600 mb-3"><FaRupeeSign className="inline" />{pkg.price}</div>
                <p className="text-gray-600 mb-4">{pkg.description}</p>
                {pkg.features && pkg.features.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium text-gray-700">Includes:</h4>
                    <ul className="space-y-1">
                      {pkg.features.map((feature, fIndex) => (
                        <li key={fIndex} className="flex items-center text-sm text-gray-600"><FaCheck className="text-green-500 mr-2" />{feature}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Add New Package</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Package Name *</label>
                <input type="text" value={newPackage.name} onChange={(e) => setNewPackage(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Silver Package, Gold Package" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Price *</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-500">₹</span>
                  <input type="text" value={newPackage.price} onChange={(e) => setNewPackage(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="1,50,000" className="w-full pl-8 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300" />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea value={newPackage.description} onChange={(e) => setNewPackage(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe what this package includes..." rows={3} className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300" />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Package Features</label>
              <div className="space-y-2 mb-2">
                {newPackage.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 bg-gray-50 p-2 rounded">
                    <FaCheck className="text-green-500" /><span className="flex-1">{feature}</span>
                    <button onClick={() => removeFeatureFromNewPackage(index)} className="text-red-500 hover:text-red-600"><FaTimes /></button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input type="text" value={newFeature} onChange={(e) => setNewFeature(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addFeatureToNewPackage()} placeholder="e.g., Veg & Non-Veg Menu, Decoration, DJ..."
                  className="flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-pink-300" />
                <button onClick={addFeatureToNewPackage} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300"><FaPlus /></button>
              </div>
            </div>

            <button onClick={addPackage} className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium">
              <FaPlus className="inline mr-2" />Add Package
            </button>
          </div>

          <div className="flex justify-end">
            <button onClick={handleSave} disabled={loading} className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 flex items-center font-medium">>
              {loading ? <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-2"></div> : <FaSave className="mr-2" />}Save All Changes
            </button>
          </div>
        </div>
      )}

      {/* Chat Section */}
      {activeSection === 'chat' && (
        <div className="bg-white rounded-xl shadow-md overflow-hidden" style={{ height: 'calc(100vh - 200px)' }}>
          <div className="flex h-full">
            <div className="w-1/3 border-r border-gray-200 overflow-y-auto">
              <div className="p-4 border-b border-gray-200"><h3 className="font-semibold text-gray-800">Client Messages</h3></div>
              {conversations.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  <FaComments className="text-4xl mx-auto mb-2 text-gray-300" /><p>No messages yet</p><p className="text-sm">When clients message you, they'll appear here</p>
                </div>
              ) : (
                conversations.map((conv) => (
                  <div key={conv._id} onClick={() => selectConversation(conv)}
                    className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${selectedConversation?._id === conv._id ? 'bg-blue-50' : ''}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center"><FaUser className="text-blue-600" /></div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-800 truncate">{conv.participants?.user?.name || 'Client'}</h4>
                        <p className="text-sm text-gray-500 truncate">{conv.lastMessage?.content || 'No messages'}</p>
                      </div>
                      {conv.unreadCount > 0 && (
                        <span className="bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{conv.unreadCount}</span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex-1 flex flex-col">
              {selectedConversation ? (
                <>
                  <div className="p-4 border-b border-gray-200 bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center"><FaUser className="text-blue-600" /></div>
                      <div>
                        <h4 className="font-medium text-gray-800">{selectedConversation.participants?.user?.name || 'Client'}</h4>
                        <p className="text-sm text-gray-500">DreamVentz Client</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {loadingMessages ? (
                      <div className="flex justify-center items-center h-full">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                      </div>
                    ) : (
                      messages.map((msg, index) => (
                        <div key={msg._id || index} className={`flex ${msg.sender?.type === 'venue' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${msg.sender?.type === 'venue' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800'}`}>
                            <p>{msg.content}</p>
                            <p className={`text-xs mt-1 ${msg.sender?.type === 'venue' ? 'text-blue-200' : 'text-gray-500'}`}>
                              {msg.createdAt ? format(new Date(msg.createdAt), 'p') : ''}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="p-4 border-t border-gray-200">
                    <div className="flex gap-2">
                      <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()} placeholder="Type a message..."
                        className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300" />
                      <button onClick={sendMessage} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">Send</button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <FaComments className="text-6xl mx-auto mb-4 text-gray-300" /><p className="text-lg">Select a conversation to view messages</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VenueProfile;
