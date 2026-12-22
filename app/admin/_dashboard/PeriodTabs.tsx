// 와이어프레임 14. 대시보드 → 🥝 유석 담당 ①  「기간 [7일] [30일]」
// 대시보드 화면(app/admin/page.tsx)은 🍓 채연님이 만들고, 거기서 이 부품을 불러다 씀
//   예: <PeriodTabs period={period} />
// 폴더 이름이 _dashboard 처럼 _ 로 시작하면 주소(페이지)가 안 생김 → 부품만 모아 두는 곳
//
// 버튼을 누르면 주소가 /admin?days=7 · /admin?days=30 으로 바뀜
//   → 채연님 화면이 주소의 days 를 읽어서 차트 · 매출 숫자를 그 기간으로 다시 그림
//   → 주소로 하니까 useState · "use client" 가 필요 없음

import Link from "next/link";

// 기간은 7 아니면 30 둘 중 하나
export type Period = 7 | 30;

// 주소에서 온 글자(days)를 7 또는 30 으로 바꿔 주는 도우미 → 채연님 page.tsx 도 이걸 쓰면 됨
export function toPeriod(days: string | undefined): Period {
  // 1. "30" 이면 30, 그 밖(없거나 이상한 값)은 전부 7
  //    힌트: 삼항연산자 한 줄
  //    주의: 주소 값은 아무나 바꿀 수 있음 → 7/30 말고 다른 숫자가 SQL 로 가지 않게 여기서 막는 것

  // 2. toPeriod 완료!
  void days; // ← 1번을 쓰면 이 줄 지우기
  return 7; // ← 1번에서 return 하면 이 줄 지우기
}

export default function PeriodTabs({ period }: { period: Period }) {
  // 1. 버튼 2개에 쓸 목록 만들기
  //    힌트: const options: Period[] = [7, 30];

  // 2. 화면 그리기
  //    가로 한 줄: "기간" 글자 + 버튼 2개  (className="flex items-center gap-3")
  //    options.map((d) => <Link key={d} href={`/admin?days=${d}`}>{d}일</Link>)
  //    지금 고른 기간은 진한 배경 + 흰 글자, 나머지는 흰 배경 + 테두리
  //       힌트: className={d === period ? "bg-gray-700 text-white" : "border bg-white"}
  //    모양: 알약 모양 → rounded-full px-4 py-1.5 text-sm
  //    주의: <button> 말고 <Link> ! (버튼은 누를 때 할 일을 "use client" 로 따로 써야 함)

  // 3. 접근성(선택): 지금 고른 링크에 aria-current="page" 붙이기

  // 4. PeriodTabs 완료!
  //    확인: /admin?days=30 열면 30일이 진하게 · 이상한 값(/admin?days=99)이면 7일이 진하게

  void period; // ← 2번을 쓰면 이 줄 지우기
  void Link;
  return null; // ← 2번에서 return 하면 이 줄 지우기
}
