// DB에 직접 연결하는 함수라 서버에서만 읽을 수 있게 한다
import "server-only";

import { pool } from "@/lib/db";
import type { Flavor } from "@/types/flavor";

// 전체 메뉴에 쓰던 맛 정보에 주문하기 팝업에서 필요한 영양값을 더한다
type FlavorCatalogRow = Flavor & {
  saturated_fat_g: number;
  sodium_mg: number;
};

type FlavorCatalogView = "menu" | "order";

export async function getFlavorCatalog(view: FlavorCatalogView) {
  // 전체 메뉴에는 숨김이 아닌 맛을 보여 주고 주문하기에는 판매 중이거나 품절된 115g 기준 맛을 보여 준다
  const orderOnly = view === "order";
  // 전체 메뉴는 기존 최신순을 쓰고 주문하기는 1부터 보여 준다
  const releaseSort = orderOnly ? "ASC NULLS LAST" : "DESC";

  // 맛 하나마다 원물과 알레르기 목록을 배열로 묶어서 가져온다
  const { rows } = await pool.query<FlavorCatalogRow>(
    `
      SELECT
        f.flavor_id,
        f.product_seq,
        f.flavor_name,
        COALESCE(f.name_en, '') AS name_en,
        f.description,
        COALESCE(f.image_url, '') AS image_url,
        f.calories,
        f.sugar_g::double precision AS sugar_g,
        f.protein_g::double precision AS protein_g,
        f.saturated_fat_g::double precision AS saturated_fat_g,
        f.sodium_mg,
        f.weight,
        f.category,
        f.is_monthly,
        f.release_order,
        f.flavor_status,
        ARRAY(
          SELECT DISTINCT i.flavor_ingredient_name
          FROM public.flavor_ingredients AS i
          WHERE i.flavor_id = f.flavor_id
            AND i.flavor_ingredient_name IS NOT NULL
          ORDER BY i.flavor_ingredient_name
        ) AS ingredients,
        ARRAY(
          SELECT DISTINCT a.allergen
          FROM public.flavor_allergens AS a
          WHERE a.flavor_id = f.flavor_id
            AND a.allergen IS NOT NULL
          ORDER BY a.allergen
        ) AS allergens
      FROM public.flavors AS f
      WHERE f.flavor_status <> 'hidden'
        AND (
          NOT $1::boolean
          OR (f.flavor_status IN ('on_sale', 'sold_out') AND f.serving_size_g = 115)
        )
      ORDER BY f.release_order ${releaseSort}, f.flavor_id
    `,
    [orderOnly],
  );

  return rows;
}
