import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  FiCalendar, FiMapPin, FiDollarSign, FiUsers, FiFileText, FiEye,
  FiEdit, FiTrash2, FiCheckCircle, FiXCircle, FiAlertCircle,
  FiFilter, FiSearch, FiTrendingUp, FiMessageSquare, FiClock,
  FiFlag, FiActivity
} from 'react-icons/fi';

const AdminEInvitesManagement = () => {
  const [activeView, setActiveView] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedPost, setSelectedPost] = useState(null);
  const [showPostModal, setShowPostModal] = useState(false);

  useEffect(() => {
    fetchStats();
    if (activeView === 'posts') {
      fetchPosts();
    } else {
      fetchApplications();
    }
  }, [activeView, filterStatus, searchTerm]);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/einvites/admin/stats`, {
        withCredentials: true
      });
      setStats(res.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterStatus !== 'all') params.append('status', filterStatus);
      if (searchTerm) params.append('search', searchTerm);

      const res = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/einvites/admin/posts?${params}`, {
        withCredentials: true
      });
      setPosts(res.data.data);
    } catch (error) {
      console.error('Error fetching posts:', error);
      toast.error('Failed to fetch posts');
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterStatus !== 'all') params.append('status', filterStatus);
      if (searchTerm) params.append('search', searchTerm);

      const res = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/einvites/admin/applications?${params}`, {
        withCredentials: true
      });
      setApplications(res.data.data);
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast.error('Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  const handlePostStatusUpdate = async (postId, status, reason = '') => {
    try {
      await axios.patch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/einvites/admin/posts/${postId}/status`, {
        status,
        reason
      }, {
        withCredentials: true
      });
      toast.success(`Post ${status} successfully`);
      fetchPosts();
      fetchStats();
    } catch (error) {
      console.error('Error updating post status:', error);
      toast.error('Failed to update post status');
    }
  };

  const handleDeletePost = async (postId) => {
    if (!confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      return;
    }

    try {
      await axios.delete(`${process.env.NEXT_PUBLIC_BACKEND_URL}/einvites/admin/posts/${postId}`, {
        withCredentials: true
      });
      toast.success('Post deleted successfully');
      fetchPosts();
      fetchStats();
    } catch (error) {
      console.error('Error deleting post:', error);
      toast.error('Failed to delete post');
    }
  };

  const viewPostDetails = async (postId) => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/einvites/admin/posts/${postId}`, {
        withCredentials: true
      });
      setSelectedPost(res.data.data);
      setShowPostModal(true);
    } catch (error) {
      console.error('Error fetching post details:', error);
      toast.error('Failed to fetch post details');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-gray-100 text-gray-800',
      pending: 'bg-yellow-100 text-yellow-800',
      flagged: 'bg-red-100 text-red-800',
      removed: 'bg-red-100 text-red-800',
      shortlisted: 'bg-blue-100 text-blue-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const PostCard = ({ post }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(post.status)}`}>
              {post.status}
            </span>
            <span className="text-sm text-gray-500">ID: {post._id.slice(-8)}</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{post.eventType}</h3>
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">{post.description}</p>
          
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <FiCalendar className="w-4 h-4" />
              {new Date(post.date).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-1">
              <FiMapPin className="w-4 h-4" />
              {post.location?.address || 'No location'}
            </div>
            <div className="flex items-center gap-1">
              <FiDollarSign className="w-4 h-4" />
              {post.budget?.currency || 'INR'} {post.budget?.min}-{post.budget?.max}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 ml-4">
          <button
            onClick={() => viewPostDetails(post._id)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="View Details"
          >
            <FiEye className="w-4 h-4" />
          </button>
          {post.status === 'active' && (
            <button
              onClick={() => handlePostStatusUpdate(post._id, 'flagged')}
              className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
              title="Flag Post"
            >
              <FiFlag className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => handleDeletePost(post._id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete Post"
          >
            <FiTrash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center gap-3">
          <img
            src={post.userId?.avatar || 'https://via.placeholder.com/32x32?text=U'}
            alt={post.userId?.name}
            className="w-8 h-8 rounded-full"
          />
          <div>
            <p className="text-sm font-medium text-gray-900">{post.userId?.name || 'Unknown User'}</p>
            <p className="text-xs text-gray-500">{post.userId?.email || 'No email'}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <FiMessageSquare className="w-4 h-4" />
            {post.commentsCount || 0}
          </div>
          <div className="flex items-center gap-1">
            <FiUsers className="w-4 h-4" />
            {post.applicationsCount || 0}
          </div>
          <div className="flex items-center gap-1">
            <FiClock className="w-4 h-4" />
            {new Date(post.createdAt).toLocaleDateString()}
          </div>
        </div>
      </div>
    </motion.div>
  );

  const ApplicationCard = ({ application }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(application.status)}`}>
              {application.status}
            </span>
            <span className="text-sm text-gray-500">ID: {application._id.slice(-8)}</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Application for {application.postId?.eventType}
          </h3>
          <p className="text-gray-600 text-sm mb-3">{application.message}</p>
          
          {application.quote && (
            <div className="flex items-center gap-2 text-sm text-gray-700 mb-2">
              <FiDollarSign className="w-4 h-4" />
              <span className="font-medium">Quote: {application.quote}</span>
            </div>
          )}
          
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <FiCalendar className="w-4 h-4" />
              {new Date(application.postId?.date).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-1">
              <FiMapPin className="w-4 h-4" />
              {application.postId?.location?.address || 'No location'}
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center gap-3">
          <img
            src={application.vendorId?.avatar || 'https://via.placeholder.com/32x32?text=V'}
            alt={application.vendorId?.name}
            className="w-8 h-8 rounded-full"
          />
          <div>
            <p className="text-sm font-medium text-gray-900">{application.vendorId?.name || 'Unknown Vendor'}</p>
            <p className="text-xs text-gray-500">{application.vendorId?.email || 'No email'}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <FiClock className="w-4 h-4" />
            {new Date(application.createdAt).toLocaleDateString()}
          </div>
        </div>
      </div>
    </motion.div>
  );

  if (loading && !stats) {
    return (
      <div className="p-6 text-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-2 text-gray-600">Loading Event Connect data...</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Event Connect Management</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveView('posts')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeView === 'posts'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Posts
          </button>
          <button
            onClick={() => setActiveView('applications')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeView === 'applications'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Applications
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Posts</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.posts.total}</p>
              </div>
              <FiFileText className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Posts</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.posts.active}</p>
              </div>
              <FiActivity className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Applications</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.applications.total}</p>
              </div>
              <FiUsers className="w-8 h-8 text-purple-600" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Applications</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.applications.pending}</p>
              </div>
              <FiClock className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder={`Search ${activeView}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="all">All Status</option>
          {activeView === 'posts' ? (
            <>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="flagged">Flagged</option>
              <option value="removed">Removed</option>
            </>
          ) : (
            <>
              <option value="pending">Pending</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="rejected">Rejected</option>
            </>
          )}
        </select>
      </div>

      {/* Content */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading...</p>
          </div>
        ) : activeView === 'posts' ? (
          posts.length > 0 ? (
            posts.map(post => <PostCard key={post._id} post={post} />)
          ) : (
            <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
              <FiFileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No posts found</h3>
              <p className="text-gray-500">No posts match your current filters.</p>
            </div>
          )
        ) : (
          applications.length > 0 ? (
            applications.map(app => <ApplicationCard key={app._id} application={app} />)
          ) : (
            <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
              <FiUsers className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No applications found</h3>
              <p className="text-gray-500">No applications match your current filters.</p>
            </div>
          )
        )}
      </div>

      {/* Post Details Modal */}
      {showPostModal && selectedPost && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900">Post Details</h3>
                <button
                  onClick={() => setShowPostModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiXCircle className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-6">
                {/* Post Info */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Post Information</h4>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <p><strong>Event Type:</strong> {selectedPost.post.eventType}</p>
                    <p><strong>Date:</strong> {new Date(selectedPost.post.date).toLocaleDateString()}</p>
                    <p><strong>Location:</strong> {selectedPost.post.location?.address}</p>
                    <p><strong>Budget:</strong> {selectedPost.post.budget?.currency} {selectedPost.post.budget?.min}-{selectedPost.post.budget?.max}</p>
                    <p><strong>Description:</strong> {selectedPost.post.description}</p>
                    <p><strong>Status:</strong> <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedPost.post.status)}`}>{selectedPost.post.status}</span></p>
                  </div>
                </div>

                {/* Post Owner */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Posted By</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p><strong>Name:</strong> {selectedPost.post.userId?.name}</p>
                    <p><strong>Email:</strong> {selectedPost.post.userId?.email}</p>
                    <p><strong>Role:</strong> {selectedPost.post.userId?.role}</p>
                  </div>
                </div>

                {/* Applications */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Applications ({selectedPost.applications.length})</h4>
                  <div className="space-y-2">
                    {selectedPost.applications.map(app => (
                      <div key={app._id} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <p><strong>Vendor:</strong> {app.vendorId?.name}</p>
                            <p><strong>Email:</strong> {app.vendorId?.email}</p>
                            <p><strong>Message:</strong> {app.message}</p>
                            {app.quote && <p><strong>Quote:</strong> {app.quote}</p>}
                            <p><strong>Status:</strong> <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(app.status)}`}>{app.status}</span></p>
                          </div>
                          <p className="text-sm text-gray-500">
                            {new Date(app.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                    {selectedPost.applications.length === 0 && (
                      <p className="text-gray-500 text-center py-4">No applications yet</p>
                    )}
                  </div>
                </div>

                {/* Comments */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Comments ({selectedPost.comments.length})</h4>
                  <div className="space-y-2">
                    {selectedPost.comments.map(comment => (
                      <div key={comment._id} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <p><strong>{comment.userId?.name}:</strong> {comment.content}</p>
                          </div>
                          <p className="text-sm text-gray-500">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                    {selectedPost.comments.length === 0 && (
                      <p className="text-gray-500 text-center py-4">No comments yet</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEInvitesManagement;
