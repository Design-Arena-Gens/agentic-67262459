import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://agentic-67262459.vercel.app"),
  title: {
    default: "Kind Words | Personalized Compliments On Demand",
    template: "%s · Kind Words",
  },
  description:
    "Generate uplifting, ready-to-share compliments that brighten someone’s day in just one click.",
  keywords: [
    "compliment generator",
    "positive feedback",
    "kind words",
    "shareable compliments",
  ],
  openGraph: {
    title: "Kind Words · Personalized Compliments On Demand",
    description:
      "Craft heartfelt compliments, save your favourites, and share encouragement instantly.",
    url: "https://agentic-67262459.vercel.app",
    siteName: "Kind Words",
    images: [
      {
        url: "/og-cover.png",
        width: 1200,
        height: 630,
        alt: "Kind Words compliment generator",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kind Words · Personalized Compliments",
    description:
      "Spin up a feel-good compliment in seconds and make someone’s day brighter.",
    images: ["/og-cover.png"],
  },
};

export const viewport = {
  themeColor: "#f9f4ff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-background text-foreground antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
