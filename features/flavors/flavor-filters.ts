// 두 화면에서 같은 영양 기준을 쓰도록 숫자를 여기에 모아 둔다
export const SUGAR_MAX = 17;
export const PROTEIN_MIN = 6;

// 분류 버튼의 id는 DB category에 저장된 값과 맞춰 둔다
export const FLAVOR_CATEGORIES = [
  { id: "all", label: "전체" },
  { id: "chocolate", label: "초코" },
  { id: "fruit", label: "과일·베리" },
  { id: "nut", label: "견과·카라멜" },
  { id: "dessert", label: "치즈·디저트" },
  { id: "mint_tea", label: "민트·티" },
  { id: "milk", label: "우유·요거트" },
] as const;

export type FlavorCategoryId = (typeof FLAVOR_CATEGORIES)[number]["id"];

// 전체 메뉴에서 쓰던 알레르기 목록을 주문하기에서도 같이 쓴다
export const ALLERGENS = [
  "우유",
  "대두",
  "계란",
  "밀",
  "쇠고기",
  "땅콩",
  "복숭아",
];

// 두 화면에서 필드 이름이 달라서 필터에 필요한 값만 같은 이름으로 받아 온다
type FlavorFilterFields = {
  name: string;
  category: string | null;
  ingredients: readonly string[];
  allergens: readonly string[];
  sugar: number;
  protein: number;
};

type FlavorFilterOptions = {
  keyword: string;
  categoryId: FlavorCategoryId;
  excludedAllergen: string;
  lowSugarOnly: boolean;
  highProteinOnly: boolean;
};

// 화면에서 고른 조건을 모두 만족하는 맛만 남긴다
export function filterFlavors<T>(
  flavors: readonly T[],
  options: FlavorFilterOptions,
  getFields: (flavor: T) => FlavorFilterFields,
): T[] {
  // 띄어쓰기를 모두 빼고 비교한다 (초콜릿칩 = 초콜릿 칩)
  const removeSpaces = (text: string) => text.replace(/\s/g, "");
  const keyword = removeSpaces(options.keyword);

  return flavors.filter((flavor) => {
    const fields = getFields(flavor);

    // 전체를 골랐으면 분류 조건은 건너뛴다
    const matchesCategory =
      options.categoryId === "all" || fields.category === options.categoryId;

    // 전체 메뉴에서 하던 것처럼 맛 이름이나 재료에서 검색어를 찾는다
    const matchesKeyword =
      keyword === "" ||
      removeSpaces(fields.name).includes(keyword) ||
      fields.ingredients.some((ingredient) =>
        removeSpaces(ingredient).includes(keyword),
      );

    // 제외할 알레르기를 골랐으면 그 성분이 들어 있는 맛을 뺀다
    const matchesAllergen =
      options.excludedAllergen === "" ||
      !fields.allergens.includes(options.excludedAllergen);

    return (
      matchesCategory &&
      matchesKeyword &&
      matchesAllergen &&
      (!options.lowSugarOnly || fields.sugar <= SUGAR_MAX) &&
      (!options.highProteinOnly || fields.protein >= PROTEIN_MIN)
    );
  });
}
