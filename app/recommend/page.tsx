// 2. 추천 메뉴 목록 (주소: /recommend)

import { pool } from "@/lib/db";
import { getSizeAndContainerOptions } from "@/lib/order-catalog";
import Image from "next/image";
import { getFlavorCatalog } from "@/lib/flavor-catalog";
import Link from "next/link";
import { makeOrderQuery } from "@/features/order/order-options";

export const dynamic = "force-dynamic";

export default async function RecommendPage() {
  // 1. 추천 목록 가져오기
  //    recommended_menus 에서 is_active = true 인 것만, sort_order 순서로
  const { rows: menus } = await pool.query<{
    recommended_menu_id: number;
    recommended_menu_name: string;
    description: string | null;
    size_id: number;
    container_id: number | null;
  }>(
    `SELECT recommended_menu_id, recommended_menu_name, description, size_id, container_id
    FROM  recommended_menus
    WHERE  is_active = true
    ORDER BY sort_order`,
  );
  // 2. 각 추천의 맛 3개 가져오기
  //    recommended_menu_flavors (번호) + getFlavorCatalog("menu") (맛 정보)
  const { sizes, containers } = await getSizeAndContainerOptions();

  const { rows: links } = await pool.query<{
    recommended_menu_id: number;
    flavor_id: number;
  }>(
    `SELECT recommended_menu_id, flavor_id
    FROM recommended_menu_flavors
    ORDER BY recommended_menu_flavor_id`,
  );

  const allFlavors = await getFlavorCatalog("menu");
  // 3. 사이즈 · 용기 이름과 가격 가져오기
  //    getSizeAndContainerOptions() → 가격 = 사이즈 가격 + 용기 추가금
  // 4. 화면 그리기
  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <h1 className="text-3xl font-bold">추천 메뉴</h1>

      {/* 추천이 없으면 안내 */}
      {menus.length === 0 && (
        <p className="py-16 text-center text-gray-500">
          아직 추천 메뉴가 없어요
        </p>
      )}

      {/* 카드 3개씩 한 줄 */}
      <ul className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        {menus.map((menu) => {
          const size = sizes.find((s) => s.id === menu.size_id);
          const container = containers.find((c) => c.id === menu.container_id);
          const price = (size?.price ?? 0) + (container?.extraPrice ?? 0);
          const ids = links
            .filter((l) => l.recommended_menu_id === menu.recommended_menu_id)
            .map((l) => l.flavor_id);
          const flavors = allFlavors.filter((f) => ids.includes(f.flavor_id));

          if (flavors.length !== 3) return null;

          const ratio = size ? size.weightG / size.flavorCount / 115 : 0;
          const totalCalories = Math.round(
            flavors.reduce((sum, f) => sum + f.calories * ratio, 0),
          );
          // 품절 맛이 없을 때만 담기 주소 만들기 (상세 화면 [담기]와 같은 주소)
          const hasSoldOut = flavors.some(
            (f) => f.flavor_status === "sold_out",
          );
          const orderHref =
            !hasSoldOut && size
              ? `/order/toppings?${makeOrderQuery(size.id, container?.id ?? null, ids)}`
              : null;

          return (
            <li
              key={menu.recommended_menu_id}
              className="flex h-full flex-col rounded-3xl border border-gray-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg"
            >
              {/* 맛 3개 사진 */}
              <div className="flex h-40 items-center justify-center gap-1 rounded-2xl bg-gray-100">
                {flavors.map((f) => (
                  <Image
                    key={f.flavor_id}
                    src={f.image_url}
                    alt={`${f.flavor_name} 이미지`}
                    width={80}
                    height={80}
                    // 품절 맛은 사진을 흐리게 (자세히 안 들어가도 어떤 맛이 품절인지 보이게)
                    className={
                      f.flavor_status === "sold_out"
                        ? "opacity-30 grayscale"
                        : ""
                    }
                  />
                ))}
              </div>

              {/* 이름 · 설명 · 맛 이름 · 사이즈와 용기 */}
              <p className="mt-5 text-lg font-bold">
                {menu.recommended_menu_name}
              </p>
              <p className="text-sm text-gray-500">{menu.description}</p>
              <p className="mt-3 text-sm">
                {flavors.map((f) => f.flavor_name).join(" · ")}
              </p>
              <p className="text-sm text-gray-600">
                {size?.name ?? "-"} • {container?.name ?? "핸드팩"}
              </p>

              {/* 합계 · 가격 (카드 맨 아래) */}
              <div className="mt-auto flex items-end justify-between border-t border-gray-200 pt-4">
                <span className="text-sm text-gray-600">
                  합계 {totalCalories}kcal
                </span>
                <span className="text-lg font-bold">
                  {price.toLocaleString()}원
                </span>
              </div>
              {/* 버튼 2개: 자세히 | 담기 */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Link
                  href={`/recommend/${menu.recommended_menu_id}`}
                  prefetch={false}
                  className="rounded-lg border border-gray-200 py-2 text-center text-sm font-semibold hover:bg-gray-50"
                >
                  자세히
                </Link>
                {orderHref ? (
                  <Link
                    href={orderHref}
                    prefetch={false}
                    className="rounded-lg bg-pink-500 py-2 text-center text-sm font-semibold text-white hover:bg-pink-600"
                  >
                    담기
                  </Link>
                ) : (
                  <span className="rounded-lg bg-gray-100 py-2 text-center text-sm text-gray-400">
                    품절
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
