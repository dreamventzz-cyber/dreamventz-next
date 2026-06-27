const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-gray-100 py-16 px-6">
      <div className="max-w-4xl mx-auto">

        <h1 className="text-5xl font-bold text-center text-gray-900 mb-12">
          Privacy Policy
        </h1>

        <div className="space-y-6">

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">1. Information We Collect</h2>
            <p className="text-gray-600">We may collect:</p>
            <ul className="list-disc ml-6 text-gray-600 mt-2 space-y-1">
              <li>Name</li>
              <li>Phone number</li>
              <li>Email address</li>
              <li>Event details</li>
              <li>Payment information (processed securely via payment gateways)</li>
            </ul>
            <p className="text-gray-600 mt-2">We do not store full payment card details.</p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">2. How We Use Your Information</h2>
            <p className="text-gray-600">Your information is used to:</p>
            <ul className="list-disc ml-6 text-gray-600 mt-2 space-y-1">
              <li>Process event bookings</li>
              <li>Coordinate with venues and vendors</li>
              <li>Provide event updates</li>
              <li>Improve our platform</li>
              <li>Send relevant notifications</li>
            </ul>
            <p className="text-gray-600 mt-2">We do not sell user data.</p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">3. Vendor Information</h2>
            <p className="text-gray-600">Vendor details collected during onboarding are used to:</p>
            <ul className="list-disc ml-6 text-gray-600 mt-2 space-y-1">
              <li>Manage bookings</li>
              <li>Display venue listings</li>
              <li>Process commissions</li>
              <li>Maintain service quality</li>
            </ul>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">4. Communication Policy</h2>
            <p className="text-gray-600">By using DreamVentz, you consent to receiving:</p>
            <ul className="list-disc ml-6 text-gray-600 mt-2 space-y-1">
              <li>Booking confirmations</li>
              <li>Payment reminders</li>
              <li>Event updates</li>
              <li>Service-related notifications</li>
            </ul>
            <p className="text-gray-600 mt-2">You may opt out of promotional messages anytime.</p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">5. Data Security</h2>
            <p className="text-gray-600">
              We implement security measures to protect user data.
            </p>
            <p className="text-gray-600 mt-2">
              However, no online platform can guarantee 100% security.
            </p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">6. Data Sharing</h2>
            <p className="text-gray-600">We share necessary information only with:</p>
            <ul className="list-disc ml-6 text-gray-600 mt-2 space-y-1">
              <li>Confirmed venues</li>
              <li>Assigned vendors</li>
              <li>Payment processing partners</li>
            </ul>
            <p className="text-gray-600 mt-2">Information is shared strictly for booking fulfillment.</p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">7. Cookies & Tracking</h2>
            <p className="text-gray-600">DreamVentz may use cookies to:</p>
            <ul className="list-disc ml-6 text-gray-600 mt-2 space-y-1">
              <li>Improve user experience</li>
              <li>Track site performance</li>
              <li>Analyze visitor behavior</li>
            </ul>
            <p className="text-gray-600 mt-2">Users can disable cookies in browser settings.</p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">8. Data Retention</h2>
            <p className="text-gray-600">We retain information only as long as necessary for:</p>
            <ul className="list-disc ml-6 text-gray-600 mt-2 space-y-1">
              <li>Booking records</li>
              <li>Legal compliance</li>
              <li>Platform improvement</li>
            </ul>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">9. Policy Updates</h2>
            <p className="text-gray-600">
              DreamVentz reserves the right to update this policy at any time.
            </p>
            <p className="text-gray-600 mt-2">
              Changes will be reflected on this page.
            </p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">10. Contact Us</h2>
            <p className="text-gray-600">
              For privacy-related concerns, contact:
              <span className="text-blue-600 font-medium ml-1">
                support@dreamventz.com
              </span>
            </p>
          </section>

        </div>

      </div>
    </div>
  );
};

export default PrivacyPolicy;