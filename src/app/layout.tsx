import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sunga Pig Farm — Management System",
  description: "Simple cloud-based pig farm management for a commercial farm in Kenya. Livestock, feeding, housing, records and reports.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#f3f5f3] text-slate-900 antialiased">{children}</body>
    </html>
  );
}
