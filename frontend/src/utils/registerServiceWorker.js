export const registerServiceWorker = async () => {
  if ("serviceWorker" in navigator) {
    try {
      await navigator.serviceWorker.register("/firebase-messaging-sw.js");
      console.log("Notification service worker registered");
    } catch (error) {
      console.error("Service worker registration failed", error);
    }
  }
};
