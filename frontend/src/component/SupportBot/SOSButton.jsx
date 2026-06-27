// PATH: client/src/component/SupportBot/SOSButton.jsx
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { FiX, FiAlertTriangle, FiMapPin, FiCalendar, FiClock, FiTag, FiUser, FiPhone, FiMail } from 'react-icons/fi';
import { selectLoggedInUser } from '../UserLogin/authSlice';
import './SOSButton.css';

const SOSButton = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const user = useSelector(selectLoggedInUser);
    const isLoggedIn = !!user;

    const [formData, setFormData] = useState({
        userName: '',
        userPhone: '',
        userEmail: '',
        vendorCategory: '',
        date: '',
        time: '',
        location: '',
        additionalNotes: ''
    });

    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                userName: user.name || '',
                userPhone: user.phoneNumber || user.phone || '',
                userEmail: user.email || ''
            }));
        }
    }, [user]);

    useEffect(() => {
        const handleOpenSOS = () => {
            setIsOpen(true);
        };
        window.addEventListener('open-sos-modal', handleOpenSOS);
        return () => {
            window.removeEventListener('open-sos-modal', handleOpenSOS);
        };
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.userName || !formData.userPhone || !formData.vendorCategory || !formData.date || !formData.time || !formData.location) {
            toast.error('Please fill all required fields');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await axios.post(
                `${process.env.NEXT_PUBLIC_BACKEND_URL}/emergency/request`,
                formData
            );
            toast.success(response.data.message || 'Customization details logged successfully!');
            setFormData({
                userName: '',
                userPhone: '',
                userEmail: '',
                vendorCategory: '',
                date: '',
                time: '',
                location: '',
                additionalNotes: ''
            });
            setIsOpen(false);
        } catch (error) {
            console.error('Error submitting configuration help log:', error);
            toast.error(error.response?.data?.message || 'Failed to submit request.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const toggleModal = () => setIsOpen(!isOpen);
    const today = new Date().toISOString().split('T')[0];

    return (
        <>
            {/* CLEANUP: Removed floating circular green icon bubble to avoid layout clutter.
               Exposing window trigger hook globally for header button/footer anchors 
            */}
            <div className="hidden window-trigger-hook-active" data-trigger="customization-modal" onClick={toggleModal} />

            {isOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-[10000] p-4 animate-fade-in">
                    <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto border border-gray-100 dark:border-[#334155]">
                        
                        <div className="bg-[#0B71B9] p-5 rounded-t-2xl flex items-center justify-between">
                            <div className="flex items-center gap-2.5 text-white">
                                <FiAlertTriangle className="w-5 h-5 text-white" />
                                <h2 className="text-base font-bold tracking-wide">Direct Booking & Customization</h2>
                            </div>
                            <button
                                onClick={toggleModal}
                                className="text-white/80 hover:text-white hover:bg-white/10 rounded-full p-1.5 transition-colors"
                            >
                                <FiX className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm leading-relaxed">
                                Share your specific venue size requirements or catering headcount below. An expert organizer will analyze your configuration details immediately.
                            </p>

                            {isLoggedIn && (
                                <div className="bg-[#0B71B9]/5 dark:bg-[#0B71B9]/10 rounded-xl p-3 border border-[#0B71B9]/20">
                                    <p className="text-xs text-[#0B71B9] dark:text-[#94a3b8] font-semibold">
                                        Verified Context: {user?.name || user?.email}
                                    </p>
                                </div>
                            )}

                            <div>
                                <label className="flex items-center gap-2 text-xs font-semibold text-[#001B44] dark:text-[#e2e8f0] uppercase tracking-wider mb-2">
                                    <FiUser className="w-4 h-4 text-[#0B71B9]" /> Your Name *
                                </label>
                                <input
                                    type="text"
                                    name="userName"
                                    value={formData.userName}
                                    onChange={handleChange}
                                    placeholder="Enter full name"
                                    required
                                    className="w-full px-4 py-3 bg-white dark:bg-[#0f172a] rounded-xl border border-gray-300 dark:border-[#334155] text-[#001B44] dark:text-[#e2e8f0] text-sm focus:border-[#0B71B9] focus:ring-4 focus:ring-[#0B71B9]/10 outline-none transition-all shadow-xs"
                                />
                            </div>

                            <div>
                                <label className="flex items-center gap-2 text-xs font-semibold text-[#001B44] dark:text-[#e2e8f0] uppercase tracking-wider mb-2">
                                    <FiPhone className="w-4 h-4 text-[#0B71B9]" /> Phone Number *
                                </label>
                                <input
                                    type="tel"
                                    name="userPhone"
                                    value={formData.userPhone}
                                    onChange={handleChange}
                                    placeholder="Enter mobile number"
                                    required
                                    className="w-full px-4 py-3 bg-white dark:bg-[#0f172a] rounded-xl border border-gray-300 dark:border-[#334155] text-[#001B44] dark:text-[#e2e8f0] text-sm focus:border-[#0B71B9] focus:ring-4 focus:ring-[#0B71B9]/10 outline-none transition-all shadow-xs"
                                />
                            </div>

                            <div>
                                <label className="flex items-center gap-2 text-xs font-semibold text-[#001B44] dark:text-[#e2e8f0] uppercase tracking-wider mb-2">
                                    <FiMail className="w-4 h-4 text-[#0B71B9]" /> Email Address
                                </label>
                                <input
                                    type="email"
                                    name="userEmail"
                                    value={formData.userEmail}
                                    onChange={handleChange}
                                    placeholder="Enter email address (optional)"
                                    className="w-full px-4 py-3 bg-white dark:bg-[#0f172a] rounded-xl border border-gray-300 dark:border-[#334155] text-[#001B44] dark:text-[#e2e8f0] text-sm focus:border-[#0B71B9] focus:ring-4 focus:ring-[#0B71B9]/10 outline-none transition-all shadow-xs"
                                />
                            </div>

                            <div>
                                <label className="flex items-center gap-2 text-xs font-semibold text-[#001B44] dark:text-[#e2e8f0] uppercase tracking-wider mb-2">
                                    <FiTag className="w-4 h-4 text-[#0B71B9]" /> Required Service *
                                </label>
                                <input
                                    type="text"
                                    name="vendorCategory"
                                    value={formData.vendorCategory}
                                    onChange={handleChange}
                                    placeholder="e.g. Catering, Venue, Photography"
                                    required
                                    className="w-full px-4 py-3 bg-white dark:bg-[#0f172a] rounded-xl border border-gray-300 dark:border-[#334155] text-[#001B44] dark:text-[#e2e8f0] text-sm focus:border-[#0B71B9] focus:ring-4 focus:ring-[#0B71B9]/10 outline-none transition-all shadow-xs"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="flex items-center gap-2 text-xs font-semibold text-[#001B44] dark:text-[#e2e8f0] uppercase tracking-wider mb-2">
                                        <FiCalendar className="w-4 h-4 text-[#0B71B9]" /> Date *
                                    </label>
                                    <input
                                        type="date"
                                        name="date"
                                        value={formData.date}
                                        onChange={handleChange}
                                        min={today}
                                        required
                                        className="w-full px-4 py-3 bg-white dark:bg-[#0f172a] rounded-xl border border-gray-300 dark:border-[#334155] text-[#001B44] dark:text-[#e2e8f0] text-sm focus:border-[#0B71B9] focus:ring-4 focus:ring-[#0B71B9]/10 outline-none transition-all shadow-xs"
                                    />
                                </div>
                                <div>
                                    <label className="flex items-center gap-2 text-xs font-semibold text-[#001B44] dark:text-[#e2e8f0] uppercase tracking-wider mb-2">
                                        <FiClock className="w-4 h-4 text-[#0B71B9]" /> Time *
                                    </label>
                                    <input
                                        type="time"
                                        name="time"
                                        value={formData.time}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 bg-white dark:bg-[#0f172a] rounded-xl border border-gray-300 dark:border-[#334155] text-[#001B44] dark:text-[#e2e8f0] text-sm focus:border-[#0B71B9] focus:ring-4 focus:ring-[#0B71B9]/10 outline-none transition-all shadow-xs"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="flex items-center gap-2 text-xs font-semibold text-[#001B44] dark:text-[#e2e8f0] uppercase tracking-wider mb-2">
                                    <FiMapPin className="w-4 h-4 text-[#0B71B9]" /> Event Location *
                                </label>
                                <input
                                    type="text"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="Enter city name"
                                    required
                                    className="w-full px-4 py-3 bg-white dark:bg-[#0f172a] rounded-xl border border-gray-300 dark:border-[#334155] text-[#001B44] dark:text-[#e2e8f0] text-sm focus:border-[#0B71B9] focus:ring-4 focus:ring-[#0B71B9]/10 outline-none transition-all shadow-xs"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-[#001B44] dark:text-[#e2e8f0] uppercase tracking-wider mb-2 block">
                                    Specific Context Notes
                                </label>
                                <textarea
                                    name="additionalNotes"
                                    value={formData.additionalNotes}
                                    onChange={handleChange}
                                    placeholder="Describe specific preferences..."
                                    rows={3}
                                    className="w-full px-4 py-3 bg-white dark:bg-[#0f172a] rounded-xl border border-gray-300 dark:border-[#334155] text-[#001B44] dark:text-[#e2e8f0] text-sm focus:border-[#0B71B9] focus:ring-4 focus:ring-[#0B71B9]/10 outline-none transition-all resize-none shadow-xs"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full py-3.5 bg-[#C9A84C] hover:bg-[#b0913b] text-white font-bold tracking-wide rounded-xl shadow-md transform active:scale-98 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                            >
                                {isSubmitting ? (
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    "Submit Requirements"
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default SOSButton;