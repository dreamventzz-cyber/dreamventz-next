// import { getToken } from "firebase/messaging";
// import { messaging } from "../firebase";

// export const generateFcmToken = async () => {
//   try {
//     // Wait until service worker is ready
//     const registration = await navigator.serviceWorker.ready;

//     const token = await getToken(messaging, {
//       vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
//       serviceWorkerRegistration: registration
//     });

//     if (token) {
//       console.log("FCM TOKEN:", token);
//       return token;
//     } else {
//       console.warn("No FCM token generated");
//       return null;
//     }
//   } catch (error) {
//     console.error("FCM token error:", error);
//     return null;
//   }
// };
