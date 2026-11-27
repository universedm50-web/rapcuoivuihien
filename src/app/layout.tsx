import type { Metadata } from "next";
import "./globals.css";
import { readCmsData } from "@/lib/cms";
import { CmsProvider } from "@/context/CmsContext";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { SplitCurtainIntro } from "@/components/motion/SplitCurtainIntro";
import { CustomLuxuryCursor } from "@/components/motion/LuxuryEnhancements";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StickyActionBar } from "@/components/StickyActionBar";
import { WeddingMusicPlayer } from "@/components/WeddingMusicPlayer";

export const metadata: Metadata = {
  title: "Rạp Cưới Vui Hiền — Tổ Chức Sự Kiện & Trang Trí Tiệc Cưới Cao Cấp",
  description:
    "Vui Hiền cung cấp dịch vụ cưới hỏi trọn gói, rạp cưới voan cao cấp, cổng hoa, bàn ghế Tiffany, âm thanh ánh sáng sân khấu, MC, pháo sáng và trang trí sinh nhật theo phong cách Editorial Luxury.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialCms = readCmsData();

  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(location.pathname.startsWith('/admin')||sessionStorage.getItem('vh_split_curtain_seen')==='1'||window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.setAttribute('data-vh-intro','done');}}catch(e){}`,
          }}
        />
        <link rel="preload" as="image" href="/brand/icon-vh-dark.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body bg-[#FAF7F2] text-[#3A322F] antialiased selection:bg-[#C59B6D]/25">
        <CmsProvider initialData={initialCms}>
          <SmoothScrollProvider>
            <SplitCurtainIntro />
            <CustomLuxuryCursor />
            <Header />
            <main className="min-h-screen">{children}</main>
            <Footer />
            <StickyActionBar />
            <WeddingMusicPlayer />
          </SmoothScrollProvider>
        </CmsProvider>
      </body>
    </html>
  );
}
