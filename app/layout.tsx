import type { Metadata } from "next";
import { clash, satoshi } from "@/lib/fonts";
import { GsapProvider } from "@/components/motion/GsapProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lab Megu — Practical AI, Automation & Systems for SMEs",
  description:
    "Lab Megu turns messy workflows, manual tasks, scattered data, and unclear AI ideas into useful systems, automations, dashboards, and internal tools.",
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
