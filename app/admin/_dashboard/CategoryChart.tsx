// 📄 app/admin/_dashboard/CategoryChart.tsx (설명용)

// #region 📋 이 파일이 하는 일 (이슈 #51)
// 1. DB에서 카테고리별로 맛이 몇 개 팔렸는지 셈
// 2. 도넛 차트로 그림 (왼쪽 도넛, 오른쪽 카테고리 목록)
// 3. 팔린 맛이 없으면 ChartEmpty(점선 상자)를 보여 줌
// #endregion

// #region 🖼️ 화면 그림 (숫자는 예시)
//
// ┌──────────────────────────────────────────┐  ← section (흰 상자)
// │ 최근 7일 카테고리별 판매 비율               │  ← h2 제목
// │ 팔린 맛 개수 기준 · 취소 제외               │  ← p 작은 설명
// │                                          │
// │   ▟████▙      ● 초코         12개   39%  │  ← li 한 줄
// │  ██    ██     ─────────────────────────  │
// │  ██총31개██    ● 과일·베리      7개   23%  │
// │  ██    ██     ─────────────────────────  │
// │   ▜████▛      ● 견과·카라멜    5개   16%  │
// │                                          │
// │  └ 도넛 ┘ ↔32px └────── ul 목록 ───────┘  │
// └──────────────────────────────────────────┘
//
// 좁은 화면(640px 미만)에서는 도넛이 위, 목록이 아래로 감
//
// 도넛 = 색칠한 원(176px) 위에 흰 원(112px)을 겹친 것
// #endregion

import { pool } from "@/lib/db"; // DB 연결
import { FLAVOR_CATEGORIES } from "@/features/flavors/flavor-filters"; // 카테고리 id와 한글 이름 목록
import { ChartEmpty } from "./ChartStates"; // 데이터 없음 화면
import type { Period } from "./PeriodTabs"; // 7 또는 30

// DB에서 받는 결과 한 줄의 모양
type CategoryRow = {
  category: string | null; // "chocolate". 지워진 맛이면 null(빈칸)
  flavor_count: number; // 팔린 맛 개수
};

// #region 🦄 Record<string, string>
// Record<열쇠, 값> = "이름표 → 값" 사전의 타입
// COLORS["fruit"] → "#00b894"
// 카테고리마다 색을 정해 두면 순위가 바뀌어도 색은 그대로임
// #endregion
const COLORS: Record<string, string> = {
  chocolate: "#f47230", // 주황
  fruit: "#00b894", // 청록
  nut: "#f2a600", // 노랑
  dessert: "#ee7fac", // 분홍
  mint_tea: "#008a17", // 초록
  milk: "#257de0", // 파랑
};
const ETC_COLOR = "#9ca3af"; // 회색. 어느 카테고리도 아닌 "기타"

