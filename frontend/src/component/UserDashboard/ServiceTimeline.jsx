import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { selectLoggedInUser } from '../UserLogin/authSlice';
import { 
  FiCalendar, 
  FiClock, 
  FiCheckCircle, 
  FiAlertCircle, 
  FiPlay,
  FiPause,
  FiTrendingUp,
  FiMapPin,
  FiUser,
  FiX
} from 'react-icons/fi';

const ServiceTimeline = () => {
  const [timelines, setTimelines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTimeline, setSelectedTimeline] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const user = useSelector(selectLoggedInUser);

  useEffect(() => {
    fetchTimelines();
  }, []);

  const fetchTimelines = async () => {
    try {
      setLoading(true);
      // Debug: log user and token
      console.log("Redux user:", user);
      let token = user?.token;
      if (!token) {
        const userString = localStorage.getItem("user");
        if (userString) {
          try {
            const userObj = JSON.parse(userString);
            token = userObj.token;
          } catch (e) {
            token = null;
          }
        }
      }
      console.log("Token used for ServiceTimeline API call:", token);
      if (!token) {
        console.error("No token found. Please log in again.");
        setLoading(false);
        return;
      }
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/service-timeline/user-timelines`,
        { headers: { Authorization: `Bearer ${token}` }, withCredentials: true }
      );
      
      if (response.data.success) {
        setTimelines(response.data.timelines);
      }
    } catch (error) {
      console.error('Error fetching timelines:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'delayed':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <FiCheckCircle className="w-5 h-5" />;
      case 'in_progress':
        return <FiPlay className="w-5 h-5" />;
      case 'pending':
        return <FiClock className="w-5 h-5" />;
      case 'delayed':
        return <FiAlertCircle className="w-5 h-5" />;
      default:
        return <FiClock className="w-5 h-5" />;
    }
  };

  const getOverallStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'in_progress':
        return 'bg-blue-500';
      case 'planning':
        return 'bg-yellow-500';
      case 'cancelled':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    const options = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      weekday: 'short'
    };
    return new Date(dateString).toLocaleDateString('en-IN', options);
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  const TimelineCard = ({ timeline }) => (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`w-3 h-3 rounded-full ${getOverallStatusColor(timeline.overallStatus)}`}></div>
            <h3 className="text-lg font-bold text-gray-900">{timeline.serviceName}</h3>
          </div>
          <div className="flex items-center space-x-2">
            <FiTrendingUp className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">
              {timeline.progressPercentage}% Complete
            </span>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="flex items-center space-x-2">
            <FiCalendar className="w-4 h-4 text-gray-500" />
            <span className="text-gray-700">Event: {formatDate(timeline.eventDate)}</span>
          </div>
          <div className="flex items-center space-x-2">
            <FiUser className="w-4 h-4 text-gray-500" />
            <span className="text-gray-700 capitalize">{timeline.serviceType}</span>
          </div>
          <div className="flex items-center space-x-2">
            <FiCheckCircle className="w-4 h-4 text-gray-500" />
            <span className="text-gray-700">{timeline.completedStages}/{timeline.totalStages} Stages</span>
          </div>
          <div className="flex items-center space-x-2">
            <FiClock className="w-4 h-4 text-gray-500" />
            <span className="text-gray-700 capitalize">{timeline.overallStatus}</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="p-4">
        <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
          <div 
            className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${timeline.progressPercentage}%` }}
          ></div>
        </div>
        
        <button
          onClick={() => {
            setSelectedTimeline(timeline);
            setShowDetails(true);
          }}
          className="w-full py-2 px-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
        >
          <span>View Timeline Details</span>
          <FiTrendingUp className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  const TimelineDetails = ({ timeline, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 sticky top-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">{timeline.serviceName}</h2>
              <p className="text-blue-100 mt-1">
                {formatDate(timeline.eventDate)} • {timeline.serviceType} • {timeline.progressPercentage}% Complete
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            >
              <FiX className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Timeline Stages */}
        <div className="p-6">
          <div className="space-y-6">
            {timeline.timeline.map((stage, index) => (
              <div key={index} className="relative">
                {/* Timeline Line */}
                {index < timeline.timeline.length - 1 && (
                  <div className="absolute left-6 top-12 w-0.5 h-16 bg-gray-200"></div>
                )}
                
                <div className="flex items-start space-x-4">
                  {/* Status Icon */}
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 ${getStatusColor(stage.status)}`}>
                    {getStatusIcon(stage.status)}
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 bg-gray-50 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{stage.title}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(stage.status)}`}>
                        {stage.status.replace('_', ' ')}
                      </span>
                    </div>
                    
                    <p className="text-gray-600 mb-3">{stage.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                      <div className="flex items-center space-x-2">
                        <FiCalendar className="w-4 h-4 text-gray-500" />
                        <span className={`${isOverdue(stage.dueDate) && stage.status !== 'completed' ? 'text-red-600 font-medium' : 'text-gray-700'}`}>
                          Due: {formatDate(stage.dueDate)}
                        </span>
                      </div>
                      
                      {stage.completedDate && (
                        <div className="flex items-center space-x-2">
                          <FiCheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-green-700">Completed: {formatDate(stage.completedDate)}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-2">
                        <FiUser className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-700">{stage.assignedTo}</span>
                      </div>
                    </div>
                    
                    {stage.notes && (
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-800">
                          <strong>Notes:</strong> {stage.notes}
                        </p>
                      </div>
                    )}
                    
                    {isOverdue(stage.dueDate) && stage.status !== 'completed' && (
                      <div className="mt-3 p-3 bg-red-50 rounded-lg">
                        <p className="text-sm text-red-800 flex items-center space-x-2">
                          <FiAlertCircle className="w-4 h-4" />
                          <span>This stage is overdue</span>
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (timelines.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-12 text-center">
        <div className="mx-auto max-w-md">
          <div className="p-4 bg-blue-50 rounded-full inline-block mb-6">
            <FiTrendingUp className="w-12 h-12 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">
            No Service Timelines Yet
          </h2>
          <p className="text-gray-600 mb-8">
            Your service timelines will appear here once you book services or make inquiries.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => window.location.href = '/pricing-plans'}
              className="flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
            >
              <FiCalendar className="w-5 h-5" />
              Book Services
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Service Timelines</h2>
          <p className="text-gray-600">
            Track the progress of your booked services and inquiries
          </p>
        </div>
        <button
          onClick={fetchTimelines}
          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition flex items-center gap-2"
        >
          <FiTrendingUp className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {timelines.map((timeline) => (
          <TimelineCard key={timeline._id} timeline={timeline} />
        ))}
      </div>

      {showDetails && selectedTimeline && (
        <TimelineDetails 
          timeline={selectedTimeline} 
          onClose={() => {
            setShowDetails(false);
            setSelectedTimeline(null);
          }} 
        />
      )}
    </div>
  );
};

export default ServiceTimeline; 