import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import JsonLd from "@/components/JsonLd";
import { portfolio } from "@/data/portfolio";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

const description =
  "Jay Modi is a QA tester and software support engineer in Gujarat, India. Manual testing, bug reporting, SQL, technical support and React / ASP.NET Core web development.";

export const metadata: Metadata = {
  metadataBase: new URL(portfolio.siteUrl),
  title: { default: `${portfolio.name} | QA Tester & Software Support Engineer, Gujarat`, template: `%s | ${portfolio.name}` },
  description,
  applicationName: `${portfolio.name} Portfolio`,
  keywords: ["QA tester", "manual testing", "software tester", "bug reporting", "technical support engineer", "software support", "SQL", "React developer", "ASP.NET Core", "Gujarat", "Ahmedabad", "Jay Modi"],
  authors: [{ name: portfolio.name, url: portfolio.siteUrl }],
  creator: portfolio.name,
  category: "technology",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  openGraph: {
    title: `${portfolio.name} | ${portfolio.role}`,
    description,
    url: portfolio.siteUrl,
    siteName: `${portfolio.name} Portfolio`,
    type: "profile",
    locale: "en_IN",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${portfolio.name} | ${portfolio.role}` }],
  },
  twitter: { card: "summary_large_image", title: `${portfolio.name} | ${portfolio.role}`, description, images: ["/opengraph-image"] },
};

export const viewport: Viewport = { themeColor: "#020617", colorScheme: "dark", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.variable} ${mono.variable} bg-slate-950 font-sans text-slate-100 antialiased`}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-md focus:bg-emerald-500 focus:px-4 focus:py-2 focus:text-slate-950">
          Skip to content
        </a>
        <JsonLd />
        {children}
      </body>
    </html>
  );
}
