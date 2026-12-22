// sessionStorage에 남긴 완료 정보를 읽어야 해서 클라이언트 컴포넌트로 만든다
"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { subscribeToPreviewCart } from "@/features/cart/preview-cart";
import {
  getPreviewOrderSnapshot,
  parsePreviewOrder,
  previewPickupStore,
} from "@/features/order/preview-order";

// 가격을 천 단위마다 쉼표를 찍은 모양으로 바꿔 주는 도구
const won = new Intl.NumberFormat("ko-KR");

// page.tsx에서 주소의 주문 ID를 받아서 그 주문의 완료 정보를 보여 준다
export default function OrderComplete({ orderId }: { orderId: string }) {
  // 결제한 상품은 장바구니에서 빠졌으니 저장해 둔 완료 정보를 읽는다
  const raw = useSyncExternalStore<string | null | undefined>(
    subscribeToPreviewCart,
    () => getPreviewOrderSnapshot(orderId),
    () => undefined,
  );

  // 서버에서 처음 그릴 때는 저장소를 못 읽어서 불러오는 중 문구를 보여 준다
  if (raw === undefined) {
    return <p className="mt-4">주문 내용을 불러오는 중입니다.</p>;
  }

  // 저장된 값이 없으면 null  있으면 parsePreviewOrder로 주문 객체로 바꾼다
  const order = raw === null ? null : parsePreviewOrder(raw, orderId);

  // 다른 탭에서 열었거나 탭을 닫았다 열면 sessionStorage가 비어서 주문을 찾을 수 없다고 보여 준다
  if (!order) {
    return (
      <section className="mt-6 rounded-lg border p-4">
        <p>이 탭에서 완료된 주문을 찾을 수 없습니다.</p>
        <Link href="/order" className="mt-3 inline-block underline">
          주문하기
        </Link>
      </section>
    );
  }

  return (
    <div className="mt-2 space-y-6">
      <section aria-label="주문 진행 상태" className="text-center">
        {/* 저장된 주문 ID의 앞부분을 화면에 나오는 주문번호로 쓴다 */}
        <p className="text-sm">주문번호 OPICK-{order.id.slice(0, 8).toUpperCase()}</p>
        {/* 모의 결제로 막 완료한 주문이라 첫 단계만 강조한다 */}
        <ol className="mt-5 flex flex-wrap items-center justify-center gap-1.5 text-xs sm:gap-2">
          {["주문완료", "준비중", "픽업가능", "수령완료"].map((step, index) => (
            <li key={step} className="flex items-center gap-1.5 sm:gap-2" aria-current={index === 0 ? "step" : undefined}>
              {index > 0 && <span aria-hidden="true" className="text-zinc-400">→</span>}
              <span className={index === 0
                ? "rounded-full bg-zinc-600 px-3 py-1.5 font-semibold text-white"
                : "rounded-full border px-3 py-1.5"
              }>
                {step}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="font-bold">주문 요약</h2>
        <div className="mt-2 rounded-lg border p-4">
          {/* 상품마다 고른 맛과 토핑의 개수랑 결제한 줄 금액을 보여 준다 */}
          <ul className="space-y-2 text-sm">
            {order.items.map((item) => (
              <li key={item.key} className="flex justify-between gap-3">
                <span>
                  {item.sizeName} · {item.containerName ?? "용기 없음"} · 맛 {item.flavorNames.length}개
                  {item.toppingNames.length > 0 && ` · 토핑 ${item.toppingNames.length}개`}
                  {" × "}{item.quantity}
                </span>
                <span className="shrink-0">{won.format(item.linePrice)}원</span>
              </li>
            ))}
          </ul>
          <dl className="mt-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt>픽업 매장</dt>
              <dd>{previewPickupStore}</dd>
            </div>
            <div className="mt-2 flex justify-between gap-3 border-t pt-2 font-bold">
              <dt>결제 금액</dt>
              <dd>{won.format(order.totalPrice)}원</dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/mypage"
          className="rounded-lg bg-zinc-600 px-4 py-2 text-white"
        >
          주문내역 보기
        </Link>
        <Link
          href="/order"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-white"
        >
          추가 주문하기
        </Link>
        <Link href="/cart" className="rounded-lg border px-4 py-2">
          장바구니로 돌아가기
        </Link>
      </div>
    </div>
  );
}
