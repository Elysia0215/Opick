"use client"; // useState 를 쓰려면 꼭 필요

import {
  ALLERGENS,
  FLAVOR_CATEGORIES,
  PROTEIN_MIN,
  SUGAR_MAX,
  filterFlavors,
  type FlavorCategoryId,
} from "@/features/flavors/flavor-filters";
import type { Flavor, SortKey } from "@/types/flavor";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

// 필터 상자 모양 (체크하면 분홍 테두리)
const FILTER_BOX =
  "inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-gray-200 bg-white px-4 py-3 font-medium text-gray-800 transition hover:border-pink-300 has-checked:border-pink-400 has-checked:bg-pink-50";

const PAGE_SIZE = 9; // 한 페이지 9개 (3개 × 3줄)

type FlavorListProps = {
  flavors: Flavor[];
  keyword: string; // 헤더 검색어
};

// 정렬 (복사본을 정렬)
const sortFlavors = (flavors: Flavor[], sortKey: SortKey): Flavor[] => {
  const copiedFlavor = [...flavors];
  switch (sortKey) {
    case "latest":
      return copiedFlavor.sort((a, b) => b.release_order - a.release_order);
    case "name":
      return copiedFlavor.sort((a, b) =>
        a.flavor_name.localeCompare(b.flavor_name),
      );
    case "calories-asc":
      return copiedFlavor.sort((a, b) => a.calories - b.calories);
    case "calories-desc":
      return copiedFlavor.sort((a, b) => b.calories - a.calories);
    case "sugar-asc":
      return copiedFlavor.sort((a, b) => a.sugar_g - b.sugar_g);
  }
  return copiedFlavor;
};

