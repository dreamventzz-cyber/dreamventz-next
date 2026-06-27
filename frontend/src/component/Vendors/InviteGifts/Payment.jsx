import React, { useState } from "react";
import toast, { Toaster } from "react-hot-toast";

const PaymentPage = () => {
  const [amount, setAmount] = useState(499); // Dynamic amount if needed
  const [loading, setLoading] = useState(false);

  const API_BASE_URL =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3000";

  const handlePayment = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/payment/create-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount: amount * 100 }), // Amount in paise
      });

      if (!response.ok)
        throw new Error(`Failed with status: ${response.status}`);

      const data = await response.json();
      if (data?.success && data?.orderId) {
        handlePaymentVerify(data);
      } else {
        throw new Error(data?.message || "Unable to create order");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentVerify = (orderData) => {
    if (!window.Razorpay) {
      toast.error("Payment gateway is not available.");
      return;
    }

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: orderData.amount,
      currency: orderData.currency || 'INR',
      name: "Dream Ventz",
      description: "Invite Gift Payment",
      order_id: orderData.orderId,
      handler: async (response) => {
        try {
          const verifyRes = await fetch(`${API_BASE_URL}/api/payment/verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: orderData.orderId,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature
            }),
          });

          const verifyData = await verifyRes.json();
          if (verifyData?.success) {
            toast.success(verifyData.message || "Payment successful!");
          } else {
            throw new Error("Payment verification failed.");
          }
        } catch (error) {
          console.error(error);
          toast.error("Payment verification failed.");
        }
      },
      theme: { color: "#0B71B9" },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <Toaster />
      <div className="bg-white p-6 shadow-lg rounded">
        <h1 className="text-xl font-bold mb-3">Checkout</h1>
        <div className="flex justify-between">
          <p>Amount:</p>
          <p>₹{amount}</p>
        </div>
        <button
          onClick={handlePayment}
          disabled={loading}
          className={`mt-4 w-full ${
            loading ? "bg-gray-400" : "bg-blue-500"
          } text-white p-2 rounded`}
        >
          {loading ? "Processing..." : "Pay Now"}
        </button>
      </div>
    </div>
  );
};

export default PaymentPage;
