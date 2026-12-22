import "server-only";

import { pool } from "@/lib/db";
import type { FlavorBadgeRule, FlavorBadgeRules } from "@/features/order/order-flavor-filters";

type BadgeRuleRow = FlavorBadgeRule & { badge_rule_name: "저당" | "고단백" };

export async function getFlavorBadgeRules(): Promise<FlavorBadgeRules> {
  // 주문 화면에서 쓸 배지는 활성 상태인 규칙만 DB에서 읽는다
  const { rows } = await pool.query<BadgeRuleRow>(
    `SELECT badge_rule_name, target, compare, threshold::double precision AS threshold
       FROM public.badge_rules
      WHERE is_active = true
        AND badge_rule_name IN ('저당', '고단백')
        AND target IN ('sugar_g', 'protein_g')
        AND compare IN ('min', 'max')
      ORDER BY badge_rule_id`,
  );

  return {
    lowSugar: rows.find((row) => row.badge_rule_name === "저당"),
    highProtein: rows.find((row) => row.badge_rule_name === "고단백"),
  };
}
