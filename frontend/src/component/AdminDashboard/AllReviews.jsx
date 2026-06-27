import { useState, useEffect } from "react";
import axios from "axios";

const AllReviews = () => {
  const [venueReviews, setVenueReviews] = useState([]);
  const [vendorReviews, setVendorReviews] = useState([]);

  useEffect(() => {
    const fetchAllReviews = async () => {
      try {
        const venueRes = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/review/allVenueReviews`);
        const vendorRes = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/review/allVendorReviews`);
        setVenueReviews(venueRes.data.reviews || []);
        setVendorReviews(vendorRes.data.reviews || []);
      } catch (err) {
        console.error("Error fetching all reviews", err);
      }
    };
    fetchAllReviews();
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">All Venue Reviews</h2>
      {venueReviews.map((review, idx) => (
        <div key={idx} className="mb-4 border-b pb-2">
          <div><b>Venue:</b> {review.entityName || review.entityId}</div>
          <div><b>Reviewer:</b> {review.reviewerName || 'Anonymous'} ({review.reviewerEmail || 'No email'})</div>
          <div><b>Rating:</b> {review.rating}</div>
          <div><b>Comment:</b> {review.content}</div>
        </div>
      ))}
      <h2 className="text-2xl font-bold mb-4 mt-8">All Vendor Reviews</h2>
      {vendorReviews.map((review, idx) => (
        <div key={idx} className="mb-4 border-b pb-2">
          <div><b>Vendor:</b> {review.entityName || review.entityId}</div>
          <div><b>Reviewer:</b> {review.reviewerName || 'Anonymous'} ({review.reviewerEmail || 'No email'})</div>
          <div><b>Rating:</b> {review.rating}</div>
          <div><b>Comment:</b> {review.content}</div>
        </div>
      ))}
    </div>
  );
};

export default AllReviews; 