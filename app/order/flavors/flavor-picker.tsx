// 맛 선택과 검색 결과를 바로 보여 줘야 해서 클라이언트 컴포넌트로 만든다
"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  calculateOrderTotals,
  makeOrderQuery,
  nutritionRows,
  type ContainerOption,
  type FlavorDetails,
  type SizeOption,
  type OrderSearchParams,
} from "@/features/order/order-options";
import {
  ALLERGENS,
  FLAVOR_CATEGORIES,
  type FlavorCategoryId,
} from "@/features/flavors/flavor-filters";
import {
  filterOrderFlavors,
  matchesBadgeRule,
  type FlavorBadgeRules,
} from "@/features/order/order-flavor-filters";
import FlavorDetailsDialog from "./flavor-details-dialog";

const filterBox =
  "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 text-sm font-medium hover:border-pink-300 has-checked:border-primary has-checked:bg-pink-50";

// size랑 container는 ① 단계에서 고른 값  flavorOptions는 DB에서 읽은 판매 중인 맛과 품절 맛
// initialFlavorIds는 전체 메뉴나 추천 메뉴에서 가져온 맛 또는 이전 화면에서 골라 둔 맛의 ID다
type FlavorPickerProps = {
  size: SizeOption;
  container: ContainerOption | null;
  flavorOptions: FlavorDetails[];
  initialFlavorIds: number[];
  memberAllergens: string[];
  badgeRules: FlavorBadgeRules;
  sugarGoalG: number;
  draft: Pick<OrderSearchParams, "editKey" | "toppingId">;
};

