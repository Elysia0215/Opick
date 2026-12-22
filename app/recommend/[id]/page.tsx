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
// 아래 3개는 쓸 때 주석 풀기 (동현님 공통 함수 · #76)
// import { getFlavorCatalog } from "@/lib/flavor-catalog";
// import { getSizeAndContainerOptions } from "@/lib/order-catalog";
// import { makeOrderQuery } from "@/features/order/order-options";

export const dynamic = "force-dynamic";

// 주의: Next.js 16 에서는 params 가 Promise 라서 await 해서 꺼내야 함
export default async function RecommendDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // 1. 주소에서 추천 번호 꺼내기 → Number(id)  (맛 상세 [id]/page.tsx 1번과 같음)

  // 2. 추천 하나 가져오기 (위쪽 = recommended_menus 표, 12/22 결정)
  //    SELECT recommended_menu_id, recommended_menu_name, description, size_id, container_id
  //    FROM recommended_menus WHERE recommended_menu_id = $1 AND is_active = true
  //    힌트: pool.query(SQL, [추천번호]) → rows[0]
  //    없으면(숨긴 추천이거나 없는 번호) → notFound()  (import { notFound } from "next/navigation")
  //    주의: SQL 에 ${id} 로 끼워 넣지 말고 꼭 $1 + 배열로

  // 3. 이 추천의 맛 번호 3개 → 맛 정보는 전체 메뉴와 같은 공통 함수에서 (12/22 결정)
  //    ① 번호만: SELECT flavor_id FROM recommended_menu_flavors WHERE recommended_menu_id = $1
  //       → const ids = rows.map((r) => r.flavor_id);
  //    ② 맛 정보: const all = await getFlavorCatalog("menu");   ← "order" 아님! (품절 맛도 보여야 함)
  //       → const flavors = all.filter((f) => ids.includes(f.flavor_id));
  //    좋은 점: 칼로리 · 당류 · 단백질 · 포화지방 · 알레르기 · 판매 상태가 전부 들어 있음 (SQL JOIN 안 써도 됨)
  //    참고: 숨김 맛은 공통 함수가 빼 줘서 3개보다 적게 나올 수 있음 → 3개가 안 되면 [담기] 막기 (4번 canOrder)

  // 4. 사이즈 · 용기 이름과 가격 (관리자가 정한 값 그대로)
  //    const { sizes, containers } = await getSizeAndContainerOptions();
  //    const size = sizes.find((s) => s.id === 추천.size_id);
  //    const container = containers.find((c) => c.id === 추천.container_id);   (핸드팩이면 container_id 가 null → undefined)
  //    가격 = size.price + (container?.extraPrice ?? 0)   (동현님 장바구니 가격 계산과 같은 식)
  //    용기 칸 글자: container?.name ?? "없음 (핸드팩)"

  // 5. 합계 (맛 3개 값을 "그대로 더하기" · 12/22 유석 확정, 사이즈 무게로 다시 계산 안 함)
  //    const totalCalories = flavors.reduce((sum, f) => sum + f.calories, 0);
  //    당류(sugar_g) · 단백질(protein_g) · 포화지방(saturated_fat_g) 도 같은 모양으로 한 줄씩
  //    주의: 소수가 나올 수 있음 → 화면에선 Math.round(값 * 10) / 10
  //    품절 확인: const hasSoldOut = flavors.some((f) => f.flavor_status === "sold_out");
  //    담기 가능: const canOrder = size && flavors.length === 3 && !hasSoldOut;

  // 6. 화면 그리기 (return)  ── 와이어프레임 4-1 위에서 아래 순서 ──
  //    배치: 왼쪽 사진 | 오른쪽 정보 → <div className="flex flex-wrap gap-12">
  //
  //    [6-1] 왼쪽 사진: 추천 표에는 사진 칸이 없음 → 첫 번째 맛 사진(flavors[0]?.image_url)으로
  //    [6-2] 오른쪽 위: [추천 메뉴] 작은 배지 → <h1>추천 이름</h1> → 설명 한 줄(회색)
  //    [6-3] 요약 <dl> (테두리 상자, 2칸 grid, dd 는 text-right)
  //          사이즈 · 용기 · 맛 "3개" · 칼로리 합계 (맛 3개) · 당류 · 단백질 · 포화지방 합계 "00g · 00g · 00g"
  //          맨 아래 줄 위에 선 긋고 가격 굵게 크게: {가격.toLocaleString()}원
  //    [6-4] [담기] 버튼 + 옆에 회색 안내 "[담기] → 토핑 고르기(건너뛰기 가능) → 장바구니"
  //          canOrder 면 → <Link href={`/order/toppings?${makeOrderQuery(size.id, container?.id ?? null, ids)}`}>[담기]</Link>
  //          아니면 → <button disabled> (품절 맛이 있으면 "품절 맛이 있어서 담을 수 없어요")
  //          주소 모양 (12/22 채연님): /order/toppings?sizeId=1&containerId=2&flavorId=3&flavorId=7&flavorId=9
  //          makeOrderQuery 가 이 모양을 만들어 주고, 핸드팩이면 containerId 를 알아서 뺌 → 글자로 직접 잇지 말기!
  //          가격 · 칼로리는 주소로 안 넘김 (누구나 바꿀 수 있어서 → 토핑 화면에서 번호로 DB 를 다시 읽음)
  //          로그인 안 했으면? → 받는 쪽(동현님 토핑 화면)이 처리하는지 물어보기
  //    [6-5] 아래 작은 안내 2줄
  //          "사이즈 · 용기 · 가격은 관리자가 정한 값 그대로"
  //          "칼로리 · 당류 등 합계는 맛 3개 값을 그대로 더한 값 (맛마다 115g 기준)"
  //
  //    [6-6] 「맛 옵션」 맛 카드 3장 (<section>, 위에 선 하나)
  //          제목 "맛 옵션" + 회색 "이 추천에 들어 있는 맛 3개 · [보기]를 누르면 맛 상세로 가요"
  //          <ul className="grid grid-cols-3 gap-4"> → flavors.map
  //          카드: 사진 · 이름 · "{calories}kcal · 당류 {sugar_g}g" · 저당/고단백 배지 · 알레르기 · [보기]
  //          배지 기준은 전체 메뉴와 같은 상수: import { SUGAR_MAX, PROTEIN_MIN } from "@/features/flavors/flavor-filters";
  //          [보기] → <Link href={`/flavors/${f.flavor_id}`}>  (4-2)
  //          품절 맛이면 카드 흐리게 + [품절] 배지 (전체 메뉴 카드와 같은 방법)
  //          [ⓘ 맛 설명] 팝업은 동현님 8번 → 따로 작업하기로 해서 빼 두기
  //
  //    만들지 않는 것: 와이어프레임 "컵선택 → 담기로" 메모는 아직 답 없음(동현님과 정하기)

  // 7. 추천 상세 완료!
  //    확인 ① /recommend 에서 [자세히] → 이 화면
  //    확인 ② [담기] → 동현님 토핑 화면에 사이즈 · 용기 · 맛 3개가 그대로 들어가 있는지
  //    확인 ③ 핸드팩 추천이면 주소에 containerId 가 없는지
  //    확인 ④ 없는 번호 /recommend/9999 → 404

  void pool; // ← 위를 다 채우면 이 2줄 지우기
  void params;
  return null;
}
