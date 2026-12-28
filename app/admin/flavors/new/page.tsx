// 📄 app/admin/flavors/new/page.tsx
// 맛 등록 화면. 주소: /admin/flavors/new

import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import FlavorForm, { type Tag } from "../FlavorForm"; // .. = 한 폴더 위

// #region 🖼️ 화면 그림
// 맛 등록              ← h1. 큰 제목
// [ 빈 입력 폼 ]        ← FlavorForm. 제목과 24px
// #endregion

// async = 안에서 await를 쓰는 함수. DB 답을 기다려야 해서 필요
export default async function NewFlavorPage() {
  await requireAdmin(); // 관리자가 아니면 여기서 멈춤

  // 고를 수 있는 태그 목록 (달콤, 상큼 ...)
  // { rows: tags } = 결과에서 rows를 꺼내서 이름을 tags로 바꾸기
  const { rows: tags } = await pool.query<Tag>(
    "SELECT tag_id, tag_name FROM tags ORDER BY tag_id",
  );

  return (
    // flex flex-col = 위아래로 쌓기, gap-6 = 사이 24px
    <div className="flex flex-col gap-6">
      <h1 className="admin-title">맛 등록</h1>
      {/* flavor={null} = 새로 만드는 거라 채울 값이 없음 */}
      <FlavorForm flavor={null} tags={tags} />
    </div>
  );
}
