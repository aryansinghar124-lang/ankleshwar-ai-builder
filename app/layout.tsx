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
  metadataBase: new URL("https://ankleshwar-ai-builder.vercel.app"),
  title: "ANKLESHWAR AI BUILDER | AI Website Generator",
  description:
    "Build professional business websites with AI using ANKLESHWAR AI BUILDER. Describe your idea, generate a website, preview it on mobile and desktop, and download your HTML.",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "ANKLESHWAR AI BUILDER",
    description:
      "Create professional business websites with AI. Generate, preview and download your website.",
    url: "https://ankleshwar-ai-builder.vercel.app/",
    siteName: "ANKLESHWAR AI BUILDER",
    type: "website",
  },
  verification: {
    google: "R7dhHhWntCrye_VwRBj14f88f3fEX1O0Rscx2bMhoCs",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
