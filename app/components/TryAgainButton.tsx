"use client";

// Next.js에서 현재 페이지를 이동하거나 갱신하는 기능
import { useRouter } from "next/navigation";

export default function TryAgainButton() {
  // 현재 페이지를 제어하기 위한 router 객체 생성
  const router = useRouter();

  return (
    <button
      // 폼을 제출하지 않는 일반 버튼으로 설정
      type="button"
      // 전체 페이지를 새로고침하지 않고 서버에 다시 요청
      // 기존 스크롤 위치를 유지하면서 랜덤 추천 결과 갱신
      onClick={() => router.refresh()}
      // 기존 TRY AGAIN 버튼 디자인 그대로 유지
      className="inline-flex items-center justify-center gap-2
        rounded-full bg-linear-to-r
        from-pink-100 via-purple-100 to-sky-100
        px-6 py-2.5 text-sm font-semibold
        tracking-wide text-pink-500 shadow-sm
        hover:shadow-md hover:-translate-y-0.5
        transition-all duration-300
        active:scale-95 whitespace-nowrap"
    >
      <span className="text-lg leading-none">↻</span>
      Try Again
    </button>
  );
}
