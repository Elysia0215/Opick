import type { CartSelection } from "./cart";

// 토핑에서 담아 둔 임시 목록을 장바구니랑 주문서에서 같이 읽는다
// sessionStorage는 브라우저에 있어서 이 파일의 저장 함수는 화면에서 호출한다
// 연습용 ID로 만든 예전 장바구니가 DB 메뉴와 섞이지 않게 새 키를 쓴다
// STORAGE_KEY는 sessionStorage에 저장할 때 쓰는 이름
// CHANGE_EVENT는 목록이 바뀌었다고 화면에 알려 줄 때 쓰는 이벤트 이름
const STORAGE_KEY = "opick-db-preview-cart";
const CHANGE_EVENT = "opick-preview-cart-change";

// 저장된 장바구니 문자열을 꺼낸다
// 아직 아무것도 안 담았으면 빈 배열 문자열을 돌려준다
// 브라우저가 저장소를 막아 두면 에러 대신 null을 돌려준다
export function getPreviewCart(): string | null {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return null;
  }
}

// 저장된 문자열을 다시 장바구니 배열로 바꾼다
export function parsePreviewCart(raw: string): CartSelection[] {
  const items: unknown = JSON.parse(raw);

  // 누가 저장소 값을 직접 고쳐서 배열이 아니게 되면 에러를 낸다
  if (!Array.isArray(items)) {
    throw new Error("장바구니 목록 형식이 올바르지 않습니다.");
  }

  return items as CartSelection[];
}

// 장바구니를 바꾸는 함수는 전부 이 함수를 거친다
// update에는 지금 목록을 받아서 다음 목록을 돌려주는 함수를 넣는다
// 읽기 바꾸기 저장하기 알리기를 한 번에 한다
export function updatePreviewCart(
  update: (items: CartSelection[]) => CartSelection[],
): void {
  // 수량을 바꾸거나 담기 전에 지금 탭의 목록을 먼저 읽는다
  const raw = getPreviewCart();

  if (raw === null) {
    throw new Error("임시 장바구니를 열 수 없습니다.");
  }

  const nextItems = update(parsePreviewCart(raw));
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));

  // 새 목록을 저장했으니 지금 탭의 화면에도 다시 읽으라고 알려 준다
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

// cart-preview.tsx와 checkout-preview.tsx가 여기서 변경 이벤트를 받는다
// 화면에서 나가면 등록한 이벤트를 해제한다
export function subscribeToPreviewCart(onChange: () => void) {
  // 돌려주는 함수를 부르면 등록했던 이벤트를 지운다
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}
