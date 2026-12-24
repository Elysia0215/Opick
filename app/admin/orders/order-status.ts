export const statusLabels: Record<string, string> = {
  paid: "주문완료",
  preparing: "준비중",
  ready: "픽업가능",
  done: "수령완료",
  canceled: "취소",
};

// 관리자 화면에서 지금 상태를 빼고 나머지 상태를 보여 준다
export function getAvailableStatuses(status: string) {
  return Object.keys(statusLabels).filter((option) => option !== status);
}

export function parseOrderId(value: unknown): number | null {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return null;
  const id = Number(value);
  return id >= 1 && id <= 2147483647 ? id : null;
}

export type OrderListQuery = { status: string; date: string; page: number };

export function orderListHref({ status, date, page }: OrderListQuery, orderId?: number, error?: string) {
  const query = new URLSearchParams();
  if (Object.hasOwn(statusLabels, status)) query.set("status", status);
  if (date) query.set("date", date);
  if (page > 1) query.set("page", String(page));
  if (orderId !== undefined) query.set("order", String(orderId));
  if (error) query.set("error", error);
  return query.size ? `/admin/orders?${query}` : "/admin/orders";
}
