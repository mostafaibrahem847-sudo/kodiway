import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kodiaway",
  robots: { index: false, follow: false },
};

/**
 * The bare `/` route has its own root layout so it can stay a lightweight
 * redirect without duplicating the locale shell. Everything real lives under
 * `/[locale]`.
 */
export default function RootRedirectLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100svh",
          display: "grid",
          placeItems: "center",
          background: "#002A5C",
          color: "#F3EFE3",
          fontFamily: "system-ui, -apple-system, Segoe UI, Arial, sans-serif",
        }}
      >
        {children}
      </body>
    </html>
  );
}
