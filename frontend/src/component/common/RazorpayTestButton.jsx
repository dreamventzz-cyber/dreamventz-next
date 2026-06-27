import React from "react";

const RazorpayTestButton = () => {
  const openRazorpay = () => {
    if (!window.Razorpay) {
      alert("Razorpay script not loaded!");
      return;
    }
    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_d55UvTqeBgBHVy", // fallback to test key
      amount: 10000, // 100 INR in paise
      currency: "INR",
      name: "Dream Ventz Test",
      description: "Test Payment",
      handler: function (response) {
        alert("Payment Success!\nPayment ID: " + response.razorpay_payment_id);
      },
      prefill: {
        name: "Test User",
        email: "test@example.com",
        contact: "9999999999"
      },
      theme: { color: "#0B71B9" }
    };
    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  return (
    <button onClick={openRazorpay} style={{padding: '10px 20px', background: '#0B71B9', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer'}}>
      Test Razorpay Popup
    </button>
  );
};

export default RazorpayTestButton; 