import { useState } from "react";
import { QrReader } from "react-qr-reader";

const AdminQRScanner = () => {
  const [openCamera, setOpenCamera] = useState(false);
  const [ticketData, setTicketData] = useState(null);
  const [error, setError] = useState("");

  const handleScan = async (result, err) => {
    if (result?.text) {
      const qrValue = result.text; // ticket number from QR
      setOpenCamera(false);
      fetchTicketDetails(qrValue);
    }
  };

  const fetchTicketDetails = async (ticketNo) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/checkin/${ticketNo}`,
        { method: "POST" }
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Invalid QR");
        setTicketData(null);
      } else {
        setTicketData(data);
        setError("");
      }
    } catch {
      setError("Server error");
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">QR Scan Check-In</h2>

      <button
        onClick={() => setOpenCamera(true)}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        Open Camera
      </button>

      {openCamera && (
        <div className="mt-4 w-[300px]">
          <QrReader
            constraints={{ facingMode: "environment" }}
            onResult={handleScan}
            style={{ width: "100%" }}
          />
          <button
            className="mt-2 text-red-500"
            onClick={() => setOpenCamera(false)}
          >
            Close Camera
          </button>
        </div>
      )}

      {error && <p className="text-red-500 mt-4">{error}</p>}

      {ticketData && (
        <div className="mt-4 border p-4 rounded bg-green-50">
          <p><b>Ticket No:</b> {ticketData.ticketNo}</p>
          <p><b>Name:</b> {ticketData.name}</p>
          <p><b>Event:</b> {ticketData.event}</p>
          <p><b>Amount:</b> ₹{ticketData.amount}</p>
          <p className="text-green-700 font-bold">Checked In ✔</p>
        </div>
      )}
    </div>
  );
};

export default AdminQRScanner;
