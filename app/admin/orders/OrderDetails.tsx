import { pool } from "@/lib/db";
import { changeOrderStatus } from "./actions";
import { statusLabels, type OrderListQuery } from "./order-status";

type OrderRow = {
  order_no: string;
  orderer_name: string;
  phone: string | null;
  total_sugar_g: string | null;
  total_calories: number | null;
  order_status: string;
  total_price: number;
};

type OrderItemRow = {
  order_item_id: number;
  size_name: string;
  container_name: string | null;
  quantity: number;
  flavor_names: string[];
  topping_names: string[];
};

const won = new Intl.NumberFormat("ko-KR");
const errors: Record<string, string> = {
  invalid: "현재 상태에서는 이 작업을 할 수 없어요.",
  stale: "다른 곳에서 주문 상태가 바뀌었어요. 현재 상태를 확인해 주세요.",
  save: "주문 상태를 저장하지 못했어요. 다시 시도해 주세요.",
};

export default async function OrderDetails({ orderId, error, listQuery }: {
  orderId: number;
  error?: string;
  listQuery?: OrderListQuery;
}) {
  // 상세에는 주문할 때 남긴 이름과 연락처를 보여 준다
  const { rows: [order] } = await pool.query<OrderRow>(
    `SELECT o.order_no, o.orderer_name, o.phone, o.order_status, o.total_price, o.total_sugar_g, o.total_calories
     FROM public.orders AS o
     WHERE o.order_id = $1`,
    [orderId],
  );
  if (!order) return <p className="text-sm">주문을 찾을 수 없어요.</p>;

  // 이름과 가격은 주문 당시 저장된 값을 쓰고 같은 맛도 고른 칸만큼 보여 준다
  const { rows: items } = await pool.query<OrderItemRow>(
    `SELECT i.order_item_id, i.size_name, i.container_name, i.quantity,
       ARRAY(
         SELECT f.flavor_name FROM public.order_item_flavors AS f
         WHERE f.order_item_id = i.order_item_id ORDER BY f.order_item_flavor_id
       ) AS flavor_names,
       ARRAY(
         SELECT t.topping_name FROM public.order_item_toppings AS t
         WHERE t.order_item_id = i.order_item_id ORDER BY t.order_item_topping_id
       ) AS topping_names
     FROM public.order_items AS i
     WHERE i.order_id = $1
     ORDER BY i.order_item_id`,
    [orderId],
  );

  const errorMessage = error && Object.hasOwn(errors, error) ? errors[error] : null;
  // 저장할 때 어느 주문과 상태를 보고 있었는지 서버에 같이 넘긴다
  const updateStatus = changeOrderStatus.bind(null, orderId, order.order_status, listQuery);

  return (
    <section aria-labelledby="order-details-title">
      <h2 id="order-details-title" className="text-lg font-bold">주문 상세</h2>
      <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
        <dt className="text-zinc-600">주문번호</dt><dd className="break-all">{order.order_no}</dd>
        <dt className="text-zinc-600">주문자</dt><dd>{order.orderer_name}{order.phone && ` · ${order.phone}`}</dd>
        <dt className="text-zinc-600">내용</dt>
        <dd>
          {items.length === 0 ? "저장된 상품 없음" : (
            <ul className="space-y-1">
              {items.map((item) => (
                <li key={item.order_item_id}>
                  {item.size_name} · {item.container_name ?? "용기 없음"} · {item.flavor_names.join(", ") || "맛 없음"} · {item.topping_names.join(", ") || "토핑 없음"} × {item.quantity}
                </li>
              ))}
            </ul>
          )}
        </dd>
        <dt className="text-zinc-600">수량</dt><dd>{items.reduce((sum, item) => sum + item.quantity, 0)}개</dd>
        <dt className="text-zinc-600">총 당류</dt><dd>{order.total_sugar_g === null ? "—" : `${order.total_sugar_g}g`}</dd>
        <dt className="text-zinc-600">총 칼로리</dt><dd>{order.total_calories === null ? "—" : `${order.total_calories}kcal`}</dd>
        <dt className="text-zinc-600">금액</dt><dd>{won.format(order.total_price)}원</dd>
        <dt className="text-zinc-600">현재 상태</dt><dd>{statusLabels[order.order_status] ?? order.order_status}</dd>
      </dl>

      {errorMessage && <p role="alert" className="mt-3 text-sm text-red-700">{errorMessage}</p>}

      {/* 원하는 상태를 누르면 바로 저장된다 */}
      <div className="mt-4">
        <h3 className="font-semibold">상태 변경</h3>
        <form action={updateStatus} className="mt-2 flex flex-wrap gap-2">
          {Object.entries(statusLabels).map(([status, label]) => {
            const isCurrent = status === order.order_status;

            return (
              <button
                key={status}
                type="submit"
                name="nextStatus"
                value={status}
                disabled={isCurrent}
                aria-pressed={isCurrent}
                className={`rounded-md border px-3 py-1.5 text-sm ${isCurrent
                  ? "border-zinc-950 bg-zinc-950 font-bold text-white"
                  : "border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100"}`}
              >
                {isCurrent && <span aria-hidden="true" className="mr-1">✓</span>}
                {label}
              </button>
            );
          })}
        </form>
      </div>
    </section>
  );
}
