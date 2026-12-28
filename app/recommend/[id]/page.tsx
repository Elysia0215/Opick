// 4-1. 추천 메뉴 상세 (주소: /recommend/추천번호)

import { pool } from "@/lib/db";
import { notFound } from "next/navigation";

import { getFlavorCatalog } from "@/lib/flavor-catalog";
import { getSizeAndContainerOptions } from "@/lib/order-catalog";
import { makeOrderQuery } from "@/features/order/order-options";
import Link from "next/link";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function RecommendDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // 1. 주소에서 추천 번호 꺼내기 (글자 → 숫자)
  const { id } = await params;
  const menuID = Number(id);
  if (!Number.isInteger(menuID) || menuID <= 0) notFound();
  // 2. DB 에서 추천 하나 가져오기 (recommended_menus · 숨긴 추천 제외)
  //    없으면 404
  //    주의: SQL 에 값을 직접 끼우지 말고 $1 + 배열로
  const { rows } = await pool.query<{
    recommended_menu_id: number;
    recommended_menu_name: string;
    description: string | null;
    size_id: number;
    container_id: number | null;
  }>(
    `SELECT recommended_menu_id, recommended_menu_name, description, size_id,container_id
    FROM recommended_menus
    WHERE recommended_menu_id = $1 AND is_active = true`,
    [menuID],
  );
  const menu = rows[0];
  if (!menu) notFound();

  // 3. 이 추천의 맛 3개 가져오기
  //    번호는 recommended_menu_flavors · 맛 정보는 getFlavorCatalog("menu")
  const { rows: links } = await pool.query<{ flavor_id: number }>(
    `SELECT flavor_id
    FROM recommended_menu_flavors
    WHERE recommended_menu_id = $1
    ORDER BY recommended_menu_flavor_id`,
    [menu.recommended_menu_id],
  );
  const ids = links.map((l) => l.flavor_id);
  const allFlavors = await getFlavorCatalog("menu");
  const flavors = allFlavors.filter((f) => ids.includes(f.flavor_id));

  // 4. 사이즈 · 용기 이름과 가격 가져오기
  //    getSizeAndContainerOptions() · 가격 = 사이즈 가격 + 용기 추가금 (핸드팩은 용기 없음)
  const { sizes, containers } = await getSizeAndContainerOptions();
  const size = sizes.find((s) => s.id === menu.size_id);
  const container = containers.find((c) => c.id === menu.container_id);
  const price = (size?.price ?? 0) + (container?.extraPrice ?? 0);

  // 5. 합계 = 맛마다 (사이즈 중량 ÷ 맛 개수 ÷ 115) 비율을 곱해서 더하기 (주문 화면과 같은 계산)
  //    품절 맛이 있거나 맛이 3개가 아니면 [담기] 막기
  const ratio = size ? size.weightG / size.flavorCount / 115 : 0;
  const totalCalories = Math.round(
    flavors.reduce((sum, f) => sum + f.calories * ratio, 0),
  );
  const totalSugar = flavors.reduce((sum, f) => sum + f.sugar_g * ratio, 0);
  const totalProtein = flavors.reduce((sum, f) => sum + f.protein_g * ratio, 0);
  const totalSatFat = flavors.reduce(
    (sum, f) => sum + f.saturated_fat_g * ratio,
    0,
  );

  const soldOutFlavors = flavors.filter((f) => f.flavor_status === "sold_out");
  const hasSoldOut = soldOutFlavors.length > 0;
  const canOrder = flavors.length === 3 && !hasSoldOut && size !== undefined;
  // 6. 화면 그리기
  //    위: 사진 | [추천 메뉴] 배지 · 이름 · 설명 · 요약(사이즈 · 용기 · 합계 · 가격) · [담기]
  //    [담기] → /order/toppings?makeOrderQuery(...) 결과
  //    아래: 맛 카드 3장 (사진 · 이름 · kcal · 배지 · 알레르기 · [보기] → 맛 상세)

  // ids는 맛 번호 배열
  const orderHref =
    canOrder && size
      ? `/order/toppings?${makeOrderQuery(size.id, container?.id ?? null, ids)}`
      : null;

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <div className="flex flex-col gap-8 md:flex-row md:items-start md:gap-12">
        <div className="flex h-80 w-full items-center justify-center gap-2 rounded-3xl bg-gray-100 md:w-1/2">
          {flavors.map((f) => (
            <Image
              key={f.flavor_id}
              src={f.image_url}
              alt={`${f.flavor_name} 이미지`}
              width={140}
              height={140}
              className={`h-auto w-24 md:w-36 ${
                f.flavor_status === "sold_out" ? "opacity-30 grayscale" : ""
              }`}
              preload
            />
          ))}
        </div>
        <div className="flex w-full flex-col gap-4 md:w-1/2">
          <span className="w-fit rounded-full bg-pink-50 px-3 py-1 text-sm text-pink-600">
            추천 메뉴
          </span>
          <h1 className="text-4xl font-bold">{menu.recommended_menu_name}</h1>
          <p className="text-gray-600">{menu.description}</p>

          <dl className="grid grid-cols-2 gap-y-2 rounded-2xl border border-gray-200 p-5 text-sm">
            <dt className="text-gray-500">사이즈</dt>
            <dd>{size?.name ?? "-"}</dd>
            <dt className="text-gray-500">용기</dt>
            <dd>{container?.name ?? "없음 (핸드팩)"}</dd>
            <dt className="text-gray-500">맛</dt>
            <dd>{flavors.map((f) => f.flavor_name).join(" • ")}</dd>
            <dt className="text-gray-500">합계</dt>
            <dd>
              {totalCalories}kcal • 당류 {totalSugar.toFixed(1)}g • 단백질{" "}
              {totalProtein.toFixed(1)}g • 포화지방 {totalSatFat.toFixed(1)}g
            </dd>
            <dt className="text-gray-500">가격</dt>
            <dd className="text-lg font-bold">{price.toLocaleString()}원</dd>
          </dl>
          {orderHref ? (
            <Link
              href={orderHref}
              prefetch={false}
              className="mt-6 inline-block rounded-lg bg-pink-500 px-6 py-3 font-semibold text-white hover:bg-pink-600"
            >
              담기
            </Link>
          ) : (
            <p className="mt-6 rounded-lg bg-gray-100 px-6 py-3 text-gray-500">
              {hasSoldOut
                ? `${soldOutFlavors.map((f) => f.flavor_name).join(", ")}이(가) 품절이라 담을 수 없어요`
                : "지금은 담을 수 없어요"}
            </p>
          )}
        </div>
      </div>

      <h2 className="mt-16 text-2xl font-bold">이 추천에 들어간 맛</h2>
      <ul className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        {flavors.map((f) => (
          <li
            key={f.flavor_id}
            className="flex flex-col rounded-3xl border border-gray-200 bg-white p-5"
          >
            <div className="flex h-40 items-center justify-center rounded-2xl bg-gray-100">
              <Image
                src={f.image_url}
                alt={`${f.flavor_name} 이미지`}
                width={110}
                height={110}
              />
            </div>

            <div className="mt-4 flex items-center gap-2">
              <p className="text-lg font-bold">{f.flavor_name}</p>
              {f.flavor_status === "sold_out" && (
                <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-600">
                  품절
                </span>
              )}
            </div>

            <p className="text-sm text-gray-500">{f.calories}kcal</p>

            <p>
              알레르기:{" "}
              {f.allergens.length > 0 ? f.allergens.join(", ") : "없음"}
            </p>

            <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
              <Link
                href={`/flavors/${f.flavor_id}`}
                prefetch={false}
                className="rounded-lg border border-gray-200 py-2 text-center text-sm font-semibold hover:bg-gray-50"
              >
                자세히
              </Link>
              {f.flavor_status === "sold_out" ? (
                <span className="rounded-lg bg-gray-100 py-2 text-center text-sm text-gray-400">
                  품절
                </span>
              ) : (
                <Link
                  href={`/order?flavorId=${f.flavor_id}`}
                  prefetch={false}
                  className="rounded-lg bg-pink-500 py-2 text-center text-sm font-semibold text-white hover:bg-pink-600"
                >
                  담기
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
