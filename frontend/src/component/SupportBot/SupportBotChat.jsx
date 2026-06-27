import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const SupportBotChat = ({ onClose }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! 👋 Welcome to DreamVentz Support. How can we help you today? I'm here to assist you with any questions about our event planning services.",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);

  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasResponded, setHasResponded] = useState(false);

  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Quick replies options
  const quickReplies = [
    { label: "Venue Booking", value: "I want to know about venue booking options." },
    { label: "Pricing", value: "Can you tell me about your pricing packages?" },
    { label: "Cancellation Policy", value: "What is your cancellation and refund policy?" },
    { label: "Track Booking", value: "I want to track my booking status." },
    { label: "Contact Support", value: "I need to speak with a human support agent." },
  ];

  // Get authentication token
  const getToken = () => {
    try {
      const userData = JSON.parse(localStorage.getItem("user") || "{}");
      if (userData.token) return userData.token;

      const token = localStorage.getItem("token");
      if (token) return token;

      const cookies = document.cookie.split(";");
      for (let cookie of cookies) {
        const [name, value] = cookie.trim().split("=");
        if (name === "token" || name === "accessToken") {
          return value;
        }
      }
    } catch (error) {
      console.error("Error getting token:", error);
    }
    return null;
  };

  // Get bot response based on user message
  const getBotResponse = (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();

    if (
      lowerMessage.includes("venue") ||
      lowerMessage.includes("booking") ||
      lowerMessage.includes("wedding")
    ) {
      return "🌟 We have 500+ verified venues across multiple cities — from intimate garden ceremonies to grand ballroom receptions. Would you like me to check availability for your preferred date?";
    }

    if (
      lowerMessage.includes("price") ||
      lowerMessage.includes("pricing") ||
      lowerMessage.includes("cost") ||
      lowerMessage.includes("package")
    ) {
      return "💰 Our packages start from ₹50,000 for basic coordination and go up to ₹5,00,000+ for premium full-service event management.";
    }

    if (lowerMessage.includes("cancel") || lowerMessage.includes("refund") || lowerMessage.includes("policy")) {
      return "📋 Cancellation Policy:\n\n• Full refund (minus 10%) if cancelled 30+ days before event\n• 50% refund if cancelled 15–30 days before\n• No refund within 14 days";
    }

    if (lowerMessage.includes("track") || lowerMessage.includes("order") || lowerMessage.includes("status")) {
      return "🔍 Please provide your booking reference number or registered email to track your booking.";
    }

    if (
      lowerMessage.includes("contact") ||
      lowerMessage.includes("human") ||
      lowerMessage.includes("agent") ||
      lowerMessage.includes("speak")
    ) {
      return "📞 You can reach our support team:\n\n• Phone: 1800-DREAM-WED\n• Email: support@dreamventz.com\n• Available 24/7 for urgent matters.";
    }

    return "I'd be happy to help! Could you please provide a few more details? 🙏 Our support team will also get back to you shortly.";
  };

  // Handle quick reply click
  const handleQuickReply = (reply) => {
    handleSendMessage(reply.value);
  };

  // Send message to backend and get response
  const handleSendMessage = async (text = inputValue) => {
    if (!text.trim()) return;

    const userMessage = {
      id: messages.length + 1,
      text: text,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);
    setHasResponded(true);

    try {
      const token = getToken();

      if (!token) {
        throw { response: { status: 401 } };
      }

      // Only attempt to save to backend if VITE_BACKEND_URL exists
      if (process.env.NEXT_PUBLIC_BACKEND_URL) {
        await axios.post(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/support/send`,
          { message: text },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            withCredentials: true,
          }
        );
      }
    } catch (error) {
      console.log('Message save response:', error.response?.data?.message || error.message);

      if (error.response?.status === 401) {
        const loginMessage = {
          id: messages.length + 2,
          text: "🔐 It looks like you're not logged in. Please login to send us a message.",
          sender: "bot",
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, loginMessage]);

        setTimeout(() => {
          navigate("/userlogin");
        }, 2000);

        setIsLoading(false);
        return;
      }
    }

    // Simulate bot thinking
    setTimeout(() => {
      const botReply = {
        id: messages.length + 2,
        text: getBotResponse(text),
        sender: "bot",
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, botReply]);
      setIsLoading(false);
    }, 1200);
  };

  // Handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div
      className="fixed bottom-24 right-4 z-[9998] flex flex-col bg-white rounded-2xl shadow-2xl
                 w-[calc(100vw-2rem)] h-[60vh] max-h-[500px]
                 sm:w-[360px] sm:h-[500px] sm:right-5 sm:bottom-24"
    >
      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes bounce-dots {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-5px); }
        }

        .animate-slide-up {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>

      {/* Header */}
      <div className="bg-[#0B71B9] text-white p-4 sm:p-5 rounded-t-2xl flex justify-between items-center flex-shrink-0">
        <div>
          <h3 className="text-lg font-bold">DreamVentz Support</h3>
          <p className="text-xs opacity-90 flex items-center gap-2 mt-1">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            Online
          </p>
        </div>
        <button
          onClick={onClose}
          className="bg-white/20 px-3 py-1 rounded-lg hover:bg-white/30 transition"
          aria-label="Close chat"
        >
          ✕
        </button>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 bg-blue-50 flex flex-col gap-3">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex items-end gap-2 ${
              message.sender === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {message.sender === "bot" && (
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <span className="text-lg" role="img" aria-label="bot">💬</span>
              </div>
            )}

            <div
              className={`flex flex-col gap-1 max-w-[85%] ${
                message.sender === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`px-4 py-2.5 rounded-lg text-sm leading-relaxed break-words whitespace-pre-wrap
                ${
                  message.sender === "user"
                    ? "bg-[#0B71B9] text-white rounded-br-none font-medium"
                    : "bg-white text-[#001B44] border border-blue-100 rounded-bl-none shadow-sm"
                }`}
              >
                {message.text}
              </div>
              <div className="text-[10px] text-gray-500 px-1">
                {message.timestamp.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-end gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <span className="text-lg" role="img" aria-label="bot">💬</span>
            </div>

            <div className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg rounded-bl-none shadow-sm">
              <div className="flex gap-1">
                <span
                  className="w-2 h-2 bg-[#0B71B9] rounded-full"
                  style={{ animation: "bounce-dots 1.4s infinite" }}
                ></span>
                <span
                  className="w-2 h-2 bg-[#0B71B9] rounded-full"
                  style={{ animation: "bounce-dots 1.4s infinite 0.2s" }}
                ></span>
                <span
                  className="w-2 h-2 bg-[#0B71B9] rounded-full"
                  style={{ animation: "bounce-dots 1.4s infinite 0.4s" }}
                ></span>
              </div>
              <span className="text-xs text-gray-500 ml-1">Typing...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Replies */}
      {!hasResponded && (
        <div className="p-3 border-t border-blue-100 bg-white">
          <p className="text-xs font-semibold text-[#001B44] mb-2">
            Quick Options:
          </p>
          <div className="grid grid-cols-2 gap-2">
            {quickReplies.map((reply) => (
              <button
                key={reply.value}
                onClick={() => handleQuickReply(reply)}
                className="text-xs px-3 py-2 bg-white border border-blue-200 rounded-lg 
                           cursor-pointer font-medium text-gray-800 text-center truncate
                           shadow-sm transition-all
                           hover:bg-[#0B71B9] hover:text-white hover:border-[#0B71B9]"
              >
                {reply.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      {hasResponded && (
        <div className="p-3 border-t border-blue-100 flex gap-2 bg-white rounded-b-2xl">
          <textarea
            className="flex-1 border border-blue-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#0B71B9]"
            placeholder="Type your message..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyPress}
            rows="1"
          />
          <button
            className="w-10 h-10 bg-[#0B71B9] text-white rounded-lg hover:bg-[#095a95] transition disabled:opacity-50 flex-shrink-0 flex items-center justify-center"
            onClick={() => handleSendMessage()}
            disabled={!inputValue.trim() || isLoading}
            aria-label="Send message"
          >
            ➤
          </button>
        </div>
      )}
    </div>
  );
};

export default SupportBotChat;