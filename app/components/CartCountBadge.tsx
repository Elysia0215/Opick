"use client";

import { parsePreviewCart, usePreviewCart } from "@/features/cart/preview-cart";

export default function CartCountBadge({ memberId }: { memberId: number }) {
  // 장바구니 화면이랑 같은 함수를 써서 지금 로그인한 회원이 담은 상품을 가져온다
  // 다른 탭에서 수량을 바꾸거나 결제한 상품이 빠져도 여기서 다시 읽어 온다
  const raw = usePreviewCart(memberId);

  // 처음 화면이 뜰 때는 아직 브라우저에 저장한 값을 읽기 전이라 숫자를 잠깐 숨긴다
  if (!raw) return null;

  let count = 0;
  try {
    // 같은 조합을 두 번 담으면 목록에는 한 줄로 보이지만 실제로 담은 개수는 두 개다
    // 그래서 체크한 상품과 상관없이 장바구니에 있는 상품의 수량을 전부 더한다
    for (const item of parsePreviewCart(raw)) {
      if (!Number.isSafeInteger(item?.quantity) || item.quantity < 1) continue;
      count += item.quantity;
    }
  } catch {
    // 저장된 값을 읽지 못해도 헤더에 있는 다른 메뉴는 계속 쓸 수 있게 한다
    return null;
  }

  // 마지막 상품까지 지우면 숫자도 같이 사라진다
  if (count === 0) return null;

  return (
    <span
      aria-live="polite"
      className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-pink-700 px-1.5 text-xs font-bold tabular-nums text-white"
    >
      {count}<span className="sr-only">개</span>
    </span>
  );
}
