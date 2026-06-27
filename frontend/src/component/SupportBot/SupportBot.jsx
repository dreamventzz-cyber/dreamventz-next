import { useState, useEffect } from 'react';
import SupportBotChat from './SupportBotChat';
import { FaWhatsapp } from 'react-icons/fa';
import { openWhatsAppChat } from '../../utils/whatsappHelper.jsx';

const SupportBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExploreOpen, setIsExploreOpen] = useState(false);

  useEffect(() => {
    const handleToggle = (e) => {
      setIsExploreOpen(e.detail.isOpen);
    };
    window.addEventListener('explore-menu-toggle', handleToggle);
    return () => {
      window.removeEventListener('explore-menu-toggle', handleToggle);
    };
  }, []);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className={`fixed bottom-20 md:bottom-5 right-5 z-[9999] flex flex-col items-end transition-all duration-300 ${
      isExploreOpen ? 'opacity-0 scale-75 pointer-events-none' : 'opacity-100 scale-100'
    }`}>
      {isOpen && <SupportBotChat onClose={toggleChat} />}

      {/* WhatsApp Quick Help — topmost in stack */}
      <button
        className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] active:bg-[#17a34a] text-white border-none cursor-pointer flex items-center justify-center shadow-2xl hover:shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300"
        onClick={() => openWhatsAppChat('Hi! I need help with my booking on DreamVentz!')}
        title="Chat with DreamVentz on WhatsApp"
        style={{ marginBottom: '0.75rem' }}
        aria-label="Chat on WhatsApp"
      >
        <FaWhatsapp className="w-6 h-6 sm:w-7 sm:h-7" />
      </button>

      {/* Support Chat Button */}
      <button
        data-event="chat_bot"
        className=" w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full bg-[#0B71B9] text-white border-none cursor-pointer flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-2xl hover:shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 hover:bg-[#001B44]"
        onClick={toggleChat}
        title={isOpen ? "Close chat" : "Open support chat"}
      >
        {isOpen ? '✕' : '💬'}
      </button>
    </div>
  );
};

export default SupportBot;