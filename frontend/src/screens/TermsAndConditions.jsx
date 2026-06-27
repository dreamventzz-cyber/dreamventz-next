import { motion } from 'framer-motion';

const TermsAndConditions = () => {
  return (
    <div className="min-h-screen bg-gray-100 py-16 px-6">
      <div className="max-w-4xl mx-auto">

        <h1 className="text-5xl font-bold text-center text-gray-900 mb-12">
          Terms & Conditions
        </h1>

        <div className="space-y-6">

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              1. Nature of DreamVentz Services
            </h2>
            <p className="text-gray-600">
              DreamVentz operates as a structured event booking and coordination platform.
            </p>
            <p className="text-gray-600 mt-2">We:</p>
            <ul className="list-disc ml-6 text-gray-600 mt-2 space-y-1">
              <li>Facilitate venue and vendor selection</li>
              <li>Manage vendor confirmations</li>
              <li>Coordinate communication</li>
              <li>Track event progress</li>
              <li>Oversee execution as per agreed scope</li>
            </ul>
            <p className="text-gray-600 mt-3">
              DreamVentz acts as the primary coordination point between clients and service providers.
              However, individual service providers remain responsible for executing their specific
              services (e.g., catering, decor, photography).
            </p>
          </section>

          {/* Sections 2 through 14 - kept exactly as your original code */}
          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">2. Scope of Responsibility</h2>
            <ul className="list-disc ml-6 text-gray-600 space-y-1">
              <li>Coordinating booked vendors</li>
              <li>Ensuring vendors are aligned with agreed requirements</li>
              <li>Managing timelines and communication</li>
            </ul>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">3. Booking Confirmation</h2>
            <p className="text-gray-600">An event is considered confirmed when booking fee is paid or advance is made.</p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">4. Pricing & Payments</h2>
            <p className="text-gray-600">Final pricing depends on guest count and customizations. Fees may be collected on behalf of vendors.</p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">5. Coordination Services</h2>
            <p className="text-gray-600">Coordination charges are separate and non-refundable once services begin.</p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">6. Vendor & Venue Standards</h2>
            <p className="text-gray-600">DreamVentz assists in resolution if a vendor fails to perform.</p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">7. Cancellation & Refund</h2>
            <p className="text-gray-600">Refunds are processed within 7-14 working days. Booking fees are generally non-refundable.</p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">8. Client responsibilities</h2>
            <ul className="list-disc ml-6 text-gray-600 space-y-1">
              <li>Provide accurate event details</li>
              <li>Make scheduled payments</li>
            </ul>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">9. Vendor Responsibilities</h2>
            <p className="text-gray-600">Vendors must honor confirmed pricing and service standards.</p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">10. Limitation of Liability</h2>
            <p className="text-gray-600">Liability shall not exceed the amount of coordination fees paid.</p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">11. Force Majeure</h2>
            <p className="text-gray-600">Not responsible for natural disasters or government restrictions.</p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">12. Intellectual Property</h2>
            <p className="text-gray-600">All technology and branding remain property of DreamVentz.</p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">13. Dispute Resolution</h2>
            <p className="text-gray-600">Parties agree to attempt amicable resolution first.</p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">14. Acceptance of Terms</h2>
            <p className="text-gray-600">By booking or onboarding, you agree to these terms.</p>
          </section>

          {/* ADDED SECTION 15: SPECIFIC FOR THE ₹999 SERVICE */}
          <section className="bg-white rounded-xl shadow-sm p-6 border border-blue-200">
            <h2 className="text-xl font-bold text-[#001B44] mb-2">
              15. Vendor Match curated Service (₹999)
            </h2>
            <ul className="list-disc ml-6 text-gray-700 space-y-2 text-sm">
              <li>The ₹999 fee is a coordination fee for sourcing and vetting vendors.</li>
              <li>This fee becomes <span className="font-bold">non-refundable</span> once the sourcing process begins.</li>
              <li>The full ₹999 amount is <span className="font-bold">deducted from your final bill</span> when you book a vendor through us.</li>
              <li>We aim to provide quotes within 24-48 hours.</li>
            </ul>
          </section>

        </div>
      </div>
    </div>
  );
};

export default TermsAndConditions;