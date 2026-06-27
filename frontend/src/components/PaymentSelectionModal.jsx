import React, { useState } from "react";
import { X, CreditCard, DollarSign, AlertCircle } from "lucide-react";

const PaymentSelectionModal = ({
  isOpen,
  onClose,
  totalAmount,
  onPaymentSelect,
}) => {
  const [paymentType, setPaymentType] = useState("full");
  const [partialAmount, setPartialAmount] = useState("");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handlePartialAmountChange = (e) => {
    const value = e.target.value;
    setPartialAmount(value);
    setError("");

    const amount = parseFloat(value);

    if (value && (isNaN(amount) || amount <= 0)) {
      setError("Please enter a valid amount");
    } else if (amount > totalAmount) {
      setError("Amount cannot exceed total amount");
    }
  };

  const handleSubmit = () => {
    if (paymentType === "full") {
      onPaymentSelect({
        paymentType: "full",
        amount: totalAmount,
        remainingAmount: 0,
        isFullPayment: true,
      });
      onClose();
      return;
    }

    const amount = parseFloat(partialAmount);

    if (!amount || isNaN(amount) || amount <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    if (amount > totalAmount) {
      setError("Amount cannot exceed total amount");
      return;
    }

    onPaymentSelect({
      paymentType: "partial",
      amount,
      remainingAmount: totalAmount - amount,
      isFullPayment: false,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 relative">

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X size={24} />
        </button>

        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            Select Payment Option
          </h2>
          <p className="text-gray-600 text-sm">
            Choose how you want to pay for this booking
          </p>
        </div>

        {/* Total Amount */}
        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          <div className="text-sm text-gray-600">Total Amount</div>
          <div className="text-3xl font-bold text-[#0B71B9]">
            ₹{totalAmount.toLocaleString("en-IN")}
          </div>
        </div>

        {/* Payment Options */}
        <div className="space-y-4 mb-6">

          {/* FULL PAYMENT */}
          <div
            onClick={() => setPaymentType("full")}
            className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
              paymentType === "full"
                ? "border-[#0B71B9] bg-blue-50"
                : "border-gray-200 hover:border-[#0B71B9]"
            }`}
          >
            <div className="flex items-center">
              <div
                className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                  paymentType === "full"
                    ? "border-[#0B71B9]"
                    : "border-gray-300"
                }`}
              >
                {paymentType === "full" && (
                  <div className="w-3 h-3 rounded-full bg-[#0B71B9]" />
                )}
              </div>

              <CreditCard className="mr-3 text-[#0B71B9]" size={20} />

              <div>
                <div className="font-semibold text-gray-800">
                  Pay Full Amount
                </div>
                <div className="text-sm text-gray-600">
                  Pay ₹{totalAmount.toLocaleString("en-IN")} now
                </div>
              </div>
            </div>
          </div>

          {/* PARTIAL PAYMENT */}
          <div
            onClick={() => setPaymentType("partial")}
            className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
              paymentType === "partial"
                ? "border-[#0B71B9] bg-blue-50"
                : "border-gray-200 hover:border-[#0B71B9]"
            }`}
          >
            <div className="flex items-center mb-3">
              <div
                className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                  paymentType === "partial"
                    ? "border-[#0B71B9]"
                    : "border-gray-300"
                }`}
              >
                {paymentType === "partial" && (
                  <div className="w-3 h-3 rounded-full bg-[#0B71B9]" />
                )}
              </div>

              <DollarSign className="mr-3 text-[#0B71B9]" size={20} />

              <div>
                <div className="font-semibold text-gray-800">
                  Pay Partial Amount
                </div>
                <div className="text-sm text-gray-600">
                  Pay some now, rest later
                </div>
              </div>
            </div>

            {paymentType === "partial" && (
              <div className="ml-8">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter Amount
                </label>

                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    ₹
                  </span>
                  <input
                    type="number"
                    value={partialAmount}
                    onChange={handlePartialAmountChange}
                    className="w-full pl-8 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#0B71B9] text-black"
                    min="1"
                    max={totalAmount}
                  />
                </div>

                {partialAmount && !error && (
                  <div className="mt-3 text-sm bg-blue-50 p-3 rounded-lg">
                    <div className="flex justify-between">
                      <span>Paying:</span>
                      <span>
                        ₹{parseFloat(partialAmount || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="flex justify-between font-semibold text-[#0B71B9]">
                      <span>Remaining:</span>
                      <span>
                        ₹{(
                          totalAmount -
                          parseFloat(partialAmount || 0)
                        ).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center">
            <AlertCircle className="text-red-600 mr-2" size={18} />
            <span className="text-sm text-red-700">{error}</span>
          </div>
        )}

        {/* ACTIONS */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 border rounded-lg"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            disabled={paymentType === "partial" && (!partialAmount || error)}
            className="flex-1 px-4 py-3 bg-[#0B71B9] text-white rounded-lg disabled:bg-gray-300"
          >
            Proceed to Pay
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSelectionModal;
