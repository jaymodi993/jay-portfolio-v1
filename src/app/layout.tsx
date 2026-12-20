import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import JsonLd from "@/components/JsonLd";
import { getSiteData } from "@/lib/store";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  const { profile, seo } = data;
  const parts = profile.name.trim().split(/\s+/);
  const firstName = parts[0] || profile.name;
  const lastName = parts.length > 1 ? parts.slice(1).join(" ") : undefined;
  const handle =
    data.links.instagram?.replace(/\/+$/, "").split("/").pop() ||
    data.links.linkedin?.replace(/\/+$/, "").split("/").pop();
  return {
    metadataBase: new URL(profile.siteUrl),
    title: { default: seo.metaTitle, template: seo.titleTemplate || `%s | ${profile.name}` },
    description: seo.metaDescription,
    applicationName: `${profile.name} Portfolio`,
    keywords: seo.keywords,
    authors: [{ name: profile.name, url: profile.siteUrl }],
    creator: profile.name,
    publisher: profile.name,
    category: "technology",
    referrer: "origin-when-cross-origin",
    formatDetection: { telephone: false, address: false, email: false },
    alternates: { canonical: profile.siteUrl },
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
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION || "GUooBiXWLMgDZE-LYn3tgNwVU8oivv6qxxITOryT5Gs",
    },
    openGraph: {
      title: `${seo.ogTitle} | ${seo.ogSubtitle}`,
      description: seo.metaDescription,
      url: profile.siteUrl,
      siteName: `${profile.name} Portfolio`,
      type: "profile",
      firstName,
      lastName,
      ...(handle ? { username: handle } : {}),
      locale: seo.locale || "en_IN",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${seo.ogTitle} | ${seo.ogSubtitle}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${seo.ogTitle} | ${seo.ogSubtitle}`,
      description: seo.metaDescription,
      images: ["/opengraph-image"],
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
  colorScheme: "dark light",
  width: "device-width",
  initialScale: 1,
};

const themeScript = `(function(){try{var k="jay-portfolio-theme";var m=localStorage.getItem(k)||"dark";var r=m==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):(m==="light"?"light":"dark");var d=document.documentElement;d.classList.remove("dark","light");d.classList.add(r);d.dataset.themeMode=m;d.style.colorScheme=r;}catch(e){document.documentElement.classList.add("dark");}})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const data = await getSiteData();
  return (
    <html lang="en" className="dark scroll-smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${inter.variable} ${mono.variable} overflow-x-hidden bg-slate-950 font-sans text-slate-100 antialiased`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-md focus:bg-emerald-500 focus:px-4 focus:py-2 focus:text-slate-950"
        >
          Skip to content
        </a>
        <JsonLd data={data} />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
