// 4-1. 추천 메뉴 상세 (주소: /recommend/추천번호)

import { pool } from "@/lib/db";
import { notFound } from "next/navigation";

// 쓸 때 주석 풀기
import { getFlavorCatalog } from "@/lib/flavor-catalog";
import { getSizeAndContainerOptions } from "@/lib/order-catalog";
// import { makeOrderQuery } from "@/features/order/order-options";

export const dynamic = "force-dynamic";

export default async function RecommendDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // 1. 주소에서 추천 번호 꺼내기 (글자 → 숫자)
  const { id } = await params;
  const menuID = Number(id);
  // 2. DB 에서 추천 하나 가져오기 (recommended_menus · 숨긴 추천 제외)
  //    없으면 404
  //    주의: SQL 에 값을 직접 끼우지 말고 $1 + 배열로
  const { rows } = await pool.query<{
    recommended_menu_id: number;
    recommended_menu_name: string;
    description: string | null;
    size_id: number;
    container_id: number | null;
  }>(
    `SELECT recommended_menu_id, recommended_menu_name, description, size_id,container_id
    FROM recommended_menus
    WHERE recommended_menu_id = $1 AND is_active = true`,
    [menuID],
  );
  const menu = rows[0];
  if (!menu) notFound();

  // 3. 이 추천의 맛 3개 가져오기
  //    번호는 recommended_menu_flavors · 맛 정보는 getFlavorCatalog("menu")
  const { rows: links } = await pool.query<{ flavor_id: number }>(
    `SELECT flavor_id
    FROM recommended_menu_flavors
    WHERE recommended_menu_id = $1
    ORDER BY recommended_menu_flavor_id`,
    [menu.recommended_menu_id],
  );
  const ids = links.map((l) => l.flavor_id);
  const allFlavors = await getFlavorCatalog("menu");
  const flavors = allFlavors.filter((f) => ids.includes(f.flavor_id));

  // 4. 사이즈 · 용기 이름과 가격 가져오기
  //    getSizeAndContainerOptions() · 가격 = 사이즈 가격 + 용기 추가금 (핸드팩은 용기 없음)
  const { sizes, containers } = await getSizeAndContainerOptions();
  const size = sizes.find((s) => s.id === menu.size_id);
  const container = containers.find((c) => c.id === menu.container_id);
  const price = (size?.price ?? 0) + (container?.extraPrice ?? 0);
  // 5. 합계 = 맛 3개 값을 그대로 더하기 (칼로리 · 당류 · 단백질 · 포화지방)
  //    품절 맛이 있거나 맛이 3개가 아니면 [담기] 막기

  // 6. 화면 그리기
  //    위: 사진 | [추천 메뉴] 배지 · 이름 · 설명 · 요약(사이즈 · 용기 · 합계 · 가격) · [담기]
  //    [담기] → /order/toppings?makeOrderQuery(...) 결과
  //    아래: 맛 카드 3장 (사진 · 이름 · kcal · 배지 · 알레르기 · [보기] → 맛 상세)

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <h1 className="text-4xl font-bold">{menu.recommended_menu_name}</h1>
      <p className="text-gray-600">{menu.description}</p>
      <p>
        {size?.name ?? "-"} • {container?.name ?? "없음 (핸드팩)"} •{" "}
        {price.toLocaleString()}원
      </p>
      <p>{flavors.map((f) => f.flavor_name).join(" • ")}</p>
    </main>
  );
}
