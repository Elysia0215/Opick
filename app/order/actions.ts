"use server";

import type { ToppingOption } from "@/features/order/order-options";
import { pool } from "@/lib/db";
import { requireOrderUser } from "@/lib/order-auth";

// 화면을 오래 열어 뒀을 때 새로 품절된 맛이 있는지 서버에서 다시 확인한다
export async function checkOrderOptions(memberId: number, flavorIds: number[], toppings: ToppingOption[]) {
  const { member_id: currentMemberId } = await requireOrderUser();
  if (currentMemberId !== memberId) {
    return "로그인 계정이 바뀌었습니다. 화면을 다시 열어 주세요.";
  }

  if (!Array.isArray(flavorIds) || flavorIds.length === 0 ||
      flavorIds.some((id) => !Number.isSafeInteger(id) || id < 1 || id > 2147483647)) {
    return "주문할 맛을 다시 확인해 주세요.";
  }

  // 같은 맛을 여러 칸 골랐어도 판매 상태는 맛 하나마다 한 번만 확인한다
  const ids = [...new Set(flavorIds)];
  const { rows } = await pool.query(
    `SELECT flavor_id
       FROM public.flavors
      WHERE flavor_id = ANY($1::int[])
        AND flavor_status = 'on_sale'
        AND serving_size_g = 115`,
    [ids],
  );

  if (rows.length !== ids.length) {
    return "품절되었거나 판매가 끝난 맛이 있습니다. 주문할 맛을 다시 골라 주세요.";
  }

  // 다른 기기에서 토핑 가격을 바꾼 경우에도 이전 금액을 보고 담지 않게 한다
  if (!Array.isArray(toppings)) return "토핑을 다시 골라 주세요.";
  if (toppings.length === 0) return null;
  const toppingIds = toppings.map((item) => item?.id);
  if (toppingIds.some((id) => !Number.isInteger(id) || id < 1 || id > 2147483647)) {
    return "토핑을 다시 골라 주세요.";
  }
  const result = await pool.query<{ topping_id: number; price: number }>(
    `SELECT topping_id, price FROM public.toppings
     WHERE is_active AND topping_id = ANY($1::int[])`,
    [toppingIds],
  );
  const prices = new Map(result.rows.map((row) => [row.topping_id, row.price]));
  if (toppings.some((item) => !prices.has(item.id) || prices.get(item.id) !== item.price)) {
    return "토핑 판매 상태나 가격이 바뀌었어요. 확인 후 다시 담아 주세요.";
  }
  return null;
}
