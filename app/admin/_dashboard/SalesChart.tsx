import { pool } from "@/lib/db";
import type { Period } from "./PeriodTabs"; // 최근 7일 or 30일
import { ChartEmpty } from "./ChartStates"; // ➕ 데이터 없음 화면

type DailyRow = {
  label: string; //12/28
  order_count: number; // 주문수
  sales: number; // 매출
};

type Bar = {
  label: string;
  value: number;
};

// #region 🦄 가장 큰 값 찾기
// bars.map((bar) => bar.value)   값만 뽑기 → [4, 3, 1, 0, 1, 0, 0]
// ...                            목록을 풀어서 하나씩 넣기 → Math.max(4, 3, 1, ...)
// 맨 뒤의 1                       전부 0이어도 0으로 나누지 않게 최소 1
// #endregion

function BarChart({
  title,
  unit,
  bars,
}: {
  title: string;
  unit: string;
  bars: Bar[];
}) {
  const max = Math.max(...bars.map((bar) => bar.value), 1); //1 이상
  const isShort = bars.length <= 7;

  return (
    // min-w-0 = 좁은 화면에서 칸이 밖으로 안 튀어나가게
    <div className="min-w-0">
      {/* 🏷️ 차트 제목: "주문 수 (건)" */}
      <h3 className="text-sm text-gray-600">
        {title} ({unit})
      </h3>

      {/* 🏷️ 막대들이 서는 줄. flex = 가로로 나란히, h-44 = 높이 176px */}
      <div className="mt-3 flex h-44">
        {/* index = 몇 번째인지. 0부터 셈 */}
        {bars.map((bar, index) => (
          // 🏷️ 하루 칸 (숫자 + 막대 + 날짜)
          // flex-1 = 모든 칸이 같은 너비, flex-col = 위에서 아래로 쌓기
          // title = 마우스를 올리면 나오는 글자

          // group = 마우스가 올라왔는지 안쪽에 알려 줌, relative = 안내 상자 위치의 기준
          <div
            key={bar.label}
            className="group relative flex min-w-0 flex-1 flex-col"
          >
            {/* ➕ 🏷️ 마우스를 올리면 바로 뜨는 안내 상자 */}
            {/* hidden + group-hover:block = 평소엔 숨기고 마우스가 오면 보이기 */}
            {/* absolute -top-7 = 칸보다 28px 위에 띄우기 */}
            {/* left-1/2 -translate-x-1/2 = 가로 가운데, z-10 = 맨 앞에 */}
            <span className="absolute -top-7 left-1/2 z-10 hidden -translate-x-1/2 rounded bg-gray-800 px-2 py-1 text-xs whitespace-nowrap text-white group-hover:block">
              {bar.label} · {bar.value.toLocaleString("ko-KR")}
              {unit}
            </span>

            {/* 🏷️ 막대 위 회색 숫자. 화면에 "4" 또는 "84,500" */}
            {/* && = 그리고. 7일 차트이고(isShort) 0보다 클 때만 보임. 30일은 숫자가 겹쳐서 숨김 */}
            {/* justify-end = 아래쪽에 붙이기, border-b = 바닥 선, px-px = 양옆 1px 띄우기 */}
            <div className="flex min-h-0 flex-1 flex-col items-center justify-end border-b border-gray-300 px-px">
              {/* 🏷️ 막대 위 숫자. 7일일 때만, 0보다 클 때만 */}
              {isShort && bar.value > 0 && (
                <span className="mb-1 text-[11px] text-gray-600">
                  {bar.value.toLocaleString("ko-KR")}
                </span>
              )}

              {/* 🏷️ 파란 막대. 값이 클수록 길고, 0이면 안 보임 */}

              {/* #region 🦄 막대 높이 계산 */}
              {/* 값 ÷ 가장 큰 값 × 85 = 높이(%) */}
              {/* 예: 4건 → 4/4×85 = 85%, 1건 → 1/4×85 = 21.25% */}
              {/* 100이 아니라 85인 이유: 남은 15%는 위에 숫자 쓸 자리 */}
              {/* style={{ }} = 계산한 값은 클래스로 못 써서 style로 넣음 */}
              {/* shrink-0 = 막대가 눌려서 작아지지 않게, max-w-6 = 최대 너비 24px */}
              {/* group-hover = 칸에 마우스를 올리면 막대가 연해짐 */}
              {/* #endregion */}
              {/* 🏷️ 막대 아래 날짜. 화면에 "12/22". 30일은 겹치니까 5칸마다 하나만 (% = 나눈 나머지) */}
              <div
                className="w-full max-w-6 shrink-0 rounded-t bg-secondary group-hover:opacity-70"
                style={{ height: `${(bar.value / max) * 85}%` }}
              />
            </div>

            {/* 🏷️ 막대 아래 날짜. 30일은 겹치니까 5칸마다 하나만 (% = 나눈 나머지) */}
            <span className="mt-1.5 h-4 text-center text-[11px] whitespace-nowrap text-gray-500">
              {isShort || index % 5 === 0 ? bar.label : ""}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function SalesChart({ period }: { period: Period }) {
  const { rows } = await pool.query<DailyRow>(
    // generate_series(시작, 끝, 간격)   시작부터 끝까지 하루씩 만들기
    // ::date  시간버리고 날짜만 남기기 / $1::int: [period]로 넘긴 7을 정수로 쓰기

    `
    WITH days AS (
      SELECT generate_series(
        (now() AT TIME ZONE 'Asia/Seoul')::date - ($1::int - 1), -- 시작: 6일 전
        (now() AT TIME ZONE 'Asia/Seoul')::date,                 -- 끝: 오늘
        interval '1 day'                                         -- 하루씩
      )::date AS day
    )
    SELECT
      to_char(days.day, 'MM/DD') AS label,
      COUNT(o.order_id)::int AS order_count,
      COALESCE(SUM(o.total_price), 0)::int AS sales
    FROM days
    LEFT JOIN orders o                                      -- o = orders의 별명
      ON (o.created_at + interval '9 hours')::date = days.day -- 한국 날짜가 같은 것
      AND o.order_status <> 'canceled'                      -- 취소는 빼기
    GROUP BY days.day
    ORDER BY days.day                                       -- 옛날 날짜부터
    `,
    [period], // $1에 들어갈 값
  );

  // ➕ [2단계 추가 ③] 주문이 있는지 확인
  // some = 하나라도 맞으면 true. 주문이 1건이라도 있는 날이 있는지
  const hasOrder = rows.some((row) => row.order_count > 0);

  return (
    // admin-card = 흰 상자, mt-6 = 위 여백 24px
    <section className="admin-card mt-6">
      <h2 className="admin-card-title">최근 {period}일 주문 수 · 매출</h2>

      {/* 조건 ? A : B = 맞으면 A, 아니면 B */}
      {hasOrder ? (
        // 🏷️ A: 차트 2개. lg:grid-cols-2 = 넓은 화면(1024px부터)은 나란히
        <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* 🏷️ 왼쪽 차트. rows에서 날짜와 주문 수만 골라 { label, value }로 바꿔서 넘김 */}
          <BarChart
            title="주문 수"
            unit="건"
            bars={rows.map((row) => ({
              label: row.label,
              value: row.order_count,
            }))}
          />
          {/* 🏷️ 오른쪽 차트. 날짜와 매출만 넘김 */}
          <BarChart
            title="매출"
            unit="원"
            bars={rows.map((row) => ({ label: row.label, value: row.sales }))}
          />
        </div>
      ) : (
        // 🏷️ B: 주문이 없을 때 안내 글. py-10 = 위아래 여백 40px
        // <p className="py-10 text-center text-sm text-gray-500">
        //   최근 {period}일 동안 주문이 없어요.
        // </p>
        // ✏️ 🏷️ B: 주문이 없을 때. 화면에 점선 상자 + 📊
        <ChartEmpty />
      )}
    </section>
  );
}
