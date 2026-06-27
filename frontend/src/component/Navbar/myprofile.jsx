import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
// import { requestNotificationPermission } from "../../utils/notificationPermission";
// import { generateFcmToken } from "../../utils/fcmToken";

// ✅ Normalize backend URL ONCE
const API_BASE =
  process.env.NEXT_PUBLIC_BACKEND_URL.endsWith("/api")
    ? process.env.NEXT_PUBLIC_BACKEND_URL
    : `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;

const MyProfile = () => {
  const [user, setUser] = useState({ name: "", email: "", phone: "" });
  const [loading, setLoading] = useState(true);

  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [notifLoading, setNotifLoading] = useState(false);
  const [currentToken, setCurrentToken] = useState(null);

  useEffect(() => {
    const fetchProfileAndStatus = async () => {
      setLoading(true);

      const storedUser = localStorage.getItem("user");
      if (!storedUser) {
        setLoading(false);
        setCurrentToken(null);
        return;
      }

      let parsed;
      try {
        parsed = JSON.parse(storedUser);
      } catch (e) {
        console.error("Failed to parse user data:", e);
        setLoading(false);
        setCurrentToken(null);
        return;
      }

      const token = parsed.token;
      setCurrentToken(token);

      try {
        const profileRes = await axios.get(
          `${API_BASE}/user/profile`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (profileRes.data.success) {
          const u = profileRes.data.data || profileRes.data.user || {};
          setUser({
            name: u.name || u.email?.split("@")[0] || "",
            email: u.email || "",
            phone: u.phone || u.phoneNumber || ""
          });
        }

        // try {
        //   const statusRes = await axios.get(
        //     `${API_BASE}/fcm-token/status`,
        //     { headers: { Authorization: `Bearer ${token}` } }
        //   );
        //   setNotificationsEnabled(Boolean(statusRes.data.enabled));
        // } catch {
        //   setNotificationsEnabled(false);
        // }

      } catch {
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfileAndStatus();
  }, []);

  // 🔔 ENABLE
  // const handleEnableNotifications = async () => {
  //   try {
  //     setNotifLoading(true);

  //     const storedUserStr = localStorage.getItem("user");
  //     if (!storedUserStr) {
  //       toast.error("Please login first");
  //       return;
  //     }

  //     const storedUser = JSON.parse(storedUserStr);
  //     if (!storedUser.token) {
  //       toast.error("Authentication failed");
  //       return;
  //     }

  //     const permission = await requestNotificationPermission();
  //     if (permission !== "granted") {
  //       toast.error("Notification permission denied");
  //       return;
  //     }

  //     const fcmToken = await generateFcmToken();
  //     if (!fcmToken) {
  //       toast.error("Failed to generate FCM token");
  //       return;
  //     }

  //     const response = await axios.post(
  //       `${API_BASE}/fcm-token`,
  //       { token: fcmToken },
  //       { headers: { Authorization: `Bearer ${storedUser.token}` } }
  //     );

  //     if (response.data.success) {
  //       setNotificationsEnabled(true);
  //       toast.success("Notifications enabled successfully");
  //     }
  //   } catch {
  //     toast.error("Failed to enable notifications");
  //   } finally {
  //     setNotifLoading(false);
  //   }
  // };

  // 🔕 DISABLE
  // const handleDisableNotifications = async () => {
  //   try {
  //     setNotifLoading(true);

  //     const storedUser = JSON.parse(localStorage.getItem("user"));
  //     const response = await axios.post(
  //       `${API_BASE}/fcm-token/disable`,
  //       {},
  //       { headers: { Authorization: `Bearer ${storedUser.token}` } }
  //     );

  //     if (response.data.success) {
  //       setNotificationsEnabled(false);
  //       toast.success("Notifications disabled successfully");
  //     }
  //   } catch {
  //     toast.error("Failed to disable notifications");
  //   } finally {
  //     setNotifLoading(false);
  //   }
  // };

  if (loading) {
    return <div style={{ textAlign: "center", marginTop: 40 }}>Loading profile...</div>;
  }

  return (
    <div style={{ maxWidth: 650, margin: "30px auto", padding: "20px" }}>

      {/* Profile Header */}
      <div style={{
        background: "linear-gradient(135deg, #0B71B9, #0056a3)",
        borderRadius: 14,
        padding: 30,
        color: "#fff",
        marginBottom: 24
      }}>
        <h2 style={{ margin: 0 }}>{user.name}</h2>
        <p style={{ marginTop: 6, opacity: 0.9 }}>Dream Portal Member</p>
      </div>

      {/* Personal Info */}
      <div style={{
        background: "#fff",
        borderRadius: 12,
        padding: 24,
        marginBottom: 24,
        border: "1px solid #e5e7eb"
      }}>
        <h3>Personal Information</h3>

        <div style={{ marginTop: 16 }}>
          <strong>Email</strong>
          <div>{user.email}</div>
        </div>

        <div style={{ marginTop: 12 }}>
          <strong>Phone</strong>
          <div>{user.phone}</div>
        </div>
      </div>

      {/* Notification Preferences */}
      {/* <div style={{
        background: "#fff",
        borderRadius: 12,
        padding: 24,
        border: "1px solid #e5e7eb"
      }}>
        <h3>Notification Preferences</h3>

        <p style={{ marginTop: 10, color: "#6b7280" }}>
          {notificationsEnabled
            ? "You are receiving push notifications."
            : "Push notifications are currently disabled."}
        </p>

        <div style={{
          margin: "16px 0",
          padding: 12,
          borderRadius: 8,
          background: notificationsEnabled ? "#dcfce7" : "#fee2e2",
          border: `1px solid ${notificationsEnabled ? "#22c55e" : "#ef4444"}`
        }}>
          <strong>Status: {notificationsEnabled ? "ENABLED" : "DISABLED"}</strong>
        </div>

        {notificationsEnabled ? (
          <button
            onClick={handleDisableNotifications}
            disabled={notifLoading}
            style={{
              width: "100%",
              padding: "12px",
              background: "#ef4444",
              color: "#fff",
              border: "none",
              borderRadius: 8
            }}
          >
            Disable Notifications
          </button>
        ) : (
          <button
            onClick={handleEnableNotifications}
            disabled={notifLoading}
            style={{
              width: "100%",
              padding: "12px",
              background: "#22c55e",
              color: "#fff",
              border: "none",
              borderRadius: 8
            }}
          >
            Enable Notifications
          </button>
        )}
      </div> */}
    </div>
  );
};

export default MyProfile;
