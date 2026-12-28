"use client";

// Next.js에서 현재 페이지를 이동하거나 갱신하는 기능
import { useRouter } from "next/navigation";
// 작업이 진행 중인지 알려주는 React 기능
import { useTransition } from "react";
export default function TryAgainButton() {
  // 현재 페이지를 제어하기 위한 router 객체 생성
  const router = useRouter();
  // isPending: 갱신이 진행 중이면 true, 끝나면 false
  // startTransition: 진행 상태를 추적하면서 작업을 실행하는 함수
  const [isPending, startTransition] = useTransition();
  return (
    <button
      // 폼을 제출하지 않는 일반 버튼으로 설정
      type="button"
      // 전체 페이지를 새로고침하지 않고 서버에 다시 요청
      // 갱신이 끝날 때까지 isPending을 true로 유지
      onClick={() => {
        // 현재 URL에 저장된 색깔과 취향 태그 가져오기
        const params = new URLSearchParams(window.location.search);

        // 기존 추천 맛 유지 조건 제거
        params.delete("keep");
        params.delete("previous");

        // 버튼을 누를 때마다 새로운 랜덤 추천 요청
        params.set("draw", String(Date.now()));

        // 스크롤 위치를 유지하면서 추천 결과 갱신
        startTransition(() => {
          router.replace(`/?${params.toString()}`, {
            scroll: false,
          });
        });
      }} // 갱신 중에는 버튼을 누를 수 없게 잠금
      disabled={isPending}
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
