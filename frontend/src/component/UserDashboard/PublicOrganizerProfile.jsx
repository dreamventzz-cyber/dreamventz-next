import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const PublicOrganizerProfile = () => {
  const { profileId } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/user/organizer/public/${profileId}`);
        setProfile(res.data);
      } catch (err) {
        setError('Organizer profile not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [profileId]);

  if (loading) return <div className="p-8 text-center">Loading organizer profile...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!profile) return null;

  return (
    <div className="max-w-2xl mx-auto p-8 bg-white rounded-xl shadow-lg mt-8">
      <h1 className="text-3xl font-bold mb-4">{profile.organizationName || 'Organizer Profile'}</h1>
      <div className="mb-2"><strong>Contact Email:</strong> {profile.contactEmail}</div>
      <div className="mb-2"><strong>Contact Phone:</strong> {profile.contactPhone}</div>
      <div className="mb-2"><strong>Address:</strong> {profile.address}</div>
      <div className="mb-2"><strong>Event Types:</strong> {profile.eventTypes && profile.eventTypes.join(', ')}</div>
      <div className="mb-2"><strong>Description:</strong> {profile.description}</div>
      <div className="mb-2"><strong>Website:</strong> <a href={profile.website} className="text-blue-600 underline" target="_blank" rel="noopener noreferrer">{profile.website}</a></div>
      <div className="mb-2"><strong>Status:</strong> {profile.status}</div>
    </div>
  );
};

export default PublicOrganizerProfile; 