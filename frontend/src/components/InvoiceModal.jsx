import React, { useState, useEffect, useCallback } from "react";
import InvoiceDisplay from "./InvoiceDisplay";

const InvoiceModal = ({
  bookingId,
  invoiceId,
  invoiceData,
  isOpen,
  onClose,
  onGoToBookings,
}) => {
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchInvoice = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let url = "";

      if (invoiceId) {
        url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/invoice/${invoiceId}`;
      } else if (bookingId) {
        url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/invoice/booking/${bookingId}`;
      }

      if (!url) return;

      const response = await fetch(url, {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch invoice");
      }

      setInvoice(data.invoice);
    } catch (err) {
      console.error("Error fetching invoice:", err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [bookingId, invoiceId]);

  useEffect(() => {
    if (!isOpen) return;

    // If invoice data is directly provided (like after payment verification)
    if (invoiceData) {
      setInvoice(invoiceData);
      setLoading(false);
      setError(null);
      return;
    }

    // Otherwise fetch from backend
    if (bookingId || invoiceId) {
      fetchInvoice();
    }
  }, [isOpen, invoiceData, bookingId, invoiceId, fetchInvoice]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl">

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#0B71B9] mb-4"></div>
            <p className="text-gray-600 text-lg">Loading your invoice...</p>
          </div>

        ) : error ? (
          /* Error State */
          <div className="p-10 text-center">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              Error Loading Invoice
            </h3>
            <p className="text-gray-600 mb-6">{error}</p>

            <button
              onClick={onGoToBookings || onClose}
              className="px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors font-semibold"
            >
              Go to My Bookings
            </button>
          </div>

        ) : invoice ? (
          /* Success State */
          <InvoiceDisplay
            invoice={invoice}
            onClose={onClose}
            showActions={true}
            onGoToBookings={onGoToBookings}
          />
        ) : (
          /* Empty State */
          <div className="p-10 text-center">
            <p className="text-gray-600 text-lg mb-4">
              No invoice found
            </p>
            <button
              onClick={onGoToBookings || onClose}
              className="px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors font-semibold"
            >
              Go to My Bookings
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default InvoiceModal;
