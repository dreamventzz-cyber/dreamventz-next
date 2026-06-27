import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const PublicSponsorProfile = () => {
  const { profileId } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/sponsor/public/${profileId}`);
        setProfile(res.data);
      } catch (err) {
        setError('Sponsor profile not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [profileId]);

  if (loading) return <div className="p-8 text-center">Loading sponsor profile...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!profile) return null;

  return (
    <div className="max-w-2xl mx-auto p-8 bg-white rounded-xl shadow-lg mt-8">
      <h1 className="text-3xl font-bold mb-4">{profile.companyDescription || 'Sponsor Profile'}</h1>
      <div className="mb-2"><strong>Industry:</strong> {profile.industry}</div>
      <div className="mb-2"><strong>Budget:</strong> {profile.budget}</div>
      <div className="mb-2"><strong>Website:</strong> <a href={profile.website} className="text-blue-600 underline" target="_blank" rel="noopener noreferrer">{profile.website}</a></div>
      <div className="mb-2"><strong>Contact Email:</strong> {profile.contactEmail}</div>
      <div className="mb-2"><strong>Contact Phone:</strong> {profile.contactPhone}</div>
      <div className="mb-2"><strong>Address:</strong> {profile.address}</div>
      <div className="mb-2"><strong>Target Audience:</strong> {profile.targetAudience}</div>
      <div className="mb-2"><strong>Status:</strong> {profile.status}</div>
      {profile.deliverables && profile.deliverables.length > 0 && (
        <div className="mb-2">
          <strong>Deliverables:</strong>
          <ul className="list-disc ml-6">
            {profile.deliverables.map((d, i) => (
              <li key={i}>{d.type}: {d.description}</li>
            ))}
          </ul>
        </div>
      )}
      {profile.sponsorshipLevels && profile.sponsorshipLevels.length > 0 && (
        <div className="mb-2">
          <strong>Sponsorship Levels:</strong>
          <ul className="list-disc ml-6">
            {profile.sponsorshipLevels.map((l, i) => (
              <li key={i}>{l.name}: ₹{l.amount}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default PublicSponsorProfile; 