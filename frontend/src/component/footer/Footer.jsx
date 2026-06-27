import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      {/* Top Section */}
      <div className="container mx-auto px-5 py-12 grid grid-cols-1 md:grid-cols-5 gap-10">
        {/* Brand Info */}
        <div className="md:col-span-2">
          <h2 className="text-2xl font-bold mb-4 text-blue-500">
            DreamVentz
          </h2>
          <p className="text-gray-400 leading-relaxed">
            DreamVentz helps you plan unforgettable weddings and events by
            connecting you with trusted vendors, venues, and curated packages
            across India.
          </p>
        </div>

        {/* Explore */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Explore</h3>
          <ul className="space-y-2 text-gray-400">
            <li>
              <Link to="/event-checklist" className="hover:text-white">
                Event Checklist
              </Link>
            </li>
            <li>
              <Link to="/budgetplanner" className="hover:text-white">
                Budget Advisor
              </Link>
            </li>
            <li>
              <Link to="/budgetplanner" className="hover:text-white">
                Event Guest Manager
              </Link>
            </li>
            <li>
              <Link to="/collaboration-tool" className="hover:text-white">
                Collaboration Tool
              </Link>
            </li>
          </ul>
        </div>

        {/* Vendors */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Vendors</h3>
          <ul className="space-y-2 text-gray-400">
            <li>
              <Link to="/event-venues" className="hover:text-white">
                Venues
              </Link>
            </li>
            <li>
              <Link to="/vendors/photographer" className="hover:text-white">
                Photographers
              </Link>
            </li>
            <li>
              <Link to="/vendors/makeup" className="hover:text-white">
                Makeup Artists
              </Link>
            </li>
            <li>
              <Link to="/vendors/decorators" className="hover:text-white">
                Decorators
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Contact Us</h3>
          <p className="text-gray-400 mb-2">
            📞 +91 93215 05018
          </p>
          <p className="text-gray-400 mb-2">
            ✉️ dreamventzz@gmail.com
          </p>
          <p className="text-gray-400 mb-4">
            📍 Mumbai, India
          </p>

          {/* Social Icons */}
          <div className="flex space-x-4 text-lg">
            <a href="https://www.instagram.com/dreamventzofficial/" className="hover:text-blue-500">
              <i className="fab fa-instagram"></i>
            </a>
            <a href="#" className="hover:text-pink-500">
              <i className="fab fa-facebook-f"></i>
            </a>
            <a href="https://www.linkedin.com/company/dreamventz/" className="hover:text-blue-500">
              <i className="fab fa-linkedin-in"></i>
            </a>
            <a href="#" className="hover:text-pink-500">
              <i className="fab fa-twitter"></i>
            </a>
          </div>
        </div>
      </div>

      {/* Support Section */}
      <div className="border-t border-gray-800">
        <div className="container mx-auto px-5 py-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">Help & Support</h3>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link to="/faq" className="hover:text-white">
                  FAQs
                </Link>
              </li>
              <li>
                <Link to="/support" className="hover:text-white">
                  Customer Support
                </Link>
              </li>
              <li>
                <Link to="/cancellation-policy" className="hover:text-white">
                  Cancellation Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-gray-800 py-4">
        <p className="text-center text-gray-400 text-sm">
          © {new Date().getFullYear()} DreamVentz. All rights reserved. |{" "}
          <Link to="/privacy-policy" className="hover:text-white">
            Privacy Policy
          </Link>{" "}
          |{" "}
          <Link to="/terms" className="hover:text-white">
            Terms & Conditions
          </Link>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
