// 아이스크림 맛 1개의 모양 (data/21_baskinrobbins_icecream.json 의 items 한 칸)
// 목록·검색에 쓰는 필드만 적어 둠. 필요하면 나중에 더 추가하기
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
};

// 정렬 옵션 이름들
export type SortKey = "latest" | "name" | "calories-asc" | "calories-desc";
