/* eslint-disable no-undef */
importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyAil7f5uKxyhRfAZNM8PuSUhufXw1S9Cgo",
  authDomain: "dreamventz-notifications.firebaseapp.com",
  projectId: "dreamventz-notifications",
  messagingSenderId: "851640207772",
  appId: "1:851640207772:web:470ccc119c5e8ea171e059"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  console.log("Received background message ", payload);

  self.registration.showNotification(
    payload.notification.title,
    {
      body: payload.notification.body,
      icon: "/logo.png"
    }
  );
});
