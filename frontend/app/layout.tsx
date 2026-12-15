import type { Metadata } from "next";
import "./globals.css";
import SiteChrome from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "극단 커튼콜",
  description: "극단 커튼콜 — 공연 안내, 후기, 문의",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}