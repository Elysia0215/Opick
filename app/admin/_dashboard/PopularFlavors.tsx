// 14. 대시보드 「인기 맛 TOP5」 가로 막대 (채연님 대시보드에서 불러다 씀)

import { pool } from "@/lib/db";
import type { Period } from "./PeriodTabs";

export default async function PopularFlavors({ period }: { period: Period }) {
  // 1. DB 에서 기간 안에 많이 팔린 맛 5개 가져오기
  //    order_item_flavors → order_items → orders 이어 붙이기 · 취소 주문 빼기
  //    주의: 기간은 $1 + [period] 로 · COUNT 결과는 글자라서 Number

  // 2. 0건이면 "이 기간에는 팔린 맛이 없어요"

  // 3. 화면: 한 줄 = 순위 · 맛 이름 · 막대 · 00건
  //    막대 길이 = 1등 대비 비율 (길이는 style={{ width: "..%" }} 로)

  void pool; // ← 다 쓰면 이 2줄 지우기
  void period;
  return null;
}
