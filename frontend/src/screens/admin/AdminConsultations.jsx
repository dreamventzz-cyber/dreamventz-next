import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const AdminConsultations = ({ onPendingCountChange }) => {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8001/api';

  useEffect(() => {
    const fetchConsultations = async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/consultation/all`, {
          withCredentials: true
        });
        setConsultations(data);
        setLoading(false);

        // Notify parent of pending count
        const pendingCount = data.filter(c => c.status === 'pending').length;
        if (onPendingCountChange) {
          onPendingCountChange(pendingCount);
        }
      } catch (err) {
        setError('Failed to fetch consultations.');
        setLoading(false);
      }
    };

    fetchConsultations();
  }, []);

  const handleMarkAsContacted = async (id) => {
    try {
      await axios.patch(`${API_BASE_URL}/consultation/${id}/contacted`, {}, {
        withCredentials: true
      });
      const updated = consultations.map((c) =>
        c._id === id ? { ...c, status: 'contacted' } : c
      );
      setConsultations(updated);
      toast.success('Marked as contacted!');

      // Update pending count
      const pendingCount = updated.filter(c => c.status === 'pending').length;
      if (onPendingCountChange) {
        onPendingCountChange(pendingCount);
      }
    } catch (err) {
      console.error('Failed to update consultation:', err);
      toast.error('Failed to update consultation.');
    }
  };

  if (loading) {
    return <div className="p-4">Loading...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-500">{error}</div>;
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">
        Consultation Requests
      </h1>
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Phone
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {consultations.map((consultation) => (
              <tr key={consultation._id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(consultation.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {consultation.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {consultation.phone}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span
                    className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${consultation.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-green-100 text-green-800'
                      }`}
                  >
                    {consultation.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {consultation.status === 'pending' && (
                    <button
                      onClick={() => handleMarkAsContacted(consultation._id)}
                      className="text-indigo-600 hover:text-indigo-900"
                    >
                      Mark as Contacted
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminConsultations;
