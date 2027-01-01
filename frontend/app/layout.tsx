import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MARS ATLAS 3D — Mars Research, Exploration & Colonization Platform",
  description:
    "Interactive 3D Mars exploration platform combining NASA, ISRO, and ESA planetary science, live news & imagery, human colonization research, mission simulation, and AI-grounded NTRS document retrieval.",
  keywords: [
    "Mars Atlas 3D",
    "Mars Exploration",
    "Three.js Mars",
    "NASA Perseverance",
    "ISRO Mangalyaan",
    "Mars Colonization",
    "Mars Mission Simulator",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased selection:bg-[#E67E45]/35 selection:text-white">
        <ThemeProvider>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
