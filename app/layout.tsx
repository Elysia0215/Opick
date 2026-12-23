import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HideOnAdmin from "./components/HideOnAdmin";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "OPICK",
  description: "나만의 아이스크림을 만들고 주문하는 서비스",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/*공동 상단 메뉴 - 관리자때는 숨김*/}
        <HideOnAdmin>
          <Header />
        </HideOnAdmin>
        {/*각 페이지의 본문 내용*/}
        {children}
        {/*공통 하단 정보 - 관리자 때는 숨김*/}
        <HideOnAdmin>
          <Footer />
          {/* 사이트 푸터 */}
        </HideOnAdmin>
      </body>
    </html>
  );
}
