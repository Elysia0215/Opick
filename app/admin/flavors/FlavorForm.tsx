// 📄 app/admin/flavors/FlavorForm.tsx (설명용)
"use client"; // 저장 버튼을 누르는 동작(onSubmit)이 있어서 브라우저에서 도는 파일

// #region 📋 이 파일이 하는 일 (이슈 #48)
// 맛 등록 화면과 수정 화면이 같이 쓰는 폼
//   등록: <FlavorForm flavor={null} tags={tags} />    빈 칸으로 시작
//   수정: <FlavorForm flavor={flavor} tags={tags} />  원래 값이 채워진 채로 시작
// #endregion

// #region 🖼️ 화면 그림
//
// ┌ 기본 정보 ──────────────────────────────┐  ← section ①
// │ 맛 이름 [        ]   영문 이름 [        ] │
// │ 카테고리 [초코 ▾]     무게감 [보통 ▾]      │
// │ 판매 상태 [판매중 ▾]   이미지 주소 [      ] │
// │ 설명 [                                  ] │
// └─────────────────────────────────────────┘
// ┌ 성분표 (115g 기준) ──────────────────────┐  ← section ②
// │ 칼로리[ ] 당류[ ] 단백질[ ] 포화지방[ ] 나트륨[ ]
// │ 원물 [초콜릿, 아몬드                     ] │
// │ 알레르기 ☑우유 ☐대두 ☐계란 ...            │
// └─────────────────────────────────────────┘
// ┌ 취향 태그 ───────────────────────────────┐  ← section ③
// │ ☐달콤 ☐상큼 ☐고소 ...                    │
// └─────────────────────────────────────────┘
//  빨간 안내 글 (문제가 있을 때만)
// [삭제]                       [취소] [저장]     ← 버튼 줄. [삭제]는 수정 화면에만
//
// form (상자들 사이 24px)
//  ├ section ① 기본 정보   컴퓨터: 한 줄에 2칸 / 휴대폰: 한 줄에 1칸
//  ├ section ② 성분표      컴퓨터: 한 줄에 5칸 / 휴대폰: 한 줄에 2칸
//  ├ section ③ 취향 태그   자리가 모자라면 다음 줄로
//  ├ p 빨간 안내 글
//  └ div 버튼 줄
// #endregion

// #region 🎨 여러 번 나오는 클래스 (globals.css에 우리가 만든 것)
// admin-card        흰 배경 + 둥근 테두리 상자
// admin-card-title  상자 제목 글자
// admin-label       칸 이름(위) + 입력칸(아래)을 세로로 쌓기
// admin-input       입력칸 모양
// admin-btn         흰 버튼      admin-btn-main  파란 버튼
//
// 그 밖에 여러 번 나오는 것
// flex flex-col = 위아래로 쌓기   gap-4 = 사이 16px
// text-sm = 14px                font-semibold = 조금 굵게
// #endregion

// #region 📖 입력칸에 붙는 말
// name          저장할 때 꺼낼 이름. actions.ts의 readText(formData, "flavor_name")과 같아야 함
// defaultValue  처음에 들어 있는 값
// required      비우면 브라우저가 "이 입력란을 작성하세요"를 띄우고 저장을 막음
// maxLength     최대 글자 수. DB 칸 크기에 맞춤
// placeholder   비어 있을 때 보이는 연한 예시 글자
//
// flavor?.flavor_name   flavor가 null(등록)이면 undefined → 빈 칸
// ?? ""                 왼쪽이 null이나 undefined면 "" 쓰기
// #endregion

import { useState, useTransition } from "react"; // 값 기억하기, 저장 중인지 알기
import Link from "next/link";
import type { FormEvent } from "react"; // 폼 제출 이벤트의 타입

import {
  ALLERGENS,
  FLAVOR_CATEGORIES,
} from "@/features/flavors/flavor-filters";
import { FLAVOR_STATUS } from "@/lib/flavor-status";
import type { FlavorStatus } from "@/types/flavor";
import { deleteFlavor, saveFlavor } from "./actions";

// 태그 하나의 모양
export type Tag = { tag_id: number; tag_name: string };

// 수정할 때 받는 맛 하나의 모양
export type FlavorDetail = {
  flavor_id: number;
  flavor_name: string;
  name_en: string | null;
  description: string | null;
  image_url: string | null;
  category: string | null;
  weight: string | null;
  flavor_status: FlavorStatus;
  calories: number;
  sugar_g: number;
  protein_g: number;
  saturated_fat_g: number;
  sodium_mg: number;
  ingredients: string[]; // ["초콜릿", "아몬드"]
  allergens: string[]; // ["우유", "대두"]
  tag_ids: number[]; // [1, 3]
};

// 무게감 3개. value = DB에 저장할 값, label = 화면 글자
const WEIGHTS = [
  { value: "light", label: "가벼움" },
  { value: "medium", label: "보통" },
  { value: "heavy", label: "무거움" },
];

