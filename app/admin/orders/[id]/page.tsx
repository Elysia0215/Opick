import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import OrderDetails from "../OrderDetails";
import { parseOrderId } from "../order-status";

export default async function AdminOrderDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const orderId = parseOrderId(id);
  if (orderId === null) notFound();

  return (
    <div className="max-w-xl space-y-4">
      <Link href="/admin/orders" className="admin-btn admin-btn-small">주문 목록으로 돌아가기</Link>
      <div className="admin-card">
        <OrderDetails orderId={orderId} error={error} />
      </div>
    </div>
  );
}
