// 14. 대시보드 「최근 주문 5건」 표 (채연님 대시보드에서 불러다 씀)

import Link from "next/link";
import { pool } from "@/lib/db";

// 주문 상태 영어 → 한글
// paid 주문완료 · preparing 준비중 · ready 픽업가능 · done 수령완료 · canceled 취소

export default async function RecentOrders() {
  // 1. DB 에서 최근 주문 5개 가져오기 (orders, 최신순)

  // 2. 0건이면 "아직 주문이 없어요"

  // 3. 화면: 제목 + [전체 보기] · 표 (주문번호 · 주문자 · 금액 · 상태)

  void pool; // ← 다 쓰면 이 3줄 지우기
  void Link;
  return null;
}
