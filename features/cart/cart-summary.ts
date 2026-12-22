import type { CartSelection } from "./cart";
import {
  calculateOrderTotals,
  readOrderSelection,
  type OrderCatalog,
} from "@/features/order/order-options";

// cart-preview.tsx랑 checkout-preview.tsx에서 같이 쓰는 계산 코드
// preview-cart.ts에서 읽은 ID를 서버에서 받은 DB 메뉴와 맞춰 본다
// 지금은 이 합계를 화면과 임시 주문 완료에 쓴다
// 실제 주문 저장을 붙일 때는 서버에서 금액을 다시 계산해야 한다
export function getCartSummary(
  items: CartSelection[],
  catalog: OrderCatalog,
) {
  const rows = items.map((item) => {
    // 저장한 ID로 사이즈랑 용기랑 고른 맛이랑 토핑을 찾는다
    const selection = readOrderSelection(
      {
        // readOrderSelection은 주소처럼 문자열을 받아서 숫자 ID를 문자열로 바꿔서 넘긴다
        // 용기가 null이면 주소에 용기가 없는 것과 같게 undefined로 넘긴다
        sizeId: String(item.sizeId),
        containerId:
          item.containerId === null ? undefined : String(item.containerId),
        flavorId: item.flavorIds.map(String),
      },
      catalog,
    );

    // 저장한 토핑 ID 중 지금 판매 중인 토핑만 찾는다
    const toppings = catalog.toppings.filter((topping) =>
      item.toppingIds.includes(topping.id),
    );

    // 맛 칸이 다 차 있고 저장한 토핑을 모두 찾았을 때 한 개의 값을 계산한다
    // 메뉴에서 빠진 항목이 있으면 합계를 null로 넘겨서 화면에서 확인할 수 있게 한다
    const totals =
      selection &&
      selection.flavors.length === selection.size.flavorCount &&
      toppings.length === item.toppingIds.length
        ? calculateOrderTotals(selection, toppings)
        : null;

    // 장바구니 한 줄마다 저장한 값과 찾은 메뉴와 한 개 합계를 같이 돌려준다
    return { item, selection, toppings, totals };
  });

  // 한 개 금액이랑 당류에 수량을 곱한 다음 전체 줄을 더한다
  const totalPrice = rows.reduce(
    (sum, { item, totals }) => sum + (totals?.price ?? 0) * item.quantity,
    0,
  );

  const totalSugar = rows.reduce(
    (sum, { item, totals }) =>
      sum + (totals?.nutrition.sugar ?? 0) * item.quantity,
    0,
  );

  // 판매가 끝난 메뉴가 들어간 줄이 하나라도 있으면 true  화면에서 주문하기를 막을 때 쓴다
  const hasUnavailableItem = rows.some(({ totals }) => totals === null);

  return { rows, totalPrice, totalSugar, hasUnavailableItem };
}
