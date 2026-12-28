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

import SalesChart from "./_dashboard/SalesChart"; // 관리자 대시보드

import CategoryChart from "./_dashboard/CategoryChart"; // ➕ 도넛
import { ChartSkeleton } from "./_dashboard/ChartStates"; // ➕ 회색 막대. { } = 파일에서 골라 가져오기
import { Suspense } from "react"; // ➕ 기다리는 화면을 보여 주는 태그
import NutritionChart from "./_dashboard/NutritionChart"; // ➕ 성분 비교 막대
import PeriodTabs, { toPeriod } from "./_dashboard/PeriodTabs"; // ➕ [7일] [30일] 버튼, 주소 값을 7 또는 30으로 바꾸는 함수 (유석)
import PopularFlavors from "./_dashboard/PopularFlavors"; // ➕ 인기 맛 TOP5 (유석)
import RecentOrders from "./_dashboard/RecentOrders"; // ➕ 최근 주문 5건 (유석)

// ───── DB에서 받는 숫자 모양 ─────

type Summary = {
  member_count: number; // 회원 수
  new_member_count: number; // 고른 기간(7일 또는 30일)의 새 회원
  flavor_count: number; // 맛 수
  sold_out_count: number; // 품절
  hidden_count: number; // 숨김
  today_order_count: number; // 오늘 주문
  period_order_count: number; // 고른 기간의 주문
  period_sales: number; // 고른 기간의 매출
};

