// 1. JSON 데이터를 가져와야지
//    힌트: import 이름 from "@/data/21_baskinrobbins_icecream.json"
//    주의: 맛 배열은 JSON 맨 바깥이 아니라 그 안의 items 에 들어 있음
import data from "@/data/21_baskinrobbins_icecream.json";

// 2. 화면을 그려 줄 FlavorList 컴포넌트랑 Flavor 타입도 가져오기
//    힌트: FlavorList 는 같은 폴더의 "./FlavorList", 타입은 "@/types/flavor"

import FlavorList from "./FlavorList";
import type { Flavor } from "@/types/flavor";

export default function FlavorsPage() {
  // 3. items 를 Flavor[] 타입으로 꺼내 두기
  //    힌트: const flavors: Flavor[] = 데이터.items 모양
  const flavors: Flavor[] = data.items;
  // 4. 제목이랑 FlavorList 를 return 하기
  //    힌트: <main> 안에 <h1>아이스크림 맛</h1> + <FlavorList flavors={...} />
  //    주의: 이 파일은 서버 컴포넌트라 useState 를 쓰면 안 됨. 상태는 FlavorList 에서!
  return (
    <main>
      <h1>아이스크림 맛 선택</h1>
      <FlavorList flavors={flavors} />
    </main>
  );
}
// 5. /flavors 페이지 완료!
