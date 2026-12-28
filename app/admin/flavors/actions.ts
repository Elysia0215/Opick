"use server"; // 서버에서만 실행

import { revalidatePath } from "next/cache"; // 화면을 새 데이터로 다시 그리기

import { pool } from "@/lib/db"; // db연결
import { requireAdmin } from "@/lib/admin"; // 관리자 검사
import type { FlavorStatus } from "@/types/flavor"; // 판매 상태 타입
import { redirect } from "next/navigation"; // ➕ 추가
import {
  ALLERGENS,
  FLAVOR_CATEGORIES,
} from "@/features/flavors/flavor-filters"; // ➕ 추가

// 저장해도 되는 판매 상태 3개
const STATUS_LIST: FlavorStatus[] = ["on_sale", "sold_out", "hidden"];

//1. 판매 상태 바꾸기 ( 맛 번호, 새상태)
export async function changeFlavorStatus(
  flavorId: number,
  status: FlavorStatus,
): Promise<boolean> {
  await requireAdmin(); // 관리자가 아니면 여기서 멈춤

  // 맛 번호가 정수가 아니거나, 목록에 없는 상태면 저장 안함
  if (!Number.isInteger(flavorId) || !STATUS_LIST.includes(status)) {
    return false;
  }
  // 이 맛 번호의 판매 상태만 고침 ,($1 = status, $2 = flavorId)
  const result = await pool.query(
    `UPDATE flavors SET flavor_status = $1 WHERE flavor_id = $2`,
    [status, flavorId],
  );

  revalidatePath("/admin/flavors"); // 맛화면 새로 그리기 (다시 주서 확인)
  return result.rowCount === 1; // 1줄 바뀌었으면 성공(true)
}

// 2. 이달의 맛 켜고 끄기 (맛 번호, 켜면 true)
export async function changeFlavorMonthly(
  flavorId: number,
  isMonthly: boolean,
): Promise<boolean> {
  await requireAdmin();

  if (!Number.isInteger(flavorId) || typeof isMonthly !== "boolean") {
    return false;
  }

  const result = await pool.query(
    `UPDATE flavors SET is_monthly = $1 WHERE flavor_id = $2`,
    [isMonthly, flavorId],
  );

  revalidatePath("/admin/flavors");
  return result.rowCount === 1;
}

// ➕ 여기부터 추가 (#48 등록 · 수정 · 삭제) ─────────────────────────

