import type { Metadata } from "next";
import { clash, satoshi, instrument } from "@/lib/fonts";
import { GsapProvider } from "@/components/motion/GsapProvider";
import { CONTACT_EMAIL } from "@/lib/site";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://lab.megu.my";

const ORG_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Lab Megu",
  url: SITE_URL,
  email: CONTACT_EMAIL,
  description:
    "Digital product and systems studio: automation, dashboards, internal tools and AI workflows for real business operations.",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://lab.megu.my"),
  title: "Lab Megu — Practical AI, Automation & Systems for SMEs",
  description:
    "Lab Megu turns messy workflows, manual tasks, scattered data, and unclear AI ideas into useful systems, automations, dashboards, and internal tools.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Lab Megu — Practical AI, Automation & Systems for SMEs",
    description: "Practical systems for messy business problems.",
    url: "/",
    siteName: "Lab Megu",
    images: ["/og.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Lab Megu",
    description: "Practical systems for messy business problems.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${clash.variable} ${satoshi.variable} ${instrument.variable}`}>
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-text focus:px-5 focus:py-3 focus:text-sm focus:font-medium focus:text-black"
        >
          Skip to content
        </a>
        <GsapProvider>{children}</GsapProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSON_LD) }}
        />
      </body>
    </html>
  );
}
