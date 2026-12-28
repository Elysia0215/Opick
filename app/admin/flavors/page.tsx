// #48
// - 목록 · 검색 · 등록 · 수정 · 삭제, 성분표 · 태그 입력
// - 판매중 · 품절 · 숨김
// → 이 파일은 그중 1단계 "목록"만. 검색은 2단계, 판매 상태 바꾸기는 3단계

//추가
import Image from "next/image"; // 사진 크기를 줄여서 빨리보여줌

import Form from "next/form"; // 새로고침 없이 검색하는 폼

//추가
import Link from "next/link"; // link 연결, 새로고침 없이 이동하는 링크

import { pool } from "@/lib/db"; //DB연결 묶음
import { requireAdmin } from "@/lib/admin"; // 어드민 권한있는 유저 정보 돌려줌
// import { FLAVOR_STATUS } from "@/lib/flavor-status"; // 판매상태 한글글자 + 배지색
import { MonthlySwitch, StatusSelect } from "./FlavorControls"; // 판매 상태 고르기, 이달의 맛 스위치

import { FLAVOR_CATEGORIES } from "@/features/flavors/flavor-filters"; // TODO : 동현 DB연결로 상수 세팅 변경 필요 카테고리 이름표 //
import type { Flavor } from "@/types/flavor"; // 맛 속성 객체

// Flavor 원본은 16 -> 6개만 쓰기
// Pick<원래 타입, "칸이름" | "칸이름">

type FlavorRow = Pick<
  Flavor,
  | "flavor_id"
  | "flavor_name"
  | "category"
  | "calories"
  | "flavor_status"
  | "is_monthly"
  | "image_url" // 사진 주소
  | "sugar_g" // 당류
  | "protein_g" // 단백질
>;

// 한 페이지 보여 줄 개수
const PAGE_SIZE = 10;

