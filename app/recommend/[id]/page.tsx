// 4-1. 추천 메뉴 상세 (주소: /recommend/추천번호)

import { pool } from "@/lib/db";
// 쓸 때 주석 풀기
// import { getFlavorCatalog } from "@/lib/flavor-catalog";
// import { getSizeAndContainerOptions } from "@/lib/order-catalog";
// import { makeOrderQuery } from "@/features/order/order-options";

export const dynamic = "force-dynamic";

export default async function RecommendDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // 1. 주소에서 추천 번호 꺼내기 (글자 → 숫자)

  // 2. DB 에서 추천 하나 가져오기 (recommended_menus · 숨긴 추천 제외)
  //    없으면 404
  //    주의: SQL 에 값을 직접 끼우지 말고 $1 + 배열로

  // 3. 이 추천의 맛 3개 가져오기
  //    번호는 recommended_menu_flavors · 맛 정보는 getFlavorCatalog("menu")

  // 4. 사이즈 · 용기 이름과 가격 가져오기
  //    getSizeAndContainerOptions() · 가격 = 사이즈 가격 + 용기 추가금 (핸드팩은 용기 없음)

  // 5. 합계 = 맛 3개 값을 그대로 더하기 (칼로리 · 당류 · 단백질 · 포화지방)
  //    품절 맛이 있거나 맛이 3개가 아니면 [담기] 막기

  // 6. 화면 그리기
  //    위: 사진 | [추천 메뉴] 배지 · 이름 · 설명 · 요약(사이즈 · 용기 · 합계 · 가격) · [담기]
  //    [담기] → /order/toppings?makeOrderQuery(...) 결과
  //    아래: 맛 카드 3장 (사진 · 이름 · kcal · 배지 · 알레르기 · [보기] → 맛 상세)

  void pool; // ← 다 쓰면 이 2줄 지우기
  void params;
  return null;
}
