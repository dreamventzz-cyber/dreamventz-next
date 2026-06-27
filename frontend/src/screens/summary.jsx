const BookingSummary = ({
  event,
  tickets,
  ticketType,
  total,
  formData,
  onBack,
  onProceed,
  loading,
}) => {
  return (
    <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
      <h2 className="text-2xl font-bold text-center mb-6 text-[#0B71B9]">
        Booking Summary
      </h2>

      <div className="space-y-4 text-gray-700">
        <div className="flex justify-between">
          <span>Event</span>
          <span className="font-semibold">{event?.title}</span>
        </div>

        <div className="flex justify-between">
          <span>Date</span>
          <span>{event?.date}</span>
        </div>

        <div className="flex justify-between">
          <span>Time</span>
          <span>{event?.time}</span>
        </div>

        <div className="flex justify-between">
          <span>Ticket Type</span>
          <span>{ticketType}</span>
        </div>

        <div className="flex justify-between">
          <span>Tickets</span>
          <span>{tickets}</span>
        </div>

        <div className="flex justify-between font-bold text-lg">
          <span>Total</span>
          <span>₹{total}</span>
        </div>
      </div>

      <div className="mt-6 border-t pt-4 text-sm text-gray-600">
        <p><b>Name:</b> {formData.name}</p>
        <p><b>Email:</b> {formData.email}</p>
        <p><b>Phone:</b> {formData.phone}</p>
      </div>

      <div className="flex gap-3 mt-8">
        <button
          onClick={onBack}
          className="w-1/2 border py-3 rounded-xl"
        >
          Back
        </button>

        <button
          onClick={onProceed}
          disabled={loading}
          className="w-1/2 bg-[#0B71B9] text-white py-3 rounded-xl font-semibold"
        >
          {loading ? "Processing..." : "Proceed to Pay"}
        </button>
      </div>
    </div>
  );
};

export default BookingSummary;
