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
  flavor_status: FlavorStatus; // [판매상태 1] 완료!
  // [상세 1] 4-2 맛 상세에서 쓸 칸 3개 추가하기 (DB flavors 표에 이미 있음)
  //    saturated_fat_g (포화지방, 숫자) · sodium_mg (나트륨, 숫자) · serving_size_g (기준 무게, 숫자)
  //    주의: 목록 page.tsx 는 이 칸을 안 가져오니까 → 끝에 ? 를 붙여 "없을 수도 있음"으로 만들기
  //          모양: 칸이름?: number;   (? 를 안 붙이면 목록 page.tsx 에 빨간 줄)
  //    주의: saturated_fat_g 는 DB에서 numeric 이라 상세 SELECT 에서 ::float 붙여야 숫자로 옴
};

// 정렬 옵션 이름들
// [정렬 1] 와이어프레임 3번 정렬에 "당류 낮은 순" 추가됨 (맛마다 가격이 같아서 가격순 대신)
//    힌트: 맨 끝에 | "sugar-asc" 하나 더 붙이기
//    주의: 여기만 바꾸면 끝이 아님 → FlavorList 의 [정렬 2] [정렬 3] 도 같이
export type SortKey =
  | "latest"
  | "name"
  | "calories-asc"
  | "calories-desc"
  | "sugar-asc";

// 판매 상태 3가지: on_sale = 판매중 · sold_out = 품절 · hidden = 숨김(목록에 안 나옴)
// (재고 개수는 안 씀: 통에서 퍼 주는 거라 판매중/품절로만 관리하기로 함)
export type FlavorStatus = "on_sale" | "sold_out" | "hidden";
