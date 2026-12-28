import { requireAdmin } from "@/lib/admin";
import { pool } from "@/lib/db";
import ToppingForm from "./ToppingForm";
import { fields, type ToppingRow } from "./fields";

export default async function AdminToppingsPage() {
  await requireAdmin();

  // 판매를 꺼 둔 토핑도 여기서는 다시 켤 수 있게 전부 가져온다
  // xmin은 조회할 때 읽은 토핑과 저장할 때의 토핑이 같은 버전인지 확인하는 데 쓴다
  const { rows } = await pool.query<ToppingRow>(`
    SELECT topping_id, topping_name, price, calories, sugar_g, protein_g,
           saturated_fat_g, sodium_mg, is_active, xmin::text AS version
    FROM public.toppings
    ORDER BY sort_order NULLS LAST, topping_id
  `);

  return (
    <section aria-labelledby="toppings-title">
      <h1 id="toppings-title" className="admin-title">토핑 관리</h1>
      <p className="mt-2 text-sm text-gray-600">
        토핑 1회분 기준이에요. 판매 스위치는 누르면 바로 반영돼요.
      </p>
      <div className="admin-table-box mt-5 px-0">
        <table className="admin-table whitespace-nowrap tabular-nums">
          <caption className="sr-only">토핑별 가격과 영양성분 및 판매 상태</caption>
          <thead className="bg-gray-50">
            <tr>
              <th scope="col">토핑 이름</th>
              {/* 입력창과 같은 순서로 단위를 적어서 숫자를 비교하기 쉽게 한다 */}
              {fields.map(({ name, label, unit }) => (
                <th key={name} scope="col" className="text-right">{label} ({unit})</th>
              ))}
              <th scope="col" className="text-center">관리</th>
              <th scope="col" className="text-center">판매</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((topping) => (
              <ToppingForm key={topping.topping_id} topping={topping} />
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={fields.length + 3}>등록된 토핑이 없어요.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
