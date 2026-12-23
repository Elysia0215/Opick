"use client";

// 전체 페이지를 새로고침하지 않고 이동하는 컴포넌트
import Link from "next/link";

// 현재 페이지의 데이터를 다시 불러오는 기능
import { useRouter } from "next/navigation";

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
      // 이미 랜덤 상태라면 같은 주소로 이동하지 않고
      // 서버 데이터를 다시 조회하여 재추첨
      onNavigate={(event) => {
        if (isRandom) {
          event.preventDefault();
          router.refresh();
        }
      }}
      className="flex flex-col items-center gap-3 group"
    >
      {/* 기존 레인보우 이미지와 Lucky Scoop 글자 표시 */}
      {children}
    </Link>
  );
}
