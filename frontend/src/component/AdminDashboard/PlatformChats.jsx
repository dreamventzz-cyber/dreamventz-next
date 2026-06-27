import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useChat } from '../../context/ChatContext';
import { FiTrash2 } from 'react-icons/fi';

const PlatformChats = () => {
  const { conversations, fetchConversations, sendMessage } = useChat();
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  const getAuthHeaders = () => {
    try {
      const token = localStorage.getItem('token') || 
        JSON.parse(localStorage.getItem('user'))?.token ||
        JSON.parse(localStorage.getItem('user'))?.accessToken;
      return token ? { Authorization: `Bearer ${token}` } : {};
    } catch (e) {
      const token = localStorage.getItem('token');
      return token ? { Authorization: `Bearer ${token}` } : {};
    }
  };

  useEffect(() => {
    fetchConversations();
    fetchAdminBookings();
  }, []);

  const fetchAdminBookings = async () => {
    setLoadingBookings(true);
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/booking/admin/all`,
        {
          headers: getAuthHeaders(),
          withCredentials: true
        }
      );
      setBookings(response.data || []);
    } catch (error) {
      console.error('Error fetching admin bookings:', error);
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    if (!selectedConversation) return;

    setLoadingMessages(true);
    axios.get(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/messages/${selectedConversation._id}`,
      {
        headers: getAuthHeaders(),
        withCredentials: true
      }
    )
      .then(res => {
        if (res.data.success) {
          setMessages(res.data.messages || []);
        }
      })
      .catch(err => {
        console.error('Error loading messages:', err);
        toast.error('Failed to load messages');
      })
      .finally(() => setLoadingMessages(false));
  }, [selectedConversation]);

  const handleSendMsg = () => {
    if (!newMessage.trim() || !selectedConversation) return;

    sendMessage(selectedConversation._id, newMessage.trim())
      .then(res => {
        if (res.success) {
          setMessages(prev => [...prev, res.message]);
          setNewMessage('');
          fetchConversations();
        }
      })
      .catch(err => {
        console.error('Error sending message:', err);
        toast.error(err.response?.data?.message || err.message || 'Failed to send message');
      });
  };

  const handleApproveBooking = async (bookingId, approvalType) => {
    try {
      const response = await axios.patch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/booking/${bookingId}/status`,
        { status: approvalType },
        {
          headers: getAuthHeaders(),
          withCredentials: true
        }
      );
      toast.success(`Booking ${approvalType === 'admin_approved' ? 'Approved' : 'Rejected'} successfully!`);
      fetchAdminBookings();
    } catch (error) {
      console.error('Error updating booking approval:', error);
      toast.error(error.response?.data?.message || 'Failed to update booking approval');
    }
  };

  const handleDeleteConversation = async (conversationId) => {
    if (!window.confirm("Are you sure you want to delete this conversation and all its messages? This action cannot be undone.")) {
      return;
    }

    try {
      const response = await axios.delete(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/delete/${conversationId}`,
        {
          headers: getAuthHeaders(),
          withCredentials: true
        }
      );

      if (response.data.success) {
        toast.success('Conversation deleted successfully');
        if (selectedConversation?._id === conversationId) {
          setSelectedConversation(null);
          setMessages([]);
        }
        fetchConversations();
      }
    } catch (error) {
      console.error('Error deleting conversation:', error);
      toast.error(error.response?.data?.message || 'Failed to delete conversation');
    }
  };

  const getParticipantName = (conv, role) => {
    const p = conv.participants?.[role];
    return p ? p.name || `${role.toUpperCase()} Partner` : null;
  };

  // Find active booking for the current conversation participants
  const getActiveBooking = () => {
    if (!selectedConversation) return null;
    const userPart = selectedConversation.participants?.user;
    const vendorPart = selectedConversation.participants?.vendor;
    const venuePart = selectedConversation.participants?.venue;

    const uId = userPart?._id || userPart;
    const vendId = vendorPart?._id || vendorPart;
    const venuId = venuePart?._id || venuePart;

    return bookings.find(b => {
      const bUserId = b.userId?._id || b.userId;
      const bVendorId = b.vendorId?._id || b.vendorId;
      const bVenueId = b.venueId?._id || b.venueId;

      return bUserId && bUserId.toString() === uId?.toString() && (
        (vendId && bVendorId && bVendorId.toString() === vendId.toString()) ||
        (venuId && bVenueId && bVenueId.toString() === venuId.toString())
      );
    });
  };

  const activeBooking = getActiveBooking();

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden" style={{ height: '700px' }}>
      <div className="flex h-full">
        {/* Sidebar */}
        <div className="w-1/3 border-r border-gray-200 bg-gray-50 flex flex-col h-full">
          <div className="p-4 border-b border-gray-200 bg-white">
            <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
              💬 Platform Chats
            </h3>
            <p className="text-xs text-gray-500 mt-1">Supervise and assist client, vendor & venue interactions</p>
          </div>
          <div className="flex-grow overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="p-8 text-center text-gray-500 mt-10">
                <p className="font-medium text-sm">No chats active on the platform</p>
              </div>
            ) : (
              conversations.map(conv => {
                const clientName = getParticipantName(conv, 'user') || 'Client';
                const vendorName = getParticipantName(conv, 'vendor');
                const venueName = getParticipantName(conv, 'venue');
                const adminName = getParticipantName(conv, 'admin');

                const peerName = vendorName ? `Vendor: ${vendorName}` : 
                                 venueName ? `Venue: ${venueName}` : 
                                 adminName ? `Admin: ${adminName}` : 'Support';

                return (
                  <div
                    key={conv._id}
                    onClick={() => setSelectedConversation(conv)}
                    className={`p-4 border-b border-gray-200 cursor-pointer hover:bg-white transition-colors ${
                      selectedConversation?._id === conv._id ? 'bg-blue-50/50 border-l-4 border-l-pink-600' : ''
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="min-w-0 flex-1">
                        <h4 className="font-semibold text-sm text-gray-800 truncate">{clientName}</h4>
                        <p className="text-xs text-gray-600 truncate mt-0.5">{peerName}</p>
                        <p className="text-[11px] text-gray-400 truncate mt-1">{conv.lastMessage?.content || 'No messages'}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2 ml-2">
                        {conv.adminUnreadCount > 0 && (
                          <span className="bg-pink-600 text-white text-[10px] font-bold rounded-full px-1.5 py-0.5">
                            {conv.adminUnreadCount}
                          </span>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteConversation(conv._id);
                          }}
                          className="text-red-500 hover:text-red-700 p-1.5 rounded hover:bg-red-50 transition-colors"
                          title="Delete Conversation"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-grow flex flex-col h-full bg-white">
          {selectedConversation ? (
            <>
              {/* Header */}
              <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center flex-wrap gap-4">
                <div className="flex items-center justify-between w-full md:w-auto">
                  <div>
                    <h4 className="font-bold text-gray-800 text-sm">
                      {getParticipantName(selectedConversation, 'user') || 'Client'}
                    </h4>
                    <p className="text-xs text-gray-500">
                      Talking with {getParticipantName(selectedConversation, 'vendor') || getParticipantName(selectedConversation, 'venue') || 'Support'}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteConversation(selectedConversation._id)}
                    className="ml-4 p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
                    title="Delete Conversation"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Integrated Booking Workflow */}
                {activeBooking && (
                  <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-gray-200 shadow-sm text-xs max-w-md">
                    <div>
                      <p className="font-semibold text-gray-700 capitalize">
                        {activeBooking.eventType || 'Event'} Booking Inquiry:
                      </p>
                      <p className="text-gray-500">
                        Date: {new Date(activeBooking.eventDate).toLocaleDateString()} | Total: ₹{activeBooking.totalAmount || 'TBD'}
                      </p>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        Status: <span className="font-semibold text-blue-600 capitalize">{activeBooking.status}</span> | 
                        Admin Approval: <span className="font-semibold text-blue-600 capitalize">{activeBooking.adminApproval}</span>
                      </p>
                    </div>
                    {activeBooking.adminApproval === 'pending' && (
                      <div className="flex gap-1.5 ml-2">
                        <button
                          onClick={() => handleApproveBooking(activeBooking._id, 'admin_approved')}
                          className="bg-green-600 hover:bg-green-700 text-white font-medium px-2.5 py-1.5 rounded text-[11px] transition"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleApproveBooking(activeBooking._id, 'rejected')}
                          className="bg-red-600 hover:bg-red-700 text-white font-medium px-2.5 py-1.5 rounded text-[11px] transition"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Messages */}
              <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                {loadingMessages ? (
                  <div className="flex justify-center items-center h-full">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-pink-600"></div>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex justify-center items-center h-full text-gray-500 text-sm">
                    <p>No messages in this chat conversation</p>
                  </div>
                ) : (
                  messages.map((msg, index) => {
                    const isOwn = msg.sender?.type === 'admin';
                    const isBookingCard = msg.messageType === 'booking-inquiry';
                    const senderLabel = msg.sender?.type?.toUpperCase();

                    return (
                      <div key={msg._id || index} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                        {isBookingCard ? (
                          <div className="bg-white border border-blue-200 rounded-xl p-4 max-w-sm shadow-sm">
                            <div className="flex items-center gap-2 border-b pb-2 mb-2">
                              <span className="text-lg">📅</span>
                              <h4 className="font-semibold text-sm text-gray-800">Booking Inquiry Details</h4>
                            </div>
                            <pre className="text-xs text-gray-600 font-sans whitespace-pre-wrap">{msg.content}</pre>
                          </div>
                        ) : (
                          <div className="flex flex-col max-w-xs lg:max-w-md">
                            <span className="text-[10px] text-gray-400 font-semibold mb-0.5 ml-1">
                              {senderLabel}
                            </span>
                            <div className={`px-4 py-2 rounded-2xl ${
                              isOwn ? 'bg-pink-600 text-white rounded-br-none' : 'bg-white text-gray-800 rounded-bl-none shadow-sm border border-gray-100'
                            }`}>
                              <p className="text-sm break-words">{msg.content}</p>
                              <span className={`text-[10px] block text-right mt-1 ${isOwn ? 'text-pink-200' : 'text-gray-400'}`}>
                                {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Input */}
              <div className="p-4 border-t border-gray-200 bg-white">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') handleSendMsg();
                    }}
                    placeholder="Send a message as Platform Admin..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-pink-600"
                  />
                  <button
                    onClick={handleSendMsg}
                    className="bg-pink-600 text-white px-5 py-2.5 rounded-full hover:bg-pink-700 transition-colors flex items-center justify-center font-semibold text-sm"
                  >
                    Send
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-grow flex flex-col justify-center items-center text-gray-500">
              <span className="text-5xl mb-2">💬</span>
              <p className="font-semibold text-sm">Select a Conversation</p>
              <p className="text-xs text-gray-400 mt-1">Select a customer or partner chat stream from the left list.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlatformChats;
