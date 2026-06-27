const CancellationRefund = () => {
  return (
    <div className="min-h-screen bg-gray-100 py-16 px-6">
      <div className="max-w-4xl mx-auto">

        <h1 className="text-5xl font-bold text-center text-gray-900 mb-12">
          Cancellation & Refund Policy
        </h1>

        <div className="space-y-6">

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              1. Booking Confirmation
            </h2>

            <p className="text-gray-600">
                A booking is considered confirmed once:
            </p>

            <ul className="list-disc ml-6 text-gray-600 mt-3 space-y-1">
              <li>The booking fee is paid, or</li>
              <li>An advance payment is made toward the event.</li>
            </ul>

            <p className="text-gray-600 mt-3">
                All confirmed bookings are subject to this cancellation policy.
            </p>
          </section>


          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              2. Booking Fee
            </h2>

            <p className="text-gray-600">
             The booking fee paid to DreamVentz is:
            </p>

            <ul className="list-disc ml-6 text-gray-600 mt-3 space-y-1">
                <li>Non-refundable</li>
                <li>Used to initiate vendor coordination and booking confirmation</li>
            </ul>

            <p className="text-gray-600 mt-3">
                This ensures only serious inquiries proceed further.
            </p>
          </section>


          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              3. Venue & Vendor Cancellation Terms
            </h2>

            <p className="text-gray-600">
              Cancellation policies for venues and vendors vary based on:
            </p>

            <ul className="list-disc ml-6 text-gray-600 mt-3 space-y-1">
                <li>Event date</li>
                <li>Notice period</li>
                <li>Custom package agreements</li>
            </ul>

            <p className="text-gray-600">
              General guideline:
            </p>

            <ul className="list-disc ml-6 text-gray-600 mt-3 space-y-1">
                <li>Cancellation 30+ days before event: Partial refund (subject to vendor terms)</li>
                <li>Cancellation 7-30 days before event: Limited refund (if applicable)</li>
                <li>Cancellation within 7 days: No refund</li>
            </ul>

            <p className="text-gray-600 mt-3">
                Final refund eligibility depends on vendor agreements.
            </p>
          </section>


          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              4. Rescheduling Policy
            </h2>

            <p className="text-gray-600">
              Rescheduling requests are subject to:
            </p>

            <ul className="list-disc ml-6 text-gray-600 mt-3 space-y-1">
                <li>Venue availability</li>
                <li>Vendor availability</li>
                <li>Revised pricing if applicable</li>
            </ul>

            <p className="text-gray-600 mt-3">
                Rescheduling is not guranteed and depends on confirmation from all involved service providers.
            </p>
          </section>


          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              5. DreamVentz Coordination Services
            </h2>

            <p className="text-gray-600">
              Coordination service charges are non-refundable once:
            </p>

            <ul className="list-disc ml-6 text-gray-600 mt-3 space-y-1">
                <li>Vendor confirmations are completed</li>
                <li>Event coordinations process has begun</li>
            </ul>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              6. Force Majeure
            </h2>

            <p className="text-gray-600">
              DreamVentz shall not be liable for cancellations due to circumstances beyond control, including but not limited to:
            </p>

            <ul className="list-disc ml-6 text-gray-600 mt-3 space-y-1">
                <li>Government restrictions</li>
                <li>Natural disasters</li>
                <li>Public emergencies</li>
            </ul>

            <p className="text-gray-600 mt-3">
                In such cases, we will assist in rescheduling wherever possible.
            </p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              7. Refund Processing
            </h2>

            <p className="text-gray-600">
              If eligible, refunds will be processed within:
            </p>

            <p className="text-gray-600">
              7-14 working days
            </p>

            <p className="text-gray-600">
              Refund method:
            </p>

            <ul className="list-disc ml-6 text-gray-600 mt-3 space-y-1">
                <li>Same mode as payment</li>
            </ul>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              8. Contact for Cancellations Requests
            </h2>

            <p className="text-gray-600">
              All cancellation requests must be submitted via:
            </p>

            <ul className="list-disc ml-6 text-gray-600 mt-3 space-y-1">
                <li>Registered email, or</li>
                <li>Official DreamVentz support channel</li>
            </ul>

            <p className="text-gray-600 mt-3">
                Verbal cancellations are not valid.
            </p>
          </section>

        </div>

      </div>
    </div>
  );
};

export default CancellationRefund;