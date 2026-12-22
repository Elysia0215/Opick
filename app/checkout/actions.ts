"use server";

import type { CartSelection } from "@/features/cart/cart";
import { requireOrderUser } from "@/lib/order-auth";
import { OrderValidationError, saveMockOrder } from "@/lib/orders";

// 주문서의 회원번호와 지금 로그인한 회원이 같을 때만 주문을 저장한다
export async function submitMockOrder(
  memberId: number,
  attemptId: string,
  name: string,
  phone: string,
  items: CartSelection[],
  expectedPrice: number,
): Promise<{ orderId: number } | { error: string }> {
  const user = await requireOrderUser();
  if (user.member_id !== memberId) {
    return { error: "로그인 계정이 바뀌었습니다. 주문서를 다시 열어 주세요." };
  }

  try {
    return { orderId: await saveMockOrder(user.member_id, attemptId, name, phone, items, expectedPrice) };
  } catch (error) {
    if (error instanceof OrderValidationError) return { error: error.message };
    return { error: "주문을 저장하지 못했습니다. 다시 시도해 주세요." };
  }
}
