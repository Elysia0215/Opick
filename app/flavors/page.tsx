import { pool } from "@/lib/db";

import FlavorList from "./FlavorList";
import type { Flavor } from "@/types/flavor";
export const dynamic = "force-dynamic";

// [검색 7] 헤더 검색창에서 검색하면 주소가 /flavors?q=초코 가 됨 → 여기서 q 를 꺼내서 FlavorList 에 넘기기
//    ① 함수 괄호 안을 이렇게: ({ searchParams }: { searchParams: Promise<{ q?: string }> })
//    ② 함수 맨 위에서: const { q } = await searchParams;   (Next.js 16 은 Promise 라서 await 필요)
//    ③ 아래 <FlavorList flavors={flavors} /> 에 keyword={q ?? ""} 추가   (?? → q 가 없으면 빈칸)
//    ④ key={q ?? ""} 도 같이 넣기 → 검색어가 바뀌면 FlavorList 를 새로 만들어서 페이지 · 필터가 1페이지부터 다시 시작
//    ⑤ (선택) h1 「전체 메뉴」 는 그대로 두기
//    주의: 헤더 검색창이 /search 로 가게 되어 있음 → Header.tsx 의 form action 을 "/flavors" 로 바꿔 달라고 현정님께 부탁하기
export default async function FlavorsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const { rows } = await pool.query(`
  SELECT f.flavor_id, f.product_seq, f.flavor_name, f.name_en, f.description, f.image_url,
         f.calories, f.sugar_g::float AS sugar_g, f.protein_g::float AS protein_g,
         f.weight, f.category, f.is_monthly, f.release_order, f.flavor_status,
         COALESCE(array_agg(DISTINCT fi.flavor_ingredient_name) FILTER (WHERE fi.flavor_ingredient_name IS NOT NULL), '{}') AS ingredients,
         COALESCE(array_agg(DISTINCT fa.allergen) FILTER (WHERE fa.allergen IS NOT NULL), '{}') AS allergens
  FROM flavors f
  LEFT JOIN flavor_ingredients fi ON fi.flavor_id = f.flavor_id
  LEFT JOIN flavor_allergens  fa ON fa.flavor_id = f.flavor_id
  WHERE f.flavor_status <> 'hidden'
  GROUP BY f.flavor_id
  ORDER BY f.release_order DESC
`);

  //    주의: 이걸 안 가져오면 FlavorList 에서 fla.flavor_status 가 항상 undefined 라 품절 표시가 안 나옴
  //    (WHERE 의 <> 'hidden' 은 그대로 두기 → 숨김 맛은 목록에 안 나오는 게 와이어프레임 규칙)

  const flavors: Flavor[] = rows;

  return (
    <main>
      <h1>전체 메뉴</h1>
      <FlavorList flavors={flavors} keyword={q ?? ""} key={q ?? ""} />
    </main>
  );
}
// 5. /flavors 페이지 완료!
