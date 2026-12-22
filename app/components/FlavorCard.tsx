// 🥝 유석 담당 · 맛 카드 한 장 (와이어프레임 3. 전체 메뉴 · 7. 주문하기 ② 맛 고르기에서 같이 씀)
// 팀장님 표시: "맛 카드 (7번에서도 같이 써요)" · "맛 카드 만들기, 넣는 건 🫐 동현"
//   → 카드 모양은 내가 여기서 만들고, 7번에서 누르면 담기는 기능은 동현님이 붙임
//
// [카드 공유] 언제 하면 되나?
//   FlavorList.tsx 의 [카드 꾸미기 3~5] · [판매상태 4~5] 를 먼저 다 끝내고,
//   <li> 안쪽 내용을 통째로 이 파일로 옮기는 것 (새로 짜는 게 아니라 "옮기기")
//   옮긴 다음 FlavorList 에서는 <FlavorCard flavor={fla} href={`/flavors/${fla.flavor_id}`} /> 한 줄로
//
// 3번과 7번이 다른 점
//   3번: 카드를 누르면 맛 상세로 감 → href 를 줌 · 품절이어도 상세는 볼 수 있음
//   7번: 카드를 누르면 맛이 담김(동현님) → href 없이 · [i] 버튼(맛 설명 팝업)을 카드 안에 넣음
//        품절이면 "품절 · 지금은 고를 수 없어요" 띠 + 눌러도 안 담김
//   → 다른 부분은 props 로 받아서 갈라 주기

import type { ReactNode } from "react";
import type { Flavor } from "@/types/flavor";

type FlavorCardProps = {
  flavor: Flavor;
  href?: string; // 3번만 줌 (있으면 카드 전체가 링크)
  children?: ReactNode; // 7번에서 동현님이 카드 안에 더 넣을 것 (예: [i] 버튼)
};

export default function FlavorCard({ flavor, href, children }: FlavorCardProps) {
  // 1. 품절인지 알아 두기
  //    힌트: const isSoldOut = flavor.flavor_status === "sold_out";

  // 2. 카드 안쪽 내용 만들기 → FlavorList 의 <li> 안쪽을 그대로 옮겨 오기
  //    사진 · 맛 이름 + [품절] 배지 · 000kcal · 저당/고단백 배지 · "알레르기: 우유, 계란"
  //    주의: 옮기면서 fla.xxx 를 전부 flavor.xxx 로 바꾸기
  //    주의: 저당 · 고단백 기준 숫자 상수도 같이 옮기거나, 두 파일이 같이 쓰게 export 하기
  //    맨 끝에 {children}  ← 7번에서 동현님이 넣는 것이 여기 들어감
  //    힌트: const content = ( <> ... </> );  처럼 변수에 담아 두면 3번에서 편함

  // 3. 겉 모양 (테두리 · 품절이면 흐리게)
  //    className={`border rounded-lg p-3 flex flex-col ${isSoldOut ? "opacity-50 bg-gray-100" : ""}`}

  // 4. href 가 있으면 갈라지네
  //    있으면 → <Link href={href} className="...">{content}</Link>
  //    없으면 → <div className="...">{content}</div>
  //    힌트: 삼항연산자 · import Link from "next/link";
  //    주의: FlavorList 에서는 <li> 안에 <FlavorCard /> 를 넣고, key 는 <li> 에 두기

  // 5. FlavorCard 완료!
  //    확인: /flavors 화면이 옮기기 전과 똑같이 보이면 성공
  //    다 되면 동현님께 "app/components/FlavorCard.tsx 쓰면 돼요, children 에 [i] 버튼 넣으면 돼요" 알려 주기

  void [flavor, href, children]; // ← 다 채우면 이 2줄 지우기
  return null;
}
