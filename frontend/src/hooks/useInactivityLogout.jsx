import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import axios from "axios";
import toast from "react-hot-toast";
import { clearLoggedInUser } from "../redux/slices/userSlice";
import { clearAdminUser } from "../redux/slices/adminSlice";

/* ================= TESTING CONFIG ================= */
// const INACTIVITY_TIMEOUT = 30 * 1000; // 30 sec (testing)
// const WARNING_TIME = 20 * 1000; // 20 sec (testing)

/* ================= PRODUCTION CONFIG (COMMENTED) ================= */
const INACTIVITY_TIMEOUT = 4 * 60 * 60 * 1000; // 4 hours
const WARNING_TIME = 3.83 * 60 * 60 * 1000; // 3 hrs 50 mins

const useInactivityLogout = () => {
  const dispatch = useDispatch();

  const inactivityTimer = useRef(null);
  const warningTimer = useRef(null);
  const warningShown = useRef(false);

  const logoutUser = async () => {
    console.log("🚨 AUTO LOGOUT TRIGGERED");

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/user/logout`,
        {},
        { withCredentials: true }
      );
    } catch (err) {
      console.error("Logout API failed", err);
    } finally {
      dispatch(clearLoggedInUser());
      dispatch(clearAdminUser());
      localStorage.clear();
      toast.error("Session expired due to inactivity");
      window.location.href = "/userlogin";
    }
  };

  const showWarning = () => {
    if (warningShown.current) return;
    warningShown.current = true;

    toast(
      (t) => (
        <div className="flex items-start justify-between gap-4">
          <span className="text-sm">
            You will be logged out soon due to inactivity.
          </span>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="text-lg font-bold leading-none hover:text-red-500"
          >
            ×
          </button>
        </div>
      ),
      {
        duration: WARNING_TIME,
      }
    );
  };

  const resetTimers = () => {
    console.log("⏱️ Timer reset");

    clearTimeout(inactivityTimer.current);
    clearTimeout(warningTimer.current);

    warningShown.current = false;

    warningTimer.current = setTimeout(showWarning, WARNING_TIME);
    inactivityTimer.current = setTimeout(logoutUser, INACTIVITY_TIMEOUT);
  };

  useEffect(() => {
    console.log("🔥 useInactivityLogout ACTIVE");

    const events = ["click", "keydown"];

    events.forEach((event) =>
      window.addEventListener(event, resetTimers)
    );

    resetTimers();

    return () => {
      clearTimeout(inactivityTimer.current);
      clearTimeout(warningTimer.current);

      events.forEach((event) =>
        window.removeEventListener(event, resetTimers)
      );
    };
  }, []);
};

export default useInactivityLogout;
