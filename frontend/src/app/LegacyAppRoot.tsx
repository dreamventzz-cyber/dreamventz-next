"use client";

import { StrictMode, useEffect } from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
// @ts-expect-error - legacy JS module
import { store, persistor } from "@/store/store.js";
// @ts-expect-error - legacy JS module
import { ThemeProvider } from "@/context/ThemeContext.jsx";
// @ts-expect-error - legacy JS module
import { ChatProvider } from "@/context/ChatContext.jsx";
// @ts-expect-error - legacy JS module
import LegacyApp from "@/App.jsx";

/**
 * Client-side bootstrap for the legacy DreamVentz React SPA.
 * Mirrors the original `client/src/main.jsx` setup but runs inside
 * a Next.js client component so we get App Router + SEO benefits
 * without rewriting any UI.
 */
export default function LegacyAppRoot() {
  // Register the FCM service worker once on mount, exactly like the legacy app did.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/firebase-messaging-sw.js")
      .then((reg) => console.log("🔥 FCM Service Worker registered:", reg.scope))
      .catch((err) => console.warn("FCM Service Worker registration failed:", err));
  }, []);

  const content = (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ThemeProvider>
          <ChatProvider>
            <LegacyApp />
          </ChatProvider>
        </ThemeProvider>
      </PersistGate>
    </Provider>
  );

  if (process.env.NODE_ENV === "development") {
    return <StrictMode>{content}</StrictMode>;
  }
  return content;
}
