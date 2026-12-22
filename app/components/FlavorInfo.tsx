// 🥝 유석 담당 · 맛 설명 묶음 (와이어프레임 4-2. 맛 상세 · 8. 맛 설명 팝업에서 같이 씀)
// 팀장님 표시: "맛 설명 (8번에서도 같이 써요)" · "맛 설명 내용 (4-2와 같아요)"
//   → 내용은 내가 여기서 만들고, 팝업 창(제목 · [닫기])은 동현님이 만들어서 이걸 안에 넣음
//
// 들어가는 것 (8번 팝업 기준)
//   성분표 (115g 기준): 칼로리 · 당류 · 단백질 · 포화지방 · 나트륨
//   원물: "원물 A, 원물 B"
//   알레르기 정보: "우유, 계란"
// 4-2 에만 있는 것 (이름 · 배지 · #태그 · 설명 · 가격 · [주문하기] · 무게감)은 page.tsx 에 그대로 둠
//
// [상세 공유] 언제? 4-2 page.tsx 의 6번 화면 그리기에서 성분표 · 원물 · 알레르기를 이 파일로 만들고,
//   page.tsx 에서는 <FlavorInfo flavor={flavor} /> 한 줄로 부르기

import type { Flavor } from "@/types/flavor";

export default function FlavorInfo({ flavor }: { flavor: Flavor }) {
  // 1. 성분표 줄 5개를 배열로 만들어 두면 map 한 번에 그릴 수 있음
  //    힌트: const rows = [ { label: "칼로리", value: `${flavor.calories}kcal` }, { label: "당류", ... }, ... ];
  //    주의: 포화지방 · 나트륨 · 기준 g 은 [상세 1] 에서 Flavor 에 ?(없을 수도 있음) 로 넣을 칸
  //          → 값이 없으면 "-" 보여 주기 (힌트: flavor.sodium_mg ?? "-")

  // 2. 성분표 그리기
  //    제목: 성분표 ({flavor.serving_size_g ?? 115}g 기준)
  //    <dl className="grid grid-cols-2 gap-y-1"> 안에 rows.map(...) → <dt>{label}</dt><dd>{value}</dd>
  //    주의: map 으로 두 개(dt, dd)를 같이 돌려줄 땐 <Fragment key={label}> 로 감싸기 (import { Fragment } from "react")

  // 3. 원물 · 알레르기
  //    원물: flavor.ingredients.join(", ")
  //    알레르기: 길이 > 0 일 때만 → "알레르기: " + join(", ")  (목록 카드 [카드 꾸미기 5] 와 같은 방법)

  // 4. 전체를 <div className="flex flex-col gap-4"> 로 감싸서 return

  // 5. FlavorInfo 완료!
  //    확인: 4-2 상세 화면에서 성분표가 보이면 성공 → 동현님께 "팝업 안에 <FlavorInfo flavor={...} /> 넣으면 돼요" 알려 주기
  //    주의: "use client" 를 붙이지 않기 → 서버 · 클라이언트 둘 다에서 쓸 수 있음 (팝업은 클라이언트일 수 있어서)

  void flavor; // ← 다 채우면 이 2줄 지우기
  return null;
}
