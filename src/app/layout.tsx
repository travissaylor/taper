import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppInit } from "@/components/AppInit";
import { TabBar } from "@/components/TabBar";
import { OnboardingGate } from "@/components/OnboardingGate";
import { ErrorBoundary } from "@/components/ErrorBoundary";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Taper",
  description: "A calm, private kratom taper tracker",
  other: {
    "theme-color": "#0d9488",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ErrorBoundary>
          <AppInit />
          <TabBar />
          <OnboardingGate>
            {children}
          </OnboardingGate>
        </ErrorBoundary>
      </body>
    </html>
  );
}
