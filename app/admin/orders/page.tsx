import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { pool } from "@/lib/db";

// DB에서 주문 한 건을 읽었을 때 들어 있는 값이다
type OrderRow = {
  order_id: number;
  order_no: string;
  orderer_name: string;
  member_name: string | null;
  total_price: number;
  order_status: string;
};

// 주소에 붙은 status는 Next가 searchParams로 넘겨 준다
type AdminOrdersPageProps = {
  searchParams: Promise<{ status?: string | string[] }>;
};

// DB 상태값과 화면에 보여 줄 이름을 짝지어 둔다
const statusLabels: Record<string, string> = {
  paid: "주문완료",
  preparing: "준비중",
  ready: "픽업가능",
  done: "수령완료",
  canceled: "취소",
};

// 전체 탭은 상태를 따로 고르지 않으니까 빈 문자열을 쓴다
const statusTabs = [
  { value: "", label: "전체" },
  ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
];

const won = new Intl.NumberFormat("ko-KR");

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  // 주문 데이터를 읽기 전에 관리자 권한부터 확인한다
  await requireAdmin();

  // 주소에서 받은 상태가 탭 목록에 없으면 전체 주문을 보여 준다
  const { status } = await searchParams;
  const selectedStatus =
    typeof status === "string" && statusTabs.some((tab) => tab.value === status)
      ? status
      : "";

  // 주문자 이름은 주문할 때 입력한 값으로 보여 준다
  // 회원 정보가 없는 주문도 목록에 남도록 LEFT JOIN을 쓴다
  // 전체 탭이면 null을 넘겨서 상태 조건을 건너뛴다
  const { rows: orders } = await pool.query<OrderRow>(
    `
      SELECT
        o.order_id,
        o.order_no,
        o.orderer_name,
        m.member_name,
        o.total_price,
        o.order_status
      FROM public.orders AS o
      LEFT JOIN public.members AS m
        ON m.member_id = o.member_id
      WHERE ($1::text IS NULL OR o.order_status = $1)
      ORDER BY o.created_at DESC, o.order_id DESC
    `,
    [selectedStatus || null],
  );

  return (
    <section aria-labelledby="admin-orders-title">
      <h1 id="admin-orders-title" className="text-2xl font-bold">
        주문 관리
      </h1>

      {/* 탭을 누르면 주소의 상태가 바뀌고 서버가 주문을 다시 읽는다 */}
      <nav aria-label="주문 상태 필터" className="mt-4 flex flex-wrap gap-2">
        {statusTabs.map(({ value, label }) => {
          const isSelected = selectedStatus === value;

          return (
            <Link
              key={value}
              href={value ? `/admin/orders?status=${value}` : "/admin/orders"}
              aria-current={isSelected ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-sm ${
                isSelected ? "bg-zinc-900 text-white" : "hover:border-pink-400"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      {orders.length === 0 ? (
        <p className="mt-4">
          {selectedStatus
            ? "이 상태의 주문이 없어요."
            : "등록된 주문이 없어요."}
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-zinc-100 text-zinc-900">
              <tr>
                <th scope="col" className="px-4 py-3">
                  주문번호
                </th>
                <th scope="col" className="px-4 py-3">
                  주문자명
                </th>
                <th scope="col" className="px-4 py-3">
                  회원 이름
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  금액
                </th>
                <th scope="col" className="px-4 py-3">
                  상태
                </th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {/* 주문 하나를 표 한 줄로 보여 준다 */}
              {orders.map((order) => (
                <tr key={order.order_id}>
                  <td className="px-4 py-3">{order.order_no}</td>
                  <td className="px-4 py-3">{order.orderer_name}</td>
                  <td className="px-4 py-3">{order.member_name ?? "—"}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    {won.format(order.total_price)}원
                  </td>
                  <td className="px-4 py-3">
                    {statusLabels[order.order_status] ?? order.order_status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
