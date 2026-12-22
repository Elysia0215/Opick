"use client";
// 맨 위 "use client" 는 지우지 말기! useState 를 쓰려면 꼭 있어야 함

import type { Flavor, SortKey } from "@/types/flavor";
import { useState } from "react";
import Link from "next/link";

const PAGE_SIZE = 9; // 한 페이지에 보여 줄 맛 개수
// [페이지 1] 와이어프레임 3번: 한 줄 3개 × 3줄 = 한 페이지 9개
//    힌트: 8 을 9 로 바꾸기 (8 이면 마지막 줄에 카드가 2개만 남아서 비어 보임)

// 알레르기 필터 고를 때 쓸 목록 ("" 이면 전체 보기)
const ALLERGENS = ["대두", "계란", "밀", "쇠고기", "땅콩", "복숭아"];

const CATEGORIES = [
  {value: "chocolate", label: "초코"},
  {value: "fruit", label: "과일•베리"},
  {value: "nut", label: "견과•카라멜"},
  {value: "dessert", label: "치즈•디저트"},
  {value: "mint_tea", label: "민트•티"},
  {value: "milk", label: "우유•요거트"},
// [카드 꾸미기 1] 배지 기준 숫자 2개를 상수로 만들어 두기
//    DB badge_rules 표 기준: 저당 = 당류 17g 이하, 고단백 = 단백질 6g 이상
//    힌트: PAGE_SIZE 처럼 const 이름 = 숫자; 모양 (이름은 대문자로, 예: SUGAR_MAX)
//    이렇게 숫자에 이름을 붙여 두면 카드 안에서 17 이 뭔지 헷갈리지 않음

const SUGAR_MAX = 17;
const PROTEIN_MIN = 6;

// [카테고리 1] 와이어프레임 3번 탭: 전체 · 초코 · 과일·베리 · 견과·카라멜 · 치즈·디저트 · 민트·티 · 우유·요거트
//    DB category 칸에는 영어로 들어 있어서, 화면 글자랑 짝지어 둔 목록이 필요함
//    짝: "chocolate"=초코 · "fruit"=과일·베리 · "nut"=견과·카라멜 · "dessert"=치즈·디저트 · "mint_tea"=민트·티 · "milk"=우유·요거트
//    힌트: 배열 안에 { value: "chocolate", label: "초코" } 같은 칸을 6개 넣기
//    이름 예: CATEGORIES
//    ("전체" 는 목록에 안 넣고, 탭 그릴 때 맨 앞에 따로 버튼 하나 만들면 편함)

type FlavorListProps = {
  flavors: Flavor[];
  keyword: string;
  // [검색 4] 헤더 검색창에 쓴 검색어를 page.tsx 에서 받아 오기
  //    한 줄 추가: keyword: string;
  //    그리고 아래 export default function FlavorList({ flavors }) 의 { } 안에도 keyword 추가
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

const filterLowSugar = (flavors: Flavor[], onlyLowSugar: boolean): Flavor[] => {
  if (onlyLowSugar === false) {
    return flavors;
  }
  return flavors.filter((flavor) => flavor.sugar_g <= SUGAR_MAX);
};

// ─────────────────────────────────────────────
// [저당 1] 필터: "저당만 보기"를 켰으면 당류가 기준 이하인 맛만 남기기
// ─────────────────────────────────────────────
//    힌트: 바로 위 filterByAllergen 과 똑같은 모양으로 만들기
//    이름은 filterLowSugar, 매개변수는 (flavors: Flavor[], onlyLowSugar: boolean), 반환은 Flavor[]
//
// 1. 안 켰으면(false) → flavors 그대로 return
//    힌트: if (!onlyLowSugar) 모양. ! 는 "아니면" 이라는 뜻
//
// 2. 켰으면 → sugar_g 가 SUGAR_MAX 이하인 맛만 남기기
//    힌트: filter() + <= . 카드 배지에서 쓴 조건을 그대로 쓰면 됨
//
// 3. filterLowSugar 완료!

// ─────────────────────────────────────────────
// [카테고리 2] 필터: 고른 카테고리 맛만 남기기
// ─────────────────────────────────────────────
//    이름은 filterByCategory, 매개변수는 (flavors: Flavor[], category: string), 반환은 Flavor[]
// 1. "전체"("")면 → flavors 그대로 return
// 2. 아니면 → fla.category 가 고른 값과 같은 맛만 남기기 (힌트: filter + ===)
// 3. filterByCategory 완료!

// ─────────────────────────────────────────────
// [알레르기 체크 1] 지금 filterByAllergen 을 "여러 개 빼기"로 바꾸기
// ─────────────────────────────────────────────
//    와이어프레임 3번은 <select> 하나가 아니라 체크박스 여러 개 (대두·밀·계란·땅콩·복숭아·쇠고기)
//    바꿀 것: 두 번째 매개변수 excludeAllergen: string → excludeAllergens: string[] (배열)
// 1. 하나도 안 골랐으면(배열 길이가 0) → flavors 그대로 return
// 2. 골랐으면 → 고른 것 중 "하나라도" 들어 있는 맛은 빼기
//    힌트: flavor.allergens.some((a) => excludeAllergens.includes(a)) 가 true 면 빼야 하는 맛
//    → filter 안에서 앞에 ! 붙이기
// 3. 고친 filterByAllergen 완료!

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

export default function FlavorList({ flavors, keyword }: FlavorListProps) {
  // 1. 사용자가 바꾸는 값 4개를 state 로 만들어야지
  //    검색어(문자열), 제외할 알레르기(문자열), 정렬 기준(SortKey), 현재 페이지(숫자, 1부터)
  //    useState<SortKey>("latest") 모양. import { useState } from "react" 잊지 말기
  // const [keyword, setKeyword] = useState<string>("");
  // [검색 5] 위 keyword state 한 줄 지우기 → 이제 검색어는 [검색 4] 에서 받은 keyword 를 그대로 씀
  //    주의: 이름이 같은 keyword 라서 아래 searchFlavors(flavors, keyword) 는 안 고쳐도 됨
  //    주의: setKeyword 를 쓰던 곳(아래 내 검색창 · [검색어 지우기])도 같이 정리해야 빨간 줄이 사라짐
  const [allergen, setAllergen] = useState<string>("");
  const [sortKey, setSortKey] = useState<SortKey>("latest");
  const [page, setPage] = useState<number>(1);
  const [onlyLowSugar, setOnlyLowSugar] = useState<boolean>(false);
  // [저당 2] "저당만 보기"를 켰는지 기억할 state 하나 더 만들기
  //    힌트: 켰다/껐다 두 가지뿐이라 boolean. 처음엔 꺼져 있으니까 false
  //    이름 예: onlyLowSugar, setOnlyLowSugar

  // [카테고리 3] 지금 고른 카테고리를 기억할 state
  //    힌트: 문자열, 처음엔 "" (전체)   이름 예: category, setCategory

  // [알레르기 체크 2] 위 allergen state 를 배열로 바꾸기
  //    useState<string>("") → useState<string[]>([])   이름도 allergens, setAllergens 로
  //    주의: 이름 바꾸면 아래에서 allergen 쓰던 곳도 같이 바꿔야 빨간 줄이 사라짐

  // 2. 검색 → 필터 → 정렬 순서로 차례차례 걸러 낸 배열 만들기
  //    힌트: 위에서 만든 함수 3개를 앞 결과를 다음 함수에 넣는 식으로 이어 쓰기
  const searched = searchFlavors(flavors, keyword);
  const filtered = filterByAllergen(searched, allergen);
  const lowSugared = filterLowSugar(filtered, onlyLowSugar);
  // [저당 3] 알레르기 필터 다음에 저당 필터 한 번 더 거르기
  //    힌트: const lowSugared = filterLowSugar(앞 결과, state 값);
  //    주의: 바로 아래 sortFlavors 에 넣는 것도 filtered → 새 이름으로 바꿔야 함!
  //          안 바꾸면 저당 필터가 화면에 반영이 안 됨

  // [카테고리 4] 카테고리 필터도 한 줄 끼워 넣기 (검색 바로 다음이 제일 자연스러움)
  //    순서 예: 검색 → 카테고리 → 알레르기 → 저당 → 정렬
  //    주의: 각 줄이 "바로 앞 줄 결과"를 받도록 이름을 이어 주기
  const sorted = sortFlavors(lowSugared, sortKey);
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
      {/* [카테고리 5] 맨 위에 카테고리 탭 버튼 줄 그리기
          맨 앞 [전체] 버튼 하나 + CATEGORIES.map() 으로 버튼 6개
          누르면 → setCategory(그 value) + setPage(1)   ([전체]는 setCategory(""))
          지금 고른 탭은 → 색을 다르게 (className 안에서 삼항연산자: category === value ? "진한색" : "연한색")
          주의: map 으로 만든 버튼에 key={value} 꼭 넣기
          (와이어프레임의 "추천 메뉴" 탭은 recommended_menus 표가 필요해서 나중에) */}
      {/* [검색 6] 아래 내 검색창 <input> 통째로 지우기 (위에 고정된 헤더 검색창을 씀) */}
      {/* <input
        value={keyword}
        onChange={(e) => {
          setKeyword(e.target.value);
          setPage(1);
        }}
        placeholder="🍨 맛을 골라주세요 🍨"
      /> */}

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

      {/* [정렬 5] 와이어프레임 3번 모양으로 필터 줄 꾸미기
          한 줄에 왼쪽 = [저당만 보기] · 알레르기 빼기 체크박스들 / 오른쪽 = 「정렬」 글자 + select
          ① 저당 체크박스 · 알레르기 체크박스들을 <div className="flex flex-wrap items-center gap-3"> 로 묶기 (왼쪽 덩어리)
          ② 정렬 select 를 <label className="flex items-center gap-2 text-sm">정렬 <select ...></label> 로 감싸기 (오른쪽 덩어리)
          ③ 두 덩어리를 바깥 <div className="flex flex-wrap items-center justify-between gap-3"> 로 감싸기
             justify-between → 왼쪽 덩어리는 왼쪽 끝, 오른쪽 덩어리는 오른쪽 끝으로 벌어짐
          ④ select 꾸미기: className="h-10 rounded-md border border-gray-300 bg-white px-3"
          알레르기 박스: 체크박스들을 <fieldset className="flex items-center gap-3 rounded-md border border-gray-300 px-3 py-1.5"> 로 감싸고
             맨 앞에 <span className="font-semibold">알레르기 빼기</span>
          주의: 옵션 글자는 와이어프레임대로 → 최신순 · 이름순 · 칼로리 낮은 순 · 칼로리 높은 순 · 당류 낮은 순 (지금 4개 + [정렬 3]) */}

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

      {/* [저당 4] [저당만 보기] 체크박스 만들기
          모양: <label> 로 체크박스와 글자를 같이 감싸기 (글자를 눌러도 체크됨)
          힌트: <input type="checkbox" checked={state 값} onChange={(e) => ...} />
          주의: 체크박스는 e.target.value 가 아니라 e.target.checked (true/false 가 들어 있음)
          주의: 위 select 들처럼 setPage(1) 도 같이 부르기
          [저당 5] 저당만 보기 완료! 저장하고 화면에서 켜고 꺼 보기 */}

      {/* [검색 1] 결과 개수 줄 보여 주기 (와이어프레임 3번 "'초코' 검색 결과 12개")
          검색어가 있을 때만 → {keyword.trim() !== "" && <p>...</p>} 모양
          글자: '{검색어}' 검색 결과 {개수}개   (개수는 sorted.length → 페이지로 자르기 전 전체 개수)
          주의: pageFlavors.length 를 쓰면 최대 9개까지만 나와서 틀림 */}

      {/* [검색 2] 결과 없음 화면 꾸미기 (와이어프레임 22번 「검색 결과 없음」)
          지금 <p>검색 결과가 없어요</p> 를 바꾸기
          ① 큰 글씨: '{keyword}' 맛을 찾지 못했어요
          ② 작은 글씨: 맛 이름이나 원물로 다시 검색해 보세요
          ③ 버튼 2개
             [검색어 지우기] → 이제 state 가 아니라 주소에 검색어가 있음 → <Link href="/flavors">검색어 지우기</Link>
                              (주소에서 ?q= 가 사라지면 검색어가 빈칸이 됨)
             [필터 초기화] → 알레르기 · 카테고리 · 저당 state 를 처음 값으로 + setPage(1)
          힌트: 여러 줄이라 <div className="flex flex-col items-center gap-3 py-16"> 로 감싸면 가운데 정렬
          [검색 3] 검색 결과 완료! 없는 이름("ㅋㅋㅋ")으로 검색해서 확인 */}
      {sorted.length === 0 ? (
        <Link
          href="/flavors"
          className="flex flex-col items-center gap-3 py-16"
        >
          검색어 지우기
        </Link>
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
