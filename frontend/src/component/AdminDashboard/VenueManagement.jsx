import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiXCircle, FiAlertCircle } from 'react-icons/fi';

const CreateVenueModal = ({ onClose, onCreated }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    location: '',
    category: '',
    pricing: { price: '' },
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('pricing.')) {
      setFormData({
        ...formData,
        pricing: { ...formData.pricing, price: value }
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/venues`, formData, { withCredentials: true });
      toast.success('Venue created successfully');
      onCreated();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create venue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">Create Venue</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">X</button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input name="name" value={formData.name} onChange={handleChange} placeholder="Name" required className="w-full px-3 py-2 border rounded" />
            <input name="email" value={formData.email} onChange={handleChange} placeholder="Email" type="email" required className="w-full px-3 py-2 border rounded" />
            <input name="password" value={formData.password} onChange={handleChange} placeholder="Password" type="password" required className="w-full px-3 py-2 border rounded" />
            <input name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone" required className="w-full px-3 py-2 border rounded" />
            <input name="location" value={formData.location} onChange={handleChange} placeholder="Location" required className="w-full px-3 py-2 border rounded" />
            <input name="category" value={formData.category} onChange={handleChange} placeholder="Category" required className="w-full px-3 py-2 border rounded" />
            <input name="pricing.price" value={formData.pricing.price} onChange={handleChange} placeholder="Price" required className="w-full px-3 py-2 border rounded" />
            <div className="flex space-x-3">
              <button type="submit" disabled={loading} className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50">
                {loading ? 'Creating...' : 'Create Venue'}
              </button>
              <button type="button" onClick={onClose} className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 font-bold py-2 px-4 rounded-lg transition-colors">Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const VenueManagement = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [adminFeedback, setAdminFeedback] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewProfileVenue, setViewProfileVenue] = useState(null);

  const fetchVenues = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/venues`, { withCredentials: true });
      // Assuming response.data.venues is an array of venues
      // For now, we'll just toast the success message
      toast.success('Venues fetched successfully');
      // In a real app, you'd update your state with response.data.venues
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch venues');
    }
  };

  const handleVenueActionWithFeedback = async (venueId, action) => {
    if ((action === 'reject' || action === 'changes_requested') && !adminFeedback.trim()) {
      toast.error('Please provide feedback for this action.');
      return;
    }
    try {
      const response = await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/venues/${venueId}/status`, {
        status: action === 'approve' ? 'approved' :
               action === 'reject' ? 'rejected' :
               action === 'suspend' ? 'suspended' :
               action === 'changes_requested' ? 'changes_requested' : 'pending',
        feedback: adminFeedback
      }, {
        withCredentials: true
      });
      if (response.data.success) {
        fetchVenues();
        toast.success(`Venue ${action}d successfully`);
        setAdminFeedback('');
      }
    } catch (error) {
      console.error('Error performing venue action:', error);
      toast.error('Failed to perform action');
    }
  };

  return (
    <div>
      <button onClick={() => setShowCreateModal(true)} className="bg-green-600 text-white px-4 py-2 rounded mb-4">Create Venue</button>
      {showCreateModal && <CreateVenueModal onClose={() => setShowCreateModal(false)} onCreated={fetchVenues} />}

      <div className="mb-4 flex gap-4 items-center">
        <label className="font-medium">Filter by Status:</label>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded px-2 py-1">
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="changes_requested">Changes Requested</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Venue Name</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredVenues.map((venue) => (
              <tr key={venue._id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  <button onClick={() => setViewProfileVenue(venue)} className="text-blue-600 hover:underline">{venue.name}</button>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{venue.email}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{venue.phone}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{venue.location}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{venue.status}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                  {venue.status === 'pending' && (
                    <>
                      <button onClick={() => handleVenueActionWithFeedback(venue._id, 'approve')} className="text-green-600 hover:text-green-900" title="Approve"><FiCheckCircle className="w-4 h-4" /></button>
                      <button onClick={() => handleVenueActionWithFeedback(venue._id, 'reject')} className="text-red-600 hover:text-red-900" title="Reject"><FiXCircle className="w-4 h-4" /></button>
                      <button onClick={() => handleVenueActionWithFeedback(venue._id, 'changes_requested')} className="text-yellow-600 hover:text-yellow-900" title="Request Changes"><FiAlertCircle className="w-4 h-4" /></button>
                      <input type="text" value={adminFeedback} onChange={e => setAdminFeedback(e.target.value)} placeholder="Feedback (required for reject/changes)" className="ml-2 px-2 py-1 border rounded text-xs" />
                    </>
                  )}
                  {(venue.status === 'approved' || venue.status === 'active') && (
                    <button
                      onClick={() => handleVenueActionWithFeedback(venue._id, 'suspend')}
                      className="text-orange-600 hover:text-orange-900"
                      title="Suspend"
                    >
                      <FiAlertCircle className="w-4 h-4" />
                    </button>
                  )}
                  {(venue.status === 'suspended' || venue.status === 'rejected') && (
                    <button
                      onClick={() => handleVenueActionWithFeedback(venue._id, 'approve')}
                      className="text-green-600 hover:text-green-900"
                      title="Reactivate"
                    >
                      <FiCheckCircle className="w-4 h-4" />
                    </button>
                  )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {viewProfileVenue && <ViewProfileModal venue={viewProfileVenue} onClose={() => setViewProfileVenue(null)} />}
    </div>
  );
};

export default VenueManagement; 

const ViewProfileModal = ({ venue, onClose }) => (
  <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
    <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium text-gray-900">Venue Profile</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">X</button>
      </div>
      <div className="space-y-2">
        <div><b>Venue Name:</b> {venue.name}</div>
        <div><b>Email:</b> {venue.email}</div>
        <div><b>Phone:</b> {venue.phone}</div>
        <div><b>Location:</b> {venue.location}</div>
        <div><b>Description:</b> {venue.description}</div>
        <div><b>Unique Selling Points:</b> {venue.uniqueSellingPoints}</div>
        <div><b>Awards:</b> <ul>{(venue.awards||[]).map((a,i)=>(<li key={i}>{a}</li>))}</ul></div>
        <div><b>Certifications:</b> <ul>{(venue.certifications||[]).map((c,i)=>(<li key={i}>{c}</li>))}</ul></div>
        <div><b>Testimonials:</b> <ul>{(venue.testimonials||[]).map((t,i)=>(<li key={i}><b>{t.name}:</b> {t.text}</li>))}</ul></div>
        <div><b>Pricing Packages:</b> <ul>{(venue.pricingPackages||[]).map((p,i)=>(<li key={i}><b>{p.name}:</b> ₹{p.price} - {p.description}</li>))}</ul></div>
        <div><b>Portfolio:</b>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
            {(venue.portfolio||[]).map((item,i)=>(
              <div key={i} className="relative">
                {item.type==='image' ? (
                  <img src={item.url} alt={`Portfolio ${i+1}`} className="w-full h-20 object-cover rounded" />
                ) : (
                  <iframe src={item.url} title={`Video ${i+1}`} className="w-full h-20 rounded" allowFullScreen></iframe>
                )}
                <div className="text-xs mt-1">{item.caption}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4 flex gap-2 justify-end">
        <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Close</button>
      </div>
    </div>
  </div>
); 