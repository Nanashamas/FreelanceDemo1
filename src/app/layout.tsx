import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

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
  metadataBase: new URL('https://rosaliefoulard.com'),
  title: "Rosalie Foulard | Luxury 100% Pure Silk Scarves",
  description: "Stories Woven in Silk. Discover high-performance luxury silk foulards and scarves, crafted with artisanal Turkish silk and classic beauty in every detail.",
  keywords: ["silk foulard", "silk scarves", "pure silk", "luxury scarves", "Rosalie Foulard", "made in turkey"],
  openGraph: {
    title: "Rosalie Foulard | Luxury 100% Pure Silk Scarves",
    description: "Stories Woven in Silk. Discover high-performance luxury silk foulards and scarves.",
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
      <body className="min-h-screen bg-white text-[#1A1A1A] font-sans selection:bg-[#7A4B63] selection:text-white flex flex-col">
        {children}
      </body>
    </html>
  );
}
