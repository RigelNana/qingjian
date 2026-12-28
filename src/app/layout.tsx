import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { SiteNavbar } from "@/components/site-navbar";
import { SiteFooter } from "@/components/site-footer";
import { assetPath } from "@/lib/assets";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "青简输入法 — 26键 · 613大字根 · 零查表音托高性能形码",
    template: "%s — 青简输入法",
  },
  description:
    "青简输入法（鸣玉简 / 和鸣繁）是一款 26 键、613 提纯大字根、零查表纯音托、前 3500 字零重码、Unicode 18 10.3 万大字集的高性能四码定长中文形码输入方案。",
  keywords: ["青简输入法", "鸣玉简", "和鸣繁", "形码输入法", "四码定长", "Rime输入法", "大字集", "零重码"],
  icons: {
    icon: assetPath("/favicon.svg"),
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const chaiWoff2 = assetPath("/assets/ChaiSans-Regular.woff2");
  const chaiTtf = assetPath("/assets/ChaiSans-Regular.ttf");

  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700;800&display=swap"
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `@font-face{font-family:"ChaiSans";src:url("${chaiWoff2}") format("woff2"),url("${chaiTtf}") format("truetype");font-weight:400;font-display:swap;}`,
          }}
        />
      </head>
      <body className="flex min-h-svh flex-col bg-background text-foreground">
        <Providers>
          <SiteNavbar />
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
