// 와이어프레임 14. 대시보드 → 🥝 유석 담당 ③  「인기 맛 TOP5」
// 모양은 와이어프레임 23번 「인기 맛 TOP5 · 가로 막대」 (14번의 번호 목록 대신 이걸로)
//   한 줄 = 순위 · 맛 이름 · 회색 막대 · 00건
//   막대 길이 = 1등 대비 비율, 기간(7일/30일)을 바꾸면 같이 바뀜
// 채연님 page.tsx 에서 <PopularFlavors period={period} /> 로 불러다 씀

import { pool } from "@/lib/db";
import type { Period } from "./PeriodTabs";

export default async function PopularFlavors({ period }: { period: Period }) {
  // 1. 기간 안에 많이 팔린 맛 5개 가져와야지
  //    맛 이름은 order_item_flavors 표에 있음 → 그 주문의 날짜는 orders 표에 있음
  //    그래서 표 3개를 이어 붙임: order_item_flavors → order_items → orders
  //    힌트: SELECT oif.flavor_name, COUNT(*) AS cnt
  //          FROM order_item_flavors oif
  //          JOIN order_items oi ON oi.order_item_id = oif.order_item_id
  //          JOIN orders o ON o.order_id = oi.order_id
  //          WHERE o.order_status <> 'canceled' AND o.created_at >= CURRENT_DATE - $1::int
  //          GROUP BY oif.flavor_name ORDER BY cnt DESC LIMIT 5          ← $1 자리에 [period]
  //    주의: 취소된 주문은 빼기
  //    주의: COUNT 결과는 글자("12")로 옴 → Number(r.cnt) 로 바꾸기
  //    (선택) 한 주문에 같은 맛을 2개 담았으면? oi.quantity 까지 곱하려면 COUNT 대신 SUM(oi.quantity)

  // 2. 1등 개수 구하기 → 막대 길이 기준
  //    힌트: 이미 많이 팔린 순서라서 rows[0] 이 1등
  //    주의: rows 가 비어 있으면 rows[0] 이 없음 → 3번에서 먼저 걸러 주기

  // 3. 0건이면 → "이 기간에는 팔린 맛이 없어요" 한 줄 (지금 DB 는 주문 0건이라 이게 보임)

  // 4. 화면 그리기 (return)
  //    제목 「인기 맛 TOP5」
  //    rows.map((r, i) => ...) 한 줄씩:
  //       칸 4개 가로 배치 → className="grid grid-cols-[24px_120px_1fr_48px] items-center gap-2.5"
  //       ① 순위 {i + 1}  ② 맛 이름  ③ 막대  ④ {cnt}건
  //    막대: 회색 바탕 div 안에 진한 div 하나
  //       바깥: className="h-4 rounded bg-gray-100 overflow-hidden"
  //       안쪽: style={{ width: `${(이 맛 개수 / 1등 개수) * 100}%` }} + className="h-full bg-gray-500"
  //       주의: Tailwind 는 w-[${...}] 처럼 글자를 이어 붙인 클래스가 안 먹음 → 길이는 꼭 style 로
  //    맨 아래 작은 회색 글씨: "막대 길이 = 1등 대비 비율"

  // 5. PopularFlavors 완료!
  //    확인: [7일] [30일] 누르면 순위가 바뀌는지 (주문이 생긴 뒤에)

  void pool; // ← 1번을 쓰면 이 2줄 지우기
  void period;
  return null; // ← 4번에서 return 하면 이 줄 지우기
}
