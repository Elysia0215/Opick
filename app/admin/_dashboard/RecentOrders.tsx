// 14. 대시보드 「최근 주문 5건」 표 (채연님 대시보드에서 불러다 씀)

import Link from "next/link";
import { pool } from "@/lib/db";
import type { RecentOrder } from "@/types/admin";
import { statusLabels } from "../orders/order-status";

// 주문 상태 영어 → 한글은 주문 관리의 statusLabels 를 같이 씀

export default async function RecentOrders() {
  // 1. DB 에서 최근 주문 5개 가져오기 (orders, 최신순)
  const { rows: orders } = await pool.query<RecentOrder>(
    `SELECT order_id, order_no, orderer_name, total_price, order_status
      FROM orders
      ORDER BY created_at DESC
      LIMIT 5`,
  );

  // 3. 화면: 제목 + [전체 보기] · 표 (주문번호 · 주문자 · 금액 · 상태)
  return (
    <section className="admin-card">
      <div className="flex items-center justify-between">
        <h2 className="admin-card-title">최근 주문</h2>
        <Link
          href="/admin/orders"
          prefetch={false}
          className="admin-btn admin-btn-small"
        >
          전체 보기
        </Link>
      </div>

      {/* 2. 0건이면 "아직 주문이 없어요" */}
      {orders.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-500">
          아직 주문이 없어요
        </p>
      ) : (
        <div className="admin-table-box">
          <table className="admin-table">
            <thead>
              <tr>
                <th>주문번호</th>
                <th>주문자</th>
                <th>금액</th>
                <th>상태</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.order_id}>
                  <td>{o.order_no}</td>
                  <td>{o.orderer_name}</td>
                  <td>{o.total_price.toLocaleString()}원</td>
                  <td>{statusLabels[o.order_status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