export default function FlavorList({ flavors, keyword }: FlavorListProps) {
  const [excludedAllergens, setExcludedAllergens] = useState<string[]>([]); // 뺄 알레르기 여러 개
  const [sortKey, setSortKey] = useState<SortKey>("latest");
  const [page, setPage] = useState(1);
  const [categoryId, setCategoryId] = useState<FlavorCategoryId>("all");
  const [onlyLowSugar, setOnlyLowSugar] = useState(false);
  const [onlyHighProtein, setOnlyHighProtein] = useState(false);
  const [hideSoldOut, sethideSoldOut] = useState(false);
  // 필터 전부 처음 값으로 (결과 없음 화면의 [필터 초기화])
  const resetFilters = () => {
    setExcludedAllergens([]);
    setCategoryId("all");
    setOnlyLowSugar(false);
    setOnlyHighProtein(false);
    sethideSoldOut(false);
    setPage(1);
  };

  // 1. 거르기 (검색어 · 분류 · 알레르기 · 저당 · 고단백)
  const filtered = filterFlavors(
    flavors,
    {
      keyword,
      categoryId,
      excludedAllergen: "", // 여러 개 빼기는 아래 visible 에서 (공통 필터는 하나만 받음)
      lowSugarOnly: onlyLowSugar,
      highProteinOnly: onlyHighProtein,
    },
    (flavor) => ({
      name: flavor.flavor_name,
      category: flavor.category,
      ingredients: flavor.ingredients,
      allergens: flavor.allergens,
      sugar: flavor.sugar_g,
      protein: flavor.protein_g,
    }),
  );
  // 품절 빼기 · 고른 알레르기가 하나라도 들어 있으면 빼기
  const visible = filtered.filter(
    (f) =>
      !(hideSoldOut && f.flavor_status === "sold_out") &&
      !f.allergens.some((a) => excludedAllergens.includes(a)),
  );
  // 2. 정렬
  const sorted = sortFlavors(visible, sortKey);

  // 3. 지금 페이지 9개만 자르기
  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const start = (page - 1) * PAGE_SIZE;
  const end = page * PAGE_SIZE;
  const pageFlavors = sorted.slice(start, end);

  // 4. 화면 (필터를 바꾸면 setPage(1) 로 1페이지로)
  return (
    <div>
      {/* 분류 탭 */}
      <div
        role="group"
        aria-label="맛 분류"
        className="mb-3 ml-2 flex flex-wrap gap-2"
      >
        {FLAVOR_CATEGORIES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={categoryId === id}
            onClick={() => {
              setCategoryId(id);
              setPage(1);
            }}
            className={`rounded-full border px-3 py-1.5 text-sm ${categoryId === id ? "bg-zinc-700 text-white" : ""}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 필터: 저당만 · 고단백만 · 품절 빼기 · 알레르기 빼기 (둥근 상자) */}
      <div className="mt-4 flex flex-wrap gap-3">
        <label className={FILTER_BOX}>
          <input
            type="checkbox"
            className="h-4 w-4 accent-pink-500"
            checked={onlyLowSugar}
            onChange={(event) => {
              setOnlyLowSugar(event.target.checked);
              setPage(1);
            }}
          />
          저당만
        </label>
        <label className={FILTER_BOX}>
          <input
            type="checkbox"
            className="h-4 w-4 accent-pink-500"
            checked={onlyHighProtein}
            onChange={(event) => {
              setOnlyHighProtein(event.target.checked);
              setPage(1);
            }}
          />
          고단백만
        </label>
        <label className={FILTER_BOX}>
          <input
            type="checkbox"
            className="h-4 w-4 accent-pink-500"
            checked={hideSoldOut}
            onChange={(event) => {
              sethideSoldOut(event.target.checked);
              setPage(1);
            }}
          />
          품절 빼기
        </label>
        {/* 알레르기 빼기: 누르면 체크박스 상자가 열림 (details · summary) */}
        <details className="relative">
          <summary
            className={`${FILTER_BOX} list-none ${excludedAllergens.length > 0 ? "border-pink-400 bg-pink-50" : ""}`}
          >
            알레르기 빼기
            {excludedAllergens.length > 0 && (
              <span className="font-bold text-pink-600">
                {excludedAllergens.length}
              </span>
            )}
            <span aria-hidden="true">⌄</span>
          </summary>
          <div className="absolute z-10 mt-2 w-72 rounded-2xl border border-gray-200 bg-white p-4 shadow-lg">
            <p className="mb-3 font-bold">제외할 알레르기 선택</p>
            <div className="grid grid-cols-2 gap-2">
              {/* 우유는 모든 맛에 있어서 뺌 */}
              {ALLERGENS.filter((a) => a !== "우유").map((base) => (
                <label key={base} className={FILTER_BOX}>
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-pink-500"
                    checked={excludedAllergens.includes(base)}
                    onChange={(event) => {
                      setExcludedAllergens((prev) =>
                        event.target.checked
                          ? [...prev, base]
                          : prev.filter((x) => x !== base),
                      );
                      setPage(1);
                    }}
                  />
                  {base}
                </label>
              ))}
            </div>
          </div>
        </details>
      </div>

      {/* 총 개수 (왼쪽) · 정렬 (오른쪽) */}
      <div className="my-5 flex items-center justify-between">
        <p className="text-sm text-gray-700">
          {keyword.trim() !== "" && `'${keyword.trim()}' 검색 결과 `}총{" "}
          <span className="font-bold text-pink-600">{sorted.length}개</span>
        </p>
        <label className="inline-flex items-center gap-2 text-sm text-gray-600">
          정렬
          <select
            className="rounded-lg border border-gray-200 px-2 py-1"
            aria-label="정렬"
            value={sortKey}
            onChange={(s) => {
              setSortKey(s.target.value as SortKey);
              setPage(1);
            }}
          >
            <option value="latest">최신순</option>
            <option value="name">이름순</option>
            <option value="calories-asc">칼로리 낮은 순</option>
            <option value="calories-desc">칼로리 높은 순</option>
            <option value="sugar-asc">당류 낮은 순</option>
          </select>
        </label>
      </div>

      {/* 결과 없음: 안내 글 2줄 · [필터 초기화] · (검색어 있으면) [검색어 지우기] */}
      {sorted.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-lg font-bold">조건에 맞는 맛이 없어요</p>
          <p className="text-sm text-gray-500">
            필터를 줄이거나 다른 검색어로 찾아보세요
          </p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg bg-pink-500 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-600"
            >
              필터 초기화
            </button>
            {keyword.trim() !== "" && (
              <Link
                href="/flavors"
                prefetch={false}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold hover:bg-gray-50"
              >
                검색어 지우기
              </Link>
            )}
          </div>
        </div>
      ) : (
        <ul className="grid grid-cols-3 gap-5">
          {pageFlavors.map((fla) => (
            // 카드 전체가 상세 링크 · 품절이면 흐리게
            <li key={fla.flavor_id}>
              <Link
                href={`/flavors/${fla.flavor_id}`}
                className={`group flex h-full flex-col rounded-3xl border border-gray-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg ${
                  fla.flavor_status === "sold_out" ? "opacity-50" : ""
                }`}
              >
                {/* 사진 (회색 상자 가운데) */}
                <div className="flex h-48 items-center justify-center rounded-2xl bg-gray-100">
                  <Image
                    className="transition duration-300 group-hover:scale-110"
                    src={fla.image_url}
                    alt={`${fla.flavor_name} 이미지`}
                    width={140}
                    height={140}
                  />
                </div>

                {/* 맛 이름 + 품절이면 [품절] 배지 */}
                <div className="mt-5 flex items-center gap-2">
                  <p className="text-lg font-bold text-gray-900">
                    {fla.flavor_name}
                  </p>
                  {fla.flavor_status === "sold_out" && (
                    <span className="rounded-full bg-gray-700 px-2 py-0.5 text-xs text-white">
                      품절
                    </span>
                  )}
                </div>
                <p className="text-sm uppercase text-gray-500">{fla.name_en}</p>

                {/* 칼로리 + 저당 · 고단백 배지 */}
                <div className="mb-6 mt-3 flex items-center gap-2">
                  <p className="font-bold text-gray-900">{fla.calories} kcal</p>
                  {fla.sugar_g <= SUGAR_MAX && (
                    <span className="rounded-full bg-amber-100 px-2 text-xs">
                      저당
                    </span>
                  )}
                  {fla.protein_g >= PROTEIN_MIN && (
                    <span className="rounded-full bg-cyan-100 px-2 text-xs">
                      고단백
                    </span>
                  )}
                </div>

                {/* 알레르기 (카드 맨 아래 · 위에 선) */}
                <p className="mt-auto flex items-center gap-2 border-t border-gray-200 pt-4 text-sm text-gray-600">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    className="h-5 w-5 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <circle cx="10" cy="10" r="8" />
                    <path d="M10 6v5M10 14h.01" strokeLinecap="round" />
                  </svg>
                  알레르기:{" "}
                  {fla.allergens.length > 0 ? fla.allergens.join(", ") : "없음"}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {/* 페이지 버튼 [이전] 1 2 3 [다음] */}
      {sorted.length > 0 && (
        <div className="flex justify-center gap-2 mt-8">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className="admin-btn admin-btn-small"
          >
            이전
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              onClick={() => setPage(num)}
              className={`admin-btn admin-btn-small ${num === page ? "border-primary bg-primary text-white hover:bg-primary" : ""}`}
            >
              {num}
            </button>
          ))}
          <button
            onClick={() => setPage(page + 1)}
            disabled={page === totalPages}
            className="admin-btn admin-btn-small"
          >
            다음
          </button>
        </div>
      )}
    </div>
  );
}
