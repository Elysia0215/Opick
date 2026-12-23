// #48
// - 목록 · 검색 · 등록 · 수정 · 삭제, 성분표 · 태그 입력
// - 판매중 · 품절 · 숨김
// → 이 파일은 그중 1단계 "목록"만. 검색은 2단계, 판매 상태 바꾸기는 3단계

//추가
import Link from "next/link"; // link 연결, 새로고침 없이 이동하는 링크

import { pool } from "@/lib/db"; //DB연결 묶음
import { requireAdmin } from "@/lib/admin"; // 어드민 권한있는 유저 정보 돌려줌
import { FLAVOR_STATUS } from "@/lib/flavor-status"; // 판매상태 한글글자 + 배지색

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
>;

// 한 t PAGE_SIZE = 10;

export default async function AdminFlavorsPage() {
  // 관리자 페이지는 무조건 권한 확인, !일시 다른 화면으로
  await requireAdmin();
  // 결과에서 rows 꺼내, flavors로 씀
  const { rows: flavors } = await pool.query<FlavorRow>(
    "SELECT flavor_id, flavor_name, category, calories, flavor_status,is_monthly FROM flavors ORDER BY release_order DESC NULLS LAST",
  );

  return (
    <div className="flex flex-col gap-6">
      <h1 className="admin-title">맛 관리</h1>
      <p className="text-sm text-gray-600">전체 {flavors.length}개 </p>

      <div className="admin-table-box">
        <table className="admin-table">
          <thead>
            <tr>
              {/* 머리줄 */}
              <th>맛 이름</th>
              <th>카테고리</th>
              <th>칼로리</th>
              <th>판매 상태</th>
              <th>이달의 맛</th>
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
              const status = FLAVOR_STATUS[flavor.flavor_status];

              return (
                // 줄 구분칸
                <tr key={flavor.flavor_id}>
                  <td>{flavor.flavor_name}</td>
                  {/* ?. = 없으면 에러 내지 말고 undefined, ?? "-" = 없으면 대신 - 보여 줌 */}
                  <td>{category?.label ?? "-"}</td>
                  <td>{flavor.calories}kcal</td>
                  <td>
                    {/* 백틱(`) 안의 ${ }에 색 이름이 들어감 → "admin-badge admin-badge-soldout" */}
                    <span className={`admin-badge ${status.badge}`}>
                      {status.label}
                    </span>
                  </td>
                  {/* is_monthly = 이달의 맛이면 true. 조건 ? 참일 때 : 거짓일 때 */}
                  <td>{flavor.is_monthly ? "이달의 맛" : "-"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
