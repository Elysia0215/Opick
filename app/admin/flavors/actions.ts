"use server"; // 서버에서만 실행

import { revalidatePath } from "next/cache"; // 화면을 새 데이터로 다시 그리기

import { pool } from "@/lib/db"; // db연결
import { requireAdmin } from "@/lib/admin"; // 관리자 검사
import type { FlavorStatus } from "@/types/flavor"; // 판매 상태 타입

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
