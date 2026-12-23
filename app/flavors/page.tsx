// 3. 전체 메뉴 (주소: /flavors, 헤더 검색은 /flavors?q=초코)

import { getFlavorCatalog } from "@/lib/flavor-catalog";
import FlavorList from "./FlavorList";

export const dynamic = "force-dynamic";

export default async function FlavorsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  // 1. 주소에서 검색어 꺼내기
  const { q } = await searchParams;

  // 2. DB 에서 맛 목록 가져오기 (숨김 제외)
  const flavors = await getFlavorCatalog("menu");

  // 3. 화면은 FlavorList 가 그림 (key: 검색어가 바뀌면 1페이지부터 다시)
  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <h1 className="mb-6 text-3xl font-bold">전체 메뉴</h1>
      <FlavorList flavors={flavors} keyword={q ?? ""} key={q ?? ""} />
    </main>
  );
}
