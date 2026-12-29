// 4-2. 맛 상세 (주소: /flavors/맛번호)

import { getFlavorCatalog } from "@/lib/flavor-catalog";
import { getSizeAndContainerOptions } from "@/lib/order-catalog";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

// 무게감 영어 → 한글
function weightLabel(weight: string) {
  if (weight === "light") return "가벼움";
  if (weight === "heavy") return "무거움";
  return "보통";
}

export default async function FlavorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // 1. 주소에서 맛 번호 꺼내기 (글자 → 숫자)
  const { id } = await params;
  const flavorId = Number(id);

  // 2. DB 에서 맛 목록 가져오기 (품절 포함, 숨김 제외)
  const flavors = await getFlavorCatalog("menu");

  // 3. 번호가 같은 맛 하나 찾기
  const flavor = flavors.find((f) => f.flavor_id === flavorId);

  // 4. 없으면 404
  if (!flavor) notFound();

  // 5. 품절인지
  const isSoldOut = flavor.flavor_status === "sold_out";

  // 6. 시작 가격 = 제일 싼 사이즈 가격
  const { sizes } = await getSizeAndContainerOptions();
  const startPrice = Math.min(...sizes.map((s) => s.price));

  // 7. 이 맛의 취향 태그 (달콤 · 상큼 …)
  const { rows: tagRows } = await pool.query<{ tag_name: string }>(
    `SELECT t.tag_name
    FROM flavor_tags ft
    JOIN tags t ON t.tag_id = ft.tag_id
    WHERE ft.flavor_id = $1
    ORDER BY t.tag_id`,
    [flavor.flavor_id],
  );
  const tags = tagRows.map((r) => r.tag_name);

  // 8. 성분표 5줄 (map 으로 그리려고 배열로)
  const nutritionRows = [
    { label: "칼로리", value: `${flavor.calories}kcal` },
    { label: "당류", value: `${flavor.sugar_g}g` },
    { label: "단백질", value: `${flavor.protein_g}g` },
    { label: "포화지방", value: `${flavor.saturated_fat_g}g` },
    { label: "나트륨", value: `${flavor.sodium_mg}mg` },
  ];

  // 9. 화면 그리기
  //    사진 | 이름 + 배지 · 태그 · 설명 · 가격 + 주문 버튼 · 성분표 · 원물 · 무게감 · 알레르기
  return (
    <div className="mx-auto flex max-w-6xl items-start gap-12 p-10">
      <Image
        src={flavor.image_url}
        alt={`${flavor.flavor_name} 이미지`}
        width={360}
        height={360}
        preload
      />
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-4xl font-bold rounded-sm px-3 py-2">
            {flavor.flavor_name}
          </h1>
          {isSoldOut ? (
            <span className="rounded-full bg-gray-500 px-3 py-1 text-sm font-bold text-white">
              품절
            </span>
          ) : (
            <span className="rounded-full border bg-amber-500 px-3 py-1 text-sm font-bold text-white">
              판매중
            </span>
          )}
        </div>
        <p className="text-sm text-gray-400">{flavor.name_en}</p>
        {tags.length > 0 && (
          <div className="flex gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-pink-50 px-3 py-1 text-sm text-pink-600"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
        <p className="text-gray-700">{flavor.description}</p>

        <div className="flex max-w-xl flex-col gap-1 rounded-2xl border border-pink-300 p-5">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-gray-500">가격(싱글레귤러)</span>
            <span className="text-2xl font-bold">
              {startPrice.toLocaleString()}원부터
            </span>
          </div>
          {isSoldOut ? (
            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded-lg bg-gray-300 py-3 font-semibold text-gray-600"
            >
              품절이라 주문할 수 없어요
            </button>
          ) : (
            <Link
              href={`/order?flavorId=${flavor.flavor_id}`}
              className="rounded-lg bg-pink-500 py-3 text-center font-semibold text-white hover:bg-pink-600"
            >
              이 맛으로 주문하기
            </Link>
          )}
        </div>

        {/* 성분표 (115g 기준) */}
        <section className="max-w-xl">
          <h2 className="mb-2 font-bold">
            성분표{" "}
            <span className="text-sm font-normal text-gray-400">
              (115g 기준)
            </span>
          </h2>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-1 rounded-2xl border border-gray-200 p-4 text-sm">
            {nutritionRows.map((row) => (
              <div key={row.label} className="flex justify-between">
                <dt className="text-gray-500">{row.label}</dt>
                <dd className="font-semibold">{row.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* 원물 · 무게감 · 알레르기 */}
        <dl className="flex max-w-xl flex-col gap-2 text-sm">
          <div className="flex gap-3">
            <dt className="w-16 shrink-0 text-gray-500">원물</dt>
            <dd>{flavor.ingredients.join(", ")}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="w-16 shrink-0 text-gray-500">무게감</dt>
            <dd>{weightLabel(flavor.weight)}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="w-16 shrink-0 text-gray-500">알레르기</dt>
            <dd className="rounded bg-red-100 px-2 text-red-700">
              {flavor.allergens.length > 0
                ? flavor.allergens.join(", ")
                : "없음"}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
