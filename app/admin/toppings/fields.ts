// 화면에서 입력할 때랑 서버에서 저장할 때 같은 기준으로 확인한다
// 당류와 단백질과 포화지방은 DB에 소수 첫째 자리까지 들어간다
export const fields = [
  { name: "price", label: "가격", unit: "원" },
  { name: "calories", label: "칼로리", unit: "kcal" },
  { name: "sugar_g", label: "당류", unit: "g" },
  { name: "protein_g", label: "단백질", unit: "g" },
  { name: "saturated_fat_g", label: "포화지방", unit: "g" },
  { name: "sodium_mg", label: "나트륨", unit: "mg" },
] as const;

export type ToppingRow = {
  topping_id: number;
  topping_name: string;
  is_active: boolean;
  version: string;
} & Record<(typeof fields)[number]["name"], number | string>;
