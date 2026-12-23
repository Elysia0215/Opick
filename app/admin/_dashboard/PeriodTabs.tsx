// 14. 대시보드 「기간 [7일] [30일]」 버튼 (채연님 대시보드에서 불러다 씀)
// 누르면 주소가 /admin?days=7 · /admin?days=30 으로 바뀜

import Link from "next/link";

export type Period = 7 | 30;

// 주소의 days 글자 → 7 또는 30 (이상한 값은 7)
export function toPeriod(days: string | undefined): Period {
  // 1. "30" 이면 30, 아니면 7

  void days; // ← 다 쓰면 이 2줄 지우기
  return 7;
}

export default function PeriodTabs({ period }: { period: Period }) {
  // 1. 버튼 목록 [7, 30]

  // 2. 화면: "기간" + 버튼 2개 (<Link href="/admin?days=7">)
  //    지금 고른 기간은 진하게

  void period; // ← 다 쓰면 이 3줄 지우기
  void Link;
  return null;
}
