"use client";
// 맨 위 "use client" 는 지우지 말기! useState 를 쓰려면 꼭 있어야 함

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
import Image from "next/image"; // 큰 원본 사진을 화면 크기에 맞게 줄여서 보내 줌

const PAGE_SIZE = 9; // 한 페이지에 보여 줄 맛 개수 (와이어프레임 3번: 한 줄 3개 × 3줄)

type FlavorListProps = {
  flavors: Flavor[];
  keyword: string; // 헤더 검색창 검색어 (page.tsx 가 주소의 ?q= 에서 꺼내 줌)
};

// 정렬: 고른 기준대로 순서 바꾸기 (원본은 그대로 두고 복사본을 정렬)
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
  // 검색어는 state 가 아니라 props 로 받음 (헤더 검색창 → 주소 ?q= → page.tsx → 여기)
  const [allergen, setAllergen] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("latest");
  const [page, setPage] = useState(1);
  const [categoryId, setCategoryId] = useState<FlavorCategoryId>("all");
  const [onlyLowSugar, setOnlyLowSugar] = useState(false);
  const [onlyHighProtein, setOnlyHighProtein] = useState(false);

  // 공통 필터(동현님 #76)에 DB 칸 이름을 맞춰서 넘김 → 검색어 · 분류 · 알레르기 · 저당 · 고단백 한 번에 거르기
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
  const sorted = sortFlavors(filtered, sortKey);

  // 페이지 나누기: 지금 페이지에 보여 줄 9개만 자르기
  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const start = (page - 1) * PAGE_SIZE;
  const end = page * PAGE_SIZE;
  const pageFlavors = sorted.slice(start, end);

  // 필터 · 정렬을 바꿀 때마다 setPage(1) → 3페이지 보다가 바꿔도 빈 화면이 안 나옴
  return (
    <div>
      {/* 분류 탭 */}
      <div
        role="group"
        aria-label="맛 분류"
        className="mb-3 flex flex-wrap gap-2"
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

      {/* [알레르기 체크] 와이어프레임은 체크박스 여러 개 (우유 없음)
          지금 공통 필터는 알레르기를 하나만 받음 → 바꾸기 전에 동현님과 먼저 상의! */}
      <select
        aria-label="제외할 알레르기"
        value={allergen}
        onChange={(e) => {
          setAllergen(e.target.value);
          setPage(1);
        }}
      >
        <option value="">제외 안 함</option>
        {/* 우유는 모든 맛에 들어 있어서 빼면 0개 → 목록에서 뺌 (공통 ALLERGENS 는 주문하기도 써서 그대로 둠) */}
        {ALLERGENS.filter((a) => a !== "우유").map((base) => (
          <option key={base} value={base}>
            {base}
          </option>
        ))}
      </select>

      {/* [정렬 5] 와이어프레임 3번 모양으로 필터 줄 꾸미기 (마지막에)
          한 줄에 왼쪽 = 저당 · 고단백 체크박스 · 알레르기 / 오른쪽 = 「정렬」 글자 + select
          바깥 <div className="flex flex-wrap items-center justify-between gap-3"> 로 두 덩어리를 감싸기 */}
      <select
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

      <div className="my-3 flex flex-wrap gap-3">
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
      </div>

      {/* [검색 1] 결과 개수 줄 (와이어프레임 3번 "'초코' 검색 결과 12개")
          검색어가 있을 때만 → {keyword.trim() !== "" && <p>...</p>}
          개수는 sorted.length (pageFlavors.length 는 최대 9개라 틀림) */}

      {/* [검색 2] 결과 없음 화면 (와이어프레임 22번)
          ① 큰 글씨: '{keyword}' 맛을 찾지 못했어요
          ② 작은 글씨: 맛 이름이나 원물로 다시 검색해 보세요
          ③ [필터 초기화] 버튼: 알레르기 · 분류 · 저당 · 고단백 state 를 처음 값으로 + setPage(1)
          확인: /flavors?q=ㅋㅋㅋ */}
      {sorted.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16">
          <Link href="/flavors" className="rounded-md border px-4 py-2">
            검색어 지우기
          </Link>
        </div>
      ) : (
        <ul className="grid grid-cols-3 gap-5">
          {pageFlavors.map((fla) => (
            // [상세 링크 1] 카드를 누르면 맛 상세(/flavors/맛번호)로 가게
            //    <li> 안쪽 내용 전체를 <Link href={`/flavors/${fla.flavor_id}`} className="flex flex-col h-full"> ... </Link> 로 감싸기
            //    Link 는 이미 import 되어 있음
            //    품절이어도 상세는 볼 수 있음 (와이어프레임 3번 규칙) → 링크는 막지 않기
            // 품절이면 카드 흐리게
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

                {/* 저당 · 고단백 배지 (기준 숫자는 공통 필터의 SUGAR_MAX · PROTEIN_MIN) */}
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

                {/* 재료 · 알레르기 (mt-auto: 카드 맨 아래에 붙이기) */}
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

      {/* 페이지 버튼: [이전] 1 2 3 [다음] (와이어프레임 3번) */}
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