// ✏️ searchParams = 주소 뒤 ? 값. /admin?days=30 → { days: "30" }
export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>; // days? = 없을 수도 있음 (/admin 으로 들어오면 없음)
}) {
  // 관리자가 아니면 여기서 다른 화면으로 보냄 (꼭 첫 줄)
  await requireAdmin();

  // ➕ 주소에서 days를 꺼내 7 또는 30으로 바꾸기. "30" → 30, 없거나 이상한 값 → 7
  const { days } = await searchParams;
  const period = toPeriod(days);

  // ───── DB에서 숫자 세기 ─────

  // #region 🦄 1. 이 SQL이 하는 일 (한 줄 요약)
  // "한국 날짜로 오늘이 며칠인지 정하고, 회원 · 맛 · 주문을 세어서 숫자 8개를 한 줄로 줘"
  //
  // 결과는 딱 한 줄 (숫자는 예시)
  // member_count | new_member_count | flavor_count | ... | period_sales
  //     12       |        3         |      37      | ... |   32911
  // #endregion

  // #region 🦄 2. 전체 구조
  // WITH today AS ( ... ),          ① 준비: 오늘 날짜를 만들어 둠
  //      korean_orders AS ( ... )   ② 준비: 취소 뺀 주문을 만들어 둠
  // SELECT (세기 1) AS 이름1,        ③ 본문: 숫자 8개를 셈
  //        (세기 2) AS 이름2, ...
  // FROM today                      ④ 오늘 날짜가 한 줄이라 결과도 한 줄
  // #endregion

  // #region 🦄 3. SQL 낱말 사전
  // SELECT 칸 FROM 표     표에서 칸을 꺼냄
  // WHERE 조건            조건에 맞는 줄만
  // AND                  그리고 (둘 다 맞아야 함)
  // AS 이름               결과에 이름 붙이기 → 코드에서 summary.이름 으로 씀
  // WITH 이름 AS (...)    괄호 안의 결과를 임시 표로 만들어 이름 붙임
  // COUNT(*)             줄 수 세기 (count = 세다)
  // SUM(칸)              칸의 숫자를 모두 더하기 (sum = 합계)
  // COALESCE(값, 0)       값이 비었으면(NULL) 0
  //                      주문이 0건이면 SUM이 0이 아니라 NULL이라서 필요함
  // <> 'canceled'        canceled와 같지 않다 (자바스크립트의 !==)
  // >=                   크거나 같다. 날짜에서는 "그날부터 뒤로"
  // now()                지금 시각
  // ::date               날짜만 남기기. 2026-12-24 17:14 → 2026-12-24
  // ::int                정수로 바꾸기. 안 쓰면 "12" 글자로 받아져서 계산이 꼬임
  // interval '9 hours'   9시간이라는 시간 간격
  // #endregion

  // #region 🦄 4. 왜 9시간을 더하나
  // DB는 세계 표준 시각(UTC)으로 적음. 한국은 9시간 빠름
  // 한국 12/24 아침 8시 주문 → DB에는 12/23 23:00
  //   ❌ 그냥 세면     12/23 주문 (어제)
  //   ✅ 9시간 더하면   12/24 08:00 (오늘)
  // #endregion

  // #region 🦄 5. 왜 today.day - ($1::int - 1) 인가 (고른 기간)
  // $1 = 아래 [period]의 값이 들어오는 자리. 7 또는 30
  // 7일:  오늘이 12/24면 12/24 - 6 = 12/18  → 18일부터 오늘까지 넣어서 7일
  // 30일: 오늘이 12/29면 12/29 - 29 = 11/30 → 11/30부터 오늘까지 넣어서 30일
  // #endregion

  // pool.query<Summary>( ) = SQL을 DB에 보내기. <Summary> = 결과 한 줄의 모양
  // 백틱 안에서 -- 뒤는 SQL 주석이라 실행에 영향 없음
  const result = await pool.query<Summary>(
    `
    -- ───── 준비 ① today = 오늘 날짜 한 칸짜리 표 ─────
    WITH today AS (
      -- 지금 시각(now)을 한국 시각으로 바꾸고, 날짜만 남겨서, day라고 부름
      SELECT (now() AT TIME ZONE 'Asia/Seoul')::date AS day
    ),

    -- ───── 준비 ② korean_orders = 취소 뺀 주문 (금액, 한국 날짜) ─────
    korean_orders AS (
      -- 주문 시각에 9시간을 더하고, 날짜만 남겨서, day라고 부름
      SELECT total_price, (created_at + interval '9 hours')::date AS day
      FROM orders                          -- 주문 표에서
      WHERE order_status <> 'canceled'     -- 취소가 아닌 것만
    )

    -- ───── 본문 ③ 숫자 8개 세기 ─────
    SELECT
      -- [회원 수] 탈퇴 안 했고(is_active) 관리자가 아닌 회원
      (SELECT COUNT(*) FROM members WHERE is_active AND role = 'user')::int
        AS member_count,

      -- [고른 기간의 새 회원] 위 조건 + 가입한 날이 기간 안
      (SELECT COUNT(*) FROM members WHERE is_active AND role = 'user'
        AND (created_at + interval '9 hours')::date >= today.day - ($1::int - 1))::int
        AS new_member_count,

      -- [맛 수] 맛 표의 모든 줄
      (SELECT COUNT(*) FROM flavors)::int
        AS flavor_count,

      -- [품절] 판매 상태가 품절인 맛
      (SELECT COUNT(*) FROM flavors WHERE flavor_status = 'sold_out')::int
        AS sold_out_count,

      -- [숨김] 판매 상태가 숨김인 맛
      (SELECT COUNT(*) FROM flavors WHERE flavor_status = 'hidden')::int
        AS hidden_count,

      -- [오늘 주문] 준비 ②의 주문 중 날짜가 오늘인 것
      (SELECT COUNT(*) FROM korean_orders WHERE day = today.day)::int
        AS today_order_count,

      -- [고른 기간의 주문] 날짜가 기간 첫날부터 오늘까지
      (SELECT COUNT(*) FROM korean_orders WHERE day >= today.day - ($1::int - 1))::int
        AS period_order_count,

      -- [고른 기간의 매출] 같은 주문의 금액을 모두 더함. 없으면 0
      (SELECT COALESCE(SUM(total_price), 0) FROM korean_orders
        WHERE day >= today.day - ($1::int - 1))::int
        AS period_sales

    -- ④ today 표가 한 줄이라 결과도 한 줄. 위에서 today.day를 쓸 수 있게 해 줌
    FROM today
  `,
    [period], // $1 자리에 들어갈 값. 7 또는 30
  );

  // 답이 한 줄이라 [0] = 첫 번째 줄
  const summary = result.rows[0];

  // ───── 카드 4개 ─────

  // label = 위 작은 글자, value = 큰 숫자, sub = 아래 설명
  // toLocaleString("ko-KR") = 쉼표 넣기. 32800 → "32,800"
  const cards = [
    {
      label: "회원 수",
      value: `${summary.member_count.toLocaleString("ko-KR")}명`,
      sub: `최근 ${period}일 새 회원 ${summary.new_member_count}명`,
    },
    {
      label: "맛 수",
      value: `${summary.flavor_count}개`,
      sub: `품절 ${summary.sold_out_count}개 · 숨김 ${summary.hidden_count}개`,
    },
    {
      label: "오늘 주문",
      value: `${summary.today_order_count}건`,
      sub: `최근 ${period}일 ${summary.period_order_count}건`,
    },
    {
      label: "매출",
      value: `${summary.period_sales.toLocaleString("ko-KR")}원`,
      sub: `최근 ${period}일 합계 (취소 제외)`,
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

      {/* ➕ 🏷️ 화면에  기간 [7일] [30일]. 위 카드와 아래 차트 3개의 기간을 같이 바꿈 */}
      {/* mt-6 = 카드와 24px 띄우기 */}
      <div className="mt-6">
        <PeriodTabs period={period} />
      </div>

      {/* #region 🖼️ 여기 화면 그림 */}
      {/* [회원 수] [맛 수] [오늘 주문] [매출]   ← 위에 있는 카드 4개 */}
      {/* ┌ 막대 차트 (주문 수 | 매출) ┐        ← SalesChart */}
      {/* ┌ 카테고리 도넛 | 목록 ──────┐        ← CategoryChart */}
      {/* #endregion */}

      {/* #region 🦄 Suspense */}
      {/* Suspense = 안쪽이 준비될 때까지 fallback을 대신 보여 주는 태그 */}
      {/* fallback = 기다리는 동안 보여 줄 화면 → 회색 막대(ChartSkeleton) */}
      {/* 순서: 회색 막대 → DB 답이 오면 → 진짜 차트로 바뀜 */}
      {/* 차트마다 따로 감싸서 먼저 끝난 것부터 나옴 */}
      {/* #endregion */}

      {/* 🏷️ 차트 줄. 화면에 [막대 차트 2칸 | 도넛 1칸] */}
      {/* grid-cols-1 = 좁은 화면은 위아래    lg:grid-cols-3 = 1024px부터 3칸으로 나누기 */}
      {/* gap-x-5 = 좌우 사이 20px           lg:col-span-2 = 3칸 중 2칸 차지 */}
      {/* flex flex-col *:flex-1 = 안의 흰 상자를 끝까지 늘려서 둘의 높이 맞추기 */}
      <div className="grid grid-cols-1 gap-x-5 lg:grid-cols-3">
        {/* 🏷️ 왼쪽: 막대 차트 */}
        <div className="flex flex-col *:flex-1 lg:col-span-2">
          {/* ✏️ key={period} = 기간이 바뀌면 새 차트로 보고 회색 막대부터 다시 보여 줌 */}
          <Suspense
            key={period}
            fallback={<ChartSkeleton title="주문 수 · 매출" />}
          >
            <SalesChart period={period} />
          </Suspense>
        </div>
        {/* 🏷️ 오른쪽: 카테고리 도넛 */}
        <div className="flex flex-col *:flex-1">
          <Suspense
            key={period}
            fallback={<ChartSkeleton title="카테고리별 판매 비율" />}
          >
            <CategoryChart period={period} />
          </Suspense>
        </div>
      </div>

      {/* ➕ 🏷️ 화면에 [인기 맛 TOP5 | 최근 주문 5건] */}
      {/* lg:grid-cols-2 = 1024px부터 반반, 그보다 좁으면 위아래 */}
      {/* *:mt-6 = 안의 흰 상자에 위 여백 24px, *:flex-1 = 둘의 높이 맞추기 */}
      <div className="grid grid-cols-1 gap-x-5 lg:grid-cols-2">
        {/* 🏷️ 왼쪽: 인기 맛. 기간에 따라 바뀜 */}
        <div className="flex min-w-0 flex-col *:mt-6 *:flex-1">
          <Suspense
            key={period}
            fallback={<ChartSkeleton title="인기 맛 TOP5" />}
          >
            <PopularFlavors period={period} />
          </Suspense>
        </div>
        {/* 🏷️ 오른쪽: 최근 주문. 기간과 상관없이 항상 최신 5건 */}
        <div className="flex min-w-0 flex-col *:mt-6 *:flex-1">
          <Suspense fallback={<ChartSkeleton title="최근 주문" />}>
            <RecentOrders />
          </Suspense>
        </div>
      </div>

      {/* ➕ 🏷️ 맨 아래 넓은 상자: 당류 · 단백질 · 포화지방 · 나트륨 비교 */}
      <Suspense fallback={<ChartSkeleton title="카테고리별 성분 비교" />}>
        <NutritionChart />
      </Suspense>
    </>
  );
}
