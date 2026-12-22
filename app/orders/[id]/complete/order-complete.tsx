import Link from "next/link";
import { previewPickupStore } from "@/features/order/preview-order";
import type { CompletedOrder } from "@/lib/orders";

const won = new Intl.NumberFormat("ko-KR");
const orderSteps = [
  { status: "paid", label: "주문완료" },
  { status: "preparing", label: "준비중" },
  { status: "ready", label: "픽업가능" },
  { status: "done", label: "수령완료" },
];

// 현재 회원의 주문으로 서버에서 확인한 내용만 그린다
export default function OrderComplete({
  order,
  cartUpdateFailed,
}: {
  order: CompletedOrder | null;
  cartUpdateFailed: boolean;
}) {
  if (!order) {
    return (
      <section className="mt-6 rounded-lg border p-4">
        <p>완료된 주문을 찾을 수 없습니다.</p>
        <Link href="/order" className="mt-3 inline-block underline">
          주문하기
        </Link>
      </section>
    );
  }

  const currentStep = orderSteps.findIndex(({ status }) => status === order.status);

  return (
    <div className="mt-2 space-y-6">
      {cartUpdateFailed && (
        <p role="alert" className="rounded-lg border p-3 text-sm">
          주문은 저장됐지만 장바구니를 정리하지 못했습니다. 주문내역을 확인해 주세요.
        </p>
      )}
      <section aria-label="주문 진행 상태" className="text-center">
        <p className="text-sm">주문번호 {order.orderNo}</p>
        {order.status === "canceled" && <p className="mt-2 text-sm">취소된 주문입니다.</p>}
        {/* DB에 저장된 지금 주문 상태에 맞는 단계만 강조한다 */}
        <ol className="mt-5 flex flex-wrap items-center justify-center gap-1.5 text-xs sm:gap-2">
          {orderSteps.map(({ status, label }, index) => (
            <li key={status} className="flex items-center gap-1.5 sm:gap-2" aria-current={index === currentStep ? "step" : undefined}>
              {index > 0 && <span aria-hidden="true" className="text-zinc-400">→</span>}
              <span className={index === currentStep
                ? "rounded-full bg-zinc-600 px-3 py-1.5 font-semibold text-white"
                : "rounded-full border px-3 py-1.5"
              }>
                {label}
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
                  {item.sizeName} · {item.containerName ?? "용기 없음"} · 맛 {item.flavorCount}개
                  {item.toppingCount > 0 && ` · 토핑 ${item.toppingCount}개`}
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
