// topping-picker.tsx에서 담기 버튼을 눌렀을 때 보내는 값
// preview-cart.ts가 목록을 저장하면 cart-summary.ts가 ID를 읽어서 메뉴를 찾는다
export type CartSelection = {
  sizeId: number; // 고른 사이즈 ID
  flavorIds: number[]; // 맛 한 칸에 ID 하나라서 같은 맛도 여러 번 들어갈 수 있다
  containerId: number | null; // 고른 용기 ID  핸드팩은 null
  toppingIds: number[]; // 토핑을 고르지 않았으면 빈 배열
  quantity: number; // 이 조합을 몇 개 담는지
};

// 담을 때도 수량을 바꿀 때도 같은 줄을 찾으려고 이 키를 쓴다
export function combinationKey(selection: CartSelection): string {
  // sort는 원본을 바꾸니까 복사한 배열만 정렬한다
  // 맛을 바닐라 초코 순서로 고르든 초코 바닐라 순서로 고르든 같은 조합으로 보려고 ID를 작은 순서로 정렬한다
  const sortedFlavorIds = [...selection.flavorIds].sort((a, b) => a - b);
  const sortedToppingIds = [...selection.toppingIds].sort((a, b) => a - b);

  // 같은 조합은 수량이 달라도 한 줄에 합쳐져야 해서 키에 수량을 넣지 않는다
  // 배열을 문자열로 바꿔서 두 조합을 === 하나로 비교할 수 있게 한다
  return JSON.stringify([
    selection.sizeId,
    selection.containerId,
    sortedFlavorIds,
    sortedToppingIds,
  ]);
}

// 토핑 화면에서 기존 목록이랑 새 조합을 받아 다음 목록을 만든다
// 돌려준 목록은 preview-cart.ts에서 저장한다
export function addToCart(
  items: CartSelection[],
  selection: CartSelection,
): CartSelection[] {
  // 수량이 1보다 작거나 정수가 아니면 담지 않는다
  if (!Number.isSafeInteger(selection.quantity) || selection.quantity < 1) {
    return items;
  }
  // 원래 items 배열은 그대로 두고 바뀐 내용은 새 배열에 담는다
  // found는 같은 조합을 찾았는지 기억하는 값
  const nextItems: CartSelection[] = [];
  const selectionKey = combinationKey(selection);
  let found = false;

  for (const item of items) {
    if (combinationKey(item) === selectionKey) {
      // 같은 조합을 찾으면 그 줄의 수량을 올린다
      nextItems.push({
        ...item,
        quantity: item.quantity + selection.quantity,
      });
      found = true;
    } else {
      nextItems.push(item);
    }
  }
  // 끝까지 같은 조합을 못 찾았으면 새 줄을 추가한다
  if (!found) {
    nextItems.push({
      ...selection,
      // 배열은 복사해서 넣어야 나중에 원래 배열이 바뀌어도 장바구니 값이 같이 바뀌지 않는다
      flavorIds: [...selection.flavorIds],
      toppingIds: [...selection.toppingIds],
    });
  }
  return nextItems;
}

// 수정한 상품이 이미 사라졌으면 새 상품으로 담지 않고 알려 준다
export class MissingCartItemError extends Error {
  constructor() {
    super("수정할 상품을 찾을 수 없습니다. 장바구니를 다시 확인해 주세요.");
  }
}

export function replaceCartItem(
  items: CartSelection[],
  originalKey: string,
  selection: CartSelection,
): CartSelection[] {
  const original = items.find((item) => combinationKey(item) === originalKey);
  if (!original) {
    throw new MissingCartItemError();
  }

  // 수정할 때는 기존 항목의 수량을 그대로 가져간다
  const replacement = { ...selection, quantity: original.quantity };
  const replacementKey = combinationKey(replacement);
  const remaining = items.filter((item) => item !== original);

  // 바꾼 조합이 이미 있으면 평소 장바구니 담기와 같은 규칙으로 수량을 합친다
  if (remaining.some((item) => combinationKey(item) === replacementKey)) {
    return addToCart(remaining, replacement);
  }

  return items.map((item) => item === original ? replacement : item);
}
