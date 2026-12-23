// 맛 1개의 모양 (DB flavors 표)
export type Flavor = {
  flavor_id: number;
  product_seq: number;
  flavor_name: string;
  name_en: string;
  image_url: string;
  description: string;
  ingredients: string[];
  calories: number;
  sugar_g: number;
  protein_g: number;
  allergens: string[];
  release_order: number;
  weight: string;
  category: string;
  is_monthly: boolean;
  flavor_status: FlavorStatus;
};

// 정렬 기준
export type SortKey =
  | "latest"
  | "name"
  | "calories-asc"
  | "calories-desc"
  | "sugar-asc";

// 판매 상태: on_sale 판매중 · sold_out 품절 · hidden 숨김(목록에 안 나옴)
export type FlavorStatus = "on_sale" | "sold_out" | "hidden";
