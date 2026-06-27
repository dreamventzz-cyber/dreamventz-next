import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

const ScanTicketSheet = ({ open, onClose }) => {
  const scannerRef = useRef(null);

  const [token, setToken] = useState(null);
  const [ticket, setTicket] = useState(null);
  const [status, setStatus] = useState(null); // FRESH | USED
  const [step, setStep] = useState("INIT");   // INIT | READY | SCANNED | CHECKED_IN
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /* ---------------- RESET EVERYTHING ---------------- */
  const resetAll = async () => {
    if (scannerRef.current) {
      await scannerRef.current.stop();
      await scannerRef.current.clear();
      scannerRef.current = null;
    }

    setToken(null);
    setTicket(null);
    setStatus(null);
    setStep("INIT");
    setLoading(false);
    setError(null);

    const reader = document.getElementById("qr-reader");
    if (reader) reader.innerHTML = "";
  };

  /* Reset when sheet closes */
  useEffect(() => {
    if (!open) resetAll();
  }, [open]);

  /* ---------------- CAMERA SCAN ---------------- */
const startCamera = async () => {
  setError(null); // ❌ do NOT reset everything here

  const scanner = new Html5Qrcode("qr-reader");
  scannerRef.current = scanner;

  try {
    await scanner.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: 240 },
      async (decodedText) => {
        await scanner.stop();
        await scanner.clear();
        scannerRef.current = null;

        setToken(decodedText);
        setStep("READY");
      }
    );
  } catch {
    setError("Camera not available. Please upload QR image.");
    // ✅ DO NOT block upload
  }
};

  /* ---------------- IMAGE UPLOAD ---------------- */
const handleUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  setError(null); // allow retry

  try {
    const scanner = new Html5Qrcode("qr-reader");
    const decodedText = await scanner.scanFile(file, true);
    setToken(decodedText);
    setStep("READY");
  } catch {
    setError("Invalid or unreadable QR image");
  }
};


  /* ---------------- /scan ---------------- */
  const proceedScan = async () => {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${BACKEND_URL}/tickets/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Invalid ticket");
      }

      setTicket(data.data);
      console.log("SCAN STATUS:", data.data);
      setStatus(data.status);
      setStep("SCANNED");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- /check-in ---------------- */
  const allowEntry = async () => {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${BACKEND_URL}/tickets/check-in`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Check-in failed");
      }

      setTicket(data.data);
      setStatus("USED");
      setStep("CHECKED_IN");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- RENDER ---------------- */
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end md:items-center justify-center px-2">
      
      {/* SHEET */}
      <div
        className="
          bg-neutral-900
          w-full
          md:max-w-lg
          lg:max-w-xl
          max-h-[85vh]
          rounded-t-3xl md:rounded-2xl
          shadow-2xl
          overflow-hidden
        "
      >
        {/* HEADER */}
        <div className="sticky top-0 z-10 bg-neutral-900 border-b border-neutral-800 px-6 py-4 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-white">Ticket Scanner</h2>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white text-xl"
          >
            ✕
          </button>
        </div>

        {/* CONTENT */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">

          {/* CAMERA PREVIEW */}
         {/* CAMERA PREVIEW */}
<div
  id="qr-reader"
  className="
    w-full
    max-w-[260px]
    mx-auto
    aspect-square
    bg-neutral-800
    border border-neutral-700
    rounded-xl
    flex items-center justify-center
    overflow-hidden
  "
>
  <span className="text-neutral-500 text-sm">Camera Preview</span>
</div>


          {/* INIT */}
          {step === "INIT" && (
            <>
              <button
                onClick={startCamera}
                className="w-full bg-rose-600 hover:bg-rose-700 py-3 rounded-xl font-semibold transition"
              >
                📷 Open Camera
              </button>

              <label className="block w-full bg-neutral-800 hover:bg-neutral-700 py-3 rounded-xl text-center cursor-pointer transition">
                📁 Upload QR Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  className="hidden"
                />
              </label>
            </>
          )}

          {/* READY */}
          {step === "READY" && (
            <button
              onClick={proceedScan}
              className="w-full bg-blue-600 hover:bg-blue-700 py-3 rounded-xl font-semibold transition"
            >
              ▶️ Proceed
            </button>
          )}

          {/* SCANNED */}
          {step === "SCANNED" && ticket && (
            <div className="bg-neutral-800 rounded-xl p-5 space-y-2">
              <p className="text-xl font-semibold">{ticket.eventName}</p>
              <p className="text-lg text-neutral-300">👤 {ticket.guestDetails.name}</p>
              <p className="text-lg text-neutral-300">📧 {ticket.guestDetails.email}</p>
              <p className="text-lg text-neutral-300">📞 {ticket.guestDetails.phone}</p>
              <p className="text-md text-neutral-400">
                Booking ID: {ticket.uniqueBookingId}
              </p>

              {status === "FRESH" ? (
                <button
                  onClick={allowEntry}
                  className="mt-4 w-full bg-green-600 hover:bg-green-700 py-2.5 rounded-xl font-semibold transition"
                >
                  ✅ Allow Entry
                </button>
              ) : (
                <div className="mt-4 text-center text-red-400 font-semibold">
                  ❌ Ticket Already Used
                </div>
              )}
            </div>
          )}

          {/* CHECKED IN */}
          {step === "CHECKED_IN" && (
            <div className="bg-green-700/20 border border-green-600 rounded-xl p-5 text-center">
              <p className="text-lg font-semibold text-green-400">
                ✅ Successfully Checked In
              </p>
              <p className="text-sm text-neutral-300 mt-1">
                {ticket.guestName}
              </p>
            </div>
          )}

          {loading && (
            <p className="text-center text-yellow-400">Processing…</p>
          )}

          {error && (
            <p className="text-center text-red-400">❌ {error}</p>
          )}

          {(step === "SCANNED" || step === "CHECKED_IN") && (
            <button
              onClick={resetAll}
              className="w-full bg-neutral-800 hover:bg-neutral-700 py-2.5 rounded-xl transition"
            >
              🔁 Start New Scan
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScanTicketSheet;
