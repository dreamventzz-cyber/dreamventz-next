"use client";

import dynamic from "next/dynamic";

/**
 * Client-only wrapper for the legacy app. `ssr: false` requires us to be in
 * a Client Component.
 */
const LegacyAppRoot = dynamic(() => import("./LegacyAppRoot"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#ffffff",
      }}
    >
      <div style={{ fontFamily: "system-ui, sans-serif", color: "#0B71B9", fontSize: 14 }}>
        Loading DreamVentz…
      </div>
    </div>
  ),
});

export default function LegacyAppMount() {
  return <LegacyAppRoot />;
}
