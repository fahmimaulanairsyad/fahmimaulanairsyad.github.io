import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import SoundProvider from "@/components/SoundProvider";
import LoadingOrbGate from "@/components/LoadingOrbGate";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { PORTFOLIO_OWNER, SITE_META } from "@/data/portfolio";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["500"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://fahmimaulanairsyad.github.io";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: SITE_META.title,
  description: SITE_META.description,
  authors: [{ name: PORTFOLIO_OWNER.name, url: PORTFOLIO_OWNER.githubUrl }],
  openGraph: {
    type: "website",
    locale: "id_ID",
    title: SITE_META.title,
    description: SITE_META.description,
    images: [
      {
        url: SITE_META.ogImage,
        width: 1200,
        height: 630,
        alt: "Pratinjau halaman portofolio pribadi Fahmi Maulana Irsyad",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_META.title,
    description: SITE_META.description,
    images: [SITE_META.ogImage],
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0A0F",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${bricolage.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="bg-[#0B0A0F] text-[#F4F3F7] antialiased">
        <noscript>
          <style>{`.loading-orb-gate{display:none!important}`}</style>
        </noscript>
        <a href="#konten-utama" className="skip-link">
          Lewati ke konten utama
        </a>
        <SoundProvider>
          <SmoothScrollProvider>
            <LoadingOrbGate />
            <Navbar />
            <main id="konten-utama">{children}</main>
            <Footer />
          </SmoothScrollProvider>
        </SoundProvider>
      </body>
    </html>
  );
}
