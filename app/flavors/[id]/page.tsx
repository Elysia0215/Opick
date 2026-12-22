// 와이어프레임 4-2. 맛 상세 (전체 메뉴에서 카드를 누르면 오는 페이지)
// 주소: /flavors/3 처럼 맨 뒤 숫자가 flavor_id
// 화면: 사진 · 맛 이름 + [판매중]/[품절] 배지 · 성분표(칼로리·당류·단백질·포화지방·나트륨) · 원물 · 무게감
// + 설명 · 가격 "4,300원부터" · [이 맛으로 주문하기] · 맨 아래 최근 본 맛 (와이어프레임 4-2 보완판)
// 수량 선택은 없음 (조합 단위라 장바구니에서 바꿈)

import { pool } from "@/lib/db";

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

  // 2. DB 에서 그 맛 하나만 가져오기
  //    힌트: 목록 page.tsx 의 SELECT 를 거의 그대로 복사해서 쓰면 됨
  //    다른 점 ① WHERE f.flavor_id = $1 AND f.flavor_status <> 'hidden'
  //            ($1 자리에 넣을 값은 pool.query(SQL, [숫자id]) 처럼 두 번째 칸 배열로)
  //    다른 점 ② 상세에만 필요한 칸 추가: f.saturated_fat_g::float, f.sodium_mg, f.serving_size_g
  //    다른 점 ③ ORDER BY 는 필요 없음 (하나만 가져오니까)
  //    주의: SQL 에 ${id} 처럼 값을 직접 끼워 넣지 말기! 꼭 $1 + 배열로 (보안 문제)

  // 3. 결과가 없으면 갈라지네
  //    rows[0] 이 없으면 → 없는 맛이거나 숨김 맛 → 404 페이지 보여 주기
  //    힌트: import { notFound } from "next/navigation"; 하고 return notFound();

  // 4. 있으면 → const flavor = rows[0]; (타입은 Flavor)

  // 5. 품절인지 알아 두기
  //    힌트: const isSoldOut = flavor.flavor_status === "sold_out";

  // 6. 화면 그리기 (return)
  //    왼쪽: <img src={flavor.image_url} ... />
  //    오른쪽 위: <h1>맛 이름</h1> + 배지 (품절이면 "품절", 아니면 "판매중" → 삼항연산자)
  //    성분표: <dl> 안에 <dt>칼로리</dt><dd>{...} kcal</dd> 를 5줄 (칼로리·당류·단백질·포화지방·나트륨)
  //            제목은 "성분표 ({flavor.serving_size_g}g 기준)"
  //    원물: ingredients.join(", ")
  //    무게감: weight 가 "light"/"medium"/"heavy" 영어라 → 가벼움/보통/무거움 으로 바꿔 보여 주기
  //            힌트: 객체 하나로 짝 만들기 { light: "가벼움", medium: "보통", heavy: "무거움" }
  //    알레르기: 목록 카드처럼 길이 > 0 일 때만 "알레르기: ..." (와이어프레임엔 없지만 있으면 좋음)
  //    배치: 사진과 정보를 가로로 → 바깥 <div className="flex gap-12">
  //    [상세 공유] 팀장님 표시: 성분표 · 원물 · 알레르기는 8번 팝업(동현님)에서도 같이 씀
  //       → 이 세 가지는 여기 직접 쓰지 말고 app/components/FlavorInfo.tsx 에 만들고 <FlavorInfo flavor={flavor} /> 로 부르기
  //    #태그 3개(이름 아래): DB 에 tags · flavor_tags 표가 있음 → 2번 SQL 에 JOIN 해서 가져오기 (도전, 마지막에)
  //
  //    ── 와이어프레임 4-2 에서 새로 생긴 것 ──
  //    [상세 6-1] 맛 이름 아래에 설명 한 단락: <p>{flavor.description}</p>
  //    [상세 6-2] 가격 상자: "가격 (사이즈가 정함 · 싱글레귤러부터)" + 큰 글씨 "4,300원부터"
  //       힌트: 맛마다 가격이 같아서 숫자는 파일 맨 위 상수로 (예: const START_PRICE = 4300;)
  //       힌트: 4300 → "4,300" 은 START_PRICE.toLocaleString() 하면 쉼표가 붙음
  //       주의: 수량 선택은 여기 안 만듦! (맛 하나가 아니라 조합 단위라 장바구니에서 바꿈)
  //    [상세 6-3] [이 맛으로 주문하기] 버튼 → 주문하기 ① 사이즈·용기 화면으로
  //       힌트: <Link href="주문 주소">  (주소는 동현님 주문 페이지 주소 확인하기)
  //       품절이면 → 링크 대신 회색 <button disabled>품절이라 주문할 수 없어요</button>
  //       힌트: {isSoldOut ? (회색 버튼) : (링크)}  삼항연산자
  //    [상세 6-4] 맨 아래 「최근 본 맛」 → 같은 폴더 RecentFlavors.tsx 를 불러와서 놓기
  //       모양: <RecentFlavors current={{ id: flavor.flavor_id, name: flavor.flavor_name, image: flavor.image_url }} />
  //       주의: 이 파일(page.tsx)은 서버 컴포넌트라 localStorage 를 못 씀 → 그래서 파일을 따로 나눔

  // 7. 맛 상세 완료! /flavors 에서 카드 눌러서 들어와 보기
  //    없는 번호(/flavors/9999)도 넣어 보기 → 404 화면이 나오면 성공

  return null; // ← 6번을 다 쓰면 이 줄은 지우기 (지금은 빌드가 깨지지 않게 넣어 둔 것)
}
