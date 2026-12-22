import { GlineshaBackgroundWatermark } from "@/components/shared/glinesha-bg-watermark";
import type { Metadata , Viewport } from "next";
import { Inter, Space_Grotesk, IBM_Plex_Mono } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});
import { Toaster } from "sonner";
import { MotionProvider } from "@/components/animations/motion-provider";
import { SITE_CONFIG } from "@/lib/config/site";
import "./globals.css";



export const metadata: Metadata = {
  icons: { icon: "/logo-glinesha.jpg", apple: "/logo-glinesha.jpg" },
  title: {
    default: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.tagline}`,
    template: `%s | ${SITE_CONFIG.brandName}`,
  },
  description: SITE_CONFIG.shortDescription,
};


export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#08090D",
};
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
     className={"${inter.variable} ${spaceGrotesk.variable} ${ibmPlexMono.variable} dark".replace(/ /g, ' ')}>
      <body className="min-h-screen bg-[#08090D] font-sans text-[#F4F6FA] antialiased">
        <GlineshaBackgroundWatermark />
        <MotionProvider>
          {children}
          <Toaster
            position="top-right"
            richColors
            toastOptions={{
              className: "font-sans border border-border",
            }}
          />
        </MotionProvider>
      </body>
    </html>
  );
}