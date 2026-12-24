"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Loading from "../loading";

// 로딩 화면을 1.5초 동안 표시하는 컴포넌트
function LoadingTimer() {
  // 처음에는 로딩 화면을 표시
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 1500ms(1.5초)가 지나면 로딩 화면 숨기기
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    // 컴포넌트가 사라질 때 타이머 정리
    return () => clearTimeout(timer);
  }, []);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-[100] flex bg-white">
      <Loading />
    </div>
  );
}

export default function LoadingOverlay() {
  // 현재 페이지의 주소 확인
  const pathname = usePathname();

  // 페이지 주소가 바뀔 때마다 타이머 다시 시작
  return <LoadingTimer key={pathname} />;
}
