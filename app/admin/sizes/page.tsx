// 16. 사이즈·용기 관리 (주소: /admin/sizes)
// [수정] 누른 줄은 주소로 기억: /admin/sizes?size=3 · /admin/sizes?container=2

import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { updateSize, updateContainer } from "./actions";
import type { Size, Container } from "@/types/admin";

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

  // 2. DB 에서 사이즈 · 용기 목록 가져오기
  const { rows: sizes } = await pool.query<Size>(
    `SELECT size_id, size_name, flavor_count, weight_g, weight_basis, price, sort_order
    FROM sizes
    ORDER BY sort_order, size_id`,
  );

  // 3. 고치는 중인 사이즈 · 용기 한 줄 찾기
  const { rows: containers } = await pool.query<Container>(
    `SELECT container_id, container_name, extra_price
  FROM containers
  ORDER BY container_id`,
  );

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
    <div>
      <h1>사이즈 · 용기 관리</h1>
      <p>
        사이즈 {sizes.length}개 · 용기 {containers.length}개
      </p>
      <p>
        고치는 중: {editingSize?.size_name ?? "없음"} /{" "}
        {editingContainer?.container_name ?? "없음"}
      </p>
    </div>
  );
}
