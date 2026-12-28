// 메인 페이지
import { pool } from "@/lib/db";
// 조회결과를 여러 요청해서 재사용하는 Next.js 기능
import { unstable_cache } from "next/cache";
// Next.js 이미지 최적화 컴포넌트
import Image from "next/image";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
// 랜덤 아이스크림을 다시 뽑는 버튼
import TryAgainButton from "./components/TryAgainButton";
// 레인보우 랜덤 추천 및 스크롤 유지 컴포넌트
import LuckyScoopLink from "./components/LuckyScoopLink";

// 취향 태그 목록을 조회하고 1분동안 재사용하는 함수
// 모든 사용자에게 같은 데이터라서 함께 사용해도 안전함
const getTags = unstable_cache(
  async () => {
    const result = await pool.query(`SELECT * FROM tags`);
    return result.rows;
  },
  ["home-tags"], // 저장한 데이터를 구분하는 이름
  { revalidate: 60 }, // 60초가 지나면 재사용
);
// 색깔 목록을 조회하고 1분동안 재상횽하는 함수
const getColors = unstable_cache(
  async () => {
    const result = await pool.query(
      `SELECT color_id, color_name, color_hex FROM colors ORDER BY color_id`,
    );
    return result.rows;
  },
  ["home-colors"], // 태그 목록과 겹치지 않는 이름
  { revalidate: 60 },
);
// 이달의 맛 조회 결과를 60초 동안 캐시에 저장
// 모든 사용자에게 동일한 데이터이므로 공통으로 재사용
// 페이지를 이동할 때마다 DB를 다시 조회하는 문제를 개선
const getMonthlyFlavors = unstable_cache(
  async () => {
    const result = await pool.query(`
      SELECT flavor_id, flavor_name, description,
             image_url, calories, released_on
      FROM flavors
      WHERE is_monthly = true
      ORDER BY release_order DESC NULLS LAST
      LIMIT 4
    `);

    // 조회한 아이스크림 목록 반환
    return result.rows;
  },

  // 이달의 맛 전용 캐시 이름
  ["home-monthly"],

  // 60초 이후 캐시 갱신 대상이 됨
  { revalidate: 60 },
);
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{
    color?: string;
    tag?: string;
    previous?: string;
    keep?: string;
  }>;
}) {
  // URL에서 사용자가 선택한 색상 가져오기
  const { color, tag, previous, keep } = await searchParams;
  // 현재 로그인한 회원 정보 가져오기
  const user = await getCurrentUser();

  // 비로그인 상태라면 null
  const memberId = user?.member_id ?? null;
  const isRandom = color === "random";
  // 색상 번호를 숫자로 변환하고 유효한 값인지 검사
  const colorId = Number(color);
  const selectedColor =
    Number.isInteger(colorId) && colorId > 0 && colorId <= 2147483647
      ? colorId
      : null;
  // 직전에 추천했던 아이스크림 번호를 배열로 변환
  // 유효한 번호만 사용하고 최대 3개까지 저장
  const previousFlavorIds =
    selectedColor !== null && typeof previous === "string"
      ? previous
          .split(",")
          .slice(0, 3)
          .map(Number)
          .filter((id) => Number.isInteger(id) && id > 0 && id <= 2147483647)
      : [];
  // 취향 태그를 변경할 때 유지할 색깔 추천 맛 목록
  // URL에 전달된 맛 번호를 검증하고 최대 3개까지 사용
  const keptFlavorIds =
    typeof keep === "string"
      ? keep
          .split(",")
          .slice(0, 3)
          .map(Number)
          .filter((id) => Number.isInteger(id) && id > 0 && id <= 2147483647)
      : [];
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
  ORDER BY
  -- 취향 태그만 변경하면 기존 추천 맛과 순서를 유지
array_position($4::integer[], f.flavor_id) ASC NULLS LAST,
  -- 직전에 추천한 아이스크림은 정렬 순서에서 뒤로 배치
    CASE WHEN $1::integer IS NOT NULL
    THEN f.flavor_id = ANY($3::integer[])
    END ASC,
    CASE WHEN $2::boolean OR $1::integer IS NOT NULL
    THEN random()
    END,
    f.release_order DESC NULLS LAST
    LIMIT 3
`,
    [selectedColor, isRandom, previousFlavorIds, keptFlavorIds],
  );

  // 조회 결과를 배열로 저장
  const flavors = result.rows;
  // 캐시에 저장된 이달의 맛 목록 가져오기
  const monthlyFlavors = await getMonthlyFlavors();

  // 목록의 첫 번째 아이스크림을 메인 배너에 표시
  const monthlyFlavor = monthlyFlavors[0];
  // Supabase 에서 취향 태그 목록 조회하기
  const tags = await getTags();
  // URL에서 선택한 태그 번호들을 배열로 변환
  const requestedTagIds =
    typeof tag === "string"
      ? tag.split(",").map(Number)
      : tags.slice(0, 1).map((item) => item.tag_id);

  // DB에 존재하는 태그만 선택
  const selectedTags = tags
    .filter((item) => requestedTagIds.includes(item.tag_id))
    .map((item) => item.tag_id);

  // 선택한 취향과 연결된 아이스크림 3개 조회
  // 선택한 취향에 맞는 아이스크림 3개 추천
  const recommendResult = await pool.query(
    `
  SELECT f.flavor_id,
         f.flavor_name,
         f.image_url,
         f.calories,
         matched.match_count
  FROM flavors f

  -- 선택한 취향 태그와 몇 개 일치하는지 계산
  CROSS JOIN LATERAL (
    SELECT COUNT(DISTINCT ft.tag_id) AS match_count
    FROM flavor_tags ft
    WHERE ft.flavor_id = f.flavor_id
      AND ft.tag_id = ANY($1::int[])
  ) matched

  -- 판매 중인 아이스크림만 추천
  WHERE f.flavor_status = 'on_sale'

    -- 태그가 선택되어 있다면 일치하는 맛만 표시
    AND (
      cardinality($1::int[]) = 0
      OR matched.match_count > 0
    )

  ORDER BY

    -- 1순위: 취향이 많이 일치하는 맛
    matched.match_count DESC,

    -- 2순위: 먹어보지 않은 맛
    EXISTS (
      SELECT 1
      FROM order_item_flavors oif
      JOIN order_items oi
        ON oi.order_item_id = oif.order_item_id
      JOIN orders o
        ON o.order_id = oi.order_id
      WHERE o.member_id = $2
        AND oif.flavor_id = f.flavor_id
        AND o.order_status = 'done'
    ) ASC,

    -- 3순위: 최근 출시한 맛
    f.release_order DESC NULLS LAST

  LIMIT 3
  `,

    // 선택한 태그 배열과 로그인한 회원번호
    [selectedTags, memberId],
  );
  // 추천 아이스크림 목록 배열로 저장
  const recommendedFlavors = recommendResult.rows;
  // DB에 저장된 색상 목록 조회하기
  const dbColors = await getColors();

  return (
    <main className="max-w-7xl mx-auto px-6 py-8">
      {/* 1. 메인 배너 */}
      <section
        className="relative flex flex-col lg:flex-row
          items-center justify-between gap-8
        bg-white border border-gray-200
          rounded-2xl overflow-hidden
          min-h-80 p-6 md:p-10"
      >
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
          {/* 메인 배너에서 주문 및 전체 메뉴로 이동 */}
          <div className="flex flex-wrap items-center gap-3 mt-6">
            <Link
              href="/order"
              prefetch={false}
              className="rounded-lg bg-primary text-white
      px-6 py-3 text-sm font-semibold
      hover:brightness-95 transition"
            >
              주문하기 →
            </Link>

            <Link
              href="/flavors"
              prefetch={false}
              className="rounded-lg border border-gray-200
      bg-white px-6 py-3 text-sm font-semibold
      hover:bg-gray-50 transition"
            >
              전체 메뉴
            </Link>
          </div>
        </div>
        {/*몌인 베너 아이스크림 이미지 영역*/}
        {monthlyFlavor?.image_url && (
          <div
            className="w-full lg:w-1/2 shrink-0
    min-h-64 rounded-xl bg-surface
    flex items-center justify-center p-6"
          >
            <Image
              src={monthlyFlavor.image_url}
              alt={monthlyFlavor.flavor_name}
              width={288}
              height={288}
              className="w-full max-w-72 h-auto object-contain"
            />
          </div>
        )}
      </section>
      {/* 이달의 맛 목록 영역 */}
      <section className="mt-10">
        {/* 제목과 전체 메뉴 이동 버튼 */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">이달의 맛</h2>

          {/* 전체 메뉴 최신순 페이지 이동 */}
          <Link
            href="/flavors"
            prefetch={false}
            className="text-sm font-medium text-primary
        hover:underline"
          >
            전체 메뉴 최신순으로 보기 →
          </Link>
        </div>

        {/* 이달의 맛 카드 최대 4개 배치 */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2
                     lg:grid-cols-4 gap-4 mt-5"
        >
          {/* DB에서 가져온 이달의 맛 반복 */}
          {monthlyFlavors.map((flavor) => (
            <Link
              key={flavor.flavor_id}
              href={`/flavors/${flavor.flavor_id}`}
              prefetch={false}
              className="flex items-center gap-3
                rounded-2xl border border-gray-200
              bg-white p-3 hover:shadow-md
              transition-all"
            >
              {/* 아이스크림 이미지 */}
              {flavor.image_url && (
                <div
                  className="w-20 h-20 shrink-0
            rounded-xl bg-surface p-1"
                >
                  <Image
                    src={flavor.image_url}
                    alt={flavor.flavor_name}
                    width={80}
                    height={80}
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              {/* 아이스크림 정보 */}
              <div className="min-w-0 flex-1">
                {/* 이달의 맛 배지 */}
                <span
                  className="inline-block rounded-full
            bg-pink-100 px-2 py-1
            text-[10px] font-bold text-primary"
                >
                  이달의 맛
                </span>

                {/* 아이스크림 이름 */}
                <h3 className="mt-1 text-sm font-bold">{flavor.flavor_name}</h3>

                {/* 칼로리와 실제 출시일 표시 */}
                <p className="mt-1 text-xs text-gray-500">
                  {flavor.calories} kcal
                  {flavor.released_on && (
                    <>
                      {" · 출시 "}
                      {new Date(flavor.released_on).toLocaleDateString("ko-KR")}
                    </>
                  )}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 2. 오늘의 색깔 */}
      <section className="mt-10 bg-surface rounded-2xl p-5 sm:p-8">
        {" "}
        {/* 제목 영역 */}
        <h2 className="text-2xl font-bold">오늘의 색깔</h2>
        <p className="text-sm text-gray-500 mt-2">
          오늘 끌리는 색상의 아이스크림을 만나보세요.
        </p>
        {/* 색상 선택 버튼 목록 */}
        {/* scroll={false}: 페이지 이동 시 현재 스크롤 위치 유지 */}
        {/* 색상 버튼들을 가로로 배치하는 영역 */}
        {/* Link로 직접 이동하므로 form과 hidden input이 필요 없음 */}
        <div className="flex flex-wrap justify-center gap-6 mt-8">
          {dbColors.map((color) => (
            <Link
              key={color.color_id}
              // 선택한 색상 번호와 기존 취향 태그를 주소에 전달
              href={{
                pathname: "/",
                query: {
                  color: color.color_id,
                  tag: selectedTags.join(","),
                  // 같은 색깔을 다시 누르면 현재 표시된 맛의 번호를 전달
                  // 다른 색깔을 선택하면 이전 추천 목록을 초기화
                  previous:
                    selectedColor === color.color_id
                      ? flavors.map((flavor) => flavor.flavor_id).join(",")
                      : "",
                },
              }}
              // 페이지 이동 시 현재 스크롤 위치 유지
              scroll={false}
              // 홈을 열 때마다 모든 색상 결과를 미리 불러오면 DB 연결이 부족해져서 꺼 둠
              prefetch={false}
              // 현재 선택된 색상을 접근성 정보로 표시
              aria-current={
                selectedColor === color.color_id ? "true" : undefined
              }
              className="flex flex-col items-center gap-3 group"
            >
              {/* 몽글몽글한 아이스크림 스쿱 */}
              <span
                className={`block p-2 transition-all
                  group-hover:-translate-y-2 ${
                    selectedColor === color.color_id ? "scale-110" : ""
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
            </Link>
          ))}
          {/* 레인보우 랜덤 추천 버튼 */}
          <LuckyScoopLink tags={selectedTags.join(",")} isRandom={isRandom}>
            {/* 무지개 아이스크림 모양 */}
            <span
              className="block p-2 rounded-2xl transition-all
                  group-hover:-translate-y-2"
            >
              <svg viewBox="0 0 80 72" className="w-16 h-16">
                {/* 파스텔 무지개 색상 설정 */}
                <defs>
                  <linearGradient
                    id="rainbow"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#F7B6C8" />
                    <stop offset="25%" stopColor="#FBC08A" />
                    <stop offset="45%" stopColor="#FBE38E" />
                    <stop offset="65%" stopColor="#A8D5A2" />
                    <stop offset="82%" stopColor="#9CC9F0" />
                    <stop offset="100%" stopColor="#C3A6D8" />
                  </linearGradient>
                </defs>

                {/* 아이스크림 몸통 */}
                <path
                  d="M10 43 C5 21 21 4 40 4
                    C59 4 75 21 70 43
                    C83 51 71 63 61 59
                    C54 69 43 64 40 59
                    C31 68 22 64 19 59
                    C6 64 -2 51 10 43Z"
                  fill="url(#rainbow)"
                />

                {/* 반짝이는 하이라이트 */}
                <path
                  d="M16 24 Q20 15 29 12"
                  fill="none"
                  stroke="white"
                  strokeOpacity="0.65"
                  strokeWidth="7"
                  strokeLinecap="round"
                />

                {/* 랜덤을 의미하는 물음표 */}
                <text
                  x="40"
                  y="47"
                  textAnchor="middle"
                  fontSize="30"
                  fontWeight="bold"
                  fill="white"
                >
                  ?
                </text>
              </svg>
            </span>

            {/* 버튼 이름 */}
            <span
              className="text-sm font-bold whitespace-nowrap
              bg-linear-to-r from-pink-500 via-purple-400
               to-sky-400 bg-clip-text text-transparent"
            >
              Lucky Scoop
            </span>
          </LuckyScoopLink>
        </div>
      </section>

      {/* 3. 색상별 추천 맛 */}
      <section className="mt-6">
        <h2 className="text-xl font-bold">
          {" "}
          {isRandom
            ? "오늘의 럭키 스쿱"
            : selectedColor
              ? "그 색의 맛"
              : "새로 나온 맛"}
        </h2>

        {isRandom && (
          <div className="flex items-center justify-between mt-3">
            <p className="text-sm text-pink-500">
              두근두근! 오늘은 어떤 맛이 나왔을까요?
            </p>
            {/* 현재 스크롤 위치를 유지하면서 랜덤 맛 다시 뽑기 */}
            <TryAgainButton />
          </div>
        )}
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
              prefetch={false}
              href={`/flavors/${flavor.flavor_id}`}
              className="border border-gray-200 bg-white rounded-2xl p-4 hover:shadow-md transition"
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
      <section className="mt-10">
        {" "}
        <h2 className="text-2xl font-bold">취향 추천 맛</h2>
        {/* 취향 태그 선택 버튼 영역 */}
        {/* flex-wrap: 공간이 부족하면 다음 줄로 자동 배치 */}
        <div className="flex flex-wrap gap-3 mt-5">
          {tags.map((tag) => {
            // includes: 현재 선택한 태그 배열에
            // 해당 태그 번호가 포함되어 있는지 확인
            const isSelected = selectedTags.includes(tag.tag_id);

            // 이미 선택한 태그라면 filter로 해당 태그 제거
            // 선택하지 않은 태그라면 기존 배열에 새로운 태그 추가
            // 따라서 여러 개의 취향 태그를 동시에 선택할 수 있음
            const nextTags = isSelected
              ? selectedTags.filter((id) => id !== tag.tag_id)
              : [...selectedTags, tag.tag_id];

            return (
              <Link
                key={tag.tag_id}
                // 기존 색상과 변경된 취향 태그를 URL로 전달
                href={{
                  pathname: "/",
                  query: {
                    // 레인보우 선택 상태라면 random 유지
                    // 일반 색상이 선택되어 있으면 색상 번호 유지
                    color: isRandom ? "random" : (selectedColor ?? ""),

                    // 선택된 태그 번호를 쉼표로 연결
                    tag: nextTags.join(","),
                    // 취향 태그를 변경해도 위쪽 색깔 추천 맛은 유지
                    keep: flavors.map((flavor) => flavor.flavor_id).join(","),
                  },
                }}
                // 페이지 이동 시 스크롤 위치를 유지
                scroll={false}
                // 홈을 열 때마다 모든 태그 결과를 미리 불러오면
                // DB 연결이 부족해져서 꺼 둠
                prefetch={false}
                // 현재 선택된 태그를 접근성 정보로 표시
                aria-current={isSelected ? "true" : undefined}
                // 선택된 태그와 선택되지 않은 태그의 디자인 구분
                className={`rounded-full px-5 py-2
          font-semibold border transition-all ${
            isSelected
              ? "bg-primary text-white border-primary"
              : "bg-surface text-primary border-primary"
          }`}
              >
                #{tag.tag_name}
              </Link>
            );
          })}
        </div>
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
              prefetch={false}
              className="border border-gray-200 bg-white rounded-2xl p-4 hover:shadow-md transition"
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
          prefetch={false}
          className="bg-primary text-white px-12 py-4 rounded-lg font-bold hover:brightness-95 transition"
        >
          주문하기
        </Link>
      </div>
    </main>
  );
}
