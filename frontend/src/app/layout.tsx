import type { Metadata, Viewport } from "next";
import "../index.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dreamventz.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DreamVentz — Where every celebration finds its perfect place",
    template: "%s · DreamVentz",
  },
  description:
    "DreamVentz is India's premium event planning platform — book verified venues, vendors and curated packages for weddings, corporate events, prom nights and more.",
  applicationName: "DreamVentz",
  keywords: [
    "event planning",
    "wedding planner",
    "venue booking India",
    "corporate event planner",
    "vendors marketplace",
    "DreamVentz",
    "Mumbai wedding planner",
    "destination wedding India",
  ],
  authors: [{ name: "DreamVentz" }],
  creator: "DreamVentz",
  publisher: "DreamVentz",
  formatDetection: { telephone: false, email: false, address: false },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "DreamVentz",
    title: "DreamVentz — Where every celebration finds its perfect place",
    description:
      "DreamVentz is India's premium event planning platform — book verified venues, vendors and curated packages for weddings, corporate events, prom nights and more.",
    url: SITE_URL,
    locale: "en_IN",
    images: [
      { url: "/logo.png", width: 1200, height: 630, alt: "DreamVentz" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DreamVentz — Where every celebration finds its perfect place",
    description:
      "Book verified venues, vendors and curated packages for weddings, corporate events and more.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "DreamVentz",
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    sameAs: ["https://instagram.com/dreamventz", "https://wa.me/919137805122"],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+91-9137805122",
        contactType: "customer service",
        areaServed: "IN",
        availableLanguage: ["English", "Hindi"],
      },
    ],
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }}
        />
        <div id="root">{children}</div>
      </body>
    </html>
  );
}
