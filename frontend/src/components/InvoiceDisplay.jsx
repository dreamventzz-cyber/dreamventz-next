import React from "react";
import {
  FiDownload,
  FiPrinter,
  FiX,
  FiArrowRight,
  FiCheckCircle,
} from "react-icons/fi";

const InvoiceDisplay = ({
  invoice,
  onClose,
  showActions = true,
  onGoToBookings,
}) => {
  if (!invoice) return null;

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
      : "N/A";

  const formatCurrency = (amount) =>
    `₹${(amount || 0).toLocaleString("en-IN")}`;

  const getStatusColor = (status) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800 border-green-300";
      case "partially_paid":
        return "bg-orange-100 text-orange-800 border-orange-300";
      case "issued":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "overdue":
        return "bg-red-100 text-red-800 border-red-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const paidAmount = invoice.payment?.paidAmount || 0;
  const remainingAmount = invoice.payment?.remainingAmount || 0;
  const totalAmount = invoice.pricing?.total || 0;
  const paymentType = invoice.payment?.paymentType;
  const isPaid =
    invoice.payment?.status === "paid" || remainingAmount === 0;

  const handleDownload = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/invoice/${invoice._id}/download`,
        { method: "GET", credentials: "include" }
      );

      if (!response.ok) throw new Error("Download failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${invoice.invoiceNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      alert("Failed to download invoice.");
    }
  };

  const handlePrint = () => window.print();

  return (
    <div className="bg-white min-h-screen print:min-h-0">

      {/* ===== TOP BAR ===== */}
      {showActions && (
        <div className="sticky top-0 z-10 bg-white border-b shadow-sm print:hidden">
          <div className="max-w-4xl mx-auto px-4 py-3 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <FiCheckCircle className="w-6 h-6 text-green-500" />
              <span className="text-lg font-semibold text-gray-800">
                Payment Successful
              </span>
            </div>

            <div className="flex items-center gap-2">
              {!invoice.disableDownload && (
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#0B71B9] text-white rounded-lg hover:bg-[#001B44] font-semibold"
                >
                  <FiDownload className="w-4 h-4" />
                  Download
                </button>
              )}

              <button
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2.5 border rounded-lg"
              >
                <FiPrinter className="w-4 h-4" />
                Print
              </button>

              {onClose && (
                <button onClick={onClose} className="p-2">
                  <FiX className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===== INVOICE BODY ===== */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="border rounded-xl shadow-lg overflow-hidden">

          {/* HEADER */}
          <div className="bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white px-8 py-6 flex justify-between">
            <div>
              <h1 className="text-3xl font-bold">DreamVentz</h1>
              <p className="text-sm">Event Management & Planning</p>
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold">INVOICE</h2>
              <p>#{invoice.invoiceNumber}</p>
            </div>
          </div>

          {/* META */}
          <div className="bg-pink-50 px-8 py-3 flex justify-between items-center text-sm border-b">
            <div className="flex gap-6">
              <span><strong>Date:</strong> {formatDate(invoice.invoiceDate)}</span>
              <span><strong>Due:</strong> {formatDate(invoice.dueDate)}</span>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(invoice.status)}`}>
              {(invoice.status || "issued").toUpperCase()}
            </span>
          </div>

          {/* BILL + SERVICE */}
          <div className="px-8 py-6 grid md:grid-cols-2 gap-8 border-b">
            <div>
              <h3 className="font-semibold mb-2">Bill To</h3>
              <p className="font-semibold">{invoice.customerInfo?.name}</p>
              <p className="text-sm text-gray-600">{invoice.customerInfo?.email}</p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Service Details</h3>
              <p className="font-semibold">{invoice.serviceDetails?.name}</p>
              <p className="text-sm text-gray-600">
                {formatDate(invoice.serviceDetails?.eventDate)}
              </p>
            </div>
          </div>

          {/* LINE ITEMS */}
          <div className="px-8 py-6 border-b">
            <table className="w-full">
              <thead>
                <tr className="bg-[#0B71B9] text-white">
                  <th className="text-left py-3 px-4">Description</th>
                  <th className="text-right py-3 px-4">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-3 px-4">Service Charges</td>
                  <td className="py-3 px-4 text-right">
                    {formatCurrency(invoice.pricing?.subtotal)}
                  </td>
                </tr>
                <tr className="border-t font-bold">
                  <td className="py-3 px-4">Total</td>
                  <td className="py-3 px-4 text-right text-[#0B71B9]">
                    {formatCurrency(totalAmount)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* PAYMENT SUMMARY */}
          <div className="px-8 py-6 bg-gray-50">
            <div className="flex justify-between py-2">
              <span>Total Amount</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>
            <div className="flex justify-between py-2 text-green-600 font-semibold">
              <span>Paid</span>
              <span>{formatCurrency(paidAmount)}</span>
            </div>
            <div className="flex justify-between py-2 font-semibold">
              <span>Balance Due</span>
              <span>{formatCurrency(remainingAmount)}</span>
            </div>

            {paymentType && (
              <div className="mt-3 text-center">
                <span className="px-4 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800">
                  {paymentType === "full"
                    ? "FULLY PAID"
                    : "PARTIAL PAYMENT"}
                </span>
              </div>
            )}
          </div>

          {/* FOOTER */}
          <div className="bg-gradient-to-r from-pink-600 to-pink-500 text-white px-8 py-3 text-center">
            Thank you for choosing DreamVentz!
          </div>
        </div>

        {/* Bottom Actions */}
        {onGoToBookings && (
          <div className="mt-6 text-center print:hidden">
            <button
              onClick={onGoToBookings}
              className="flex items-center gap-2 px-8 py-3 border-2 border-pink-600 text-pink-600 rounded-lg font-bold mx-auto"
            >
              Go to My Bookings
              <FiArrowRight />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoiceDisplay;
