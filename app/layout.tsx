import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
// 페이지 이동 중 아이스크림 로딩 화면 (현정)
import LoadingOverlay from "./components/LoadingOverlay";
// 관리자 화면(/admin)에서는 감싼 내용을 숨기는 컴포넌트 (main)
import HideOnAdmin from "./components/HideOnAdmin";
// 모든 페이지에서 공통 토스트 알림을 사용할 수 있도록 연결
import ToastProvider from "./components/ToastProvider";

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
        {/* 전체 페이지에 토스트 메시지 기능 제공 */}
        <ToastProvider>
          {/* 공통 로딩 화면 */}
          <LoadingOverlay />

          {/* 관리자 화면에서는 헤더 숨김 */}
          <HideOnAdmin>
            <Header />
          </HideOnAdmin>

          {/* 각 페이지의 본문 */}
          {children}

          {/* 관리자 화면에서는 푸터 숨김 */}
          <HideOnAdmin>
            <Footer />
          </HideOnAdmin>
        </ToastProvider>
      </body>
    </html>
  );
}
