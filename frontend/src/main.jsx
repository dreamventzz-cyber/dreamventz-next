// PATH: client/src/main.jsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import { StrictMode } from 'react';
import './index.css';
import App from './App.jsx';
import { store, persistor } from './app/store.js';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { ThemeProvider } from './context/ThemeContext.jsx'; // CRITICAL: Fixes layout context crash
import { ChatProvider } from './context/ChatContext.jsx';

// Unified Service Worker Registration for FCM Push Notifications
if ("serviceWorker" in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register("/firebase-messaging-sw.js")
      .then((reg) => {
        console.log("🔥 FCM Service Worker registered:", reg.scope);
      })
      .catch((err) => {
        console.error("❌ FCM Service Worker registration failed:", err);
      });
  });
}

const root = createRoot(document.getElementById('root'));

// Single optimized wrapper injects ThemeProvider at absolute root above routing pipelines
const AppWrapper = () => {
  const content = (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ThemeProvider>
          <ChatProvider>
            <App />
          </ChatProvider>
        </ThemeProvider>
      </PersistGate>
    </Provider>
  );

  // Vite specific development flag checks instead of broken process.env variables
  if (import.meta.env.DEV) {
    return <StrictMode>{content}</StrictMode>;
  }

  return content;
};

root.render(<AppWrapper />);