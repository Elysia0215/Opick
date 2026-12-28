// 📄 app/admin/flavors/[id]/page.tsx
// 맛 수정 화면. 주소: /admin/flavors/맛번호
// 폴더 이름 [id] = 주소의 그 자리에 오는 값을 id로 받음. /admin/flavors/17 → id = "17"

import { notFound } from "next/navigation"; // 404 화면 보여 주기

import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import FlavorForm, { type FlavorDetail, type Tag } from "../FlavorForm";

// #region 🖼️ 화면 그림
// 맛 수정                    ← h1. 큰 제목
// [ 원래 값이 채워진 폼 ]      ← FlavorForm. 제목과 24px
// #endregion

// #region 🦄 첫 줄 뜯어보기
// { params }                       Next.js가 넘겨주는 주소 정보 꺼내기
// params: Promise<{ id: string }>  조금 기다려야 오는 값(Promise). 안에 id 글자가 있음
// #endregion
export default async function EditFlavorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin(); // 관리자가 아니면 여기서 멈춤

  const { id } = await params; // 주소에서 맛 번호 꺼내기 (글자)
  // /^\d{1,9}$/ = 숫자 1~9자리인지 검사. 아니면 404
  if (!/^\d{1,9}$/.test(id)) notFound();

  // #region 🗂️ 어느 표에서 뭘 가져오나
  // flavors f            맛 기본 정보. 맛 하나 = 1줄   (f = 짧은 별명)
  //   flavor_id            맛 번호            17
  //   flavor_name          맛 이름            "엄마는 외계인"
  //   name_en              영문 이름          없으면 null
  //   description          소개 글            없으면 null
  //   image_url            이미지 주소
  //   category             카테고리           "chocolate"
  //   weight               무게감             "light" | "medium" | "heavy"
  //   flavor_status        판매 상태          "on_sale"
  //   calories, sodium_mg  칼로리, 나트륨      정수
  //   sugar_g, protein_g, saturated_fat_g     당류, 단백질, 포화지방 (소수 한 자리)
  //
  // flavor_ingredients   원물. 맛 하나 = 여러 줄      → ingredients ["초콜릿", "아몬드"]
  // flavor_allergens     알레르기. 맛 하나 = 여러 줄   → allergens   ["우유", "대두"]
  // flavor_tags          맛과 태그를 잇는 표. 여러 줄  → tag_ids     [1, 3]
  //   세 표 모두 flavor_id로 flavors와 이어짐
  // #endregion

  // #region 🦄 SQL
  // $1         아래 [Number(id)]의 값이 들어가는 자리. 주소의 글자를 SQL에 직접 안 붙여서 안전함
  // ::float8   NUMERIC은 글자("17.0")로 와서 숫자(17)로 바꾸기
  // ARRAY(SELECT ...)   다른 표의 여러 줄을 목록 하나로 묶기 → ["우유", "대두"]
  // 예를들어 17,우유 17,대두라는 테이블을 한줄로 , 콤마로 엮어서 가져옴
  // #endregion

  // FlavorDetail과 순서는 달라도 되고 이름만 같으면 됨 (이름이 틀려도 에러는 안 나고 그 칸만 비어 보임)

  const { rows } = await pool.query<FlavorDetail>(
    `SELECT
       f.flavor_id, f.flavor_name, f.name_en, f.description, f.image_url,
       f.category, f.weight, f.flavor_status, f.calories, f.sodium_mg,
       f.sugar_g::float8 AS sugar_g,
       f.protein_g::float8 AS protein_g,
       f.saturated_fat_g::float8 AS saturated_fat_g,
       ARRAY(SELECT flavor_ingredient_name FROM flavor_ingredients
             WHERE flavor_id = f.flavor_id ORDER BY flavor_ingredient_id) AS ingredients,
       ARRAY(SELECT allergen FROM flavor_allergens
             WHERE flavor_id = f.flavor_id) AS allergens,
       ARRAY(SELECT tag_id FROM flavor_tags
             WHERE flavor_id = f.flavor_id) AS tag_ids
     FROM flavors f
     WHERE f.flavor_id = $1`,
    [Number(id)],
  );
  const flavor = rows[0]; // 첫 줄. 없으면 undefined
  if (!flavor) notFound();

  // 고를 수 있는 태그 목록. 등록 화면과 같음
  const { rows: tags } = await pool.query<Tag>(
    "SELECT tag_id, tag_name FROM tags ORDER BY tag_id",
  );

  return (
    // flex flex-col = 위아래로 쌓기, gap-6 = 사이 24px
    <div className="flex flex-col gap-6">
      <h1 className="admin-title">맛 수정</h1>
      {/* flavor={flavor} = 지금 값이 채워진 채로 시작 */}
      <FlavorForm flavor={flavor} tags={tags} />
    </div>
  );
}
