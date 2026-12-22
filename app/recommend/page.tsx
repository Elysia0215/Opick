// 와이어프레임 2. 추천 메뉴  (주소: /recommend · 헤더의 「추천 메뉴」 링크가 이미 여기로 감)  🥝 유석 담당
// 화면: 제목 「추천 메뉴」 + 한 줄 설명 "맛 3개 조합 + 사이즈 · 용기까지 정해진 메뉴"
//   → 카드 3개씩 한 줄: 추천 이름 · 설명 · 사이즈·용기 · "맛 3개: 이름 · 이름 · 이름"
//     · "합계 000kcal · 당류 00g" · 00,000원 · [자세히] → 4-1 · [담기] → 9 토핑
//   맨 아래 안내: "관리자가 정한 순서대로 보여요"
//
// DB 표 (관리자 19번에서 채연님이 넣는 값)
//   recommended_menus: recommended_menu_id · recommended_menu_name · description · size_id · container_id(없을 수 있음) · is_active · sort_order
//   recommended_menu_flavors: recommended_menu_id ↔ flavor_id (추천 하나에 맛 여러 줄)

import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function RecommendPage() {
  // 1. 추천 메뉴 목록 가져오기 (사이즈 · 용기 이름과 가격까지 같이)
  //    힌트: FROM recommended_menus r
  //          JOIN sizes s ON s.size_id = r.size_id
  //          LEFT JOIN containers c ON c.container_id = r.container_id   ← 용기가 없을 수 있어서 LEFT
  //          WHERE r.is_active = true
  //          ORDER BY r.sort_order NULLS LAST, r.recommended_menu_id
  //    가져올 칸: 추천 번호 · 이름 · 설명 · s.size_name · s.price · c.container_name · c.extra_price
  //    주의: 용기가 없으면 container_name 이 null → 화면엔 "용기 없음"

  // 2. 각 추천에 들어 있는 맛 이름 3개 가져오기
  //    방법 ①(쉬움): 맛 줄만 따로 한 번 더 가져와서 JS 로 나누기
  //       SELECT rmf.recommended_menu_id, f.flavor_name, f.calories, f.sugar_g
  //       FROM recommended_menu_flavors rmf JOIN flavors f ON f.flavor_id = rmf.flavor_id
  //       → 카드 그릴 때 flavorRows.filter((x) => x.recommended_menu_id === 이 추천 번호)
  //    방법 ②(도전): 1번 SQL 안에서 ARRAY_AGG(f.flavor_name) 로 한 번에
  //    주의: 품절 맛이 들어간 추천은? → 팀에 물어보기 (일단 보여 주고 [담기]만 막는 게 쉬움)

  // 3. 가격 = 사이즈 가격 + 용기 추가금
  //    힌트: s.price + (c.extra_price ?? 0)   ← 용기가 없으면 0
  //    합계 kcal · 당류: 맛 3개 값을 더하기 (4-1 상세 4번과 같은 방법 → 4-1 을 먼저 만들고 가져다 쓰기)
  //       방법 ① 쓰면 맛 줄에 f.calories · f.sugar_g 도 같이 가져와야 함

  // 4. 화면 그리기 (return)
  //    <h1>추천 메뉴</h1> + 회색 한 줄 설명
  //    <ul className="grid grid-cols-3 gap-5"> 안에 추천 하나당 <li> 카드
  //    카드 맨 아래 버튼 2개 가로로:
  //       [자세히] → <Link href={`/recommend/${추천번호}`}>  (4-1)
  //       [담기] → 4-1 의 [담기] 와 똑같이 동작 → 4-1 을 먼저 만들고 같은 걸 가져다 쓰기
  //    0개면 → "아직 추천 메뉴가 없어요" 한 줄

  // 5. 추천 메뉴 완료!
  //    확인: 헤더 「추천 메뉴」 누르면 카드가 관리자가 정한 순서로 나오는지

  void pool; // ← 위를 다 채우면 이 2줄 지우기
  return null;
}
