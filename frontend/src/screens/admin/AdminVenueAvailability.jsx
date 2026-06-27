import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaCalendarAlt, FaBuilding, FaMapMarkerAlt, FaSpinner } from 'react-icons/fa';
import VenueAvailabilityCalendar from '../../component/VenueDashboard/VenueAvailabilityCalendar';

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL;

const AdminVenueAvailability = () => {
  const [venues, setVenues] = useState([]);
  const [selectedVenueId, setSelectedVenueId] = useState('');
  const [selectedVenueName, setSelectedVenueName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVenues = async () => {
      try {
        const res = await axios.get(`${BACKEND}/venue`);
        const list = Array.isArray(res.data?.venues) ? res.data.venues : [];
        setVenues(list);
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    };
    fetchVenues();
  }, []);

  const handleVenueChange = (e) => {
    const id = e.target.value;
    setSelectedVenueId(id);
    const found = venues.find((v) => v._id === id);
    setSelectedVenueName(found?.name || '');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/30 via-white to-blue-50/30 py-10 px-4 md:px-10">
      {/* Page Header */}
      <div className="max-w-5xl mx-auto mb-8">
        <div className="flex items-center gap-3 mb-1">
          <FaCalendarAlt className="text-pink-600 text-3xl" />
          <h1 className="text-3xl font-extrabold text-gray-900">Venue Availability — Admin View</h1>
        </div>
        <p className="text-gray-500 text-sm ml-10">
          Select a venue to view its availability calendar. This is read-only — venues manage their own availability from their dashboard.
        </p>
      </div>

      {/* Venue Selector */}
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-md p-6 mb-8 border border-blue-100">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FaBuilding className="inline mr-2 text-blue-500" />
          Select Venue
        </label>
        {loading ? (
          <div className="flex items-center gap-2 text-gray-500">
            <FaSpinner className="animate-spin" />
            <span>Loading venues…</span>
          </div>
        ) : (
          <select
            value={selectedVenueId}
            onChange={handleVenueChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white"
          >
            <option value="">— Choose a venue —</option>
            {venues.map((v) => (
              <option key={v._id} value={v._id}>
                {v.name}{v.location ? ` — ${v.location}` : ''}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Calendar */}
      {selectedVenueId ? (
        <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-md p-6 border border-blue-100">
          <div className="flex items-center gap-2 mb-4">
            <FaMapMarkerAlt className="text-pink-500" />
            <h2 className="text-xl font-bold text-gray-800">{selectedVenueName}</h2>
          </div>
          <VenueAvailabilityCalendar
            venueId={selectedVenueId}
            mode="readonly"
          />
        </div>
      ) : (
        <div className="max-w-5xl mx-auto flex flex-col items-center justify-center py-20 text-gray-400">
          <FaCalendarAlt className="text-6xl mb-4 text-blue-200" />
          <p className="text-lg font-medium">Select a venue above to view its availability calendar.</p>
        </div>
      )}
    </div>
  );
};

export default AdminVenueAvailability;
