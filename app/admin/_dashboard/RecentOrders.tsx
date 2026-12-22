// 와이어프레임 14. 대시보드 → 🥝 유석 담당 ②  「최근 주문 5건」 표
// 채연님 page.tsx 에서 <RecentOrders /> 한 줄로 불러다 씀
// 이 부품이 직접 DB 에서 읽어 옴 (async 서버 컴포넌트)

import Link from "next/link";
import { pool } from "@/lib/db";

// 주문 상태 영어 → 한글 (orders.order_status 에 들어 있는 값 5개)
//   paid=주문완료 · preparing=준비중 · ready=픽업가능 · done=수령완료 · canceled=취소
// [대시보드 0] 힌트: const STATUS_LABEL: Record<string, string> = { paid: "주문완료", ... };

export default async function RecentOrders() {
  // 1. 최근 주문 5개 가져와야지
  //    힌트: SELECT order_id, order_no, orderer_name, total_price, order_status
  //          FROM orders ORDER BY created_at DESC LIMIT 5
  //    타입: types/admin.ts 에 만들 RecentOrder  (const { rows } = await pool.query<RecentOrder>(...))
  //    주의: 최근 주문은 기간(7일/30일)과 상관없이 그냥 최신 5개

  // 2. 화면 그리기 (return)
  //    제목 줄: 왼쪽 「최근 주문 5건」 · 오른쪽 [전체 보기] → 20. 주문 관리 화면 주소로 <Link>
  //       (주문 관리는 🫐 동현님 담당 → 주소 물어보기, 아마 /admin/orders)
  //       힌트: className="flex justify-between items-center"
  //    표 <table>: 주문번호 · 주문자 · 금액 · 상태
  //       rows.map((o) => <tr key={o.order_id}> ... </tr>)
  //       금액: {o.total_price.toLocaleString()}원
  //       상태: 동그란 테두리 배지 안에 STATUS_LABEL[o.order_status]
  //       주의: DB 에 없는 상태가 오면 undefined → ?? o.order_status 로 영어라도 보이게

  // 3. 주문이 0건일 때 (지금 DB 가 진짜 0건!)
  //    rows.length === 0 이면 → 표 대신 "아직 주문이 없어요" 한 줄
  //    (차트용 「데이터 없음」 화면은 채연님 담당 → 모양만 맞추고 싶으면 23번 참고)

  // 4. RecentOrders 완료!
  //    확인: 지금은 "아직 주문이 없어요" → 팀 주문 기능이 되면 주문 넣고 다시 확인

  void pool; // ← 1번을 쓰면 이 2줄 지우기
  void Link;
  return null; // ← 2번에서 return 하면 이 줄 지우기
}
