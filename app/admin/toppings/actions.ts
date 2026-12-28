"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { pool } from "@/lib/db";
import { fields } from "./fields";

export async function saveTopping(id: number, version: string, change: FormData | boolean) {
  // 화면을 열어 둔 사이에 로그아웃했을 수도 있어서 저장할 때도 권한을 확인한다
  await requireAdmin();

  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
    return { error: "토핑 번호를 확인해 주세요." };
  }

  const values: number[] = [];
  if (typeof change !== "boolean") {
    const form = change;
    for (const field of fields) {
      const raw = form.get(field.name);
      // 빈칸을 바로 숫자로 바꾸면 0이 돼서 먼저 입력한 값이 있는지 확인한다
      if (typeof raw !== "string" || !raw.trim()) {
        return { error: `${field.label} 값을 입력해 주세요.` };
      }
      const value = Number(raw);
      const grams = field.unit === "g";
      const valid = grams
        ? Number.isInteger(value * 10) && value <= 9999.9
        : Number.isInteger(value) && value <= 2147483647;
      if (!valid || value < 0) {
        return { error: `${field.label} 값을 다시 확인해 주세요.` };
      }
      values.push(value);
    }
  }

  // 스위치를 누를 때는 판매 여부만 저장해서 수정 중인 가격이 같이 바뀌지 않게 한다
  // 다른 관리자가 먼저 고친 토핑이면 처음 읽었던 버전과 달라져서 저장되지 않는다
  let nextVersion: string;
  try {
    const result = typeof change === "boolean"
      ? await pool.query<{ version: string }>(
          `UPDATE public.toppings SET is_active = $1
           WHERE topping_id = $2 AND xmin::text = $3
           RETURNING xmin::text AS version`,
          [change, id, version],
        )
      : await pool.query<{ version: string }>(
          `UPDATE public.toppings
           SET price = $1, calories = $2, sugar_g = $3, protein_g = $4,
               saturated_fat_g = $5, sodium_mg = $6
           WHERE topping_id = $7 AND xmin::text = $8
           RETURNING xmin::text AS version`,
          [...values, id, version],
        );
    if (result.rowCount !== 1) {
      return { error: "토핑 정보가 바뀌었어요. 새로고침 후 다시 확인해 주세요." };
    }
    nextVersion = result.rows[0].version;
  } catch {
    return { error: "저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }

  // 토핑 가격과 성분으로 합계를 계산하는 화면도 새 값을 읽게 한다
  revalidatePath("/admin/toppings");
  revalidatePath("/order/toppings");
  revalidatePath("/cart");
  revalidatePath("/checkout");
  return { version: nextVersion };
}
