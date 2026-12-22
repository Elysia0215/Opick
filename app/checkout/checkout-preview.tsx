// 폼 제출과 sessionStorage 읽기를 해야 해서 클라이언트 컴포넌트로 만든다
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { combinationKey, type CartSelection } from "@/features/cart/cart";
import { getCartSummary } from "@/features/cart/cart-summary";
import {
  getPreviewCart,
  parsePreviewCart,
  subscribeToPreviewCart,
} from "@/features/cart/preview-cart";
import {
  completePreviewOrder,
  previewPickupStore,
} from "@/features/order/preview-order";
import type { OrderCatalog } from "@/features/order/order-options";

// 가격을 천 단위마다 쉼표를 찍은 모양으로 바꿔 주는 도구
const won = new Intl.NumberFormat("ko-KR");

// 같은 폴더의 page.tsx에서 서버가 읽어 온 DB 메뉴를 받는다
// 장바구니에 담았던 조합은 같은 탭의 sessionStorage에서 다시 읽는다
export default function CheckoutPreview({
  catalog,
  selectedKeys,
}: {
  catalog: OrderCatalog;
  selectedKeys?: string[];
}) {
  const router = useRouter();
  const selectedKeySet = selectedKeys ? new Set(selectedKeys) : undefined;
  // 결제에 실패했을 때 보여 줄 문구
  const [error, setError] = useState("");
  // 결제가 끝나면 완료 화면 주소를 넣어 둔다  null이면 아직 결제 전
  const [completedPath, setCompletedPath] = useState<string | null>(null);

  // preview-cart.ts에 저장된 조합과 수량을 /cart 화면과 같이 사용한다
  // 저장값을 읽기 전까지만 로딩 문구를 보여 준다
  const raw = useSyncExternalStore<string | null | undefined>(
    subscribeToPreviewCart,
    getPreviewCart,
    () => undefined,
  );

  // 모의 결제 버튼을 눌렀을 때 실행된다  실제 돈은 나가지 않는다
  function handleMockPayment(event: FormEvent<HTMLFormElement>) {
    // 폼을 서버로 보내면서 새로고침되는 기본 동작을 막는다
    event.preventDefault();

    // 이미 결제가 끝났으면 버튼을 또 눌러도 다시 실행하지 않는다
    if (completedPath) {
      return;
    }

    // 폼 안의 input name 값으로 이름과 연락처를 꺼낼 수 있다
    const formData = new FormData(event.currentTarget);
    setError("");

    try {
      // preview-order.ts에서 입력값과 담은 목록을 확인하고 완료 화면에 보여 줄 내용을 저장한다
      const orderId = completePreviewOrder(
        String(formData.get("name") ?? ""),
        String(formData.get("phone") ?? ""),
        catalog,
        selectedKeySet,
      );

      // 저장이 끝나면 결제한 상품이 장바구니에서 빠지면 완료 화면으로 바로 간다
      const path = `/orders/${orderId}/complete`;
      setCompletedPath(path);
      router.replace(path);
      // preview-order.ts에서 던진 에러 문구가 있으면 그대로 보여 주고 없으면 기본 문구를 보여 준다
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "모의 결제를 완료하지 못했습니다.",
      );
    }
  }

  // 결제가 끝난 뒤에는 주문서 대신 완료 안내를 보여 준다
  if (completedPath) {
    return (
      <p className="mt-4" role="status">
        결제가 끝났습니다.{" "}
        <Link href={completedPath} className="underline">
          주문 완료 보기
        </Link>
      </p>
    );
  }

  // 아래 세 가지는 cart-preview.tsx와 같다  로딩 중  저장소 못 엶  목록 못 읽음
  if (raw === undefined) {
    return <p className="mt-4">주문 내용을 불러오는 중입니다.</p>;
  }

  if (raw === null) {
    return (
      <p role="alert" className="mt-4">
        장바구니를 열 수 없습니다.
      </p>
    );
  }

  let items: CartSelection[];

  try {
    items = parsePreviewCart(raw);
  } catch {
    return (
      <p role="alert" className="mt-4">
        담아 둔 목록을 읽을 수 없습니다.
      </p>
    );
  }

  // cart-summary.ts를 같이 써서 장바구니에서 본 금액이 주문서에도 그대로 나온다
  const { rows, totalPrice, hasUnavailableItem } = getCartSummary(
    items.filter(
      (item) => !selectedKeySet || selectedKeySet.has(combinationKey(item)),
    ),
    catalog,
  );

  // 주소를 직접 열었을 때 빈 장바구니면 먼저 상품을 담으러 보낸다
  if (rows.length === 0 || hasUnavailableItem) {
    return (
      <section className="mt-6 rounded-lg border p-4">
        <p>
          {hasUnavailableItem
            ? "장바구니에서 주문할 상품을 다시 확인해 주세요."
            : "주문할 상품이 없습니다."}
        </p>
        <Link href="/cart" className="mt-3 inline-block underline">
          장바구니로 돌아가기
        </Link>
      </section>
    );
  }

  return (
    // 제출하면 handleMockPayment가 실행된다
    <form method="post" onSubmit={handleMockPayment} className="mt-6 space-y-6">
      {/* 장바구니에 담긴 조합을 한 줄씩 보여 준다  가격은 한 개 가격에 수량을 곱한 값 */}
      <section aria-labelledby="checkout-summary-title">
        <h2 id="checkout-summary-title" className="font-bold">
          주문 요약
        </h2>

        <ul className="mt-3 divide-y rounded-lg border px-4">
          {rows.map(({ item, selection, toppings, totals }) => (
            <li key={combinationKey(item)} className="py-3">
              <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                <p className="font-semibold">
                  {selection?.size.name} ·{" "}
                  {selection?.container?.name ?? "용기 없음"}
                </p>
                <p>{won.format((totals?.price ?? 0) * item.quantity)}원</p>
              </div>
              <p className="mt-1 text-sm">
                맛 {selection?.flavors.map((flavor) => flavor.name).join(", ")}
              </p>
              <p className="text-sm">
                토핑{" "}
                {toppings.map((topping) => topping.name).join(", ") || "없음"}
              </p>
              <p className="text-sm">수량 {item.quantity}개</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="checkout-contact-title">
        <h2 id="checkout-contact-title" className="font-bold">
          주문자 정보
        </h2>

        {/* 이름이랑 연락처는 폼에서 읽고 완료 화면에는 연락처 끝 네 자리만 보여 준다 */}
        <label className="mt-3 block">
          <span className="block text-sm font-medium">이름</span>
          <input
            type="text"
            name="name"
            autoComplete="name"
            placeholder="이름"
            required
            maxLength={50}
            className="mt-1 w-full rounded-md border px-3 py-2"
          />
        </label>

        <label className="mt-3 block">
          <span className="block text-sm font-medium">연락처</span>
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            placeholder="010-0000-0000"
            required
            maxLength={24}
            className="mt-1 w-full rounded-md border px-3 py-2"
          />
        </label>
      </section>

      {/* 픽업 매장은 아직 고를 수 없어서 preview-order.ts에 정해 둔 매장 한 곳을 보여 준다 */}
      <section aria-labelledby="checkout-pickup-title">
        <h2 id="checkout-pickup-title" className="font-bold">
          픽업 매장
        </h2>
        <p className="mt-3 rounded-lg border px-4 py-3">{previewPickupStore}</p>
      </section>

      {/* 결제 금액은 장바구니 총 금액과 같은 값이다 */}
      <section
        aria-labelledby="checkout-payment-title"
        className="border-t pt-4"
      >
        <div className="mb-3 flex justify-end">
          <Link href="/cart" className="text-sm underline">
            장바구니로 돌아가기
          </Link>
        </div>

        <div className="flex justify-between gap-3 font-bold">
          <h2 id="checkout-payment-title">결제 금액</h2>
          <span>{won.format(totalPrice)}원</span>
        </div>

        <button
          type="submit"
          className="mt-4 w-full rounded-lg bg-zinc-900 px-4 py-2
            font-semibold text-white hover:bg-zinc-800"
        >
          결제
        </button>

        {error && (
          <p role="alert" className="mt-2 text-sm">
            {error}
          </p>
        )}
      </section>
    </form>
  );
}
