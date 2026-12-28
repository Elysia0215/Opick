// 📄 app/admin/_dashboard/NutritionChart.tsx

// #region 📋 이 파일이 하는 일 (이슈 #53)
// 1. DB에서 카테고리별로 맛들의 성분 평균을 구함 (맛 115g 기준)
// 2. 당류 · 단백질 · 포화지방 · 나트륨을 가로 막대로 비교
// 3. 당류는 회색 막대 전체가 하루 권장량 50g → 얼마나 차는지 보임
// #endregion

// #region 🖼️ 화면 그림 (숫자는 예시)
//
// ┌───────────────────────────────────────────────────────────────┐ ← section (흰 상자)
// │ 카테고리별 성분 비교                                             │ ← h2 제목
// │ 맛 115g 평균 · 숨긴 맛 제외                                      │ ← p 작은 설명
// │                                                               │
// │ 당류 (g)         단백질 (g)       포화지방 (g)     나트륨 (mg)     │ ← h3
// │ 회색 끝 = 권장량   가장 긴 막대 = ...                              │ ← p
// │ 초코       22.5   초코       4.6   초코      9.1   초코      110  │ ← li 한 줄
// │ ▇▇▇▇▇░░░░░░      ▇▇▇▇▇▇▇▇▇▇      ▇▇▇▇▇▇▇▇▇▇     ▇▇▇▇▇▇▇▇▇▇     │   (글자 위, 막대 아래)
// │ 과일·베리   19.0   ...             ...             ...          │
// └───────────────────────────────────────────────────────────────┘
//
// 컴퓨터(1024px부터) 4칸 / 태블릿(640px부터) 2칸 / 휴대폰 1칸
// #endregion

import { pool } from "@/lib/db"; // DB 연결
import { FLAVOR_CATEGORIES } from "@/features/flavors/flavor-filters"; // 카테고리 id와 한글 이름
import { DEFAULT_SUGAR_GOAL_G } from "@/features/order/order-options"; // 하루 당류 권장량 50 (주문 화면과 같은 값)

// DB에서 받는 결과 한 줄의 모양. 카테고리 하나의 평균
type NutritionRow = {
  category: string; // "chocolate"
  sugar_g: number; // 22.5
  protein_g: number;
  saturated_fat_g: number;
  sodium_mg: number;
};

// 비교할 성분 4개. 같은 모양의 칸 4개를 map으로 그리려고 목록으로 만듦
// key = NutritionRow의 칸 이름, digits = 소수점 몇 자리까지 보여 줄지
const NUTRIENTS = [
  { key: "sugar_g", label: "당류", unit: "g", digits: 1 },
  { key: "protein_g", label: "단백질", unit: "g", digits: 1 },
  { key: "saturated_fat_g", label: "포화지방", unit: "g", digits: 1 },
  { key: "sodium_mg", label: "나트륨", unit: "mg", digits: 0 },
] as const; // as const = 안 바뀌는 목록. 그래야 row[item.key]를 쓸 수 있음

