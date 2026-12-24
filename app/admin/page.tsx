// 📄 app/admin/page.tsx (설명용)

// #region 📋 할 일 (이슈 #47)
// 회원 수 · 맛 수 · 오늘 주문 · 매출
// 👉 DB에서 숫자를 세어서 카드 4개로 보여 주기
// #endregion

// #region 🦄 화면이 나오는 순서
// 1) 관리자인지 검사
// 2) DB에 한 번 물어봄   { member_count: 12, flavor_count: 38, ... }
// 3) 카드 목록 만들기     { label: "회원 수", value: "12명", sub: "..." }
// 4) map으로 카드 4개를 그림
// #endregion

// ───── 가져오기 ─────

import { pool } from "@/lib/db"; // DB 연결
import { requireAdmin } from "@/lib/admin"; // 관리자 검사

// ───── DB에서 받는 숫자 모양 ─────

type Summary = {
  member_count: number; // 회원 수
  new_member_count: number; // 최근 7일 새 회원
  flavor_count: number; // 맛 수
  sold_out_count: number; // 품절
  hidden_count: number; // 숨김
  today_order_count: number; // 오늘 주문
  week_order_count: number; // 최근 7일 주문
  week_sales: number; // 최근 7일 매출
};

export default async function AdminPage() {
  // 관리자가 아니면 여기서 다른 화면으로 보냄 (꼭 첫 줄)
  await requireAdmin();

  // ───── DB에서 숫자 세기 ─────

  // #region 🦄 SQL 읽는 법
  // COUNT(*)              = 줄 수 세기
  // FILTER (WHERE 조건)    = 조건에 맞는 줄만 세기
  // SUM(total_price)      = 금액 모두 더하기
  // COALESCE(값, 0)        = 값이 없으면 0 (주문이 0건이면 SUM이 비어서)
  // ::int                 = 숫자로 받기 (안 쓰면 "12" 글자로 옴)
  // <> 'canceled'         = 취소한 주문은 빼기 (<> 는 "같지 않다")
  // #endregion

  // #region 🦄 WITH = 이름 붙인 임시 표
  // DB 시계는 한국보다 9시간 느림
  //   ✅ + interval '9 hours'  한국 날짜로 셈
  //   ❌ 그냥 쓰면              아침 9시 전 주문이 어제로 들어감
  // today           오늘 날짜 하나 (한국)
  // korean_orders   취소 뺀 주문 (금액, 한국 날짜)
  // today.day - 6   오늘까지 7일 (12/24면 12/18부터)
  // #endregion
  const result = await pool.query<Summary>(`
    WITH today AS (
      SELECT (now() AT TIME ZONE 'Asia/Seoul')::date AS day
    ),
    korean_orders AS (
      SELECT total_price, (created_at + interval '9 hours')::date AS day
      FROM orders
      WHERE order_status <> 'canceled'
    )
    SELECT
      (SELECT COUNT(*) FROM members WHERE is_active AND role = 'user')::int
        AS member_count,
      (SELECT COUNT(*) FROM members WHERE is_active AND role = 'user'
        AND (created_at + interval '9 hours')::date >= today.day - 6)::int
        AS new_member_count,

      (SELECT COUNT(*) FROM flavors)::int
        AS flavor_count,
      (SELECT COUNT(*) FROM flavors WHERE flavor_status = 'sold_out')::int
        AS sold_out_count,
      (SELECT COUNT(*) FROM flavors WHERE flavor_status = 'hidden')::int
        AS hidden_count,

      (SELECT COUNT(*) FROM korean_orders WHERE day = today.day)::int
        AS today_order_count,
      (SELECT COUNT(*) FROM korean_orders WHERE day >= today.day - 6)::int
        AS week_order_count,
      (SELECT COALESCE(SUM(total_price), 0) FROM korean_orders
        WHERE day >= today.day - 6)::int
        AS week_sales
    FROM today
  `);

  // 답이 한 줄이라 [0] = 첫 번째 줄
  const summary = result.rows[0];

  // ───── 카드 4개 ─────

  // label = 위 작은 글자, value = 큰 숫자, sub = 아래 설명
  // toLocaleString("ko-KR") = 쉼표 넣기. 32800 → "32,800"
  const cards = [
    {
      label: "회원 수",
      value: `${summary.member_count.toLocaleString("ko-KR")}명`,
      sub: `최근 7일 새 회원 ${summary.new_member_count}명`,
    },
    {
      label: "맛 수",
      value: `${summary.flavor_count}개`,
      sub: `품절 ${summary.sold_out_count}개 · 숨김 ${summary.hidden_count}개`,
    },
    {
      label: "오늘 주문",
      value: `${summary.today_order_count}건`,
      sub: `최근 7일 ${summary.week_order_count}건`,
    },
    {
      label: "매출",
      value: `${summary.week_sales.toLocaleString("ko-KR")}원`,
      sub: "최근 7일 합계 (취소 제외)",
    },
  ];

  // ───── 화면 ─────

  return (
    <>
      <h1 className="admin-title">대시보드</h1>
      {/* mt-1 = 위 여백 4px, text-sm = 글자 14px */}
      <p className="mt-1 text-sm text-gray-600">
        회원, 맛, 주문 현황을 한눈에 봐요.
      </p>

      {/* #region 🦄 카드 줄 클래스 */}
      {/* grid           = 칸으로 나누기 */}
      {/* grid-cols-1    = 좁은 화면은 한 줄에 1개 */}
      {/* sm:grid-cols-2 = 640px부터 2개 */}
      {/* lg:grid-cols-4 = 1024px부터 4개 */}
      {/* gap-5          = 카드 사이 20px */}
      {/* mt-6           = 위 여백 24px */}
      {/* #endregion */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          // rounded-2xl = 둥근 모서리, border = 테두리, p-5 = 안쪽 여백 20px
          <div
            key={card.label} // 카드마다 다른 값
            className="rounded-2xl border border-gray-200 bg-white p-5"
          >
            <p className="text-sm text-gray-600">{card.label}</p>
            {/* text-[26px] = 글자 26px, font-bold = 굵게, my-1.5 = 위아래 6px */}
            <p className="my-1.5 text-[26px] font-bold">{card.value}</p>
            {/* text-[13px] = 글자 13px */}
            <p className="text-[13px] text-gray-500">{card.sub}</p>
          </div>
        ))}
      </div>
    </>
  );
}
