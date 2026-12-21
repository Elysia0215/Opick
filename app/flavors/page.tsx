import { pool } from "@/lib/db";

import FlavorList from "./FlavorList";
import type { Flavor } from "@/types/flavor";
export const dynamic = "force-dynamic";

export default async function FlavorsPage() {
  const { rows } = await pool.query(`
  SELECT f.flavor_id, f.product_seq, f.flavor_name, f.name_en, f.description, f.image_url,
         f.calories, f.sugar_g::float AS sugar_g, f.protein_g::float AS protein_g,
         f.weight, f.category, f.is_monthly, f.release_order,
         COALESCE(array_agg(DISTINCT fi.flavor_ingredient_name) FILTER (WHERE fi.flavor_ingredient_name IS NOT NULL), '{}') AS ingredients,
         COALESCE(array_agg(DISTINCT fa.allergen) FILTER (WHERE fa.allergen IS NOT NULL), '{}') AS allergens
  FROM flavors f
  LEFT JOIN flavor_ingredients fi ON fi.flavor_id = f.flavor_id
  LEFT JOIN flavor_allergens  fa ON fa.flavor_id = f.flavor_id
  WHERE f.flavor_status <> 'hidden'
  GROUP BY f.flavor_id
  ORDER BY f.release_order DESC
`);

  const flavors: Flavor[] = rows;

  return (
    <main>
      <h1>아이스크림 맛 선택</h1>
      <FlavorList flavors={flavors} />
    </main>
  );
}
// 5. /flavors 페이지 완료!