// #region 🦄 첫 줄 뜯어보기
// async function   안에서 await로 DB 답을 기다리는 함수
// ( )              받는 값이 없음. 성분은 기간(7일 · 30일)과 상관없어서 period가 필요 없음
// #endregion
export default async function NutritionChart() {
  // #region 🦄 SQL
  // AVG(sugar_g)        같은 카테고리 맛들의 당류 평균
  // ::float8            평균은 글자("22.5")로 와서 숫자(22.5)로 바꾸기
  // GROUP BY category   같은 카테고리끼리 묶기
  // <> 'hidden'         숨긴 맛은 빼기 (<> = 같지 않다)
  // IS NOT NULL         카테고리가 빈 맛은 빼기
  // #endregion
  const { rows } = await pool.query<NutritionRow>(
    `
    SELECT
      category,
      AVG(sugar_g)::float8 AS sugar_g,
      AVG(protein_g)::float8 AS protein_g,
      AVG(saturated_fat_g)::float8 AS saturated_fat_g,
      AVG(sodium_mg)::float8 AS sodium_mg
    FROM flavors
    WHERE flavor_status <> 'hidden' AND category IS NOT NULL
    GROUP BY category
    `,
  );

  // 목록 순서(초코, 과일·베리 ...)대로 놓고, 맛이 하나도 없는 카테고리는 빼기
  // flatMap = map처럼 하나씩 바꾸는데, []를 돌려주면 그 줄은 사라짐
  const categories = FLAVOR_CATEGORIES.flatMap((item) => {
    const row = rows.find((row) => row.category === item.id);
    return row ? [{ label: item.label, row }] : [];
  });

  return (
    // 🏷️ 흰 상자. admin-card = 흰 배경 + 테두리 + 안쪽 여백 20px, mt-6 = 위와 24px
    <section className="admin-card mt-6">
      {/* 🏷️ 제목. admin-card-title = 18px 굵은 글자 */}
      <h2 className="admin-card-title">카테고리별 성분 비교</h2>
      {/* 🏷️ 작은 설명. mt-1 = 위와 4px, text-[13px] = 13px, text-gray-500 = 연한 회색 */}
      <p className="mt-1 text-[13px] text-gray-500">
        맛 115g 평균 · 숨긴 맛 제외
      </p>

      {categories.length === 0 ? (
        // 🏷️ 맛이 하나도 없을 때. py-10 = 위아래 40px
        <p className="py-10 text-center text-gray-500">등록된 맛이 없어요</p>
      ) : (
        // 🏷️ 성분 4칸을 담는 줄. gap-8 = 칸 사이 32px, mt-5 = 위와 20px
        // grid-cols-1 = 휴대폰 1칸, sm: = 640px부터 2칸, lg: = 1024px부터 4칸
        <div className="mt-5 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {NUTRIENTS.map((item) => {
            const isSugar = item.key === "sugar_g";
            // 막대가 꽉 찼을 때의 값
            // 당류 = 하루 권장량 50g, 나머지 = 6개 중 가장 큰 평균
            // ... = 목록을 풀어서 Math.max(4.6, 3.1, 5.2)처럼 넣기
            const full = isSugar
              ? DEFAULT_SUGAR_GOAL_G
              : Math.max(...categories.map(({ row }) => row[item.key]));

            return (
              <div key={item.key}>
                {/* 🏷️ 화면에 "당류 (g)". text-sm = 14px */}
                <h3 className="text-sm font-semibold">
                  {item.label} ({item.unit})
                </h3>
                {/* 🏷️ 막대 읽는 법. 당류만 권장량이 기준 */}
                <p className="mt-0.5 text-xs text-gray-500">
                  {isSugar
                    ? `회색 끝까지 = 하루 권장량 ${DEFAULT_SUGAR_GOAL_G}g`
                    : "가장 높은 카테고리 = 꽉 찬 막대"}
                </p>

                {/* 🏷️ 카테고리 목록. flex-col gap-3 = 위아래로 12px씩 */}
                <ul className="mt-3 flex flex-col gap-3">
                  {categories.map(({ label, row }) => {
                    const value = row[item.key]; // 22.5
                    // 막대 길이(%). 22.5 / 50 × 100 = 45
                    // full이 0이면 나눌 수 없어서 0, Math.min = 100%를 안 넘게
                    const percent =
                      full > 0 ? Math.min((value / full) * 100, 100) : 0;

                    return (
                      <li key={label}>
                        {/* 🏷️ 글자 줄. 화면에 "초코 ........ 22.5 (45%)" */}
                        {/* justify-between = 이름은 왼쪽 끝, 숫자는 오른쪽 끝 */}
                        <p className="flex justify-between text-[13px]">
                          <span className="text-gray-600">{label}</span>
                          {/* toFixed(1) = 소수점 한 자리 글자로. %는 당류에만 */}
                          <span className="font-semibold">
                            {value.toFixed(item.digits)}
                            {isSugar && ` (${Math.round(percent)}%)`}
                          </span>
                        </p>
                        {/* 🏷️ 회색 바탕 막대. h-2 = 높이 8px, rounded-full = 양 끝 둥글게 */}
                        {/* overflow-hidden = 파란 막대가 둥근 모서리 밖으로 안 나가게 */}
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-gray-200">
                          {/* 🏷️ 파란 막대. h-full = 바탕과 같은 높이, 길이는 style로 */}
                          <div
                            className="h-full rounded-full bg-secondary"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
