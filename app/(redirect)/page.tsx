"use client";

import { useEffect } from "react";

/**
 * Static export cannot run middleware, so the locale-less entry point simply
 * hands the visitor to the default locale. A visible link keeps it usable
 * without JavaScript.
 */
export default function RootRedirectPage() {
  useEffect(() => {
    window.location.replace("/en/");
  }, []);

  return (
    <main style={{ padding: 24, textAlign: "center" }}>
      <p
        style={{
          margin: 0,
          fontFamily: "Georgia, serif",
          fontSize: "clamp(1.5rem, 4vw, 2.25rem)",
          fontWeight: 400,
        }}
      >
        Kodiaway
      </p>
      <p style={{ margin: "14px 0 0", color: "rgba(243, 239, 227, 0.65)", fontSize: 14 }}>
        <a href="/en/" style={{ color: "#D9B45C" }}>
          Continue in English
        </a>
      </p>
    </main>
  );
}
