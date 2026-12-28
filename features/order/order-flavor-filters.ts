import { filterFlavors, type FlavorCategoryId } from "@/features/flavors/flavor-filters";
import type { FlavorDetails } from "./order-options";

export type FlavorBadgeRule = {
  target: "sugar_g" | "protein_g";
  compare: "min" | "max";
  threshold: number;
};

export type FlavorBadgeRules = {
  lowSugar?: FlavorBadgeRule;
  highProtein?: FlavorBadgeRule;
};

// 주문하기에서는 DB에서 읽은 비교 방식과 기준값으로 배지를 판단한다
export function matchesBadgeRule(
  rule: FlavorBadgeRule | undefined,
  nutrition: { sugar: number; protein: number },
): boolean {
  if (!rule) return false;
  const value = rule.target === "sugar_g" ? nutrition.sugar : nutrition.protein;
  return rule.compare === "min" ? value >= rule.threshold : value <= rule.threshold;
}

type OrderFlavorFilters = {
  hideSoldOut: boolean;
  keyword: string;
  categoryId: FlavorCategoryId;
  excludedAllergens: readonly string[];
  badgeRules: FlavorBadgeRules;
  lowSugarOnly: boolean;
  highProteinOnly: boolean;
};

export function filterOrderFlavors(
  flavors: readonly FlavorDetails[],
  options: OrderFlavorFilters,
): FlavorDetails[] {
  // 검색과 카테고리는 전체 메뉴와 같은 방법으로 거른다
  const matchingFlavors = filterFlavors(
    flavors,
    {
      keyword: options.keyword,
      categoryId: options.categoryId,
      excludedAllergen: "",
      lowSugarOnly: false,
      highProteinOnly: false,
    },
    (flavor) => ({
      name: flavor.name,
      category: flavor.category,
      ingredients: flavor.ingredients,
      allergens: flavor.allergens,
      sugar: flavor.nutrition.sugar,
      protein: flavor.nutrition.protein,
    }),
  );

  // 품절 여부와 고른 알레르기와 DB 배지 기준을 주문 화면에서 추가로 확인한다
  const excludedAllergens = new Set(options.excludedAllergens);
  return matchingFlavors.filter((flavor) =>
    (!options.hideSoldOut || !flavor.isSoldOut) &&
    !flavor.allergens.some((allergen) => excludedAllergens.has(allergen)) &&
    (!options.lowSugarOnly || matchesBadgeRule(options.badgeRules.lowSugar, flavor.nutrition)) &&
    (!options.highProteinOnly || matchesBadgeRule(options.badgeRules.highProtein, flavor.nutrition))
  );
}
