// 와이어프레임 4-1. 추천 메뉴 상세 (맛 3개 조합)  (주소: /recommend/3)  🥝 유석 담당
// 화면: 왼쪽 추천 이미지 · 오른쪽 [추천 메뉴] 배지 · 추천 이름 · 설명 한 줄
//   → 요약: 사이즈 · 용기 · 맛 3개 · 칼로리 합계 · 당류·단백질·포화지방 합계 · 가격
//   → [담기]
//   → 아래 「맛 옵션」 맛 카드 3장: 이름 · [ⓘ 맛 설명] → 8 · 000kcal · 당류 · 배지 · 알레르기 · [보기] → 4-2
//   안내: "사이즈 · 용기 · 가격은 관리자가 정한 값 그대로"
//
// 동현님과 정한 것 (와이어프레임 24번 협의 보드 3 · 4번, 12/22)
//   위쪽(추천 이름 · 설명 · 사이즈 · 용기 · 가격) = recommended_menus 표
//   아래 맛 3개 = 전체 메뉴와 같은 flavors 표 데이터
//   위쪽 요약의 칼로리 · 당류 등 합계 = 맛 3개를 더해서 내가 여기서 계산
//   [담기] → 9번 토핑 고르기 화면으로, 사이즈 번호 · 용기 번호 · 맛 번호 3개를 넘김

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

  // 4. 합계 · 가격 (내가 계산)
  //    합계: 3번에서 가져온 맛 3개의 칼로리 · 당류 · 단백질 · 포화지방을 각각 더하기
  //       힌트: const totalCalories = flavors.reduce((sum, f) => sum + f.calories, 0);
  //             당류 · 단백질 · 포화지방도 같은 모양으로 한 줄씩
  //       주의: 당류 · 단백질은 소수(4.5 같은 값)가 나올 수 있음 → 화면에선 Math.round(값 * 10) / 10 으로 소수 한 자리
  //       참고: 맛 표의 숫자는 115g 기준이라 진짜 양과 조금 다를 수 있음 → 화면에 "(맛마다 115g 기준)" 작게 적어 두기
  //    가격: 사이즈 가격 + 용기 추가금 (2번 추천 목록 3번과 같음)

  // 5. 화면 그리기 (return)
  //    위쪽: 사진 | 오른쪽 정보  → <div className="flex gap-12">
  //    요약은 <dl> 로: <dt>사이즈</dt><dd>{size_name}</dd> ... 가격은 굵게
  //    맛 옵션: 맛 카드 3장 → 전체 메뉴(FlavorList) 카드와 같은 모양으로 (복사해서 써도 됨)
  //       카드마다 [보기] → <Link href={`/flavors/${flavor_id}`}>  (4-2)
  //       [ⓘ 맛 설명] 팝업은 동현님 8번 팝업 → 따로 작업하기로 해서 여기선 빼 두기 ([보기]로 4-2 상세를 보면 됨)

  // 6. [담기] → 9번 토핑 고르기로 값 넘기기 (받는 쪽은 동현님)
  //    넘길 값 3가지: size_id · container_id · 맛 번호 3개
  //       예: <Link href={`/order/topping?size=${size_id}&container=${container_id}&flavors=${맛번호들}`}>
  //       힌트: 맛 번호 3개를 "3,7,9" 한 줄로 → flavors.map((f) => f.flavor_id).join(",")
  //       주의: 용기가 없는 추천(container_id 가 null)은 container= 를 빼거나 비워 두기 → 동현님과 같이 확인
  //       주의: 주소(/order/topping)는 동현님이 정한 9번 주소로 바꾸기
  //    가격 · 칼로리는 넘기지 않음! 주소 값은 누구나 바꿀 수 있어서 → 9번에서 번호로 DB 에서 다시 읽음
  //    로그인 안 했으면 로그인 먼저 → 받는 쪽(동현님)이 처리하는지 물어보기
  //    맛 중에 품절이 있으면 → [담기] 를 회색 <button disabled> 로

  // 7. 추천 상세 완료!
  //    확인: /recommend 에서 [자세히] → 이 화면 → [담기] 누르면 동현님 토핑 화면에 맛 3개가 넘어가는지

  void pool; // ← 위를 다 채우면 이 2줄 지우기
  void params;
  return null;
}