// 성분 5개. 입력칸 5개를 map으로 한 번에 그리려고 목록으로 만듦
// step = 숫자 단위. 1이면 정수만, 0.1이면 소수점 한 자리까지
const NUTRITION = [
  { name: "calories", label: "칼로리 (kcal)", step: 1 },
  { name: "sugar_g", label: "당류 (g)", step: 0.1 },
  { name: "protein_g", label: "단백질 (g)", step: 0.1 },
  { name: "saturated_fat_g", label: "포화지방 (g)", step: 0.1 },
  { name: "sodium_mg", label: "나트륨 (mg)", step: 1 },
] as const; // as const = 값이 안 바뀌는 목록. 그래야 flavor[item.name]을 쓸 수 있음

// #region 🦄 첫 줄 뜯어보기
// { flavor, tags }              받은 값 2개 꺼내기
// }: {                          여기부터는 받은 값의 타입 (값 아님)
// flavor: FlavorDetail | null   수정이면 맛 정보, 등록이면 null.  | = 또는
// tags: Tag[]                   고를 수 있는 태그 목록.  [] = 여러 개
//
// useState("")      [지금 값, 바꾸는 함수]. 바꾸면 화면이 다시 그려짐
// useTransition()   [진행 중인지, 시작하는 함수]. 저장이 끝나면 저절로 false가 됨
// #endregion
export default function FlavorForm({
  flavor,
  tags,
}: {
  flavor: FlavorDetail | null;
  tags: Tag[];
}) {
  const [message, setMessage] = useState(""); // 빨간 안내 글. 처음엔 없음
  const [isSaving, startSaving] = useTransition(); // 저장 중이면 isSaving = true

  // [저장]을 누르면 실행
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // 브라우저가 새로고침하는 것 막기 → 적은 값이 안 지워짐
    // 새로고침 막기 → 저장에 실패해도 적은 값이 남음

    const formData = new FormData(event.currentTarget); // 폼에 적은 값 전부 담기
    setMessage(""); // 전에 나온 안내 글 지우기

    startSaving(async () => {
      // ?. = flavor가 null이면 undefined, ?? null = 그러면 null → 등록
      const result = await saveFlavor(flavor?.flavor_id ?? null, formData);
      if (result) setMessage(result); // 문제가 있으면 안내 글 보여 주기. 성공이면 목록으로 이동함
      // 문제가 있으면 빨간 글. 예: 이미 있는 이름
    });
  }

  // [삭제]를 누르면 실행
  function handleDelete() {
    if (!flavor) return; // 등록 화면이면 할 일 없음
    // confirm = [확인] [취소] 창. 확인을 누르면 true
    if (!confirm(`"${flavor.flavor_name}"을(를) 지울까요? 되돌릴 수 없어요.`)) {
      return;
    }
    setMessage("");
    startSaving(async () => {
      const result = await deleteFlavor(flavor.flavor_id);
      if (result) setMessage(result);
    });
  }

  return (
    // flex-col gap-6 = 상자들을 위아래로 24px씩 띄워 쌓기
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* 🏷️ ① 기본 정보 */}
      <section className="admin-card flex flex-col gap-4">
        <h2 className="admin-card-title">기본 정보</h2>
        {/* grid = 칸 나누기, sm:grid-cols-2 = 640px부터 한 줄에 2칸, gap-4 = 사이 16px */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* admin-label = 이름 아래에 입력칸이 오게 쌓기 */}
          <label className="admin-label">
            {/* 🏷️ 화면에 "맛 이름" + 입력칸 [엄마는 외계인] */}
            맛 이름
            <input
              name="flavor_name"
              defaultValue={flavor?.flavor_name}
              required
              maxLength={50}
              className="admin-input"
            />
          </label>
          <label className="admin-label">
            {/* 🏷️ [Puss in Boots]. 안 적어도 됨 */}
            영문 이름 (선택)
            <input
              name="name_en"
              defaultValue={flavor?.name_en ?? ""}
              maxLength={100}
              className="admin-input"
            />
          </label>
          <label className="admin-label">
            {/* 🏷️ [초코 ▾] */}
            카테고리
            {/* select = 고르는 칸. 첫 항목은 값이 ""라서 required에 걸림 → 꼭 고르게 됨 */}
            <select
              name="category"
              defaultValue={flavor?.category ?? ""}
              required
              className="admin-input"
            >
              <option value="">골라 주세요</option>
              {FLAVOR_CATEGORIES.filter((item) => item.id !== "all").map(
                (item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ),
              )}
            </select>
          </label>
          <label className="admin-label">
            {/* 🏷️ [보통 ▾]. 등록할 때는 "보통"이 골라져 있음 */}
            무게감
            <select
              name="weight"
              defaultValue={flavor?.weight ?? "medium"}
              className="admin-input"
            >
              {WEIGHTS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-label">
            {/* 🏷️ [판매중 ▾]. 등록할 때는 판매중으로 시작 */}
            판매 상태
            {/* Object.entries = { on_sale: {...} } → [["on_sale", {...}], ...] 목록으로 */}
            <select
              name="flavor_status"
              defaultValue={flavor?.flavor_status ?? "on_sale"}
              className="admin-input"
            >
              {Object.entries(FLAVOR_STATUS).map(([value, item]) => (
                <option key={value} value={value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-label">
            {/* 🏷️ 배스킨라빈스 공식 사이트 이미지 주소만 저장됨 */}
            이미지 주소
            <input
              name="image_url"
              defaultValue={flavor?.image_url ?? ""}
              required
              maxLength={500}
              placeholder="https://www.baskinrobbins.co.kr/upload/..."
              className="admin-input"
            />
          </label>
        </div>
        <label className="admin-label">
          {/* 🏷️ 맛 상세 화면에 나오는 소개 글 */}
          설명
          {/* textarea = 여러 줄 입력칸. rows = 처음 보이는 줄 수, py-2 = 위아래 여백 8px */}
          <textarea
            name="description"
            defaultValue={flavor?.description ?? ""}
            rows={3}
            className="admin-input py-2"
          />
        </label>
      </section>

      {/* 🏷️ ② 성분표 */}
      <section className="admin-card flex flex-col gap-4">
        <h2 className="admin-card-title">성분표 (115g 기준)</h2>
        {/* lg:grid-cols-5 = 1024px부터 5칸이 한 줄에 */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {/* 🏷️ 입력칸 5개. 화면에 "칼로리 (kcal) [ 310 ]" ... */}
          {/* type="number" = 숫자만, min~max = 0부터 9999까지 */}
          {/* flavor?.[item.name] = 이름을 변수로 꺼내기. item.name이 "sugar_g"면 flavor.sugar_g */}
          {NUTRITION.map((item) => (
            <label key={item.name} className="admin-label">
              {item.label}
              <input
                type="number"
                name={item.name}
                defaultValue={flavor?.[item.name]}
                required
                min={0}
                max={9999}
                step={item.step}
                className="admin-input"
              />
            </label>
          ))}
        </div>
        <label className="admin-label">
          {/* 🏷️ [초콜릿, 아몬드]. 저장할 때 쉼표로 잘라서 하나씩 넣음 */}
          재료 (쉼표로 나누기, 선택)
          {/* join(", ") = ["초콜릿","아몬드"] → "초콜릿, 아몬드" */}
          <input
            name="ingredients"
            defaultValue={flavor?.ingredients.join(", ")}
            placeholder="초콜릿, 아몬드"
            className="admin-input"
          />
        </label>
        {/* fieldset = 체크박스 묶음, legend = 묶음 이름 */}
        <fieldset>
          <legend className="text-sm font-semibold">알레르기</legend>
          {/* flex-wrap = 자리가 모자라면 다음 줄로   mt-2 = 위와 8px */}
          {/* gap-x-5 = 좌우 20px                gap-y-2 = 줄 사이 8px */}
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
            {/* 🏷️ 화면에 "☑ 우유  ☐ 대두". gap-1.5 = 네모와 글자 사이 6px */}
            {/* size-4 = 네모 16px, accent-secondary = 켜지면 파란색 */}
            {ALLERGENS.map((item) => (
              <label key={item} className="flex items-center gap-1.5 text-sm">
                {/* defaultChecked = 처음에 켜져 있는지. includes = 목록에 들어 있으면 true */}
                <input
                  type="checkbox"
                  name="allergens"
                  value={item}
                  defaultChecked={flavor?.allergens.includes(item)}
                  className="size-4 accent-secondary"
                />
                {item}
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      {/* 🏷️ ③ 취향 태그 */}
      <section className="admin-card">
        <fieldset>
          <legend className="admin-card-title">취향 태그</legend>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            {/* 🏷️ 화면에 "☐ 달콤". 저장되는 값은 글자가 아니라 번호(tag_id) */}
            {tags.map((tag) => (
              <label
                key={tag.tag_id}
                className="flex items-center gap-1.5 text-sm"
              >
                <input
                  type="checkbox"
                  name="tag_ids"
                  value={tag.tag_id}
                  defaultChecked={flavor?.tag_ids.includes(tag.tag_id)}
                  className="size-4 accent-secondary"
                />
                {tag.tag_name}
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      {/* 🏷️ 빨간 안내 글. message가 있을 때만. role="alert" = 소리로도 바로 알려 주기 */}
      {message && (
        <p role="alert" className="text-sm font-semibold text-red-600">
          {message}
        </p>
      )}

      {/* 🏷️ 맨 아래 버튼 줄. items-center = 높이 가운데, gap-2 = 버튼 사이 8px */}
      <div className="flex items-center gap-2">
        {/* [삭제]는 수정 화면에만. type="button" = 눌러도 폼이 제출되지 않게 */}
        {flavor && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={isSaving}
            className="admin-btn text-red-600"
          >
            삭제
          </button>
        )}
        {/* ml-auto = 왼쪽을 밀어서 오른쪽 끝으로 */}
        <Link href="/admin/flavors" className="admin-btn ml-auto">
          취소
        </Link>
        {/* disabled = 저장 중에는 못 누르게 → 두 번 등록되는 것 막기 */}
        <button
          type="submit"
          disabled={isSaving}
          className="admin-btn admin-btn-main"
        >
          {isSaving ? "저장 중..." : "저장"}
        </button>
      </div>
    </form>
  );
}
