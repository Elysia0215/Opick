// 16. 사이즈·용기 관리 (주소: /admin/sizes)
// [수정] 누른 줄은 주소로 기억: /admin/sizes?size=3 · /admin/sizes?container=2

import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { updateSize, updateContainer } from "./actions";
import type { Size, Container } from "@/types/admin";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminSizesPage({
  searchParams,
}: {
  searchParams: Promise<{ size?: string; container?: string }>;
}) {
  // 0. 관리자 확인 (꼭 맨 첫 줄): await requireAdmin();
  await requireAdmin();

  // 1. 주소에서 고치는 줄 번호 꺼내기 (글자 → 숫자)
  const { size, container } = await searchParams;
  const editSizeId = Number(size);
  const editContainerId = Number(container);

  const { rows: containers } = await pool.query<Container>(
    `SELECT container_id, container_name, extra_price
    FROM containers
    ORDER BY container_id`,
  );

  // 2. DB 에서 사이즈 · 용기 목록 가져오기
  const { rows: sizes } = await pool.query<Size>(
    `SELECT size_id, size_name, flavor_count, weight_g, weight_basis, price, sort_order
    FROM sizes
    ORDER BY sort_order, size_id`,
  );

  // 3. 고치는 중인 사이즈 · 용기 한 줄 찾기

  const editingSize = sizes.find((s) => s.size_id === editSizeId);
  const editingContainer = containers.find(
    (s) => s.container_id === editContainerId,
  );

  // 4. 화면 그리기
  //    사이즈 표: 이름 · 맛 개수 · 중량 · 가격 · [수정]
  //    용기 표: 이름 · 추가금 · [수정]
  //    사이즈 수정 폼 <form action={updateSize}> · 용기 수정 폼 <form action={updateContainer}>
  //    주의: 폼 칸은 value 말고 defaultValue

  // 5. 확인: 진짜 DB 라 테스트 전 채연님께 말하고, 끝나면 원래 값으로

  return (
    <div className="flex flex-col gap-8">
      <h1 className="admin-title">사이즈 · 용기 관리</h1>

      {/* 사이즈 표 */}
      <section className="admin-card">
        <h2 className="admin-card-title">사이즈</h2>
        <div className="admin-table-box">
          <table className="admin-table">
            <thead>
              <tr>
                <th>이름</th>
                <th>맛 개수</th>
                <th>중량</th>
                <th>가격</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {sizes.map((s) => (
                <tr
                  key={s.size_id}
                  className={s.size_id === editSizeId ? "bg-pink-50" : ""}
                >
                  <td>{s.size_name}</td>
                  <td>{s.flavor_count}개</td>
                  <td>{s.weight_g}g</td>
                  <td>{s.price.toLocaleString()}원</td>
                  <td>
                    <Link
                      href={`/admin/sizes?size=${s.size_id}`}
                      prefetch={false}
                      className="admin-btn admin-btn-small"
                    >
                      수정
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {editingSize && (
        <section className="admin-card">
          <h2 className="admin-card-title">
            사이즈 수정 • {editingSize.size_name}
          </h2>
          <form
            key={editingSize.size_id}
            action={updateSize}
            className="flex flex-wrap items-end gap-4"
          >
            <input type="hidden" name="size_id" value={editingSize.size_id} />
            <input
              type="hidden"
              name="weight_basis"
              value={editingSize.weight_basis}
            />

            <label className="flex flex-col gap-1">
              <span className="admin-label">이름</span>
              <input
                name="size_name"
                defaultValue={editingSize.size_name}
                className="admin-input"
                required
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="admin-label">맛 개수</span>
              <input
                name="flavor_count"
                type="number"
                min={1}
                defaultValue={editingSize.flavor_count}
                className="admin-input admin-input-small"
                required
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="admin-label">중량(g)</span>
              <input
                name="weight_g"
                type="number"
                min={1}
                defaultValue={editingSize.weight_g}
                className="admin-input admin-input-small"
                required
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="admin-label">가격(원)</span>
              <input
                name="price"
                type="number"
                min={0}
                defaultValue={editingSize.price}
                className="admin-input admin-input-small"
                required
              />
            </label>

            <button type="submit" className="admin-btn admin-btn-main">
              저장
            </button>
            <Link href="/admin/sizes" prefetch={false} className="admin-btn">
              취소
            </Link>
          </form>
        </section>
      )}

      {/* 용기 표 */}
      <section className="admin-card">
        <h2 className="admin-card-title">용기</h2>
        <div className="admin-table-box">
          <table className="admin-table">
            <thead>
              <tr>
                <th>이름</th>
                <th>추가금</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {containers.map((c) => (
                <tr
                  key={c.container_id}
                  className={
                    c.container_id === editContainerId ? "bg-pink-50" : ""
                  }
                >
                  <td>{c.container_name}</td>
                  <td>{c.extra_price.toLocaleString()}원</td>
                  <td>
                    <Link
                      href={`/admin/sizes?container=${c.container_id}`}
                      prefetch={false}
                      className="admin-btn admin-btn-small"
                    >
                      수정
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 용기 수정 폼 */}
      {editingContainer && (
        <section className="admin-card">
          <h2 className="admin-card-title">
            용기 수정 · {editingContainer.container_name}
          </h2>
          <form
            key={editingContainer.container_id}
            action={updateContainer}
            className="flex flex-wrap items-end gap-4"
          >
            <input
              type="hidden"
              name="container_id"
              value={editingContainer.container_id}
            />

            <label className="flex flex-col gap-1">
              <span className="admin-label">이름</span>
              <input
                name="container_name"
                defaultValue={editingContainer.container_name}
                className="admin-input"
                required
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="admin-label">추가금(원)</span>
              <input
                name="extra_price"
                type="number"
                min={0}
                defaultValue={editingContainer.extra_price}
                className="admin-input admin-input-small"
                required
              />
            </label>

            <button type="submit" className="admin-btn admin-btn-main">
              저장
            </button>
            <Link href="/admin/sizes" prefetch={false} className="admin-btn">
              취소
            </Link>
          </form>
        </section>
      )}
    </div>
  );
}
