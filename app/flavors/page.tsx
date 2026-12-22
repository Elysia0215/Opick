import { getFlavorCatalog } from "@/lib/flavor-catalog";
import FlavorList from "./FlavorList";

export const dynamic = "force-dynamic";

export default async function FlavorsPage() {
  // 공통 조회 함수에서 숨김이 아닌 맛을 가져온다
  const flavors = await getFlavorCatalog("menu");

  // 검색과 필터와 카드 표시는 기존 FlavorList가 맡는다
  return (
    <main>
      <h1>전체 메뉴</h1>
      <FlavorList flavors={flavors} />
    </main>
  );
}
