import { useCallback, useSyncExternalStore } from "react";
import type { CartSelection } from "./cart";

const CHANGE_EVENT = "opick-preview-cart-change";

// 같은 브라우저로 로그인해도 회원번호마다 다른 장바구니를 읽는다
function cartStorageKey(memberId: number): string {
  return `cart_${memberId}`;
}

// 저장된 장바구니 문자열을 꺼낸다
// 아직 아무것도 안 담았으면 빈 배열 문자열을 돌려준다
// 브라우저가 저장소를 막아 두면 에러 대신 null을 돌려준다
export function getPreviewCart(memberId: number): string | null {
  try {
    return window.localStorage.getItem(cartStorageKey(memberId)) ?? "[]";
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
  memberId: number,
  update: (items: CartSelection[]) => CartSelection[],
): void {
  // 수량을 바꾸거나 담기 전에 지금 로그인한 회원의 목록을 먼저 읽는다
  const raw = getPreviewCart(memberId);

  if (raw === null) {
    throw new Error("임시 장바구니를 열 수 없습니다.");
  }

  const nextItems = update(parsePreviewCart(raw));
  const key = cartStorageKey(memberId);
  window.localStorage.setItem(key, JSON.stringify(nextItems));

  // 새 목록을 저장했으니 지금 탭의 화면에도 다시 읽으라고 알려 준다
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: key }));
}

// 같은 탭과 다른 탭에서 현재 회원의 장바구니가 바뀌면 화면을 다시 읽는다
export function subscribeToPreviewCart(memberId: number, onChange: () => void) {
  const key = cartStorageKey(memberId);
  function handleCartChange(event: Event) {
    if ((event as CustomEvent<string>).detail === key) onChange();
  }
  function handleStorageChange(event: StorageEvent) {
    if (event.storageArea === window.localStorage && (event.key === key || event.key === null)) {
      onChange();
    }
  }

  window.addEventListener(CHANGE_EVENT, handleCartChange);
  window.addEventListener("storage", handleStorageChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, handleCartChange);
    window.removeEventListener("storage", handleStorageChange);
  };
}

// 서버에서 화면을 처음 그릴 때는 브라우저 저장소를 읽을 수 없다
function getServerSnapshot() {
  return undefined;
}

export function usePreviewCart(memberId: number) {
  const subscribe = useCallback(
    (onChange: () => void) => subscribeToPreviewCart(memberId, onChange),
    [memberId],
  );
  const getSnapshot = useCallback(() => getPreviewCart(memberId), [memberId]);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
