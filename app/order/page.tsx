import { requireOrderUser } from "@/lib/order-auth";
import { getSizeAndContainerOptions } from "@/lib/order-catalog";
import type { OrderSearchParams } from "@/features/order/order-options";
import { pool } from "@/lib/db";
import SizePicker, { type Recommendation } from "./size-picker";

// 추천 메뉴 화면처럼 켜 둔 조합을 관리자가 정한 순서대로 가져온다
// 품절 맛이 하나라도 있으면 카드에 품절을 표시하고 숨겨진 맛이 있으면 조합을 건너뛴다
async function getRecommendations() {
  const { rows } = await pool.query<Recommendation>(`
    SELECT m.recommended_menu_id AS id,
           m.recommended_menu_name AS name,
           m.size_id AS "sizeId",
           m.container_id AS "containerId",
           bool_or(f.flavor_status = 'sold_out') AS "isSoldOut",
           json_agg(
             json_build_object('id', f.flavor_id, 'name', f.flavor_name, 'image', f.image_url)
             ORDER BY link.recommended_menu_flavor_id
           ) AS flavors
    FROM public.recommended_menus AS m
    JOIN public.recommended_menu_flavors AS link
      ON link.recommended_menu_id = m.recommended_menu_id
    LEFT JOIN public.flavors AS f ON f.flavor_id = link.flavor_id
    WHERE m.is_active = true
    GROUP BY m.recommended_menu_id
    HAVING COUNT(*) = COUNT(*) FILTER (
      WHERE f.flavor_status IN ('on_sale', 'sold_out') AND f.serving_size_g = 115
    )
    ORDER BY m.sort_order, m.recommended_menu_id
  `);
  return rows;
}

// /order 주소로 들어오면 제일 먼저 열리는 주문 ① 사이즈·용기 화면
// 이 페이지는 서버에서 사이즈와 용기를 읽고 고르는 화면에 넘겨준다
// 서버 컴포넌트라서 DB를 바로 읽을 수 있고 버튼 누르는 일은 size-picker.tsx가 맡는다
export default async function OrderPage({ searchParams }: { searchParams: Promise<OrderSearchParams> }) {
  await requireOrderUser();

  // 사이즈와 추천 메뉴는 서로 기다릴 필요가 없어서 같이 읽는다
  const [options, menus, initialSelection] = await Promise.all([
    getSizeAndContainerOptions(),
    getRecommendations(),
    searchParams,
  ]);

  // 지금 고를 수 있는 사이즈와 맛 칸 수가 맞는 조합 중 앞에서 세 개만 보여 준다
  const recommendations = menus.filter((menu) => {
    const size = options.sizes.find((option) => option.id === menu.sizeId);
    return size && menu.flavors.length === size.flavorCount;
  }).slice(0, 3);

  return <SizePicker {...options} recommendations={recommendations} initialSelection={initialSelection} />;
}
