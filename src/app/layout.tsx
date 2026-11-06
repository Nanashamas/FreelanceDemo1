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
  title: "Shoes Shop | Luxury 100% Pure Shoes",
  description:
    "Stories Woven in. Discover high-performance luxury shoes and shoes, crafted with artisanal Turkish and classic beauty in every detail.",
  keywords: [
    "shoe",
    "shoes",
    "pure",
    "luxury shoes",
    "Shoes Shop",
    "made in turkey",
  ],
  openGraph: {
    title: "Shoes Shop | Luxury 100% Pure Shoes",
    description:
      "Stories Woven in. Discover high-performance luxury shoes and shoes.",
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