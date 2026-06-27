import React, { useEffect, useState } from "react";
import html2canvas from "html2canvas";
import { useSelector } from "react-redux";
import { selectLoggedInUser } from "../component/UserLogin/authSlice";
import { QRCodeCanvas } from "qrcode.react";
import { useLocation, useNavigate } from "react-router-dom";

// --- CONFIGURATION ---
//const BACKEND_URL = "http://localhost:8001/api";
const TICKET_API = `${process.env.NEXT_PUBLIC_BACKEND_URL}/tickets`;

const TestBooking = () => {
  const user = useSelector(selectLoggedInUser);

  const [step, setStep] = useState(1); // 1=form | 1.5=summary | 2=ticket
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [ticket, setTicket] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();

  const { event, tickets, total, ticketType, eventId, eventPagePath } = location.state || {};
  // const eventId = event?._id || event?.id;


  // ✅ Convenience fee (2%) rounded UP
  const convenienceFee = Math.ceil(total * 0.02);
  const finalAmount = total + convenienceFee;

  useEffect(() => {
    // Scroll to top when component mounts or route changes
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    return () => {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "auto";
      }
    };
  }, [location.pathname]);

  useEffect(() => {
    // Check if required booking data is missing
    if (!location.state || !event || total === undefined) {
      console.log("No booking data received, redirecting to home");
      navigate("/", { replace: true });
    }
  }, [location.state, event, total, navigate]);

  // ---------- HELPERS ----------
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ---------- RAZORPAY FLOW ----------
  const handlePayment = async () => {
    if (!user || !user._id) {
      alert("Please login to book the ticket.");
      return;
    }

    setLoading(true);

    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        alert("Razorpay SDK failed to load");
        setLoading(false);
        return;
      }

      const orderRes = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/tickets/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: finalAmount, // ✅ charge final amount
          userId: user._id,
          tickets,
          ticketType,
          eventId: eventId,
        }),
      });

      console.log("EVENT ID USED:", eventId);
      console.log(location.state);


      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.orderId) {
        throw new Error(orderData.message || "Order creation failed");
      }

      const options = {
        key: orderData.key || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: "INR",
        name: "DreamVentz",
        description: event?.title || "Event Booking",
        order_id: orderData.orderId,
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
        },
        theme: { color: "#0B71B9" },

        handler: async (response) => {
          try {
            // 1️⃣ VERIFY PAYMENT (RESTORED)
            const verifyRes = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/tickets/verify`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                userId: user._id,
                eventId: eventId,
              }),
            });

            const verifyData = await verifyRes.json();

            if (!verifyRes.ok) {
              throw new Error(verifyData.message || "Payment verification failed");
            }

            // 2️⃣ FINALIZE TICKET
            const bookingRes = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/guest-book`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,

                amount: finalAmount,
                tickets,
                ticketType,

                eventId: eventId,
                eventName: event?.title,
                eventDate: event?.date,
                eventTime: event?.time,

                guestName: formData.name,
                guestEmail: formData.email,
                guestPhone: formData.phone,

                userId: user._id,
              }),
            });

            const bookingData = await bookingRes.json();

            // ✅ ONLY CHECK HTTP STATUS
            if (!bookingRes.ok) {
              throw new Error(bookingData.message || "Ticket booking failed");
            }
            console.log("✓ Ticket booked successfully");
            console.log(bookingData);
            // 3️⃣ SUCCESS
            setTicket(bookingData.ticket);
            setStep(2);
            setLoading(false);

          } catch (err) {
            console.error(err);
            alert(err.message || "Payment failed");
            setLoading(false);
          }
        },


        modal: {
          ondismiss: () => setLoading(false),
        },
      };

      new window.Razorpay(options).open();
    } catch (err) {
      alert(err.message || "Payment failed");
      setLoading(false);
    }
  };

  const downloadTicket = () => {
    const element = document.getElementById("ticket-download-area");
    html2canvas(element).then((canvas) => {
      const link = document.createElement("a");
      link.download = `DreamVentz-${ticket.uniqueBookingId}.png`;
      link.href = canvas.toDataURL();
      link.click();
    });
  };

  // ---------- UI ----------
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 to-blue-50 font-sans">
      {/* Mobile-friendly header */}
      {step === 1 && eventPagePath && (
        <div className="sticky top-0 z-50 bg-white shadow-sm border-b border-blue-100">
          <div className="max-w-md mx-auto px-4 py-3 flex items-center">
            <button
              onClick={() => {
                window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                navigate(eventPagePath, { replace: true });
              }}
              className="flex items-center text-gray-600 hover:text-[#0B71B9] transition-colors touch-manipulation"
              aria-label="Back to event"
            >
              <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="font-medium">Back</span>
            </button>
            <div className="flex-1 text-center">
              <span className="text-sm font-semibold text-gray-700">Booking</span>
            </div>
            <div className="w-20"></div> {/* Spacer for centering */}
          </div>
        </div>
      )}

      <div className="flex justify-center items-center p-4 min-h-[calc(100vh-64px)]">

        {/* STEP 1 — FORM (LABELS PRESERVED) */}
        {step === 1 && (
          <div className="w-full max-w-md bg-white border border-blue-100 rounded-2xl p-6 md:p-8 shadow-xl">

            <div className="text-center mb-8">
              <h1 className="text-3xl font-extrabold bg-gradient-to-r from-[#0B71B9] to-[#001B44] bg-clip-text text-transparent mb-2">
                {event?.title}
              </h1>
              <p className="text-gray-500">
                {event?.date} • {event?.time}
              </p>
              <p className="text-3xl font-bold text-[#0B71B9] mt-4">
                ₹{total}
              </p>
              <p className="text-sm text-gray-500">
                {tickets} ticket(s)
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setStep(1.5);
              }}
              className="space-y-4"
            >
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider">
                  Full Name
                </label>
                <input
                  name="name"
                  required
                  onChange={handleInputChange}
                  className="w-full bg-white border border-gray-300 rounded-lg p-3 mt-1 focus:border-[#0B71B9] focus:ring-2 focus:ring-blue-200 outline-none"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider">
                  Email Address
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  onChange={handleInputChange}
                  className="w-full bg-white border border-gray-300 rounded-lg p-3 mt-1 focus:border-[#0B71B9] focus:ring-2 focus:ring-blue-200 outline-none"
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider">
                  Phone Number
                </label>
                <input
                  name="phone"
                  type="tel"
                  required
                  onChange={handleInputChange}
                  className="w-full bg-white border border-gray-300 rounded-lg p-3 mt-1 focus:border-[#0B71B9] focus:ring-2 focus:ring-blue-200 outline-none"
                  placeholder="9876543210"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white font-semibold py-4 md:py-3 rounded-xl mt-6 shadow-lg active:scale-95 touch-manipulation min-h-[48px]"
              >
                PAY & BOOK TICKET
              </button>
            </form>
          </div>
        )}

        {/* STEP 1.5 — SUMMARY OVERLAY */}
        {step === 1.5 && (
          <>
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"></div>

            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="w-full max-w-md bg-white border border-blue-100 rounded-2xl p-8 shadow-2xl">

                {/* ✅ Event Header (nice one, like earlier) */}
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-extrabold bg-gradient-to-r from-[#0B71B9] to-[#001B44] bg-clip-text text-transparent mb-1">
                    {event?.title}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {event?.date} • {event?.time}
                  </p>
                </div>

                <h2 className="text-lg font-bold text-center mb-6 text-[#0B71B9]">
                  Booking Summary
                </h2>

                {/* ✅ Pricing + details */}
                <div className="space-y-4 text-sm text-gray-700">
                  <div className="flex justify-between">
                    <span>Tickets</span>
                    <span>{tickets}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Ticket Amount</span>
                    <span>₹{total}</span>
                  </div>

                  <div className="flex justify-between text-gray-500">
                    <span>Convenience Fee (2%)</span>
                    <span>₹{convenienceFee}</span>
                  </div>

                  <div className="flex justify-between font-bold text-base pt-3 border-t">
                    <span>Final Amount</span>
                    <span>₹{finalAmount}</span>
                  </div>
                </div>

                {/* ✅ Actions */}
                <div className="flex gap-3 mt-8">
                  <button
                    onClick={() => setStep(1)}
                    className="w-1/2 border-2 border-gray-300 text-gray-700 py-3 md:py-2.5 rounded-xl font-semibold hover:border-gray-400 active:scale-95 touch-manipulation min-h-[48px]"
                  >
                    Back
                  </button>
                  <button
                    onClick={handlePayment}
                    disabled={loading}
                    className="w-1/2 bg-gradient-to-r from-[#0B71B9] to-[#001B44] text-white py-3 md:py-2.5 rounded-xl font-semibold hover:from-[#001B44] hover:to-[#001B44] disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 touch-manipulation min-h-[48px]"
                  >
                    {loading ? "Processing..." : "Proceed to Pay"}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}


        {/* STEP 2 — TICKET (UNCHANGED) */}
        {step === 2 && ticket && (
          <div className="flex flex-col items-center w-full px-4">
            <h2 className="text-2xl font-bold mb-6 text-green-500 text-center">
              ✅ Booking Confirmed
            </h2>

            {/* 🎟 PREMIUM VERTICAL TICKET */}
            <div
              id="ticket-download-area"
              className="
        w-full max-w-sm
        rounded-2xl
        overflow-hidden
        shadow-2xl
        bg-gradient-to-b from-gray-900 to-gray-950
        border border-[#0B71B9]/40
      "
            >
              {/* Top Accent */}
              <div className="h-2 bg-gradient-to-r from-[#0B71B9] to-[#001B44]" />

              {/* Header */}
              <div className="px-6 py-6 text-center">
                <p className="text-xs tracking-widest text-gray-400 uppercase">
                  DreamVentz
                </p>
                <h1 className="text-xl font-extrabold text-white mt-1 leading-tight">
                  {ticket.eventName}
                </h1>
                <p className="text-sm text-gray-400 mt-2">
                  {event?.date} • {event?.time}
                </p>
              </div>

              {/* Booking ID */}
              <div className="px-6">
                <div className="bg-white rounded-xl py-4 px-3 text-center shadow-md">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Booking ID
                  </p>
                  <p className="mt-1 text-lg font-mono font-extrabold tracking-widest text-gray-900 break-all">
                    {ticket.uniqueBookingId}
                  </p>
                </div>
              </div>

              {/* QR Code */}
              <div className="flex justify-center mt-6">
                <div className="bg-white p-3 rounded-xl shadow-md">
                  <QRCodeCanvas value={ticket.qrToken} size={160} />
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-6 text-center">
                <p className="text-sm text-gray-400">
                  Guest:{" "}
                  <span className="font-medium text-white">
                    {ticket.guestDetails?.name || ticket.guestName}
                  </span>
                </p>
                <p className="mt-2 text-sm font-semibold text-[#0B71B9]">
                  Show this at entry
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 w-full max-w-sm space-y-3 px-4">
              <button
                onClick={downloadTicket}
                className="
          w-full
          bg-gradient-to-r from-[#0B71B9] to-[#001B44]
          text-white
          font-semibold
          py-4 px-6
          rounded-full
          shadow-lg
          hover:from-[#001B44] hover:to-[#001B44]
          transition
          active:scale-95
          touch-manipulation
          min-h-[48px]
          mb-3
        "
              >
                ⬇️ Download Ticket
              </button>

              <div className="grid grid-cols-2 gap-3 w-full">
                <button
                  onClick={() => {
                    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                    if (eventPagePath) {
                      navigate(eventPagePath, { replace: true });
                    } else {
                      navigate("/", { replace: true });
                    }
                  }}
                  className="
            w-full
            bg-white
            border-2 border-[#0B71B9]
            text-[#0B71B9]
            font-semibold
            py-4 px-4
            rounded-full
            shadow-md
            hover:bg-blue-50/50
            transition
            active:scale-95
            touch-manipulation
            min-h-[48px]
          "
                >
                  Back to Events
                </button>

                <button
                  onClick={() => navigate("/user-dashboard", { replace: true })}
                  className="
            w-full
            bg-gradient-to-r from-[#001B44] to-[#0B71B9]
            text-white
            font-semibold
            py-4 px-4
            rounded-full
            shadow-md
            hover:from-[#001B44] hover:to-[#001B44]
            transition
            active:scale-95
            touch-manipulation
            min-h-[48px]
          "
                >
                  My Bookings
                </button>
              </div>
            </div>
          </div>
        )}



      </div>
    </div>
  );
};

export default TestBooking;
