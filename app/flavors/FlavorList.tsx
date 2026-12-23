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
  const [allergen, setAllergen] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("latest");
  const [page, setPage] = useState(1);
  const [categoryId, setCategoryId] = useState<FlavorCategoryId>("all");
  const [onlyLowSugar, setOnlyLowSugar] = useState(false);
  const [onlyHighProtein, setOnlyHighProtein] = useState(false);
  const [hideSoldOut, sethideSoldOut] = useState(false);

  // 1. 거르기 (검색어 · 분류 · 알레르기 · 저당 · 고단백)
  const filtered = filterFlavors(
    flavors,
    {
      keyword,
      categoryId,
      excludedAllergen: allergen,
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
  const visible = hideSoldOut
    ? filtered.filter((f) => f.flavor_status !== "sold_out")
    : filtered;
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

      {/* 알레르기 빼기 · 정렬 (한 줄) */}
      <div className="ml-2 flex flex-wrap items-center gap-4">
        <label className="inline-flex items-center gap-2 text-sm">
          제외
          <select
            className="rounded-lg border px-2 py-1"
            aria-label="제외할 알레르기"
            value={allergen}
            onChange={(e) => {
              setAllergen(e.target.value);
              setPage(1);
            }}
          >
            <option value="">제외 안 함</option>
            {/* 우유는 모든 맛에 있어서 뺌 */}
            {ALLERGENS.filter((a) => a !== "우유").map((base) => (
              <option key={base} value={base}>
                {base}
              </option>
            ))}
          </select>
        </label>

        <label className="inline-flex items-center gap-2 text-sm">
          정렬
          <select
            className="rounded-lg border px-2 py-1"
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

      {/* 저당 · 고단백 */}
      <div className="my-3 flex flex-wrap gap-3 ml-2">
        <span className="border rounded-2xl px-3 py-1">
          {keyword.trim() !== "" && `'${keyword.trim()}' 검색 결과 `}총{" "}
          <span className="font-bold text-pink-600">{sorted.length}개</span>
        </span>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={onlyLowSugar}
            onChange={(event) => {
              setOnlyLowSugar(event.target.checked);
              setPage(1);
            }}
          />
          저당만 보기
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={onlyHighProtein}
            onChange={(event) => {
              setOnlyHighProtein(event.target.checked);
              setPage(1);
            }}
          />
          고단백만 보기
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={hideSoldOut}
            onChange={(event) => {
              sethideSoldOut(event.target.checked);
              setPage(1);
            }}
          />
          품절 상품 빼기
        </label>
      </div>

      {/* 할 일: 검색 결과 개수 줄 ('초코' 검색 결과 12개) */}

      {/* 결과 없음 (할 일: 안내 글 2줄 · [필터 초기화]) | 맛 카드 */}
      {sorted.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16">
          <Link href="/flavors" className="rounded-md border px-4 py-2">
            검색어 지우기
          </Link>
        </div>
      ) : (
        <ul className="grid grid-cols-3 gap-5">
          {pageFlavors.map((fla) => (
            // 카드 전체가 상세 링크 · 품절이면 흐리게
            <li key={fla.flavor_id}>
              <Link
                href={`/flavors/${fla.flavor_id}`}
                className={`group flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:border-pink-300 ${
                  fla.flavor_status === "sold_out"
                    ? "opacity-50 bg-gray-100"
                    : ""
                }`}
              >
                <Image
                  className="self-center transition duration-300 group-hover:scale-120"
                  src={fla.image_url}
                  alt={`${fla.flavor_name} 이미지`}
                  width={120}
                  height={120}
                />
                {/* 맛 이름 + 품절이면 [품절] 배지 */}
                <div className="flex items-center gap-2 bg-amber-50">
                  <p className="text-lg font-bold text-pink-600">
                    {fla.flavor_name}
                  </p>
                  {fla.flavor_status === "sold_out" && (
                    <span className="rounded-full bg-gray-700 px-2 py-1 text-xs text-white">
                      품절
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-400">{fla.name_en}</p>
                <p className="mb-4">{fla.calories} kcal</p>

                {/* 저당 · 고단백 배지 */}
                <div className="flex gap-1">
                  {fla.sugar_g <= SUGAR_MAX && (
                    <span className=" rounded-full px-2 text-xs bg-amber-100">
                      저당
                    </span>
                  )}
                  {fla.protein_g >= PROTEIN_MIN && (
                    <span className=" rounded-full px-2 text-xs bg-cyan-100">
                      고단백
                    </span>
                  )}
                </div>

                {/* 재료 · 알레르기 (카드 맨 아래) */}
                <div className="flex flex-col mt-auto">
                  <p className="text-sm">
                    재료:
                    {fla.ingredients.map((item) => (
                      <span key={item}>{item} </span>
                    ))}
                  </p>
                  {fla.allergens.length > 0 && (
                    <p className="mt-0.5 text-sm bg-red-100">
                      알레르기: {fla.allergens.join(", ")}
                    </p>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {/* 페이지 버튼 [이전] 1 2 3 [다음] */}
      {sorted.length > 0 && (
        <div className="flex justify-center gap-3 mt-8">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className="border rounded-md border-gray-200 px-2 py-1 hover:bg-pink-300 disabled:opacity-40"
          >
            [이전]
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              onClick={() => setPage(num)}
              className={`border rounded-md border-gray-200 px-2 py-1 ${num === page ? "bg-gray-700 text-white" : "hover:bg-pink-300"}`}
            >
              {num}
            </button>
          ))}
          <button
            onClick={() => setPage(page + 1)}
            disabled={page === totalPages}
            className="border rounded-md border-gray-200 px-2 py-1 hover:bg-pink-300 disabled:opacity-40"
          >
            [다음]
          </button>
        </div>
      )}
    </div>
  );
}
