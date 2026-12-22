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

const PAGE_SIZE = 8; // 한 페이지에 보여 줄 맛 개수
// [페이지 1] 와이어프레임 3번: 한 줄 3개 × 3줄 = 한 페이지 9개
//    힌트: 8 을 9 로 바꾸기 (8 이면 마지막 줄에 카드가 2개만 남아서 비어 보임)

type FlavorListProps = {
  flavors: Flavor[];
};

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
  // [정렬 2] "sugar-asc" 면 → 당류(sugar_g) 낮은 순 (a - b)
  //    힌트: 아래 "calories-asc" 줄을 복사해서 이름만 바꾸기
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
  const [keyword, setKeyword] = useState("");
  const [allergen, setAllergen] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("latest");
  const [page, setPage] = useState(1);
  const [categoryId, setCategoryId] = useState<FlavorCategoryId>("all");
  const [onlyLowSugar, setOnlyLowSugar] = useState(false);
  const [onlyHighProtein, setOnlyHighProtein] = useState(false);

  // DB 필드에서 공통 필터가 읽을 값만 꺼내서 넘긴다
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
      {/* 필터를 바꾸면 새 목록의 첫 페이지로 돌아간다 */}
      <div role="group" aria-label="맛 분류" className="mb-3 flex flex-wrap gap-2">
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

      <input
        aria-label="맛 검색"
        value={keyword}
        onChange={(e) => {
          setKeyword(e.target.value);
          setPage(1);
        }}
        placeholder="🍨 맛을 골라주세요 🍨"
      />

      {/* [알레르기 체크 3] 이 <select> 를 지우고 체크박스 여러 개로 바꾸기
          ALLERGENS.map() 으로 <label><input type="checkbox" /> 대두</label> 를 여러 개
          checked={allergens.includes(base)}   ← 배열에 들어 있으면 체크된 상태
          onChange 에서 갈라지네
            체크했으면(e.target.checked 가 true) → 배열에 추가: setAllergens([...allergens, base])
            껐으면 → 배열에서 빼기: setAllergens(allergens.filter((a) => a !== base))
          그리고 setPage(1)
          주의: allergens.push() 로 직접 넣으면 화면이 안 바뀜! 꼭 새 배열을 만들어서 set 하기
          (와이어프레임엔 "우유"가 없음: 모든 맛에 우유가 들어 있어서 빼면 0개가 됨 → ALLERGENS 에서 우유 빼도 됨)
          [알레르기 체크 4] 알레르기 체크박스 완료! */}
      <select
        aria-label="제외할 알레르기"
        value={allergen}
        onChange={(e) => {
          setAllergen(e.target.value);
          setPage(1);
        }}
      >
        <option value="">제외 안 함</option>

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
        {/* [정렬 3] 옵션 하나 더: value 는 "sugar-asc", 글자는 "당류 낮은 순"
            [정렬 4] 당류순 정렬 완료! */}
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

      {/* [검색 1] 결과 개수 줄 보여 주기 (와이어프레임 3번 "'초코' 검색 결과 12개")
          검색어가 있을 때만 → {keyword.trim() !== "" && <p>...</p>} 모양
          글자: '{검색어}' 검색 결과 {개수}개   (개수는 sorted.length → 페이지로 자르기 전 전체 개수)
          주의: pageFlavors.length 를 쓰면 최대 9개까지만 나와서 틀림 */}

      {/* [검색 2] 결과 없음 화면 꾸미기 (와이어프레임 22번 「검색 결과 없음」)
          지금 <p>검색 결과가 없어요</p> 를 바꾸기
          ① 큰 글씨: '{keyword}' 맛을 찾지 못했어요
          ② 작은 글씨: 맛 이름이나 원물로 다시 검색해 보세요
          ③ 버튼 2개
             [검색어 지우기] → setKeyword("") + setPage(1)
             [필터 초기화] → 알레르기 · 카테고리 · 저당 state 를 처음 값으로 + setPage(1)
          힌트: 여러 줄이라 <div className="flex flex-col items-center gap-3 py-16"> 로 감싸면 가운데 정렬
          [검색 3] 검색 결과 완료! 없는 이름("ㅋㅋㅋ")으로 검색해서 확인 */}
      {sorted.length === 0 ? (
        <p>검색 결과가 없어요</p>
      ) : (
        // [카드 꾸미기 2] 카드를 한 줄에 3개씩 격자로 놓기
        //    힌트: <ul> 에 className 넣기. Tailwind 로 grid · grid-cols-3 · gap-5
        //    주의: JSX 안에서는 class 가 아니라 className!

        <ul className="grid grid-cols-3 gap-5 -between">
          {pageFlavors.map((fla) => (
            // [판매상태 3] 품절인지 먼저 알아 두기
            //    map 의 (fla) => ( 를 (fla) => { 로 바꾸고, 맨 위에
            //    const isSoldOut = fla.flavor_status === "sold_out"; 한 줄 만든 뒤 return ( <li>...</li> );
            //    (또는 아래에서 매번 fla.flavor_status === "sold_out" 이라고 직접 써도 됨: 더 쉬움)
            //
            // [판매상태 4] 품절이면 카드를 흐리게
            //    <li> 의 className 에 삼항연산자: 품절이면 "opacity-50 bg-gray-100" 아니면 ""
            //    힌트: className={`border rounded-lg p-3 flex flex-col ${조건 ? "..." : ""}`}  (백틱 ` 사용)
            //
            // [상세 링크 1] 카드를 누르면 맛 상세(/flavors/맛번호)로 가게
            //    <li> 안쪽 내용 전체를 <Link href={`/flavors/${fla.flavor_id}`}> ... </Link> 로 감싸기
            //    맨 위에 import Link from "next/link"; 추가
            //    품절이어도 상세는 볼 수 있음 (와이어프레임 3번 규칙) → 링크는 막지 않기
            <li
              key={fla.flavor_id}
              className="border rounded-lg p-3 flex flex-col"
            >
              <img
                className="self-center"
                src={fla.image_url}
                alt={`${fla.flavor_name} 이미지`}
                width={120}
              />
              {/* [판매상태 5] 맛 이름 옆에 [품절] 배지
                  이름 <p> 와 배지를 <div className="flex items-center gap-2"> 로 묶고
                  {품절이면 && <span>품절</span>}  (저당 배지랑 같은 모양, 색만 진하게 예: bg-gray-700 text-white)
                  [판매상태 6] 품절 표시 완료! 확인하려면 DB 에 sold_out 인 맛이 하나는 있어야 함 → 채연님께 부탁 */}
              <p>{fla.flavor_name}</p>
              <p>{fla.name_en}</p>
              {/* [카드 꾸미기 3] 칼로리 뒤에 단위 붙이기
                  힌트: {fla.calories} 바로 뒤에 글자 kcal 쓰기 (중괄호 밖에!) */}
              <p className="mb-4">{fla.calories} kcal</p>

              {/* [카드 꾸미기 4] 저당 · 고단백 배지 보여 주기
                  당류(sugar_g)가 기준 이하면 → <span>저당</span> 보여 주기
                  단백질(protein_g)이 기준 이상이면 → <span>고단백</span> 보여 주기
                  아니면 → 아무것도 안 보여 줌
                  힌트: {조건 && <span>...</span>} 모양 (페이지 버튼에서 쓴 && 와 같음)
                  힌트: 기준 숫자는 [카드 꾸미기 1] 에서 만든 상수 쓰기 (이하는 <=, 이상은 >=)
                  두 배지를 <div> 하나로 감싸면 나란히 놓기 편함 */}
              {sorted.length > 0 && (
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
              )}

              {/* [카드 꾸미기 5] 알레르기 라벨 "알레르기: 우유, 계란" 보여 주기
                  힌트: 배열을 글자 하나로 이을 때 → 배열.join(", ")
                  (원물처럼 map 으로 span 을 만들어도 되지만, 쉼표로 잇는 건 join 이 제일 간단함)
                  주의: 알레르기가 없는 맛은 빈 배열이라 "알레르기: " 만 덩그러니 남음
                        → 길이가 0보다 클 때만 보여 주기 (&& 또 사용) */}

              <div className="flex flex-col mt-auto">
                <p className="sm-5 text-sm ">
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

              {/* [카드 꾸미기 6] 카드 꾸미기 완료! 저장하고 npm run dev 로 /flavors 확인 */}
            </li>
          ))}
        </ul>
      )}

      {/* [페이지 2] 페이지 버튼 바꾸기 (와이어프레임 3번: [이전] 1 2 3 [다음])
          ① 숫자 버튼들 맨 앞에 [이전] 버튼
             누르면 → setPage(page - 1)
             1페이지면 → 못 누르게 disabled={page === 1}
          ② 맨 뒤에 [다음] 버튼
             누르면 → setPage(page + 1)
             마지막 페이지면 → disabled={page === totalPages}
          ③ 지금 페이지 숫자는 색을 다르게
             힌트: className={num === page ? "진한색" : "연한색"}  (예: "bg-gray-700 text-white" / "border")
          ④ 버튼들을 가운데 나란히 → 바깥 <div className="flex justify-center gap-2 mt-8">
          [페이지 3] 페이지 버튼 완료! */}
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
