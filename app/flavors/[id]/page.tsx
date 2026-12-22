// 와이어프레임 4-2. 맛 상세 (전체 메뉴에서 카드를 누르면 오는 페이지)
// 주소: /flavors/3 처럼 맨 뒤 숫자가 flavor_id
// 화면: 사진 · 맛 이름 + [판매중]/[품절] 배지 · 설명 · 가격 "4,300원부터" + [이 맛으로 주문하기]
//       · 성분표(칼로리·당류·단백질·포화지방·나트륨) · 원물 · 무게감 · 알레르기
// 수량 선택은 없음 (조합 단위라 장바구니에서 바꿈)
// 남은 것(도전): 맨 아래 「최근 본 맛」 RecentFlavors.tsx · #태그 · [♡ 찜]

import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFlavorCatalog } from "@/lib/flavor-catalog"; // 동현님 공통 함수 (#76)
import { getSizeAndContainerOptions } from "@/lib/order-catalog"; // 동현님 공통 함수 (#76)

export const dynamic = "force-dynamic";

// DB 무게감 값(영어) → 화면 글자(한글)
const WEIGHT_LABEL: Record<string, string> = {
  light: "가벼움",
  medium: "보통",
  heavy: "무거움",
};

// 주의: Next.js 16 에서는 params 가 Promise 라서 꼭 await 해서 꺼내야 함
export default async function FlavorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // 1. 주소에서 맛 번호 꺼내기 (주소 값은 글자라서 숫자로 바꾸기)
  const { id } = await params;
  const flavorId = Number(id);

  // 2. 맛 목록 가져오기 ("menu" = 숨김 빼고 전부, 품절 맛도 포함)
  const flavors = await getFlavorCatalog("menu");

  // 3. 주소 번호와 같은 맛 하나 찾기
  const flavor = flavors.find((f) => f.flavor_id === flavorId);

  // 4. 못 찾았으면 → 없는 번호거나 숨김 맛 → 404 페이지
  if (!flavor) notFound();

  // 5. 품절인지 알아 두기
  const isSoldOut = flavor.flavor_status === "sold_out";

  // 6. 시작 가격 = 제일 싼 사이즈 가격 (관리자가 사이즈 가격을 바꾸면 여기도 같이 바뀜)
  const { sizes } = await getSizeAndContainerOptions();
  const startPrice = Math.min(...sizes.map((s) => s.price));

  // 성분표 5줄 (map 으로 그리려고 배열로 모아 둠)
  const nutritionRows = [
    { label: "칼로리", value: `${flavor.calories}kcal` },
    { label: "당류", value: `${flavor.sugar_g}g` },
    { label: "단백질", value: `${flavor.protein_g}g` },
    { label: "포화지방", value: `${flavor.saturated_fat_g}g` },
    { label: "나트륨", value: `${flavor.sodium_mg}mg` },
  ];

  // 7. 화면 그리기
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      {/* 왼쪽 큰 사진 | 오른쪽 정보 */}
      <div className="flex flex-wrap items-start gap-12">
        {/* [7-1] 사진 */}
        <div
          className={`flex flex-1 basis-80 justify-center rounded-2xl bg-pink-50 p-8 ${
            isSoldOut ? "opacity-50" : ""
          }`}
        >
          <Image
            src={flavor.image_url}
            alt={`${flavor.flavor_name} 이미지`}
            width={360}
            height={360}
            priority
          />
        </div>

        <div className="flex min-w-0 flex-[2] basis-96 flex-col gap-6">
          {/* [7-2] 맛 이름 + 판매 상태 배지 */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold text-pink-600">
                {flavor.flavor_name}
              </h1>
              {isSoldOut ? (
                <span className="rounded-full bg-gray-700 px-3 py-1 text-sm font-bold text-white">
                  품절
                </span>
              ) : (
                <span className="rounded-full border border-gray-500 px-3 py-1 text-sm font-bold">
                  판매중
                </span>
              )}
            </div>
            <p className="text-sm text-gray-400">{flavor.name_en}</p>
          </div>

          {/* [7-3] 설명 */}
          <p className="max-w-xl leading-relaxed text-gray-700">
            {flavor.description}
          </p>

          {/* [7-4] 가격 상자 + 주문 버튼 (품절이면 회색으로 막기) */}
          <div className="flex max-w-xl flex-col gap-3 rounded-2xl border border-gray-300 p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-gray-500">
                가격 (사이즈가 정함 · 싱글레귤러부터)
              </span>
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

          {/* [7-5] 성분표 (115g 기준) */}
          <div className="flex max-w-md flex-col gap-3">
            <h2 className="text-xl font-bold">성분표 (115g 기준)</h2>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {nutritionRows.map((row) => (
                <div key={row.label} className="contents">
                  <dt className="text-gray-500">{row.label}</dt>
                  <dd className="text-right">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <hr className="border-gray-200" />

          {/* [7-6] 원물 · [7-7] 무게감 · [7-8] 알레르기 */}
          <div className="flex flex-col gap-4 text-sm">
            <div>
              <p className="font-bold">원물</p>
              <p className="text-gray-700">{flavor.ingredients.join(", ")}</p>
            </div>
            <div>
              <p className="font-bold">무게감</p>
              <p className="text-gray-700">
                {WEIGHT_LABEL[flavor.weight] ?? flavor.weight}
              </p>
            </div>
            {flavor.allergens.length > 0 && (
              <div>
                <p className="font-bold">알레르기</p>
                <p className="inline-block rounded bg-red-100 px-2 text-gray-700">
                  {flavor.allergens.join(", ")}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* [7-9] 「최근 본 맛」(도전) → 다음에 RecentFlavors.tsx 를 완성하면 여기에 놓기
          import RecentFlavors from "./RecentFlavors";
          <RecentFlavors current={{ id: flavor.flavor_id, name: flavor.flavor_name, image: flavor.image_url }} /> */}
    </main>
  );
}
