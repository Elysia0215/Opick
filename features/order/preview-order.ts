import { combinationKey } from "@/features/cart/cart";
import { getCartSummary } from "@/features/cart/cart-summary";
import {
  getPreviewCart,
  parsePreviewCart,
  updatePreviewCart,
} from "@/features/cart/preview-cart";
import type { OrderCatalog } from "./order-options";

// orderKeyPrefix는 완료 정보를 sessionStorage에 저장할 때 이름 앞에 붙이는 말
// previewPickupStore는 아직 매장을 고를 수 없어서 임시로 정해 둔 픽업 매장 이름
const orderKeyPrefix = "opick-preview-order";
export const previewPickupStore = "OPICK 매장";

// 완료 화면에 보여 줄 주문 상품 한 줄
// 장바구니는 ID만 저장하지만 여기서는 이름과 줄 금액까지 글자로 남겨 둔다
type PreviewOrderItem = {
  key: string;
  sizeName: string;
  containerName: string | null;
  flavorNames: string[];
  toppingNames: string[];
  quantity: number;
  linePrice: number;
};

// 임시 주문 한 건  연락처는 전부 남기지 않고 끝 네 자리만 남긴다
type PreviewOrder = {
  id: string;
  name: string;
  phoneLastFour: string;
  totalPrice: number;
  items: PreviewOrderItem[];
};

// 주문서에서 버튼을 누르면 지금 탭의 장바구니 내용으로 임시 주문 완료 정보를 만든다
export function completePreviewOrder(
  nameInput: string,
  phoneInput: string,
  catalog: OrderCatalog,
  selectedKeys?: ReadonlySet<string>,
): string {
  // 이름은 앞뒤 공백을 지우고 연락처는 공백과 괄호와 하이픈을 지워서 숫자만 남긴다
  const name = nameInput.trim();
  const phone = phoneInput.replace(/[\s()-]/g, "");

  // 이름이 비었거나 50자를 넘으면 에러를 던져서 주문서에 문구가 나오게 한다
  if (name.length === 0 || name.length > 50) {
    throw new Error("이름을 1자 이상 50자 이하로 입력해 주세요.");
  }

  // 연락처는 맨 앞 +는 있어도 되고 숫자 8자리부터 15자리까지만 받는다
  if (!/^\+?[0-9]{8,15}$/.test(phone)) {
    throw new Error("연락처를 다시 확인해 주세요.");
  }

  const raw = getPreviewCart();

  if (raw === null) {
    throw new Error("장바구니를 열 수 없습니다.");
  }

  // 버튼을 누를 때도 장바구니를 다시 읽어서 빈 주문이나 찾을 수 없는 조합을 막는다
  const { rows, totalPrice, hasUnavailableItem } = getCartSummary(
    parsePreviewCart(raw).filter((item) => !selectedKeys || selectedKeys.has(combinationKey(item))),
    catalog,
  );

  if (rows.length === 0 || hasUnavailableItem) {
    throw new Error("장바구니에서 상품을 다시 확인해 주세요.");
  }

  // 완료 화면에서 쓸 모양으로 한 줄씩 바꾼다
  const items = rows.map(({ item, selection, toppings, totals }) => {
    if (!selection || !totals) {
      throw new Error("장바구니에서 상품을 다시 확인해 주세요.");
    }

    // 장바구니를 비운 뒤에도 주문 완료 화면에서 이름과 금액을 볼 수 있게 따로 남긴다
    return {
      key: combinationKey(item),
      sizeName: selection.size.name,
      containerName: selection.container?.name ?? null,
      flavorNames: selection.flavors.map((flavor) => flavor.name),
      toppingNames: toppings.map((topping) => topping.name),
      quantity: item.quantity,
      linePrice: totals.price * item.quantity,
    };
  });

  // 브라우저가 만들어 주는 겹치지 않는 랜덤 ID를 주문번호로 쓴다
  const id = window.crypto.randomUUID();
  const order: PreviewOrder = {
    id,
    name,
    phoneLastFour: phone.slice(-4),
    totalPrice,
    items,
  };

  // 저장 이름은 opick-preview-order:주문ID 모양이 된다
  const key = `${orderKeyPrefix}:${id}`;

  try {
    // 완료 정보를 먼저 저장하고 결제한 상품만 장바구니에서 뺀다
    window.sessionStorage.setItem(key, JSON.stringify(order));

    try {
      const paidKeys = new Set(rows.map(({ item }) => combinationKey(item)));
      updatePreviewCart((current) => current.filter((item) => !paidKeys.has(combinationKey(item))));
    } catch (error) {
      // 결제한 상품을 빼지 못하면 방금 남긴 완료 정보도 지운다
      window.sessionStorage.removeItem(key);
      throw error;
    }
  } catch {
    throw new Error("모의 결제를 완료하지 못했습니다. 다시 시도해 주세요.");
  }

  // 주문서는 이 ID로 /orders/주문ID/complete 주소를 만든다
  return id;
}

// 완료 화면은 같은 주문 ID에서 저장 문자열이 바뀔 때만 다시 그린다
export function getPreviewOrderSnapshot(id: string): string | null {
  try {
    return window.sessionStorage.getItem(`${orderKeyPrefix}:${id}`);
  } catch {
    return null;
  }
}

// 저장된 문자열을 주문 객체로 바꾼다
// 주소의 ID와 저장된 ID가 다르거나 모양이 이상하면 null을 돌려준다
export function parsePreviewOrder(raw: string, id: string): PreviewOrder | null {
  try {
    const order: PreviewOrder = JSON.parse(raw);
    return order.id === id && Array.isArray(order.items) ? order : null;
  } catch {
    return null;
  }
}