// 같은 폴더의 page.tsx에서 맛 목록이랑 이전에 고른 맛을 받아 온다
// 맛 카드를 누르면 한 칸을 채우고 ⓘ를 누르면 flavor-details-dialog.tsx가 열린다
export default function FlavorPicker({
  size,
  container,
  flavorOptions,
  initialFlavorIds,
  memberAllergens,
  badgeRules,
  sugarGoalG,
  draft,
}: FlavorPickerProps) {
  // 다음 버튼을 누르면 토핑 화면으로 보내 주려고 router를 꺼내 둔다
  const router = useRouter();
  // 고른 맛 ID를 고른 순서대로 담아 두는 배열  첫 칸이 0번
  const [flavorIds, setFlavorIds] = useState(initialFlavorIds);

  // 팝업을 여닫아도 고른 맛은 남겨 두려고 두 값을 따로 기억한다
  const [detailFlavor, setDetailFlavor] = useState<FlavorDetails | null>(null);
  // 고른 맛 개수가 사이즈의 맛 칸 수와 같으면 꽉 찬 것
  const isFull = flavorIds.length === size.flavorCount;

  const [keyword, setKeyword] = useState("");
  const [excludeMemberAllergens, setExcludeMemberAllergens] = useState(false);
  const [hideSoldOut, setHideSoldOut] = useState(false);
  const [excluded, setExcluded] = useState<string[]>([]);

  // 마이페이지에 저장한 성분과 이번에 직접 체크한 성분을 같이 뺀다
  // 여기서 체크를 바꿔도 마이페이지에 저장한 값은 그대로 둔다
  const excludedAllergens = excludeMemberAllergens ? [...memberAllergens, ...excluded] : excluded;
  const [categoryId, setCategoryId] = useState<FlavorCategoryId>("all");
  const [lowSugarOnly, setLowSugarOnly] = useState(false);
  const [highProteinOnly, setHighProteinOnly] = useState(false);

  // 고른 맛은 그대로 두고 화면에 보이는 카드에만 필터를 적용한다
  const visibleFlavors = filterOrderFlavors(flavorOptions, {
    keyword,
    categoryId,
    excludedAllergens,
    hideSoldOut,
    badgeRules,
    lowSugarOnly: Boolean(badgeRules.lowSugar) && lowSugarOnly,
    highProteinOnly: Boolean(badgeRules.highProtein) && highProteinOnly,
  });

  // 맛 카드를 눌렀을 때 실행된다
  // 이전 배열을 직접 고치지 않고 새 배열을 만들어서 바꿔야 화면이 다시 그려진다
  function handleSelectFlavor(flavorId: number) {
    setFlavorIds((previousIds) => {
      // 칸이 이미 꽉 찼으면 아무것도 바꾸지 않는다
      if (previousIds.length >= size.flavorCount) {
        return previousIds;
      }

      // 바닐라를 두 번 눌렀으면 같은 ID를 두 칸에 넣는다
      return [...previousIds, flavorId];
    });
  }

  // 내 주문 칸에서 맛 이름을 눌렀을 때 실행된다
  // 누른 칸 하나만 빼고 뒤에 있던 맛은 한 칸씩 앞으로 당겨진다
  // 같은 맛을 두 칸에 골랐어도 ID가 아니라 칸 순서로 지워서 누른 칸 하나만 빠진다
  function handleRemoveFlavor(slotIndex: number) {
    setFlavorIds((previousIds) =>
      previousIds.filter((_, index) => index !== slotIndex),
    );
  }

  function handleNext() {
    if (!isFull) {
      return;
    }

    // 맛 칸을 다 채우면 고른 ID를 주소에 넣어서 /order/toppings로 넘긴다
    const query = makeOrderQuery(
      size.id,
      container?.id ?? null,
      flavorIds,
      draft,
    );
    router.push(`/order/toppings?${query}`);
  }

  // 고른 맛 ID를 실제 맛 정보로 바꿔서 지금까지의 영양 합계를 계산한다
  // flatMap으로 찾은 맛만 남기고 못 찾은 ID는 빈 배열이 돼서 빠진다
  // 토핑은 다음 단계에서 고르니까 여기서는 빈 배열을 넘긴다
  // 영양 합계랑 같이 용기 추가금까지 포함한 가격을 가져온다
  const selectedFlavors = flavorIds.flatMap((flavorId) => {
    const flavor = flavorOptions.find((option) => option.id === flavorId);
    return flavor ? [flavor] : [];
  });
  const { nutrition, price } = calculateOrderTotals(
    { size, container, flavors: selectedFlavors },
    [],
  );

  // 맛 한 칸이 차지하는 중량  내 주문 칸에서 맛 이름 옆에 보여 준다
  // 예를 들어 파인트 336g에 3칸이면 한 칸은 112g
  const gramsPerSlot = Math.round(size.weightG / size.flavorCount);

  // 마이페이지에서 가져온 목표를 기준으로 막대 길이를 계산한다
  // 기준을 넘어도 막대가 칸 밖으로 나가지 않게 100%에서 멈추게 한다
  // 목표까지는 숫자와 막대를 파란색으로 보여 주고 목표를 넘으면 빨간색으로 바꾼다
  const sugarPercent = Math.min(
    (nutrition.sugar / sugarGoalG) * 100,
    100,
  );
  const isSugarOver = nutrition.sugar > sugarGoalG;

  // 맛 칸 수만큼 1부터 번호를 만든다  3칸이면 1 2 3
  const slotNumbers = Array.from(
    { length: size.flavorCount },
    (_, index) => index + 1,
  );

  return (
    <div className="mt-8 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,29%)]">
      <section className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">맛 고르기</h2>
            {/* 같은 맛을 여러 번 담아도 채운 칸 수만큼 숫자가 올라간다 */}
            <p className="mt-1 text-sm text-zinc-600">
              {size.name} 기준 {size.flavorCount}가지 맛을 골라 주세요 ({flavorIds.length}/{size.flavorCount})
            </p>
          </div>
          <label className="flex h-11 w-full items-center gap-2 rounded-xl border border-gray-200 px-3 text-sm focus-within:border-primary sm:w-56">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-zinc-500">
              <circle cx="10" cy="10" r="8" />
              <path d="m16 16 6 6" />
            </svg>
            <input
              type="search"
              aria-label="맛 이름이나 재료로 검색"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="맛 이름 · 재료(아몬드)"
              className="min-w-0 flex-1 outline-none"
            />
          </label>
        </div>

        {/* 전체 메뉴에서 쓰는 분류를 가져와서 지금 고른 분류 아래에만 선을 긋는다 */}
        <div role="group" aria-label="맛 분류" className="mt-6 flex overflow-x-auto border-b border-gray-200">
          {FLAVOR_CATEGORIES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={categoryId === id}
              onClick={() => setCategoryId(id)}
              className={`shrink-0 border-b-[3px] px-3 py-3 text-sm lg:text-base ${
                categoryId === id ? "border-primary font-bold" : "border-transparent font-medium text-zinc-600 hover:text-primary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* 여러 개를 체크하면 고른 조건을 모두 만족하는 맛만 남긴다 */}
        <div className="mt-4 flex flex-wrap items-center gap-2 [&_input]:size-4 [&_input]:accent-primary">
          <label className={filterBox}>
            <input type="checkbox" checked={Boolean(badgeRules.lowSugar) && lowSugarOnly}
              disabled={!badgeRules.lowSugar} onChange={(event) => setLowSugarOnly(event.target.checked)} />
            저당만
          </label>
          <label className={filterBox}>
            <input type="checkbox" checked={Boolean(badgeRules.highProtein) && highProteinOnly}
              disabled={!badgeRules.highProtein} onChange={(event) => setHighProteinOnly(event.target.checked)} />
            고단백만
          </label>
          <label className={filterBox}>
            <input type="checkbox" checked={hideSoldOut} onChange={(event) => setHideSoldOut(event.target.checked)} />
            품절 빼기
          </label>
          <details className="relative">
            <summary className={`${filterBox} list-none [&::-webkit-details-marker]:hidden ${excludedAllergens.length ? "border-primary bg-pink-50" : ""}`}>
              알레르기 빼기
              {excludedAllergens.length > 0 && <span>({new Set(excludedAllergens).size})</span>}
              <span aria-hidden="true">⌄</span>
            </summary>
            <div className="absolute left-0 z-20 mt-2 w-max max-w-56 space-y-3 rounded-xl border border-gray-200 bg-white p-4 text-sm shadow-lg sm:left-auto sm:right-0">
              {memberAllergens.length > 0 ? (
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={excludeMemberAllergens}
                    onChange={(event) => setExcludeMemberAllergens(event.target.checked)} />
                  내 알레르기 제외 ({memberAllergens.join(", ")})
                </label>
              ) : (
                <Link href="/mypage" className="block underline">마이페이지에서 성분 설정하기</Link>
              )}
              <div className="grid grid-cols-2 gap-3">
                {ALLERGENS.map((name) => (
                  <label key={name} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={excludedAllergens.includes(name)}
                      disabled={excludeMemberAllergens && memberAllergens.includes(name)}
                      onChange={(event) => setExcluded(event.target.checked
                        ? [...excluded, name]
                        : excluded.filter((item) => item !== name))}
                    />
                    {name}
                  </label>
                ))}
              </div>
            </div>
          </details>
          {/* 검색어나 필터를 바꿀 때마다 실제로 보이는 카드 수를 센다 */}
          <p aria-live="polite" className="ml-auto text-sm">총 <strong>{visibleFlavors.length}개</strong></p>
        </div>

        {visibleFlavors.length === 0 && (
          <p className="mt-6 rounded-lg border border-dashed p-6 text-center text-zinc-500">
            조건에 맞는 맛이 없어요
          </p>
        )}

        <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* 전체 메뉴처럼 사진과 맛 이름을 보여 주고 품절 카드는 흐리게 둔다 */}
          {visibleFlavors.map((flavor) => (
            <li
              key={flavor.id}
              className={`group relative flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white text-zinc-900 shadow-sm transition ${
                flavor.isSoldOut
                  ? "bg-gray-100 opacity-50"
                  : isFull
                    ? ""
                    : "hover:-translate-y-1 hover:border-pink-300 hover:shadow-lg"
              }`}
            >
              {/* 사진이나 카드 내용을 누르면 맛을 고르고 상세 버튼은 따로 둔다 */}
              <button
                type="button"
                onClick={() => handleSelectFlavor(flavor.id)}
                disabled={isFull || flavor.isSoldOut}
                className="flex h-full w-full flex-1 flex-col rounded-2xl p-4 text-left enabled:cursor-pointer"
              >
                <span className="grid size-[120px] max-w-full place-items-center self-center">
                  {flavor.imageUrl && (
                    <Image
                      src={flavor.imageUrl}
                      alt=""
                      width={120}
                      height={120}
                      className="h-auto max-w-full object-contain transition duration-300 group-hover:scale-110"
                    />
                  )}
                </span>
                <span className="flex w-full flex-wrap items-center gap-2 bg-amber-50">
                  <span className="text-lg font-bold text-pink-600">
                    {flavor.name}
                  </span>
                  {flavor.isSoldOut && (
                    <span className="rounded-full bg-gray-700 px-2 py-1 text-xs text-white">
                      품절
                    </span>
                  )}
                </span>
                {flavor.nameEn && (
                  <span className="text-sm text-gray-500">{flavor.nameEn}</span>
                )}
                <span className="mb-4">{flavor.nutrition.calories} kcal</span>

                {/* 배지는 주문 화면이 DB에서 읽은 기준으로 판별한다 */}
                <span className="flex flex-wrap gap-1">
                  {matchesBadgeRule(badgeRules.lowSugar, flavor.nutrition) && (
                    <span className="rounded-full bg-amber-100 px-2 text-xs text-amber-950">
                      저당
                    </span>
                  )}
                  {matchesBadgeRule(
                    badgeRules.highProtein,
                    flavor.nutrition,
                  ) && (
                    <span className="rounded-full bg-cyan-100 px-2 text-xs text-cyan-950">
                      고단백
                    </span>
                  )}
                </span>

                <span className="mt-auto flex w-full flex-col text-sm">
                  {flavor.ingredients.length > 0 && (
                    <span>재료: {flavor.ingredients.join(", ")}</span>
                  )}
                  {flavor.allergens.length > 0 && (
                    <span className="mt-0.5 bg-red-100">
                      알레르기: {flavor.allergens.join(", ")}
                    </span>
                  )}
                </span>
              </button>

              {/* 품절이거나 맛 칸이 꽉 차도 상세 버튼은 열 수 있다 */}
              <button
                type="button"
                aria-label={`${flavor.name} 상세 정보`}
                aria-haspopup="dialog"
                onClick={() => setDetailFlavor(flavor)}
                className="absolute right-2 top-2 grid size-8 cursor-pointer place-items-center rounded-md border bg-white text-base hover:bg-zinc-100"
              >
                ⓘ
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* 오른쪽 내 주문 칸  고른 맛과 영양 합계와 저당 게이지를 보여 준다 */}
      <aside className="flex h-fit flex-col rounded-xl border p-3 md:sticky md:top-32 md:max-h-[calc(100dvh-9rem)] md:self-start">
        <div className="flex shrink-0 items-center justify-between gap-2">
          <h2 className="text-lg font-bold">내 주문</h2>
          {/* 맛을 하나라도 골랐을 때만 다시 고르기 버튼을 보여 준다  누르면 고른 맛이 전부 비워진다 */}
          {flavorIds.length > 0 && (
            <button
              type="button"
              onClick={() => setFlavorIds([])}
              className="text-sm text-zinc-500 underline"
            >
              맛 다시 고르기
            </button>
          )}
        </div>

        {/* 화면이 낮을 때는 가운데 내용만 스크롤하고 제목과 버튼은 남겨 둔다 */}
        <div
          role="region"
          aria-label="주문 상세 요약"
          tabIndex={0}
          className="min-h-0 md:overflow-y-auto md:overscroll-contain"
        >
          <div className="mt-2 flex items-center justify-between gap-2">
            <p className="font-semibold">
              {size.name}
              {container && (
                <span className="ml-1 text-sm font-normal text-zinc-500">
                  · {container.name}
                </span>
              )}
            </p>
            {/* aria-live는 고른 칸 수가 바뀔 때 화면 낭독기가 읽어 준다 */}
            <p className="text-zinc-600" aria-live="polite">
              {flavorIds.length}/{size.flavorCount}
            </p>
          </div>

          <ol aria-label="맛 선택 칸" className="mt-2 space-y-1.5">
            {slotNumbers.map((slotNumber) => {
              // 첫 번째 칸은 배열의 0번이라 칸 번호에서 1을 뺀다
              const flavorId = flavorIds[slotNumber - 1];
              const flavor = flavorOptions.find(
                (option) => option.id === flavorId,
              );

              // 고른 칸은 회색 박스에 맛 이름과 중량을 보여 주고 안 고른 칸은 점선 박스에 빈 칸이라고 보여 준다
              return flavor ? (
                <li key={slotNumber}>
                  {/* 칸 전체가 버튼이라 맛 이름을 누르면 그 칸이 지워진다 */}
                  {/* 마우스를 올리면 중량 자리에 지우기 표시가 나와서 누르면 지워진다는 걸 알 수 있다 */}
                  <button
                    type="button"
                    onClick={() => handleRemoveFlavor(slotNumber - 1)}
                    aria-label={`${slotNumber}번째 칸 ${flavor.name} 지우기`}
                    className="group flex w-full items-center justify-between gap-2 rounded-lg border bg-zinc-50 px-2.5 py-1.5 text-left text-sm hover:border-red-300 hover:bg-red-50"
                  >
                    <span>{flavor.name}</span>
                    <span className="text-zinc-500 group-hover:hidden">
                      {gramsPerSlot}g
                    </span>
                    <span
                      aria-hidden="true"
                      className="hidden text-sm text-red-500 group-hover:inline"
                    >
                      지우기 ✕
                    </span>
                  </button>
                </li>
              ) : (
                <li
                  key={slotNumber}
                  className="rounded-lg border border-dashed px-2.5 py-1.5 text-center text-sm text-zinc-400"
                >
                  빈 칸
                </li>
              );
            })}
          </ol>

          {/* 합계 영역  nutritionRows 순서대로 다섯 줄을 그린다 */}
          <div className="mt-3 border-t pt-2">
            <h3 className="font-semibold">합계</h3>
            <dl className="mt-1.5 space-y-0.5 text-sm">
              {nutritionRows.map(({ key, label, unit, digits }) => (
                <div key={key} className="flex justify-between">
                  <dt className="text-zinc-600">{label}</dt>
                  <dd>
                    {nutrition[key].toFixed(digits)}
                    {unit}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-2">
              <div className="flex justify-between text-sm">
                <span>저당 게이지 (당류)</span>
                <span className={isSugarOver ? "text-red-600" : "text-blue-600"}>
                  {nutrition.sugar.toFixed(1)}g / {sugarGoalG}g
                </span>
              </div>
              <div
                // role이 meter라서 화면 낭독기가 게이지로 읽어 준다  aria-value 값은 0부터 기준값까지
                role="meter"
                aria-label="저당 게이지"
                aria-valuemin={0}
                aria-valuemax={sugarGoalG}
                aria-valuenow={Math.min(Number(nutrition.sugar.toFixed(1)), sugarGoalG)}
                aria-valuetext={`당류 ${nutrition.sugar.toFixed(1)}g / 목표 ${sugarGoalG}g${isSugarOver ? " 목표 초과" : ""}`}
                className="mt-1 h-2 overflow-hidden rounded-full border bg-zinc-100"
              >
                <div
                  className={`h-full rounded-full ${isSugarOver ? "bg-red-600" : "bg-blue-600"}`}
                  style={{ width: `${sugarPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* 사이즈 기본가와 용기 추가금은 나눠서 보여 주고 아래에 합계를 적는다 */}
          <dl className="mt-2 space-y-1 rounded-md border p-2 text-sm">
            <div className="flex justify-between gap-2">
              <dt>
                {size.name}
                {container && ` · ${container.name}`}
              </dt>
              <dd className="shrink-0">{size.price.toLocaleString("ko-KR")}원</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>용기 추가 금액</dt>
              <dd className="shrink-0">
                {container && container.extraPrice > 0
                  ? `+${container.extraPrice.toLocaleString("ko-KR")}원`
                  : "0원"}
              </dd>
            </div>
            <div className="flex justify-between gap-2 border-t pt-2 font-bold">
              <dt>지금 금액</dt>
              <dd>{price.toLocaleString("ko-KR")}원</dd>
            </div>
          </dl>
        </div>

        <div className="mt-2 shrink-0">
          {/* 뒤로 갈 때 고른 사이즈와 용기와 맛을 주소에 담아 둔다 */}
          <Link
            href={`/order?${makeOrderQuery(size.id, container?.id ?? null, flavorIds, draft)}`}
            className="block w-full rounded-lg border py-2 text-center text-sm font-semibold"
          >
            뒤로가기
          </Link>
          <button
            type="button"
            // 맛 칸을 다 채워야 다음 버튼이 눌린다
            onClick={handleNext}
            disabled={!isFull}
            className="mt-1.5 w-full rounded-lg bg-zinc-900 py-2 font-semibold text-white disabled:opacity-40"
          >
            다음: 토핑
          </button>
        </div>
      </aside>

      {/* 팝업을 닫을 때는 보고 있던 맛만 비운다 */}
      {detailFlavor && (
        <FlavorDetailsDialog
          flavor={detailFlavor}
          onClose={() => setDetailFlavor(null)}
        />
      )}
    </div>
  );
}
