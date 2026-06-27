import { useState } from 'react';
import { Mail, Phone, MessageSquare, Clock, CheckCircle } from 'lucide-react';

const SupportPage = () => {
  const [activeTab, setActiveTab] = useState('contact');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    category: 'general',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Add API call here
    console.log('Support form submitted:', formData);
    setSubmitted(true);
    setTimeout(() => {
      setFormData({
        name: '',
        email: '',
        subject: '',
        category: 'general',
        message: '',
      });
      setSubmitted(false);
    }, 3000);
  };

  const supportChannels = [
    {
      icon: <MessageSquare size={32} />,
      title: 'Live Chat',
      description: 'Chat with our support team in real-time',
      availability: 'Available 24/7',
      action: 'Start Chat',
    },
    {
      icon: <Mail size={32} />,
      title: 'Email Support',
      description: 'Send us detailed inquiries',
      availability: 'Response within 24 hours',
      contact: 'support@dreamventz.com',
      action: 'Send Email',
    },
    {
      icon: <Phone size={32} />,
      title: 'Phone Support',
      description: 'Talk to our team directly',
      availability: '9 AM - 9 PM IST',
      contact: '+91-XXXX-XXXX-XX',
      action: 'Call Now',
    },
    {
      icon: <MessageSquare size={32} />,
      title: 'WhatsApp Support',
      description: 'Quick support via WhatsApp',
      availability: '9 AM - 9 PM IST',
      contact: '+91-XXXX-XXXX-XX',
      action: 'Message Us',
    },
  ];

  const resources = [
    {
      title: 'Getting Started Guide',
      description: 'Learn the basics of using DreamVentz',
      icon: '答',
    },
    {
      title: 'Video Tutorials',
      description: 'Watch step-by-step guides for common tasks',
      icon: '磁',
    },
    {
      title: 'Vendor Directory',
      description: 'Browse and compare vendors in your area',
      icon: '桃',
    },
    {
      title: 'Blog & Tips',
      description: 'Read articles about event planning',
      icon: '統',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-10 md:py-16 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">We're Here to Help</h1>
          <p className="text-lg md:text-xl text-blue-100">
            Get support from our team through multiple channels
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 md:py-12">
        {/* Support Channels */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 md:mb-16">
          {supportChannels.map((channel, index) => (
            <div
              key={index}
              className="bg-white rounded-lg p-6 shadow-md border border-gray-200 hover:shadow-lg transition-shadow text-center"
            >
              <div className="text-blue-600 mb-4 flex justify-center">
                {channel.icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {channel.title}
              </h3>
              <p className="text-gray-600 text-sm mb-3">{channel.description}</p>
              {channel.contact && (
                <p className="text-pink-600 font-medium text-sm mb-3">
                  {channel.contact}
                </p>
              )}
              <p className="text-xs text-gray-500 mb-4 flex items-center justify-center gap-1">
                <Clock size={14} />
                {channel.availability}
              </p>
              <button className="w-full bg-[#0B71B9] text-white py-2 rounded-lg font-medium hover:bg-[#001B44] transition-colors text-sm">
                {channel.action}
              </button>
            </div>
          ))}
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 border-b border-gray-200 overflow-x-auto">
          <button
            onClick={() => setActiveTab('contact')}
            className={`px-6 py-3 font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'contact'
                ? 'text-[#0B71B9] border-[#0B71B9]'
                : 'text-gray-600 border-transparent hover:text-gray-900'
              }`}
          >
            Contact Form
          </button>
          <button
            onClick={() => setActiveTab('resources')}
            className={`px-6 py-3 font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'resources'
                ? 'text-[#0B71B9] border-[#0B71B9]'
                : 'text-gray-600 border-transparent hover:text-gray-900'
              }`}
          >
            Resources
          </button>
        </div>

        {/* Contact Form Tab */}
        {activeTab === 'contact' && (
          <div className="bg-white rounded-lg p-6 md:p-8 shadow-md border border-gray-200 mb-12">
            {submitted ? (
              <div className="text-center py-12">
                <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  Thank You!
                </h3>
                <p className="text-gray-600 mb-4">
                  Your message has been received. Our team will get back to you
                  within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#0B71B9] focus:ring-2 focus:ring-blue-100"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#0B71B9] focus:ring-2 focus:ring-blue-100"
                      placeholder="your@email.com"
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-gray-700 font-semibold mb-2">
                    Subject *
                  </label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-pink-600 focus:ring-2 focus:ring-pink-100"
                    placeholder="Subject of your inquiry"
                  />
                </div>

                <div className="mb-6">
                  <label className="block text-gray-700 font-semibold mb-2">
                    Category *
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-pink-600 focus:ring-2 focus:ring-pink-100"
                  >
                    <option value="general">General Inquiry</option>
                    <option value="booking">Booking Issue</option>
                    <option value="payment">Payment Issue</option>
                    <option value="vendor">Vendor Complaint</option>
                    <option value="refund">Refund Request</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="mb-6">
                  <label className="block text-gray-700 font-semibold mb-2">
                    Message *
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows="6"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-pink-600 focus:ring-2 focus:ring-pink-100 resize-none"
                    placeholder="Tell us more about your issue..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#0B71B9] text-white py-3 rounded-lg font-semibold hover:bg-[#001B44] transition-colors"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        )}

        {/* Resources Tab */}
        {activeTab === 'resources' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {resources.map((resource, index) => (
              <div
                key={index}
                className="bg-white rounded-lg p-6 shadow-md border border-gray-200 hover:shadow-lg transition-all cursor-pointer hover:border-pink-600"
              >
                <div className="text-4xl mb-4">{resource.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {resource.title}
                </h3>
                <p className="text-gray-600 mb-4">{resource.description}</p>
                <a
                  href="#"
                  className="text-[#0B71B9] font-medium hover:text-[#001B44] transition-colors"
                >
                  Learn More 竊                </a>
              </div>
            ))}
          </div>
        )}

        {/* FAQ Link */}
        <div className="bg-blue-50 rounded-lg p-6 md:p-8 text-center border border-blue-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Quick Answers
          </h2>
          <p className="text-gray-600 mb-6">
            Check out our FAQ section for answers to common questions
          </p>
          <a
            href="/faq"
            className="inline-block bg-[#0B71B9] text-white font-semibold px-8 py-3 rounded-lg hover:bg-[#001B44] transition-colors"
          >
            View FAQs
          </a>
        </div>
      </div>
    </div>
  );
};

export default SupportPage;