// 이 파일의 대표. 첫 줄 구조는 SalesChart와 똑같음: { 꺼낼 값 }: { 값의 타입 }
export default async function CategoryChart({ period }: { period: Period }) {
  // #region 🦄 SQL 순서
  // 표 4개를 번호로 이어 붙임
  //   order_item_flavors(고른 맛) → order_items(담은 상품) → orders(주문)
  //                              → flavors(맛의 카테고리)
  // SUM(oi.quantity)   같은 상품을 2개 담았으면 맛도 2번 팔린 것
  // JOIN               양쪽에 다 있는 것만
  // LEFT JOIN flavors  맛이 지워졌어도 팔린 기록은 남기기 → category가 null
  // GROUP BY           같은 카테고리끼리 묶기
  // #endregion

  // --------------------------테스트 ----------------------------------------------------------
  await new Promise((resolve) => setTimeout(resolve, 1000)); // ✅ 두기 (🧪 나중에 지우기)
  // --------------------------테스트 ----------------------------------------------------------

  const { rows } = await pool.query<CategoryRow>(
    `
    SELECT
      f.category,
      SUM(oi.quantity)::int AS flavor_count
    FROM order_item_flavors oif                                 -- oif = 별명
    JOIN order_items oi ON oi.order_item_id = oif.order_item_id -- 담은 상품
    JOIN orders o ON o.order_id = oi.order_id                   -- 주문
    LEFT JOIN flavors f ON f.flavor_id = oif.flavor_id          -- 맛
    WHERE o.order_status <> 'canceled'                          -- 취소는 빼기
      AND (o.created_at + interval '9 hours')::date             -- 한국 날짜가
          >= (now() AT TIME ZONE 'Asia/Seoul')::date - ($1::int - 1) -- 6일 전부터
    GROUP BY f.category
    `,
    [period], // $1에 들어갈 값
  );

  // #region 🦄 카테고리마다 개수 채우기
  // filter   "전체(all)"는 진짜 카테고리가 아니라서 빼기
  // map      카테고리 하나를 { label, color, count } 모양으로 바꾸기
  // find     DB 결과에서 같은 카테고리 줄 찾기
  // ?.       못 찾았으면 에러 내지 말고 undefined
  // ?? 0     undefined면 0. 하나도 안 팔린 카테고리
  // #endregion
  const known = FLAVOR_CATEGORIES.filter((item) => item.id !== "all").map(
    (item) => ({
      label: item.label, // "과일·베리"
      color: COLORS[item.id] ?? ETC_COLOR,
      count: rows.find((row) => row.category === item.id)?.flavor_count ?? 0,
    }),
  );

  // reduce = 하나씩 더해서 숫자 하나로. (지금까지의 합, 이번 줄) => 새 합, 0부터 시작
  const total = rows.reduce((sum, row) => sum + row.flavor_count, 0);
  const knownTotal = known.reduce((sum, item) => sum + item.count, 0);

  // 전체에서 아는 카테고리를 빼고 남은 것 = 기타 (지워진 맛, 카테고리가 빈 맛)
  const etc = { label: "기타", color: ETC_COLOR, count: total - knownTotal };

  // 기타가 있을 때만 목록 끝에 붙이기. [...known, etc] = known을 풀어 넣고 뒤에 etc
  const items = etc.count > 0 ? [...known, etc] : known;

  // #region 🦄 도넛 조각의 크기와 자리
  // 도넛 한 바퀴를 100%로 봄
  // percent = 이 조각의 크기.  30개 중 12개 → 12 / 30 × 100 = 40
  // start   = 이 조각이 시작하는 곳 = 앞 조각들의 합
  //   초코 40 → 0에서 시작, 과일 25 → 40에서 시작, 견과 → 65에서 시작
  // slice(0, index) = 내 앞에 있는 것들만 자르기
  // #endregion
  const slices = items.map((item, index) => {
    const before = items
      .slice(0, index)
      .reduce((sum, prev) => sum + prev.count, 0); // 앞 조각들의 개수 합
    return {
      ...item, // label, color, count를 그대로 가져오고
      percent: (item.count / total) * 100,
      start: (before / total) * 100,
    };
  });

  // #region 🦄 conic-gradient (도넛 색칠)
  // conic-gradient(색 시작% 끝%, 색 시작% 끝%, ...) = 피자처럼 돌아가며 색칠하는 CSS
  //   conic-gradient(주황 0% 40%, 청록 40% 65%, ...)
  // 12시에서 시작해서 시계 방향으로 돎
  // filter  0개인 카테고리는 빼기
  // join    글자 목록을 쉼표로 이어 붙여 한 줄로 만들기
  // #endregion
  const donutColors = slices
    .filter((slice) => slice.count > 0)
    .map(
      (slice) =>
        `${slice.color} ${slice.start}% ${slice.start + slice.percent}%`,
    )
    .join(", ");

  return (
    // 🏷️ 흰 상자. admin-card = 흰 배경 + 테두리 + 안쪽 여백 20px, mt-6 = 위와 24px
    <section className="admin-card mt-6">
      {/* 🏷️ 제목. admin-card-title = 18px 굵은 글자 */}
      <h2 className="admin-card-title">최근 {period}일 카테고리별 판매 비율</h2>

      {/* 🏷️ 작은 설명. mt-1 = 위와 4px, text-[13px] = 13px, text-gray-500 = 연한 회색 */}
      <p className="mt-1 text-[13px] text-gray-500">
        팔린 맛 개수 기준 · 취소 제외
      </p>

      {/* total > 0 - 테스트 < 뒤짚기------------------------------------------------------------ */}

      {total > 0 ? (
        // 🏷️ A: 도넛 + 목록을 담는 줄
        // 화면 크기마다 놓이는 방향이 달라짐
        //   휴대폰 (640px 미만)   → 위아래   [도넛]
        //                                    [목록]
        //   태블릿 (640~1023px)  → 옆으로   [도넛] [목록]
        //   컴퓨터 (1024px부터)  → 위아래   도넛 칸이 화면의 1/3로 좁아져서
        //
        // flex flex-col = 위아래로 쌓기 (기본)
        // sm:flex-row = 640px부터 옆으로
        // lg:flex-col = ✏️ 1024px부터 다시 위아래로
        // items-center = 가운데 맞추기
        // mt-4 = 제목과 16px    gap-8 = 도넛과 목록 사이 32px
        <div className="mt-4 flex flex-col items-center gap-8 sm:flex-row lg:flex-col">
          {/* 🏷️ 도넛의 색칠한 원 */}
          {/* size-44 = 가로세로 176px      rounded-full = 동그랗게 */}
          {/* shrink-0 = 자리가 좁아도 안 찌그러지게 */}
          {/* flex + items-center + justify-center = 안의 흰 원을 한가운데에 */}
          <div
            // size-44 = 176px    xl:size-56 = ➕ 1280px부터 224px
            className="flex size-44 shrink-0 items-center justify-center rounded-full xl:size-56"
            style={{ background: `conic-gradient(${donutColors})` }}
          >
            {/* 🏷️ 가운데 흰 원. 색칠한 원의 속을 가려서 도넛처럼 보임 */}
            {/* size-28 = 가로세로 112px    bg-white = 흰색 */}
            {/* flex-col = "총"과 "31개"를 위아래로 쌓기 */}

            {/* size-28 = 112px    xl:size-36 = ➕ 1280px부터 144px (도넛이 커진 만큼 구멍도) */}
            <div className="flex size-28 flex-col items-center justify-center rounded-full bg-white xl:size-36">
              {/* 🏷️ 화면에 "총". text-xs = 12px */}
              <span className="text-xs text-gray-500">총</span>
              {/* 🏷️ 화면에 "31개". text-xl = 20px, font-bold = 굵게 */}
              <span className="text-xl font-bold">
                {total.toLocaleString("ko-KR")}개
              </span>
            </div>
          </div>

          {/* 🏷️ 오른쪽 목록. w-full = 너비 꽉 채우기, max-w-sm = 최대 384px까지만 */}
          <ul className="w-full max-w-sm">
            {slices.map((slice) => (
              // 🏷️ 목록 한 줄. 화면에 "● 과일·베리      7개   23%"
              // flex items-center = 가로로 나란히, 높이 가운데   gap-2 = 사이 8px
              // border-b border-gray-100 = 아래 연한 줄        py-1.5 = 위아래 6px
              // text-sm = 14px
              <li
                key={slice.label}
                className="flex items-center gap-2 border-b border-gray-100 py-1.5 text-sm"
              >
                {/* 🏷️ ● 색 동그라미. size-2.5 = 10px, 색은 도넛 조각과 같음 */}
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: slice.color }}
                />
                {/* 🏷️ 카테고리 이름. flex-1 = 남은 자리를 다 차지 → 숫자가 오른쪽으로 밀림 */}
                <span className="flex-1">{slice.label}</span>
                {/* 🏷️ 개수. 화면에 "7개" */}
                <span className="text-gray-600">{slice.count}개</span>
                {/* 🏷️ 비율. 화면에 "23%". Math.round = 반올림 */}
                {/* w-10 = 너비 40px, text-right = 오른쪽 맞춤 → %가 세로로 줄 맞음 */}
                <span className="w-10 text-right font-bold">
                  {Math.round(slice.percent)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        // 🏷️ B: 팔린 맛이 없을 때. 화면에 점선 상자 + 📊
        <ChartEmpty />
      )}
    </section>
  );
}
