// 메인 페이지
import { pool } from "@/lib/db";
// Next.js 이미지 최적화 컴포넌트
import Image from "next/image";
import Link from "next/link";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{
    color?: string;
    tag?: string;
  }>;
}) {
  // URL에서 사용자가 선택한 색상 가져오기
  const { color, tag } = await searchParams;

  // 색상 번호를 숫자로 변환하고 유효한 값인지 검사
  const colorId = Number(color);
  const selectedColor =
    Number.isInteger(colorId) && colorId > 0 && colorId <= 2147483647
      ? colorId
      : null;
  // 선택한 색상에 해당하는 아이스크림 3개 조회
  const result = await pool.query(
    `
  SELECT f.flavor_id, f.flavor_name, f.image_url, f.calories
  FROM flavors f
  WHERE f.flavor_status <> 'hidden'
    AND (
      $1::integer IS NULL
      OR EXISTS (
        SELECT 1
        FROM flavor_colors fc
        WHERE fc.flavor_id = f.flavor_id
          AND fc.color_id = $1
      )
    )
  ORDER BY f.release_order DESC NULLS LAST
  LIMIT 3
`,
    [selectedColor],
  );

  // 조회 결과를 배열로 저장
  const flavors = result.rows;
  // DB에서 이달의 맛으로 지정된 아이스크림 조회
  const monthlyResult = await pool.query(`
    SELECT flavor_id, flavor_name, description, image_url, calories, released_on
    FROM flavors
    WHERE is_monthly = true
    ORDER BY release_order DESC NULLS LAST
    LIMIT 4
    `);
  // 아이스크림 하나
  const monthlyFlavor = monthlyResult.rows[0];

  // 아이스크림 전체 목록
  const monthlyFlavors = monthlyResult.rows;
  // Supabase 에서 취향 태그 목록 조회하기
  const tagResult = await pool.query(`
    SELECT * FROM tags
    `);

  // 조회한 태그 목록을 배열로 저장하기
  const tags = tagResult.rows;
  // 선택한 취향 태그 확인, 선택하지 않았다면 첫 번째 태그 사용
  const selectedTag =
    tags.find((item) => item.tag_id === Number(tag))?.tag_id ??
    tags[0]?.tag_id ??
    null;

  // 선택한 취향과 연결된 아이스크림 3개 조회
  const recommendResult = await pool.query(
    `
  SELECT f.flavor_id, f.flavor_name, f.image_url, f.calories
  FROM flavors f
  WHERE f.flavor_status <> 'hidden'
    AND EXISTS (
      SELECT 1
      FROM  flavor_tags ft
      WHERE ft.flavor_id = f.flavor_id
        AND ft.tag_id = $1
    )
  ORDER BY f.release_order DESC NULLS LAST
  LIMIT 3
`,
    [selectedTag],
  );

  // 추천 아이스크림 목록 배열로 저장
  const recommendedFlavors = recommendResult.rows;
  // DB에 저장된 색상 목록 조회하기
  const colorResult = await pool.query(`
  SELECT color_id, color_name, color_hex
  FROM colors
  ORDER BY color_id
`);

  // 조회한 색상 목록을 배열로 저장하기
  const dbColors = colorResult.rows;

  return (
    <main className="max-w-7xl mx-auto px-6 py-8">
      {/* 1. 메인 배너 */}
      <section className="relative flex items-center justify-between bg-surface rounded-3xl overflow-hidden min-h-300px px-12">
        {/* 배너 왼쪽 소개 문구 */}
        <div>
          <p className="text-primary font-bold tracking-widest">
            FLAVOR OF THE MONTH
          </p>

          {/* 이달의 맛 이름 표시 */}
          <h1 className="text-4xl font-bold mt-3">
            {monthlyFlavor?.flavor_name ?? "달콤한 하루, OPICK"}
          </h1>

          {/* 이달의 맛 설명 표시 */}
          <p className="mt-4 text-lg">
            {monthlyFlavor?.description ?? "오늘은 어떤 맛을 골라볼까요?"}
          </p>
        </div>
        {/* 배너 오른쪽 이미지 */}
        {monthlyFlavor?.image_url && (
          <Image
            src={monthlyFlavor.image_url}
            alt={monthlyFlavor.flavor_name}
            width={288}
            height={288}
            className="w-72 h-72 object-contain"
          />
        )}
      </section>
      {/*이달의 맛 목록 영역*/}
      <section className="mt-10">
        <h2 className="text-2xl font-bold">이달의 맛</h2>

        {/*아이스크림 카드 최대 4열로 배치*/}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5">
          {/*DB에서 조회한 아이스크림 목록 반복*/}
          {monthlyFlavors.map((flavor) => (
            <Link
              key={flavor.flavor_id}
              href={`/flavors/${flavor.flavor_id}`}
              className="flex items-center gap-3 border rounded-xl p-3 hover:shadow-md transition"
            >
              {/*이미지 주소가 있을 때만 아이스크림 사진 표시*/}
              {flavor.image_url && (
                <Image
                  src={flavor.image_url}
                  alt={flavor.flavor_name}
                  width={80}
                  height={80}
                  className="w-20 h-20 object-contain"
                />
              )}

              <div>
                {/*이달의 맛 배지*/}
                <span className="text-xs text-primary font-bold">
                  이달의 맛
                </span>

                {/*아이스크림 이름*/}
                <h3 className="font-bold">{flavor.flavor_name}</h3>
                {/*칼로리 정보*/}
                <p className="text-sm text-gray-500">{flavor.calories} kcal</p>

                {/* 출시일 정보 */}
                <p className="text-xs text-gray-400">
                  {flavor.released_on
                    ? new Date(flavor.released_on).toLocaleDateString("ko-KR")
                    : ""}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 2. 오늘의 색깔 */}
      <section className="mt-12 bg-[#FFF7F9] rounded-3xl p-8">
        {/* 제목 영역 */}
        <h2 className="text-2xl font-bold">오늘의 색깔</h2>

        <p className="text-sm text-gray-500 mt-2">
          오늘 끌리는 색상의 아이스크림을 만나보세요.
        </p>

        {/* 색상 선택 버튼 목록 */}
        <form
          action="/"
          method="get"
          className="flex flex-wrap justify-center gap-6 mt-8"
        >
          {/* 이전에 선택한 취향 태그 유지 */}
          {selectedTag !== null && (
            <input type="hidden" name="tag" value={selectedTag} />
          )}
          {dbColors.map((color) => (
            <button
              key={color.color_id}
              type="submit"
              name="color"
              value={color.color_id}
              aria-pressed={selectedColor === color.color_id}
              className="flex flex-col items-center gap-3 group"
            >
              {/* 몽글몽글한 아이스크림 스쿱 */}
              <span
                className={`block p-2 rounded-2xl transition-all
    group-hover:-translate-y-2 ${
      selectedColor === color.color_id ? "bg-pink-100 ring-2 ring-primary" : ""
    }`}
              >
                <svg viewBox="0 0 80 72" className="w-16 h-16">
                  {/* 바닥 그림자 */}
                  <ellipse
                    cx="40"
                    cy="65"
                    rx="28"
                    ry="4"
                    fill="#CEB4BC"
                    opacity="0.16"
                  />

                  {/* 녹아내리는 아이스크림 몸통 */}
                  <path
                    d="M10 43 C5 21 21 4 40 4
         C59 4 75 21 70 43
         C83 51 71 63 61 59
         C54 69 43 64 40 59
         C31 68 22 64 19 59
         C6 64 -2 51 10 43Z"
                    fill={color.color_hex}
                    stroke="#000000"
                    strokeOpacity="0.1"
                    strokeWidth="1.5"
                  />

                  {/* 위쪽 반짝이는 하이라이트 */}
                  <path
                    d="M16 24 Q20 15 29 12"
                    fill="none"
                    stroke="white"
                    strokeOpacity="0.65"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />

                  <circle cx="40" cy="11" r="3" fill="white" opacity="0.6" />

                  {/* 부드러운 아이스크림 질감 */}
                  <path
                    d="M20 43 Q25 47 29 45
         M48 45 Q55 47 60 41"
                    fill="none"
                    stroke="#000000"
                    strokeOpacity="0.12"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>

              {/* 색상 이름 */}
              <span
                className={`text-sm ${
                  selectedColor === color.color_id
                    ? "text-primary font-bold"
                    : "text-gray-600"
                }`}
              >
                {color.color_name}
              </span>
            </button>
          ))}
        </form>
      </section>

      {/* 3. 색상별 추천 맛 */}
      <section className="mt-6">
        <h2 className="text-lg font-semibold">
          {selectedColor ? "그 색의 맛" : "새로 나온 맛"}
        </h2>
        {/* 선택한 색상에 해당하는 맛이 없을 때 안내 */}
        {flavors.length === 0 && (
          <p className="mt-4 text-gray-500">
            해당 색상의 아이스크림이 없습니다.
          </p>
        )}
        {/* 아이스크림 카드 3열 배치 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
          {flavors.map((flavor) => (
            <Link
              key={flavor.flavor_id}
              href={`/flavors/${flavor.flavor_id}`}
              className="border border-gray-200 rounded-2xl p-4 hover:shadow-md transition"
            >
              {/* DB에서 가져온 아이스크림 이미지 표시 */}
              <div className="h-48 bg-surface rounded-xl flex items-center justify-center">
                {flavor.image_url && (
                  <Image
                    src={flavor.image_url}
                    alt={flavor.flavor_name}
                    width={300}
                    height={192}
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              {/* 아이스크림 이름 */}
              <h3 className="mt-4 text-lg font-bold">{flavor.flavor_name}</h3>

              {/* 아이스크림 칼로리 */}
              <p className="text-gray-500 mt-1">{flavor.calories} kcal</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. 취향 추천 맛 */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold">취향 추천 맛</h2>

        {/* 취향 태그 선택 버튼 */}
        <form action="/" method="get" className="flex flex-wrap gap-3 mt-5">
          {/* 기존 색상 선택 유지 */}
          {selectedColor !== null && (
            <input type="hidden" name="color" value={selectedColor} />
          )}

          {tags.map((tag) => (
            <button
              key={tag.tag_id}
              type="submit"
              name="tag"
              value={tag.tag_id}
              className={`rounded-full px-5 py-2 font-semibold border ${
                selectedTag === tag.tag_id
                  ? "bg-primary text-white border-primary"
                  : "bg-surface text-primary border-primary"
              }`}
            >
              #{tag.tag_name}
            </button>
          ))}
        </form>

        {/* 추천 결과가 없는 경우 */}
        {recommendedFlavors.length === 0 && (
          <p className="mt-4 text-gray-500">해당 취향의 추천 맛이 없습니다.</p>
        )}

        {/* 취향에 맞는 아이스크림 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          {recommendedFlavors.map((flavor) => (
            <Link
              key={flavor.flavor_id}
              href={`/flavors/${flavor.flavor_id}`}
              className="border rounded-2xl p-4 hover:shadow-md transition"
            >
              <div className="h-48 bg-surface rounded-xl flex items-center justify-center">
                {flavor.image_url && (
                  <Image
                    src={flavor.image_url}
                    alt={flavor.flavor_name}
                    width={300}
                    height={192}
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              <h3 className="font-bold mt-4">{flavor.flavor_name}</h3>

              <p className="text-sm text-gray-500 mt-1">
                {flavor.calories} kcal
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. 주문하기 버튼 영역 */}
      <div className="flex justify-center mt-12 mb-16">
        <Link
          href="/order"
          className="bg-secondary text-white px-12 py-4 rounded-full font-bold"
        >
          주문하기
        </Link>
      </div>
    </main>
  );
}
