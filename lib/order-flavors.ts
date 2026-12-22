// 주문하기에서 쓸 맛 목록을 서버에서 가져온다
import "server-only";

import { getFlavorCatalog } from "@/lib/flavor-catalog";
import type { FlavorDetails } from "@/features/order/order-options";

export async function getOrderFlavors(): Promise<FlavorDetails[]> {
  // 전체 메뉴와 같은 DB를 읽고 판매 중인 맛과 품절 맛을 115g 기준으로 받는다
  const rows = await getFlavorCatalog("order");

  // DB 이름을 주문하기 카드와 팝업에서 쓰는 이름으로 맞춰 준다
  return rows.map((row) => ({
    id: row.flavor_id,
    name: row.flavor_name,
    nameEn: row.name_en.trim() || null,
    imageUrl: row.image_url.trim() || null,
    category: row.category,
    isSoldOut: row.flavor_status === "sold_out",
    nutrition: {
      calories: row.calories,
      sugar: row.sugar_g,
      protein: row.protein_g,
      saturatedFat: row.saturated_fat_g,
      sodium: row.sodium_mg,
    },
    ingredients: row.ingredients,
    allergens: row.allergens,
  }));
}
