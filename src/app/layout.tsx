import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import WhatsAppWidget from '@/components/common/WhatsAppWidget';

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL('https://alsiratfoulard.com'),
  title: "Rahik Silk | Luxury 100% Pure Scarves",
  description:
    "Stories Woven in. Discover high-performance luxury scarves and scarves, crafted with artisanal Turkish and classic beauty in every detail.",
  keywords: [
    "scarf",
    "scarves",
    "pure",
    "luxury scarves",
    "Rahik Silk",
    "made in turkey",
  ],
  openGraph: {
    title: "Rahik Silk | Luxury 100% Pure Scarves",
    description:
      "Stories Woven in. Discover high-performance luxury scarves and scarves.",
    type: "website",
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
      className={`${cormorant.variable} ${jakarta.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-canvas text-dark font-sans selection:bg-primary selection:text-[#fefefb] flex flex-col">
        {children}
        <WhatsAppWidget />
      </body>
    </html>
  );
}