import { combinationKey, type CartSelection } from "@/features/cart/cart";

// 픽업 매장이 한 곳이라 주문서와 완료 화면에서 같은 이름을 보여 준다
export const previewPickupStore = "OPICK 매장";

// 결제를 기다리는 동안 같은 조합을 더 담았으면 결제한 수량만 뺀다
export function removePaidCartItems(
  items: CartSelection[],
  paidItems: CartSelection[],
): CartSelection[] {
  // 사이즈와 용기와 맛과 토핑이 같은 조합을 찾아 결제한 개수만 뺀다
  const paidQuantities = new Map(paidItems.map((item) => [combinationKey(item), item.quantity]));
  return items.flatMap((item) => {
    const quantity = item.quantity - (paidQuantities.get(combinationKey(item)) ?? 0);
    // 전부 결제한 줄만 없애고 남은 수량이 있으면 장바구니에 그대로 둔다
    if (quantity <= 0) return [];
    return [quantity === item.quantity ? item : { ...item, quantity }];
  });
}
