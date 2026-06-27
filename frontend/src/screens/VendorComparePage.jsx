import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

// Defined directly to bypass Vite import resolution errors
// Using your exact Design System Tokens
const C = {
  bg: '#f8fafc',   // Section BG
  card: '#ffffff', // Card BG
  txt1: '#001B44', // Text Primary
  txt2: '#6b7280', // Text Secondary
  bdr: '#e2e8f0'   // Border
};

export default function VendorComparePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Extract comma-separated IDs from URL: /vendors/compare?ids=123,456
  const vendorIds = searchParams.get('ids')?.split(',') || [];

  useEffect(() => {
    if (vendorIds.length === 0) {
      setLoading(false);
      return;
    }

    const fetchComparedVendors = async () => {
      try {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL || ''}/vendorList/all`);
        const allVendors = response.data?.data || response.data || []; 
        
        const selected = allVendors.filter(v => vendorIds.includes(v._id));
        setVendors(selected);
      } catch (error) {
        console.error("Error fetching vendors for comparison:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchComparedVendors();
  }, [searchParams]);

  if (loading) {
    return (
      <div style={{ background: C.bg, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: C.txt1, fontWeight: 'bold' }}>Loading comparison...</p>
      </div>
    );
  }

  if (vendors.length === 0) {
    return (
      <div style={{ background: C.bg, minHeight: '100vh', padding: '4rem 2rem', textAlign: 'center' }}>
        <h2 style={{ color: C.txt1, fontSize: '1.5rem', marginBottom: '1rem', fontWeight: 'bold' }}>No Vendors Selected</h2>
        <button 
          onClick={() => navigate(-1)}
          style={{ background: '#0B71B9', color: '#fff', padding: '0.5rem 1.5rem', borderRadius: '12px', border: 'none', cursor: 'pointer' }}
        >
          Go Back to Marketplace
        </button>
      </div>
    );
  }

  return (
    <div style={{ background: C.bg, minHeight: '100vh', padding: '4rem 2rem' }}>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 style={{ color: '#001B44', fontSize: '2rem', fontWeight: 'bold' }}>Compare Vendors</h1>
          <button 
            onClick={() => navigate(-1)}
            style={{ color: C.txt2, textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            ← Back to List
          </button>
        </div>

        <div className="grid gap-6" style={{ gridTemplateColumns: `repeat(${Math.max(vendors.length, 1)}, minmax(0, 1fr))` }}>
          {vendors.map((vendor) => (
            <div 
              key={vendor._id} 
              style={{ 
                background: C.card, 
                borderRadius: '12px', 
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                border: `1px solid ${C.bdr}`,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <img 
                src={vendor.CoverImage || '/placeholder-vendor.jpg'} 
                alt={vendor.name} 
                style={{ width: '100%', height: '200px', objectFit: 'cover' }} 
              />
              <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <span style={{ color: '#C9A84C', fontSize: '0.875rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  {vendor.type}
                </span>
                <h3 style={{ color: C.txt1, fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  {vendor.name}
                </h3>
                <p style={{ color: C.txt2, fontSize: '0.9rem', marginBottom: '1rem' }}>
                  📍 {vendor.location}
                </p>
                
                <div style={{ borderTop: `1px solid ${C.bdr}`, borderBottom: `1px solid ${C.bdr}`, padding: '1rem 0', margin: '1rem 0', flex: 1 }}>
                  <div className="flex justify-between mb-2">
                    <span style={{ color: C.txt2 }}>Starting Price:</span>
                    <span style={{ color: C.txt1, fontWeight: 'bold' }}>
                      {typeof vendor.pricing?.price === 'number' ? `₹${vendor.pricing.price.toLocaleString()}` : (vendor.pricing?.price || 'Contact for pricing')}
                    </span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span style={{ color: C.txt2 }}>Rating:</span>
                    <span style={{ color: C.txt1, fontWeight: 'bold' }}>⭐ {vendor.rating || 'New'}</span>
                  </div>
                  <div className="mt-4">
                    <span style={{ color: C.txt2, display: 'block', marginBottom: '0.5rem' }}>Description:</span>
                    <p style={{ color: C.txt1, fontSize: '0.875rem', lineHeight: '1.5', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {vendor.description || 'No description provided.'}
                    </p>
                  </div>
                </div>

                <Link 
                  to={`/vendors/${vendor.type}/${vendor._id}`}
                  style={{ 
                    background: '#0B71B9', 
                    color: '#fff', 
                    textAlign: 'center', 
                    padding: '0.75rem', 
                    borderRadius: '12px', 
                    fontWeight: 'bold',
                    textDecoration: 'none',
                    display: 'block',
                    marginBottom: '0.5rem'
                  }}
                >
                  View Profile
                </Link>
                <button
                  style={{ 
                    background: 'transparent', 
                    color: '#C9A84C', 
                    textAlign: 'center', 
                    padding: '0.75rem', 
                    borderRadius: '12px', 
                    border: '1px solid #C9A84C',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    width: '100%'
                  }}
                >
                  Request Quote
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}