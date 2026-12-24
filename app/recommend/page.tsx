// 2. 추천 메뉴 목록 (주소: /recommend)

import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function RecommendPage() {
  // 1. 추천 목록 가져오기
  //    recommended_menus 에서 is_active = true 인 것만, sort_order 순서로

  // 2. 각 추천의 맛 3개 가져오기
  //    recommended_menu_flavors (번호) + getFlavorCatalog("menu") (맛 정보)

  // 3. 사이즈 · 용기 이름과 가격 가져오기
  //    getSizeAndContainerOptions() → 가격 = 사이즈 가격 + 용기 추가금

  // 4. 화면 그리기
  //    제목 · 카드 3개씩 한 줄 (이름 · 설명 · 사이즈·용기 · 맛 3개 · 합계 kcal · 가격)
  //    [자세히] → /recommend/추천번호
  //    추천이 없으면 "아직 추천 메뉴가 없어요"

  void pool; // ← 다 쓰면 이 2줄 지우기
  return null;
}