// #region 🦄 도우미 함수 2개
// FormData = 폼에 적은 값을 모두 담은 상자. formData.get("칸 이름")으로 꺼냄
// readText   앞뒤 빈칸을 지운 글자로 꺼내기. 없으면 ""
// readNumber 숫자로 꺼내기. 비었거나 이상한 값이면 null
// #endregion
function readText(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

function readNumber(formData: FormData, name: string): number | null {
  const text = readText(formData, name);
  const value = Number(text);
  const isValid = text !== "" && value >= 0 && value <= 9999; // 글자면 NaN이라 false
  return isValid ? value : null;
}

// 3. 맛 저장하기. flavorId가 null이면 등록(INSERT), 숫자면 수정(UPDATE)
// 문제가 있으면 안내 글을 돌려주고, 성공하면 목록 화면으로 이동
export async function saveFlavor(
  flavorId: number | null,
  formData: FormData,
): Promise<string> {
  await requireAdmin(); // 관리자가 아니면 여기서 멈춤

  // ── 1) 폼에서 값 꺼내기 ──
  const name = readText(formData, "flavor_name");
  const nameEn = readText(formData, "name_en");
  const description = readText(formData, "description");
  const imageUrl = readText(formData, "image_url");
  const category = readText(formData, "category");
  const weight = readText(formData, "weight");
  const status = readText(formData, "flavor_status") as FlavorStatus;

  const calories = readNumber(formData, "calories");
  const sugar = readNumber(formData, "sugar_g");
  const protein = readNumber(formData, "protein_g");
  const fat = readNumber(formData, "saturated_fat_g");
  const sodium = readNumber(formData, "sodium_mg");

  // "초콜릿, 아몬드" → ["초콜릿", "아몬드"]
  // split = 쉼표로 자르기, filter = 빈 글자 빼기, Set = 겹치는 것 빼기
  const ingredients = [
    ...new Set(
      readText(formData, "ingredients")
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item !== ""),
    ),
  ];
  // getAll = 이름이 같은 체크박스 중 켜진 것 전부
  const allergens = formData
    .getAll("allergens")
    .map(String)
    .filter((item) => ALLERGENS.includes(item));
  const tagIds = formData
    .getAll("tag_ids")
    .map(Number)
    .filter(Number.isInteger);

  // ── 2) 검사하기. 이상하면 안내 글을 돌려주고 끝 ──
  if (flavorId !== null && !Number.isInteger(flavorId)) {
    return "맛 번호가 올바르지 않아요.";
  }
  if (name === "" || name.length > 50) {
    return "맛 이름을 1~50자로 적어 주세요.";
  }
  if (nameEn.length > 100) return "영문 이름은 100자까지 적을 수 있어요.";
  // startsWith = 이 글자로 시작하는지. 다른 주소는 손님 화면이 깨져서 막음
  if (
    imageUrl.length > 500 ||
    !(
      imageUrl.startsWith("https://www.baskinrobbins.co.kr/upload/") ||
      imageUrl.startsWith("/images/")
    )
  ) {
    return "이미지 주소는 배스킨라빈스 홈페이지 이미지나 /images/ 로 시작해야 해요.";
  }
  if (
    category === "all" ||
    !FLAVOR_CATEGORIES.some((item) => item.id === category)
  ) {
    return "카테고리를 골라 주세요.";
  }
  if (!["light", "medium", "heavy"].includes(weight)) {
    return "무게감을 골라 주세요.";
  }
  if (!STATUS_LIST.includes(status)) return "판매 상태를 골라 주세요.";
  if (
    calories === null ||
    sugar === null ||
    protein === null ||
    fat === null ||
    sodium === null
  ) {
    return "성분 5개를 0~9999 숫자로 모두 적어 주세요.";
  }
  if (!Number.isInteger(calories) || !Number.isInteger(sodium)) {
    return "칼로리와 나트륨은 소수점 없이 적어 주세요.";
  }
  if (ingredients.some((item) => item.length > 50)) {
    return "원물 이름은 하나에 50자까지 적을 수 있어요.";
  }

  // ── 3) DB에 저장하기 ──
  // 표 4개를 고치니까 한 묶음으로 처리 (중간에 실패하면 전부 취소)
  // BEGIN = 묶음 시작, COMMIT = 확정, ROLLBACK = 전부 취소
  const client = await pool.connect(); // 연결 하나 빌리기
  try {
    await client.query("BEGIN");

    // 등록과 수정에 똑같이 들어갈 값 12개. $1 ~ $12
    const values = [
      name,
      nameEn || null, // 비었으면 null
      description,
      imageUrl,
      category,
      weight,
      status,
      calories,
      sugar,
      protein,
      fat,
      sodium,
    ];

    let savedId = flavorId; // 저장한 맛 번호
    if (savedId === null) {
      // 등록. release_order = 제일 큰 순서 + 1 → 목록 맨 앞에 나옴
      // RETURNING = 방금 넣은 줄의 번호 돌려받기
      const created = await client.query<{ flavor_id: number }>(
        `INSERT INTO flavors
           (flavor_name, name_en, description, image_url, category, weight,
            flavor_status, calories, sugar_g, protein_g, saturated_fat_g, sodium_mg,
            release_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12,
            (SELECT COALESCE(MAX(release_order), 0) + 1 FROM flavors))
         RETURNING flavor_id`,
        values,
      );
      savedId = created.rows[0].flavor_id;
    } else {
      // 수정. 이 맛 번호 한 줄만 고침
      const updated = await client.query(
        `UPDATE flavors SET
           flavor_name = $1, name_en = $2, description = $3, image_url = $4,
           category = $5, weight = $6, flavor_status = $7, calories = $8,
           sugar_g = $9, protein_g = $10, saturated_fat_g = $11, sodium_mg = $12
         WHERE flavor_id = $13`,
        [...values, savedId],
      );
      if (updated.rowCount !== 1) {
        await client.query("ROLLBACK");
        return "이미 지워진 맛이에요.";
      }
      // 연결된 것은 지우고 아래에서 새로 넣기
      await client.query(
        "DELETE FROM flavor_ingredients WHERE flavor_id = $1",
        [savedId],
      );
      await client.query("DELETE FROM flavor_allergens WHERE flavor_id = $1", [
        savedId,
      ]);
      await client.query("DELETE FROM flavor_tags WHERE flavor_id = $1", [
        savedId,
      ]);
    }

    // unnest = 목록을 한 줄씩 펼치기. ["우유","대두"] → 2줄
    await client.query(
      `INSERT INTO flavor_ingredients (flavor_id, flavor_ingredient_name)
       SELECT $1, unnest($2::text[])`,
      [savedId, ingredients],
    );
    await client.query(
      `INSERT INTO flavor_allergens (flavor_id, allergen)
       SELECT $1, unnest($2::text[])`,
      [savedId, allergens],
    );
    // 진짜 있는 태그만 넣기. ANY = 목록 중에 하나라도 같으면
    await client.query(
      `INSERT INTO flavor_tags (flavor_id, tag_id)
       SELECT $1, tag_id FROM tags WHERE tag_id = ANY($2::int[])`,
      [savedId, tagIds],
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    // 23505 = 겹치면 안 되는 값이 겹쳤다는 PostgreSQL 오류 번호
    if ((error as { code?: string }).code === "23505") {
      return "같은 이름의 맛이 이미 있어요.";
    }
    console.error("맛 저장 오류", error);
    return "저장하지 못했어요. 잠시 뒤 다시 해 주세요.";
  } finally {
    client.release(); // 빌린 연결 돌려주기. 성공해도 실패해도 꼭 실행
  }

  revalidatePath("/admin/flavors"); // 목록을 새 데이터로
  redirect("/admin/flavors"); // 목록으로 이동
}

// 4. 맛 지우기. 주문된 적이 있거나 추천 메뉴에 든 맛은 안 지움
// EXISTS (SELECT ...) = 한 줄이라도 있으면 true
export async function deleteFlavor(flavorId: number): Promise<string> {
  await requireAdmin();
  if (!Number.isInteger(flavorId)) return "맛 번호가 올바르지 않아요.";

  const { rows } = await pool.query<{ ordered: boolean; recommended: boolean }>(
    `SELECT
       EXISTS (SELECT 1 FROM order_item_flavors WHERE flavor_id = $1) AS ordered,
       EXISTS (SELECT 1 FROM recommended_menu_flavors WHERE flavor_id = $1) AS recommended`,
    [flavorId],
  );
  if (rows[0].ordered) {
    return "주문된 적이 있는 맛이라 지울 수 없어요. 판매 상태를 숨김으로 바꿔 주세요.";
  }
  if (rows[0].recommended) {
    return "추천 메뉴에 들어 있는 맛이라 지울 수 없어요. 판매 상태를 숨김으로 바꿔 주세요.";
  }

  // 원물 · 알레르기 · 태그는 DB가 같이 지움 (ON DELETE CASCADE)
  await pool.query("DELETE FROM flavors WHERE flavor_id = $1", [flavorId]);

  revalidatePath("/admin/flavors");
  redirect("/admin/flavors");
}
