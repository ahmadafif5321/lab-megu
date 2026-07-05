import type { Metadata } from "next";
import { clash, satoshi } from "@/lib/fonts";
import { GsapProvider } from "@/components/motion/GsapProvider";
import "./globals.css";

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
    <html lang="en" className={`${clash.variable} ${satoshi.variable}`}>
      <body>
        <GsapProvider>{children}</GsapProvider>
      </body>
    </html>
  );
}
