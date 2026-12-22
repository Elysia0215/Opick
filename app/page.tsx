// 메인 페이지
import { pool } from "@/lib/db";
// 오늘의 색깔 목록 (임시 데이터)
const colors = [
  "#FFB6C1", // 딸기
  "#BDEDE0", // 민트
  "#8B5A3C", // 초콜릿
  "#FFE69A", // 바닐라
  "#CDB4DB", // 블루베리
  "#A8D8EA", // 소다
];

export default async function Home() {
  // Supabase에서 아이스크림 3개 조회
  const result = await pool.query(`
    SELECT flavor_id, flavor_name, image_url, calories
    FROM flavors
    ORDER BY release_order DESC NULLS LAST
    LIMIT 3
    `);

  // 조회 결과를 배열로 저장
  const flavors = result.rows;
  // 이달의 맛으로 지정된 아이스크림 1개 조회
  const monthlyResult = await pool.query(`
    SELECT flavor_id, flavor_name, description, image_url
    FROM flavors
    WHERE is_monthly = true
    ORDER BY flavor_id 
    LIMIT 1
    `);
  // 조회 결과에서 첫 번째 아이스크림 가져오기
  const monthlyFlavor = monthlyResult.rows[0];
  // Supabase 에서 취향 태그 목록 조회하기
  const tagResult = await pool.query(`
    SELECT * FROM tags
    `);

  // 조회한 태그 목록을 배열로 저장하기
  const tags = tagResult.rows;

  return (
    <main className="max-w-7xl mx-auto px-6 py-8">
      {/* 1. 메인 배너 */}
      <section className="relative flex items-center justify-between bg-surface rounded-3xl overflow-hidden min-h-[300px] px-12">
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
          <img
            src={monthlyFlavor.image_url}
            alt={monthlyFlavor.flavor_name}
            className="w-72 h-72 object-contain"
          />
        )}
      </section>

      {/* 2. 오늘의 색깔 */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold">오늘의 색깔</h2>
        {/* 색상 목록 가로 배치 */}
        <div className="flex gap-4 mt-6">
          {colors.map((color) => (
            <div
              key={color}
              className="w-14 h-14 rounded-full"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </section>

      {/* 3. 색상별 추천 맛 */}
      <section className="mt-6">
        <h2 className="text-lg font-semibold">새로 나온 맛</h2>
        {/* 아이스크림 카드 3열 배치 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
          {flavors.map((flavor) => (
            <div
              key={flavor.flavor_id}
              className="border border-gray-200 rounded-2xl p-4"
            >
              {/* DB에서 가져온 아이스크림 이미지 표시 */}
              <div className="h-48 bg-surface rounded-xl flex items-center justify-center">
                <img
                  src={flavor.image_url}
                  alt={flavor.flavor_name}
                  className="w-full h-full object-contain"
                />
              </div>

              {/* 아이스크림 이름 */}
              <h3 className="mt-4 text-lg font-bold">{flavor.flavor_name}</h3>

              {/* 아이스크림 칼로리 */}
              <p className="text-gray-500 mt-1">{flavor.calories} kcal</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. 취향 추천 맛 */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold">취향 추천 맛</h2>
        {/*취향 태그 목록 표시하기*/}
        <div className="flex flex-wrap gap-3 mt-5">
          {tags.map((tag) => (
            <span
              key={tag.tag_id}
              className="bg-surface text-primary border border-primary rounded-full px-5 py-2 font-semibold"
            >
              #{tag.tag_name}
            </span>
          ))}
        </div>
      </section>

      {/* 5. 주문하기 버튼 영역 */}
      <div className="flex justify-center mt-12 mb-16">
        <button
          type="button"
          disabled
          className="bg-secondary text-white px-12 py-4 rounded-full font-bold"
        >
          주문하기
        </button>
      </div>
    </main>
  );
}
