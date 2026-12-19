import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WelcomeScreen } from "@/components/ui/WelcomeScreen";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { siteConfig } from "@/data/siteConfig";
import { generateOrganizationSchema, generateWebSiteSchema } from "@/lib/seo";

const displayFont = localFont({
  src: "../fonts/space-grotesk-400-700.woff2",
  variable: "--font-display",
  weight: "400 700",
  display: "swap",
});

const sansFont = localFont({
  src: "../fonts/inter-300-700.woff2",
  variable: "--font-sans",
  weight: "300 700",
  display: "swap",
});

const monoFont = localFont({
  src: [
    { path: "../fonts/dm-mono-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/dm-mono-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#080808",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.meta.defaultTitle,
    template: siteConfig.meta.titleTemplate,
  },
  description: siteConfig.description,
  keywords: siteConfig.meta.keywords,
  authors: [{ name: "All Birds Media" }],
  creator: "All Birds Media",
  publisher: "All Birds Media",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/brand/all-birds-media/all-birds-media-icon-light-32.png", type: "image/png", sizes: "32x32", media: "(prefers-color-scheme: light)" },
      { url: "/brand/all-birds-media/all-birds-media-icon-32.png", type: "image/png", sizes: "32x32", media: "(prefers-color-scheme: dark)" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
  },
  openGraph: {
    title: siteConfig.meta.defaultTitle,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: "ALL BIRDS MEDIA",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "ALL BIRDS MEDIA — Independent Culture-Driven Growth Agency",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.meta.defaultTitle,
    description: siteConfig.description,
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgSchema = generateOrganizationSchema();
  const websiteSchema = generateWebSiteSchema();

  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${sansFont.variable} ${monoFont.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body className="font-sans bg-[#080808] text-white antialiased selection:bg-[#FFAD32] selection:text-[#080808] min-h-screen flex flex-col">
        <WelcomeScreen />
        <SmoothScrollProvider>
          <Navbar />
          <div className="flex-grow">{children}</div>
          <Footer />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
