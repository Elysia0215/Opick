// 와이어프레임 4-2. 맛 상세 (전체 메뉴에서 카드를 누르면 오는 페이지)
// 주소: /flavors/3 처럼 맨 뒤 숫자가 flavor_id
// 화면: 사진 · 맛 이름 + [판매중]/[품절] 배지 · 성분표(칼로리·당류·단백질·포화지방·나트륨) · 원물 · 무게감
// + 설명 · 가격 "4,300원부터" · [이 맛으로 주문하기] · 맨 아래 최근 본 맛 (와이어프레임 4-2 보완판)
// 수량 선택은 없음 (조합 단위라 장바구니에서 바꿈)

import { getFlavorCatalog } from "@/lib/flavor-catalog"; // 동현님 공통 함수 (#76)
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

// 주의: Next.js 16 에서는 params 가 Promise 라서 꼭 await 해서 꺼내야 함
export default async function FlavorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // 1. 주소에서 맛 번호 꺼내기
  //    힌트: const { id } = await params;
  //    주의: 주소에서 온 값은 항상 글자(string) → Number(id) 로 숫자로 바꾸기
  const { id } = await params;
  const flavorId = Number(id);
  // 2. 맛 목록 가져오기 → SQL 직접 안 써도 됨!
  //    동현님이 만든 lib/flavor-catalog.ts 의 getFlavorCatalog("menu") 가
  //    숨김 아닌 맛 전부 + 포화지방(saturated_fat_g) · 나트륨(sodium_mg) 까지 가져와 줌
  //    힌트: const flavors = await getFlavorCatalog("menu");   (전체 메뉴 page.tsx 와 같은 줄)
  //    주의: "order" 가 아니라 "menu" ! ("order" 는 판매중만 → 품절 맛 상세가 안 열림)
  const flavors = await getFlavorCatalog("menu");

  // 3. 그중에서 주소 번호와 같은 맛 하나 찾기
  //    힌트: const flavor = flavors.find((f) => f.flavor_id === 1번에서 만든 숫자);
  //    주의: find 는 못 찾으면 undefined
  const flavor = flavors.find((f) => f.flavor_id === flavorId);

  // 4. 못 찾았으면 → 없는 번호거나 숨김 맛 → 404 페이지
  //    힌트: import { notFound } from "next/navigation"; 하고 if (!flavor) notFound();
  //    이 줄 아래부터는 flavor 가 꼭 있음 (타입도 알아서 맞춰짐)
  if (!flavor) notFound();

  // 5. 품절인지 알아 두기
  //    힌트: const isSoldOut = flavor.flavor_status === "sold_out";
  const inSoldOut = flavor.flavor_status === "sold_out";

  // 6. 시작 가격 가져오기 ("4,300원부터")
  //    맛마다 가격이 같고 사이즈가 가격을 정함 → 제일 싼 사이즈 가격 = 시작 가격
  //    숫자를 직접 쓰지 말고 DB 에서! 동현님 공통 함수 사용:
  //       import { getSizeAndContainerOptions } from "@/lib/order-catalog";
  //       const { sizes } = await getSizeAndContainerOptions();
  //       const startPrice = Math.min(...sizes.map((s) => s.price));
  //    화면에선 startPrice.toLocaleString() → 4300 이 "4,300" 이 됨

  // 7. 화면 그리기 (return)  ── 와이어프레임 4-2 위에서 아래 순서 ──
  //    배치: 왼쪽 큰 사진 | 오른쪽 정보 → 바깥 <div className="flex flex-wrap gap-12">
  //
  //    [7-1] 왼쪽 사진: <img src={flavor.image_url} alt={...} width={420} />
  //
  //    [7-2] 맛 이름 + 판매 상태 배지 (필수)
  //       <h1 className="text-3xl font-bold">{flavor.flavor_name}</h1> 옆에
  //       {isSoldOut ? <span>품절</span> : <span>판매중</span>}  (품절은 진한 회색, 판매중은 테두리만)
  //       영문 이름은 작게 회색으로 (전체 메뉴 카드와 같은 모양)
  //       #태그 3개는 (도전) → 공통 함수에 태그가 없어서 지금은 건너뛰기, 하고 싶으면 동현님께 먼저 말하기
  //
  //    [7-3] 설명 두세 줄: <p>{flavor.description}</p>
  //
  //    [7-4] 가격 상자 (테두리 상자 하나)
  //       왼쪽 작은 글씨 "가격 (사이즈가 정함 · 싱글레귤러부터)" | 오른쪽 큰 글씨 "{startPrice}원부터"
  //       아래 버튼: [이 맛으로 주문하기] → 6번 사이즈·용기 화면
  //          <Link href={`/order?flavorId=${flavor.flavor_id}`}>
  //          와이어프레임: "이 맛이 첫 칸에 들어가 있음" → 지금 동현님 사이즈 화면은 같은 사이즈로 돌아올 때만 맛을 넘겨서
  //          처음 들어오면 맛이 안 채워짐 → 동현님께 "flavorId 하나만 있어도 첫 칸에 넣어 주기" 부탁하기
  //       품절이면 → 링크 대신 <button disabled className="... bg-gray-300 cursor-not-allowed">품절이라 주문할 수 없어요</button>
  //          힌트: {isSoldOut ? (회색 버튼) : (Link)}
  //          (채연님 12/22 규칙: 품절 맛은 주문하기에서 고를 수 없음)
  //       [♡ 찜] 버튼은 (도전) → 이번엔 만들지 않음
  //       수량 선택 없음! (조합 단위라 장바구니에서 바꿈)
  //
  //    [7-5] 성분표 (115g 기준) (차별화)
  //       <h2>성분표 (115g 기준)</h2>  (공통 함수엔 serving_size_g 가 없어서 글자로)
  //       <dl className="grid grid-cols-2"> 안에 <dt>칼로리</dt><dd>{flavor.calories}kcal</dd> 를 5줄
  //       칼로리(kcal) · 당류 sugar_g(g) · 단백질 protein_g(g) · 포화지방 saturated_fat_g(g) · 나트륨 sodium_mg(mg)
  //       dd 는 오른쪽 정렬 → className="text-right"
  //
  //    [7-6] 원물: {flavor.ingredients.join(", ")}
  //    [7-7] 무게감: weight 가 "light"/"medium"/"heavy" 영어 → 한글로
  //       힌트: 파일 맨 위에 const WEIGHT_LABEL: Record<string, string> = { light: "가벼움", medium: "보통", heavy: "무거움" };
  //             화면에선 {WEIGHT_LABEL[flavor.weight] ?? flavor.weight}
  //    [7-8] 알레르기: 목록 카드처럼 길이 > 0 일 때만 "알레르기: 우유, 계란" (와이어프레임엔 없지만 있으면 좋음)
  //
  //    [7-9] 맨 아래 「최근 본 맛」 (도전) → 같은 폴더 RecentFlavors.tsx
  //       import RecentFlavors from "./RecentFlavors";
  //       <RecentFlavors current={{ id: flavor.flavor_id, name: flavor.flavor_name, image: flavor.image_url }} />
  //       이 파일은 서버 파일이라 localStorage 를 못 씀 → 그래서 파일을 따로 나눈 것
  //
  //    만들지 않는 것: [ⓘ 맛 설명] 팝업(8번)은 동현님이 따로 · 와이어프레임 "컵선택 → 담기로" 메모는 아직 답 없음(동현님과 정하기)

  // 8. 맛 상세 완료!
  //    확인 ① /flavors 에서 카드 눌러 들어오기
  //    확인 ② 31요거트(품절) → [품절] 배지 + 주문 버튼 회색
  //    확인 ③ 없는 번호 /flavors/9999 → 404

  return null; // ← 7번을 다 쓰면 이 줄은 지우기 (지금은 빌드가 깨지지 않게 넣어 둔 것)
}
