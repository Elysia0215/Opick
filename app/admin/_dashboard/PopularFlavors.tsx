// 14. 대시보드 「인기 맛 TOP5」 가로 막대 (채연님 대시보드에서 불러다 씀)

import { pool } from "@/lib/db";
import type { Period } from "./PeriodTabs";
import type { PopularFlavor } from "@/types/admin";

export default async function PopularFlavors({ period }: { period: Period }) {
  // 1. DB 에서 기간 안에 많이 팔린 맛 5개 가져오기
  //    order_item_flavors → order_items → orders 이어 붙이기 · 취소 주문 빼기
  //    기간은 CategoryChart 와 같은 식 (한국 날짜로 period - 1 일 전부터 오늘까지)
  const { rows } = await pool.query<PopularFlavor>(
    `SELECT oif.flavor_name, SUM(oi.quantity) AS cnt
     FROM order_item_flavors oif
     JOIN order_items oi ON oi.order_item_id = oif.order_item_id
     JOIN orders o ON o.order_id = oi.order_id
     WHERE o.order_status <> 'canceled'
       AND (o.created_at + interval '9 hours')::date
           >= (now() AT TIME ZONE 'Asia/Seoul')::date - ($1::int - 1)
     GROUP BY oif.flavor_name
     ORDER BY cnt DESC, oif.flavor_name
     LIMIT 5`,
    [period],
  );

  // 2. 1등 건수 = 막대 길이 100% 기준 (COUNT·SUM 결과는 글자라서 Number)
  const top = rows.length > 0 ? Number(rows[0].cnt) : 0;

  // 3. 화면: 한 줄 = 순위 · 맛 이름 · 막대 · 00건 (0건이면 안내 글)
  return (
    <section className="admin-card">
      <h2 className="admin-card-title">최근 {period}일 인기 맛 TOP5</h2>

      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-500">
          이 기간에는 팔린 맛이 없어요
        </p>
      ) : (
        <ol className="flex flex-col gap-3">
          {rows.map((r, i) => {
            const count = Number(r.cnt);
            // 막대 길이 = 1등 대비 비율
            const percent = Math.round((count / top) * 100);
            return (
              <li
                key={r.flavor_name}
                className="flex items-center gap-3 text-sm"
              >
                <span className="w-5 font-bold text-pink-600">{i + 1}</span>
                <span className="w-40 truncate">{r.flavor_name}</span>
                <div className="h-3 flex-1 rounded-full bg-gray-100">
                  <div
                    className="h-3 rounded-full bg-pink-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span className="w-12 text-right text-gray-600">{count}건</span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
