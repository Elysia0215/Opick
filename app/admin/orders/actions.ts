"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { pool } from "@/lib/db";
import { getAvailableStatuses, orderListHref, type OrderListQuery } from "./order-status";

export async function changeOrderStatus(
  orderId: number,
  currentStatus: string,
  listQuery: OrderListQuery | undefined,
  formData: FormData,
) {
  // 화면을 거치지 않고 요청해도 관리자 권한부터 다시 확인한다
  await requireAdmin();

  if (!Number.isInteger(orderId) || orderId < 1 || orderId > 2147483647) {
    redirect("/admin/orders");
  }

  const path = `/admin/orders/${orderId}`;
  // 목록에서 수정했다면 같은 필터와 상세 패널로 돌아간다
  const returnTo = (error?: string) => listQuery === undefined
    ? (error ? `${path}?error=${error}` : path)
    : orderListHref(listQuery, orderId, error);
  const nextStatus = formData.get("nextStatus");
  const canChange =
    typeof nextStatus === "string" &&
    getAvailableStatuses(currentStatus).includes(nextStatus);

  if (!canChange) redirect(returnTo("invalid"));

  // 화면을 연 뒤 다른 사람이 상태를 바꿨다면 덮어쓰지 않는다
  let changed: boolean;
  try {
    const result = await pool.query(
      `UPDATE public.orders
       SET order_status = $1
       WHERE order_id = $2 AND order_status = $3`,
      [nextStatus, orderId, currentStatus],
    );
    changed = result.rowCount === 1;
  } catch (error) {
    console.error("관리자 주문 상태 변경 실패", error);
    redirect(returnTo("save"));
  }

  if (!changed) redirect(returnTo("stale"));

  // 관리자 화면과 고객 주문 화면에서 새 상태가 보이게 갱신한다
  revalidatePath("/admin/orders");
  revalidatePath(path);
  revalidatePath("/mypage");
  revalidatePath(`/orders/${orderId}/complete`);
  redirect(returnTo());
}
