"use client"; // 브라우저 파일에서만 돔.

// 관리자일때 기존 헤더 안보임

import { usePathname } from "next/navigation"; // 주소관련기능
import { Children } from "react";

export default function HideOnAdmin({
  children,
}: {
  children: React.ReactNode;
}) {
  // use 시작 HOOK
  const pathname = usePathname();

  //admin 페이지 접근 시 헤더 숨김 , 화면에 비움(null)
  if (pathname.startsWith("/admin")) return null;

  return children; // 관리자가 아니면 받은 거. 그대로(원래 헤더)
}
