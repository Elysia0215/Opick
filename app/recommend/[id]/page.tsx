// 와이어프레임 4-1. 추천 메뉴 상세 (맛 3개 조합)  (주소: /recommend/3)  🥝 유석 담당
// 화면: 왼쪽 추천 이미지 · 오른쪽 [추천 메뉴] 배지 · 추천 이름 · 설명 한 줄
//   → 요약: 사이즈 · 용기 · 맛 3개 · 칼로리 합계 · 당류·단백질·포화지방 합계 · 가격
//   → [담기]
//   → 아래 「맛 옵션」 맛 카드 3장: 이름 · [ⓘ 맛 설명] → 8 · 000kcal · 당류 · 배지 · 알레르기 · [보기] → 4-2
//   안내: "사이즈 · 용기 · 가격은 관리자가 정한 값 그대로"
//
// 팀장님 표시 (🫐 동현님과 나눠 하는 곳)
//   요약 합계 → "합계는 🫐 동현의 계산을 가져다 써요"   (내가 계산 함수를 새로 만들지 않음)
//   [담기]    → "[담기]로 값 넘기기, 받는 쪽은 🫐 동현"   (나는 값을 넘기기만)
//   둘 다 협의 보드(24번) 3 · 4번 「아직」 → 동현님과 먼저 정하기

import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

// 주의: Next.js 16 에서는 params 가 Promise 라서 await 해서 꺼내야 함
export default async function RecommendDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // 1. 주소에서 추천 번호 꺼내기 → Number(id)  (맛 상세 [id]/page.tsx 1번과 같음)

  // 2. 추천 하나 가져오기
  //    2번 추천 목록 page.tsx 의 SQL 에 WHERE r.recommended_menu_id = $1 AND r.is_active = true 만 더하기
  //    없으면 → notFound()  (import { notFound } from "next/navigation")

  // 3. 이 추천의 맛 3개 가져오기 (맛 카드 · 합계에 필요한 칸 전부)
  //    힌트: FROM recommended_menu_flavors rmf JOIN flavors f ON f.flavor_id = rmf.flavor_id
  //          WHERE rmf.recommended_menu_id = $1
  //    칸: 목록 page.tsx 의 맛 SELECT 와 비슷하게 (이름 · 사진 · 칼로리 · 당류 · 단백질 · 포화지방 · 알레르기 · 상태)

  // 4. 합계 · 가격
  //    합계(칼로리 · 당류 · 단백질 · 포화지방): 🫐 동현님 합산 함수에 (사이즈, 맛 3개) 를 넣어서 받기
  //       주의: 직접 calories 를 더하면 안 됨! 맛 표의 숫자는 115g 기준이라 사이즈 무게에 맞춰 계산해야 함
  //             → 그 계산 · 반올림 규칙을 동현님과 하나로 맞추려고 함수를 같이 쓰는 것
  //       함수가 아직 없으면 → 일단 "000kcal" 글자 그대로 두기
  //    가격: 사이즈 가격 + 용기 추가금 (2번 추천 목록 3번과 같음)

  // 5. 화면 그리기 (return)
  //    위쪽: 사진 | 오른쪽 정보  → <div className="flex gap-12">
  //    요약은 <dl> 로: <dt>사이즈</dt><dd>{size_name}</dd> ... 가격은 굵게
  //    맛 옵션: 맛 카드 3장 → app/components/FlavorCard.tsx 를 다 만들었으면 그걸 다시 쓰기
  //       카드마다 [보기] → <Link href={`/flavors/${flavor_id}`}>  (4-2)
  //       [ⓘ 맛 설명] 팝업은 동현님 8번 팝업 → 만들어지면 연결, 그전엔 빼 두기

  // 6. [담기] → 값 넘기기 (받는 쪽은 동현님)
  //    넘길 값: 사이즈 번호 · 용기 번호 · 맛 번호 3개
  //    방법은 동현님과 정하기 (협의 보드 3번). 예:
  //       ① 주소로: <Link href={`/order/topping?size=1&container=2&flavors=3,7,9`}>  (가장 쉬움)
  //       ② 동현님 장바구니 함수 호출 → 그러면 버튼만 "use client" 파일로 따로 빼야 함
  //    로그인 안 했으면 로그인 먼저 → 이것도 받는 쪽(동현님)이 처리하는지 물어보기
  //    맛 중에 품절이 있으면 → [담기] 를 회색 <button disabled> 로

  // 7. 추천 상세 완료!
  //    확인: /recommend 에서 [자세히] → 이 화면 → [담기] 누르면 동현님 토핑 화면에 맛 3개가 넘어가는지

  void pool; // ← 위를 다 채우면 이 2줄 지우기
  void params;
  return null;
}
