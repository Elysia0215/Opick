"use client";

// 전체 페이지를 새로고침하지 않고 이동하는 컴포넌트
import Link from "next/link";

// 현재 페이지의 데이터를 다시 불러오는 기능
import { useRouter } from "next/navigation";
// 작업이 진행 중인지 알려주는 React 기능
import { useTransition } from "react";

// 부모 컴포넌트에서 전달한 이미지와 글자를 받기 위한 타입
import type { ReactNode } from "react";

export default function LuckyScoopLink({
  tags,
  isRandom,
  children,
}: {
  tags: string; // 현재 선택한 취향 태그
  isRandom: boolean; // 현재 랜덤 추천 상태인지 확인
  children: ReactNode; // 기존 레인보우 아이스크림 디자인
}) {
  const router = useRouter();
  // isPending: 갱신이 진행 중이면 true, 끝나면 false
  // startTransition: 진행 상태를 추적하면서 작업을 실행하는 함수
  const [isPending, startTransition] = useTransition();

  return (
    <Link
      // 랜덤 추천 상태로 이동하면서 기존 취향 태그 유지
      href={{
        pathname: "/",
        query: {
          color: "random",
          tag: tags,
        },
      }}
      // 현재 스크롤 위치 유지
      scroll={false}
      // 랜덤 결과를 미리 받아 두지 않도록 설정
      prefetch={false}
      // 레인보우 버튼을 누를 때마다 새로운 랜덤 추천 요청
      onNavigate={(event) => {
        event.preventDefault();

        // 추천 결과를 불러오는 중에는 중복 클릭 방지
        if (isPending) return;

        // 새로운 랜덤 추천 주소 생성
        // 기존 추천 유지 조건(keep)은 전달하지 않음
        const params = new URLSearchParams({
          color: "random",
          tag: tags,
          draw: String(Date.now()),
        });

        startTransition(() => {
          // 이미 레인보우를 선택했다면 현재 주소만 변경
          if (isRandom) {
            router.replace(`/?${params.toString()}`, {
              scroll: false,
            });
          } else {
            // 다른 색깔에서 레인보우로 처음 이동
            router.push(`/?${params.toString()}`, {
              scroll: false,
            });
          }
        });
      }}
      className="flex flex-col items-center gap-3 group"
    >
      {/* 레인보우 아이스크림 이미지 및 버튼 내용 표시 */}
      {children}
    </Link>
  );
}
