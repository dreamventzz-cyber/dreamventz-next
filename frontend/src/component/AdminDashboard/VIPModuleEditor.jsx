import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  FiSave, FiRefreshCw, FiEye, FiEdit, FiImage, FiType,
  FiDollarSign, FiGift, FiAlertCircle, FiExternalLink
} from 'react-icons/fi';
import axios from 'axios';

const VIPModuleEditor = () => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  const [pageContent, setPageContent] = useState({
    hero: {
      title: 'VIP Event Pass',
      subtitle: 'Exclusive Access to Premium Event Services',
      description: 'Stop Running Around For Your Event',
      badge: 'EXCLUSIVE VIP ACCESS',
      tagline: 'STRESS-FREE · TRANSPARENT · RELIABLE'
    },
    pricing: {
      regularPrice: 4999,
      vipPrice: 399,
      discount: '92% OFF',
      benefits: '₹45,000+',
      note: '100% Adjustable in Final Bill',
      savingsText: 'Save Up To ₹30,000'
    },
    perks: [
      {
        id: 'blueprint',
        title: 'Free Expert Event Blueprint',
        value: 'Worth ₹10,000',
        description: 'Step-by-step plan so you don\'t miss anything'
      },
      {
        id: 'discount',
        title: 'Get Up To ₹20,000 Instant Discount',
        value: 'Special Discount',
        description: 'No hidden charges. Direct discount on execution'
      },
      {
        id: 'film',
        title: 'Cinematic Highlight Film',
        value: 'Worth ₹15,000',
        description: 'Relive your event like a movie'
      },
      {
        id: 'coordinator',
        title: 'On-Ground Event Coordinator',
        value: 'Worth ₹10,000',
        description: 'On-ground manager so you don\'t run around'
      }
    ],
    trustPoints: [
      {
        title: 'Get ₹45,000+ Worth Benefits',
        description: 'Exclusive perks and services'
      },
      {
        title: 'Instant Voucher Code',
        description: 'Receive your code immediately'
      },
      {
        title: 'Successfully Executed 20+ Events',
        description: 'Trusted by many clients'
      }
    ],
    urgencyBar: {
      enabled: true,
      message: 'Limited Time Offer — Lock Your Event Slot @ ₹399 Only'
    }
  });

  const handleInputChange = (section, field, value) => {
    setPageContent(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleArrayItemChange = (section, index, field, value) => {
    setPageContent(prev => ({
      ...prev,
      [section]: prev[section].map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Save to backend API
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8001/api';
      
      const response = await axios.post(`${backendUrl}/vip/update-content`, pageContent, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.data.success) {
        // Also save to localStorage as backup
        localStorage.setItem('vipModuleContent', JSON.stringify(pageContent));
        toast.success('VIP Module content saved successfully!');
      } else {
        throw new Error('Failed to save content');
      }
    } catch (error) {
      console.error('Error saving content:', error);
      // Fallback to localStorage only
      localStorage.setItem('vipModuleContent', JSON.stringify(pageContent));
      toast.success('Content saved locally. Backend sync may be unavailable.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset to default content? This cannot be undone.')) {
      localStorage.removeItem('vipModuleContent');
      window.location.reload();
    }
  };

  useEffect(() => {
    const loadContent = async () => {
      setLoading(true);
      try {
        // Try to load from backend first
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8001/api';
        const response = await axios.get(`${backendUrl}/vip/get-content`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (response.data.success && response.data.content) {
          setPageContent(response.data.content);
        } else {
          // Fallback to localStorage
          const saved = localStorage.getItem('vipModuleContent');
          if (saved) {
            setPageContent(JSON.parse(saved));
          }
        }
      } catch (error) {
        console.error('Error loading content:', error);
        // Fallback to localStorage
        const saved = localStorage.getItem('vipModuleContent');
        if (saved) {
          try {
            setPageContent(JSON.parse(saved));
          } catch (parseError) {
            console.error('Error parsing saved content:', parseError);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    loadContent();
  }, []);

  return (
    <div className="p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">VIP Module Page Editor</h2>
            <p className="text-gray-600 mt-1">Customize the VIP Pass landing page content</p>
          </div>
          <div className="flex gap-3">
            <a
              href="/vip"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
            >
              <FiExternalLink className="w-4 h-4" />
              View Live Page
            </a>
            <button
              onClick={handleReset}
              className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
            >
              <FiRefreshCw className="w-4 h-4" />
              Reset
            </button>
            <button
              onClick={() => setPreviewMode(!previewMode)}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              {previewMode ? <FiEdit className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              {previewMode ? 'Edit' : 'Preview'}
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              <FiSave className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* Alert */}
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6">
          <div className="flex items-start">
            <FiAlertCircle className="w-5 h-5 text-blue-400 mt-0.5 mr-3" />
            <div>
              <p className="text-sm text-blue-700">
                <strong>Note:</strong> Changes will be reflected on the VIP landing page at <a href="/vip" target="_blank" rel="noopener noreferrer" className="underline font-semibold">/vip</a>. Make sure to save your changes before leaving this page.
              </p>
            </div>
          </div>
        </div>

        {previewMode ? (
          /* Preview Mode */
          <div className="bg-gray-100 rounded-lg p-8">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              {/* Preview Hero Section */}
              <div className="bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-12 text-center">
                <div className="inline-block mb-4 px-6 py-2 backdrop-blur-xl bg-gradient-to-r from-white/40 via-blue-50/60 to-white/40 border border-white/60 rounded-full">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-900 via-blue-600 to-indigo-600 font-bold text-sm tracking-widest">{pageContent.hero.badge}</span>
                </div>
                <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-blue-900 via-blue-700 to-indigo-700 mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>{pageContent.hero.title}</h1>
                <p className="text-xl text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 mb-2">{pageContent.hero.subtitle}</p>
                <p className="text-2xl font-bold text-gray-800 mb-2">{pageContent.hero.description}</p>
                <p className="text-base text-gray-600 tracking-wider font-medium">{pageContent.hero.tagline}</p>
              </div>

              {/* Preview Pricing */}
              <div className="p-8 bg-white">
                <div className="text-center">
                  <div className="inline-block backdrop-blur-xl bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl p-8 shadow-2xl border-4 border-white/40 mb-4">
                    <p className="text-6xl font-black text-white mb-2">₹{pageContent.pricing.vipPrice}</p>
                    <p className="text-white/90 text-sm font-semibold">{pageContent.pricing.note}</p>
                  </div>
                  <p className="text-gray-600 mt-2 text-lg font-semibold">{pageContent.pricing.savingsText}</p>
                </div>
              </div>

              {/* Preview Perks */}
              <div className="p-8 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
                <h2 className="text-3xl font-bold text-center mb-8 text-transparent bg-clip-text bg-gradient-to-r from-blue-900 via-blue-700 to-indigo-700">Select Any 2 Services</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {pageContent.perks.map((perk, idx) => (
                    <div key={idx} className="backdrop-blur-2xl bg-gradient-to-br from-white/70 via-white/60 to-white/70 border border-white/60 rounded-3xl p-6 shadow-xl">
                      <p className="text-blue-600 font-semibold text-lg mb-2">{perk.value}</p>
                      <h3 className="text-lg font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-900 to-blue-800">{perk.title}</h3>
                      <p className="text-gray-600 text-sm">{perk.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Edit Mode */
          <div className="space-y-6">
            {/* Hero Section Editor */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FiType className="text-blue-600" />
                Hero Section
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Badge Text</label>
                  <input
                    type="text"
                    value={pageContent.hero.badge}
                    onChange={(e) => handleInputChange('hero', 'badge', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Main Title</label>
                  <input
                    type="text"
                    value={pageContent.hero.title}
                    onChange={(e) => handleInputChange('hero', 'title', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Subtitle</label>
                  <input
                    type="text"
                    value={pageContent.hero.subtitle}
                    onChange={(e) => handleInputChange('hero', 'subtitle', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <input
                    type="text"
                    value={pageContent.hero.description}
                    onChange={(e) => handleInputChange('hero', 'description', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tagline</label>
                  <input
                    type="text"
                    value={pageContent.hero.tagline}
                    onChange={(e) => handleInputChange('hero', 'tagline', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Pricing Section Editor */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FiDollarSign className="text-green-600" />
                Pricing Section
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">VIP Price (₹)</label>
                  <input
                    type="number"
                    value={pageContent.pricing.vipPrice}
                    onChange={(e) => handleInputChange('pricing', 'vipPrice', parseInt(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Savings Text</label>
                  <input
                    type="text"
                    value={pageContent.pricing.savingsText}
                    onChange={(e) => handleInputChange('pricing', 'savingsText', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Pricing Note</label>
                  <input
                    type="text"
                    value={pageContent.pricing.note}
                    onChange={(e) => handleInputChange('pricing', 'note', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Perks Editor */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FiGift className="text-purple-600" />
                Services & Perks (Choose Any 2)
              </h3>
              <div className="space-y-6">
                {pageContent.perks.map((perk, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-700 mb-3">Service {index + 1}</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                        <input
                          type="text"
                          value={perk.title}
                          onChange={(e) => handleArrayItemChange('perks', index, 'title', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Value</label>
                        <input
                          type="text"
                          value={perk.value}
                          onChange={(e) => handleArrayItemChange('perks', index, 'value', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                        <textarea
                          value={perk.description}
                          onChange={(e) => handleArrayItemChange('perks', index, 'description', e.target.value)}
                          rows="2"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Trust Points Editor */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Trust Points / Benefits</h3>
              <div className="space-y-4">
                {pageContent.trustPoints.map((point, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                        <input
                          type="text"
                          value={point.title}
                          onChange={(e) => handleArrayItemChange('trustPoints', index, 'title', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                        <input
                          type="text"
                          value={point.description}
                          onChange={(e) => handleArrayItemChange('trustPoints', index, 'description', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Urgency Bar Editor */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Top Banner / Urgency Bar</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="urgencyEnabled"
                    checked={pageContent.urgencyBar.enabled}
                    onChange={(e) => handleInputChange('urgencyBar', 'enabled', e.target.checked)}
                    className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="urgencyEnabled" className="text-sm font-medium text-gray-700">
                    Enable Top Banner
                  </label>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Banner Message
                  </label>
                  <input
                    type="text"
                    value={pageContent.urgencyBar.message}
                    onChange={(e) => handleInputChange('urgencyBar', 'message', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={!pageContent.urgencyBar.enabled}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VIPModuleEditor;