// ───── 화면 ─────
// searchParams - 주소 뒤 ? 값을 받음
export default async function AdminFlavorsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>; //q? 없을수도 있음
}) {
  // 관리자 페이지는 무조건 권한 확인, !일시 다른 화면으로
  await requireAdmin();
  // 결과에서 rows 꺼내, flavors로 씀

  //q 바꾸기, page 추가
  const { q = "", page } = await searchParams; //q가 없으면 비늘자, 있으면 q를 꺼냄
  const keyword = q.trim(); // 앞 뒤 빈칸 지움

  //추가 -flavor DB 불러오기
  const { rows: countRows } = await pool.query<{ total: number }>(
    `SELECT COUNT(*)::int AS total FROM flavors WHERE flavor_name ILIKE '%'|| $1 || '%'`,
    [keyword],
  );

  //전체 total ,totalPages
  const total = countRows[0].total;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE)); //ceil 올림, 음수 나오면 숫자1로 페이지 보냄

  //  숫자로 페이지 변환, 숫자 아님 1
  const requestedPage = Math.trunc(Number(page)) || 1;

  //이상한페이지 막음 - 토탈보다는 작고, 요청페이지가 음수 이하 안됙[
  const currentPage = Math.min(Math.max(requestedPage, 1), totalPages);

  // LIMIT  $2 = 몇 개 가져올지 (10)
  // OFFSET $3 = 몇 개 건너뛸지 (2페이지 → (2 - 1) × 10 = 10개)
  const { rows: flavors } = await pool.query<FlavorRow>(
    "SELECT flavor_id, flavor_name, category, calories, flavor_status,is_monthly, image_url, sugar_g, protein_g FROM flavors WHERE flavor_name ILIKE '%'|| $1 ||'%' ORDER BY release_order DESC NULLS LAST, flavor_id DESC LIMIT $2 OFFSET $3",
    [keyword, PAGE_SIZE, (currentPage - 1) * PAGE_SIZE],
  );

  //번호를 누르면 갈 주소
  // pageHref(2)  → ?page=2
  // 검색 중이면  → ?q=초코&page=2
  const pageHref = (pageNumber: number) => ({
    pathname: "/admin/flavors",
    query: keyword ? { q: keyword, page: pageNumber } : { page: pageNumber },
  });

  return (
    <div className="flex flex-col gap-6">
      {/* ✏️ 🏷️ 화면에  맛 관리 .................. [맛 등록] */}
      {/* flex = 옆으로 놓기            justify-between = 양 끝으로 벌리기 */}
      {/* items-end = 아래쪽 맞추기     flex-wrap gap-3 = 좁으면 다음 줄로, 사이 12px */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        {/* ✅ 왼쪽: 원래 있던 제목과 설명 */}
        <div>
          <h1 className="admin-title">맛 관리</h1>
          <p className="mt-1 text-sm text-gray-600">
            맛 목록과 판매 상태, 이달의 맛을 관리해요.
          </p>
        </div>
        {/* ➕ 🏷️ 오른쪽 파란 [맛 등록] 버튼 → 등록 화면 */}
        <Link href="/admin/flavors/new" className="admin-btn admin-btn-main">
          맛 등록
        </Link>
      </div>

      {/* 맛관리 검색 */}
      {/* 검색창부터 페이지 번호까지 감싸는 흰 상자 */}
      <section className="admin-card flex flex-col gap-5">
        {/* 새로고침form, 없이 Form */}
        {/* 검색창은 왼쪽 끝, 개수는 오른쪽 끝 */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Form action="/admin/flavors" className="flex gap-2">
            <input
              key={keyword}
              type="search" // 검색용 폼(지우기 버튼 나옴)
              name="q" // 주소 위 ? 붙을 이름
              defaultValue={keyword} // 처음 들어있는 글자(검색뒤에도 남아있게)
              placeholder="맛 이름" //비워있을때 보이는 연한 글자
              aria-label="맛 이름 검색" // 화면 프로그램 라벨
              className="admin-input max-w-xs" //최대너비 320px
            />
            {/* 제출 버튼 */}
            {/* 앞 && 뒤 = 앞이 맞을 때만 뒤를 보여 줌 → 검색 중일 때만 [전체 보기]가 보임 */}
            {/* href에 ?q 없으면 검색이 풀리고 전체 보기로 나옴 */}
            <button type="submit" className="admin-btn">
              검색
            </button>
            {keyword && (
              <Link href={"/admin/flavors"} className="admin-btn">
                전체 보기
              </Link>
            )}
          </Form>

          <p className="text-sm text-gray-600">
            {/* 조건 ? A : B → 검색 중이면 "초코" 검색 결과 1개, 아니면 전체 38개 */}
            {keyword ? `"${keyword}"의 검색결과` : "전체"}{" "}
            <strong className="text-foreground">{total}개</strong>
          </p>
        </div>

        <div className="admin-table-box">
          <table className="admin-table">
            <thead>
              <tr>
                {/* 머리줄 */}
                <th>맛 이름</th>
                <th>카테고리</th>
                <th className="text-center">칼로리</th>
                <th className="text-center">판매 상태</th>
                <th className="text-center">이달의 맛</th>
                {/* ➕ 🏷️ 머리줄 여섯 번째 칸 */}
                <th className="text-center">관리</th>
              </tr>
            </thead>

            <tbody>
              {/* 디비 받아온걸 테이블에 보여주기 */}
              {flavors.map((flavor) => {
                const category = FLAVOR_CATEGORIES.find(
                  (item) => item.id === flavor.category,
                );
                // 한글로 변환하여 저장
                // 카테고리 비어있으면 못찾아서 undefined
                // const status = FLAVOR_STATUS[flavor.flavor_status];

                return (
                  // 줄 구분칸
                  <tr key={flavor.flavor_id}>
                    <td>
                      {/* 사진과 글자를 가로로 나란히, 세로 가운데, 사이 10px */}
                      <div className="flex items-center gap-2.5">
                        {flavor.image_url ? (
                          <Image
                            src={flavor.image_url}
                            alt=""
                            width={40}
                            height={40}
                            className="size-10 shrink-0 rounded-full bg-gray-100 object-contain"
                          />
                        ) : (
                          //사진이 없으면 회색동그라미
                          <span className="size-10 shrink-0 rounded-full bg-gray-100" />
                        )}
                        <div>
                          <p className="text-base font-semibold">
                            {flavor.flavor_name}
                          </p>
                          <p className="text-[13px] text-gray-500">
                            당류 {flavor.sugar_g}g · 단백질 {flavor.protein_g}g
                          </p>
                        </div>
                      </div>
                    </td>
                    {/* ?. = 없으면 에러 내지 말고 undefined, ?? "-" = 없으면 대신 - 보여 줌 */}
                    <td>{category?.label ?? "-"}</td>
                    <td className="text-center">{flavor.calories}kcal</td>
                    <td className="text-center">
                      {/* 백틱(`) 안의 ${ }에 색 이름이 들어감 → "admin-badge admin-badge-soldout"
                      <span className={`admin-badge ${status.badge}`}>
                        {status.label}
                      </span> */}

                      <StatusSelect
                        flavorId={flavor.flavor_id}
                        flavorName={flavor.flavor_name}
                        status={flavor.flavor_status}
                      />
                    </td>
                    {/* is_monthly = 이달의 맛이면 true. 조건 ? 참일 때 : 거짓일 때 */}
                    <td className="text-center">
                      {/* {flavor.is_monthly ? "이달의 맛" : "-"} */}
                      <MonthlySwitch
                        flavorId={flavor.flavor_id}
                        flavorName={flavor.flavor_name}
                        isMonthly={flavor.is_monthly}
                      />
                    </td>
                    {/* ➕ 🏷️ 줄 맨 오른쪽 작은 [수정] 버튼. 누르면 /admin/flavors/17 */}
                    {/* aria-label = 화면을 읽어 주는 프로그램이 "엄마는 외계인 수정"이라고 읽게 */}
                    {/* admin-btn-small = 표 안에 넣는 작은 버튼, text-center = 가운데 */}
                    <td className="text-center">
                      <Link
                        href={`/admin/flavors/${flavor.flavor_id}`}
                        aria-label={`${flavor.flavor_name} 수정`}
                        className="admin-btn admin-btn-small"
                      >
                        수정
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {/* 찾은 맛이 0개일 때만 안내 한 줄을 보여 줌 */}
              {flavors.length === 0 && (
                <tr>
                  <td colSpan={6}>찾는 맛이 없어요.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <nav
          aria-label="페이지 번호"
          className="
        flex
        justify-center
        gap-2"
        >
          {/* 1페이지가 아닐 때만 보임, 한페이지 앞으로 가기 */}
          {currentPage > 1 && (
            <Link
              href={pageHref(currentPage - 1)}
              className="admin-btn admin-btn-small"
            >
              이전
            </Link>
          )}

          {Array.from({ length: totalPages }, (_, index) => index + 1).map(
            (pageNumber) => (
              <Link
                key={pageNumber}
                href={pageHref(pageNumber)}
                aria-current={pageNumber === currentPage ? "page" : undefined}
                className={`admin-btn admin-btn-small ${
                  pageNumber === currentPage
                    ? "border-primary bg-primary text-white hover:bg-primary"
                    : ""
                }`}
              >
                {pageNumber}
              </Link>
            ),
          )}

          {/* 마지막 페이지가 아닐 때만 보임 */}
          {currentPage < totalPages && (
            <Link
              href={pageHref(currentPage + 1)}
              className="admin-btn admin-btn-small"
            >
              다음
            </Link>
          )}
        </nav>
      </section>
    </div>
  );
}
