import { initializeApp } from "firebase/app";
import { getMessaging, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

const firebaseApp = initializeApp(firebaseConfig);

// export const messaging = getMessaging(firebaseApp);

// Handle foreground notifications (when app is in focus)
// onMessage(messaging, (payload) => {
//   console.log("🔔 Foreground notification received:", payload);

//   // Show notification even if app is in focus
//   if (payload.notification) {
//     new Notification(payload.notification.title, {
//       body: payload.notification.body,
//       icon: "/DV.png"
//     });
//   }
// });
