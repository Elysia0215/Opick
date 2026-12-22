import { getFlavorCatalog } from "@/lib/flavor-catalog";
import FlavorList from "./FlavorList";

export const dynamic = "force-dynamic";

// 헤더 검색창에서 검색하면 주소가 /flavors?q=초코 가 됨 → q 를 꺼내서 FlavorList 에 넘김
// (Next.js 16 은 searchParams 가 Promise 라서 await 해서 꺼냄)
export default async function FlavorsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  // 공통 조회 함수에서 숨김이 아닌 맛을 가져온다 (동현님 #76, 주문하기와 같이 씀)
  const flavors = await getFlavorCatalog("menu");

  // 검색과 필터와 카드 표시는 FlavorList 가 맡는다
  // key: 검색어가 바뀌면 FlavorList 를 새로 만들어서 1페이지 · 처음 필터부터 다시 시작
  return (
    <main>
      <h1>전체 메뉴</h1>
      <FlavorList flavors={flavors} keyword={q ?? ""} key={q ?? ""} />
    </main>
  );
}
