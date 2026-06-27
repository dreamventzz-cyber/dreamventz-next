// PATH: client/src/component/Root/Root.jsx
import Navbar from "../Navbar/Navbar";
import Footer from "../footer/Footer";
import SupportBot from "../SupportBot/SupportBot";
import SOSButton from "../SupportBot/SOSButton";
import MobileBottomNav from "./MobileBottomNav";
import { useEffect, useRef } from "react";
import { useInactivityLogout } from "../../hooks";
import { Outlet, useLocation, ScrollRestoration } from "react-router-dom";
import gsap from "gsap";

const Root = () => {
  const nodeRef = useRef(null);
  const location = useLocation();
  useInactivityLogout();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    if (nodeRef.current) {
      gsap.fromTo(
        nodeRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.6, ease: "power2.out" }
      );
    }
  }, [location.pathname]);

  const isEventPage  = location.pathname.includes("/best-event-planning-services");
  const isEventPage2 = location.pathname.includes("/startup-grind");

  return (
    <div ref={nodeRef} className="w-full mx-auto bg-white dark:bg-[#0f172a] text-[#001B44] dark:text-[#e2e8f0]">
      <ScrollRestoration />
      {!isEventPage && !isEventPage2 && <Navbar />}
      
      {/* Core application view routing node */}
      <Outlet location={location} />
      
      {!isEventPage2 && <Footer />}

      {/* Support Bot - hidden on venue listing pages */}
      {!location.pathname.startsWith("/event-venues") && <SupportBot />}

      {/* SOS Button Modal */}
      <SOSButton />

      {/* Premium Mobile Navigation Bar */}
      <MobileBottomNav />
    </div>
  );
};

export default Root;