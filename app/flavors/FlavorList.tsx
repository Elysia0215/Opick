"use client";
// 맨 위 "use client" 는 지우지 말기! useState 를 쓰려면 꼭 있어야 함

import type { Flavor, SortKey } from "@/types/flavor";
import { useState } from "react";

const PAGE_SIZE = 8; // 한 페이지에 보여 줄 맛 개수

// 알레르기 필터 고를 때 쓸 목록 ("" 이면 전체 보기)
const ALLERGENS = ["우유", "대두", "계란", "밀", "쇠고기", "땅콩", "복숭아"];

type FlavorListProps = {
  flavors: Flavor[];
};

// ─────────────────────────────────────────────
// 검색: 맛 이름이나 원물(composition)에 검색어가 들어 있는 것만 남기기
// ─────────────────────────────────────────────
const searchFlavors = (flavors: Flavor[], keyword: string): Flavor[] => {
  const searchTrimmed = keyword.trim();

  if (searchTrimmed === "") {
    return flavors;
  }
  return flavors.filter(
    (cream) =>
      cream.flavor_name.includes(searchTrimmed) || // 이름에 검색어가 있거나
      cream.ingredients.some((base) => base.includes(searchTrimmed)), // 원물 중 하나라도 검색어에 있으면 남기기
  );

  //    원물 중 하나라도 들어 있으면 → 남기기
  //    둘 중 하나만 맞아도 되니까 || 로 묶기
  // 4. searchFlavors 완료!
};

// ─────────────────────────────────────────────
// 필터: 고른 알레르기 성분이 "없는" 맛만 남기기
// ─────────────────────────────────────────────
const filterByAllergen = (
  flavors: Flavor[],
  excludeAllergen: string,
): Flavor[] => {
  // 1. 아무것도 안 골랐으면("") → flavors 그대로 return
  if (excludeAllergen === "") {
    return flavors;
  }

  // 2. 골랐으면 → 그 성분이 allergens 에 없는 맛만 남기기
  return flavors.filter(
    (flavor) => !flavor.allergens.includes(excludeAllergen),
  );
  // 3. filterByAllergen 완료!
};

// ─────────────────────────────────────────────
// 정렬: 고른 기준대로 순서 바꾸기
// ─────────────────────────────────────────────
const sortFlavors = (flavors: Flavor[], sortKey: SortKey): Flavor[] => {
  // 1. 원본 배열을 복사해 두기
  const copiedFlavor = [...flavors];
  // 2. sortKey 에 따라 갈라지네 (힌트: switch 문 또는 if)
  //    "latest" 면 → product_seq 큰 순 (b - a)
  //    "name" 이면 → 이름 가나다순 (힌트: a.name.localeCompare(b.name))
  //    "calories-asc" 면 → 칼로리 낮은 순 (a - b)
  //    "calories-desc" 면 → 칼로리 높은 순 (b - a)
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
  }
  // 3. 정렬된 복사본 return
  return copiedFlavor;
  // 4. sortFlavors 완료!
};

export default function FlavorList({ flavors }: FlavorListProps) {
  // 1. 사용자가 바꾸는 값 4개를 state 로 만들어야지
  //    검색어(문자열), 제외할 알레르기(문자열), 정렬 기준(SortKey), 현재 페이지(숫자, 1부터)
  //    useState<SortKey>("latest") 모양. import { useState } from "react" 잊지 말기
  const [keyword, setKeyword] = useState<string>("");
  const [allergen, setAllergen] = useState<string>("");
  const [sortKey, setSortKey] = useState<SortKey>("latest");
  const [page, setPage] = useState<number>(1);

  // 2. 검색 → 필터 → 정렬 순서로 차례차례 걸러 낸 배열 만들기
  //    힌트: 위에서 만든 함수 3개를 앞 결과를 다음 함수에 넣는 식으로 이어 쓰기
  const searched = searchFlavors(flavors, keyword);
  const filtered = filterByAllergen(searched, allergen);
  const sorted = sortFlavors(filtered, sortKey);
  // 3. 페이지 계산하기
  //    전체 페이지 수 → Math.ceil(걸러 낸 개수 / PAGE_SIZE)
  //    지금 페이지에 보여 줄 것만 자르기 → slice(시작, 끝)
  //    힌트: 시작 = (현재 페이지 - 1) * PAGE_SIZE
  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const start = (page - 1) * PAGE_SIZE;
  const end = page * PAGE_SIZE;
  const pageFlavors = sorted.slice(start, end);

  // 4. 검색어·필터·정렬이 바뀌면 1페이지로 돌아가야지
  //    힌트: 각 onChange 안에서 값 바꾸는 set 함수 + setPage(1) 같이 부르기
  //    주의: 이걸 안 하면 3페이지 보다가 검색했을 때 빈 화면이 나옴
  return (
    <div>
      <input
        value={keyword}
        onChange={(e) => {
          setKeyword(e.target.value);
          setPage(1);
        }}
        placeholder="🍨 원하는 맛을 입력해주세요 🍨"
      />

      <select
        value={allergen}
        onChange={(e) => {
          setAllergen(e.target.value);
          setPage(1);
        }}
      >
        <option value="">전체</option>

        {ALLERGENS.map((base) => (
          <option key={base} value={base}>
            {base}
          </option>
        ))}
      </select>

      {/* // 5. 화면 그리기 (return)
        //    ① 검색창 → <input value={검색어} onChange={(e) => ...e.target.value...} />
        //       placeholder 는 "맛 이름이나 원물로 검색" 처럼
        //    ② 알레르기 필터 → <select> + ALLERGENS.map()으로 <option> 만들기, 맨 앞에 "전체" 옵션(value="")
        //    ③ 정렬 → <select> + 옵션 4개 (최신순 · 이름순 · 칼로리 낮은순 · 칼로리 높은순)
        //       힌트: e.target.value 는 string 이라 as SortKey 붙여 주기 */}

      <select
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
      </select>

      {sorted.length === 0 ? (
        <p>검색 결과가 없어요</p>
      ) : (
        <ul>
          {pageFlavors.map((fla) => (
            <li key={fla.flavor_id}>
              <img
                src={fla.image_url}
                alt={`${fla.flavor_name} 이미지`}
                width={120}
              />
              <p>{fla.flavor_name}</p>
              <p>{fla.name_en}</p>
              <p>{fla.calories}</p>
              <p>
                {fla.ingredients.map((item) => (
                  <span key={item}>{item} </span>
                ))}
              </p>
            </li>
          ))}
        </ul>
      )}

      {sorted.length > 0 && (
        <div>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button key={num} onClick={() => setPage(num)}>
              {num}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
// 6. 결과가 0개인지에 따라 갈라지네
//    0개면 → "검색 결과가 없어요" 문구 보여 주기
//    있으면 → 잘라 둔 배열을 map()으로 카드 그리기
//       카드 안: 이미지(image_url) · 이름 · 영문 이름 · 칼로리 · 원물 목록(join(", "))
//       주의: map()으로 그릴 때 key={flavor.id} 꼭 넣기
//       힌트: 외부 이미지라 next/image 말고 그냥 <img> 쓰면 설정 없이 바로 보임

// 7. 페이지 버튼 그리기
//    힌트: Array.from({ length: 전체 페이지 수 }, (_, i) => i + 1).map(...)
//    지금 페이지 버튼은 → 색을 다르게 (className 안에서 삼항연산자)
//    결과가 0개면 → 페이지 버튼은 안 보여도 됨 (&& 로 조건부 렌더링)

// 8. FlavorList 완료!
