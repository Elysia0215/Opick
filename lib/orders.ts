import "server-only";

import { pool } from "@/lib/db";
import { getOrderCatalog } from "@/lib/order-catalog";
import { combinationKey, type CartSelection } from "@/features/cart/cart";
import { getCartSummary } from "@/features/cart/cart-summary";

export class OrderValidationError extends Error {}

type StoredOrder = {
  order_id: number;
  order_no: string;
  order_status: string;
  total_price: number;
};

type StoredItem = {
  order_item_id: number;
  size_name: string;
  container_name: string | null;
  unit_price: number;
  quantity: number;
  flavor_count: number;
  topping_count: number;
};

function isId(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0 && value <= 2147483647;
}

function isSelection(item: CartSelection): boolean {
  return !!item && isId(item.sizeId) && (item.containerId === null || isId(item.containerId)) &&
    isId(item.quantity) && Array.isArray(item.flavorIds) && item.flavorIds.every(isId) &&
    Array.isArray(item.toppingIds) && item.toppingIds.every(isId) &&
    new Set(item.toppingIds).size === item.toppingIds.length;
}

export async function saveMockOrder(
  memberId: number,
  attemptId: string,
  nameInput: string,
  phoneInput: string,
  items: CartSelection[],
  expectedPrice: number,
): Promise<number> {
  if (typeof attemptId !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(attemptId)) {
    throw new OrderValidationError("주문서를 다시 열어 주세요.");
  }

  const name = typeof nameInput === "string" ? nameInput.trim() : "";
  const phone = typeof phoneInput === "string" ? phoneInput.replace(/[\s()-]/g, "") : "";
  if (!name || [...name].length > 30 || name.includes("\u0000")) {
    throw new OrderValidationError("이름을 1자 이상 30자 이하로 입력해 주세요.");
  }
  if (!/^\+?[0-9]{8,15}$/.test(phone)) {
    throw new OrderValidationError("연락처를 다시 확인해 주세요.");
  }
  if (!Array.isArray(items) || !items.length || !items.every(isSelection) ||
      new Set(items.map(combinationKey)).size !== items.length) {
    throw new OrderValidationError("장바구니에서 상품을 다시 확인해 주세요.");
  }

  // 같은 결제 요청이 다시 들어오면 이미 저장한 주문번호를 그대로 돌려준다
  const orderNo = "OPICK-" + Buffer.from(attemptId.replace(/-/g, ""), "hex").toString("base64url");
  const lookup = "SELECT order_id FROM public.orders WHERE order_no = $1 AND member_id = $2";
  const existing = await pool.query<{ order_id: number }>(lookup, [orderNo, memberId]);
  if (existing.rows[0]) return existing.rows[0].order_id;

  // 화면에서 넘어온 가격은 비교에만 쓰고 저장할 금액은 서버 메뉴로 다시 계산한다
  const { rows, totalPrice, totalSugar, hasUnavailableItem } = getCartSummary(items, await getOrderCatalog());
  if (hasUnavailableItem) {
    throw new OrderValidationError("품절되었거나 주문할 수 없는 상품이 있습니다. 장바구니를 확인해 주세요.");
  }
  if (totalPrice !== expectedPrice) {
    throw new OrderValidationError("상품 금액이 바뀌었습니다. 주문서를 새로 열어 주세요.");
  }
  const totalCalories = Math.round(rows.reduce(
    (sum, { item, totals }) => sum + (totals?.nutrition.calories ?? 0) * item.quantity,
    0,
  ));
  if (![totalPrice, totalCalories].every((value) => Number.isInteger(value) && value >= 0 && value <= 2147483647)) {
    throw new OrderValidationError("주문 수량을 다시 확인해 주세요.");
  }

  const client = await pool.connect();
  let releaseError: Error | undefined;
  try {
    // 주문과 상품과 맛과 토핑이 모두 저장돼야 한 건의 주문으로 남긴다
    await client.query("BEGIN");
    const inserted = await client.query<{ order_id: number }>(
      `INSERT INTO public.orders
        (order_no, member_id, orderer_name, phone, total_price, total_sugar_g, total_calories, order_status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, 'paid')
        ON CONFLICT (order_no) DO NOTHING
        RETURNING order_id`,
      [orderNo, memberId, name, phone, totalPrice, totalSugar.toFixed(1), totalCalories],
    );

    // 같은 요청이 먼저 저장된 경우 새 주문을 만들지 않고 그 주문 번호를 돌려준다
    if (!inserted.rows[0]) {
      const saved = await client.query<{ order_id: number }>(lookup, [orderNo, memberId]);
      if (!saved.rows[0]) throw new OrderValidationError("주문서를 다시 열어 주세요.");
      await client.query("COMMIT");
      return saved.rows[0].order_id;
    }

    // 결제 확인 중에 품절로 바뀐 맛이 있으면 주문 전체를 되돌린다
    const flavorIds = [...new Set(items.flatMap((item) => item.flavorIds))];
    const sale = await client.query(
      `SELECT flavor_id FROM public.flavors
        WHERE flavor_id = ANY($1::int[]) AND flavor_status = 'on_sale' AND serving_size_g = 115
        ORDER BY flavor_id FOR SHARE`,
      [flavorIds],
    );
    if (sale.rows.length !== flavorIds.length) {
      throw new OrderValidationError("품절되었거나 주문할 수 없는 맛이 있습니다. 장바구니를 확인해 주세요.");
    }

    const orderId = inserted.rows[0].order_id;
    for (const { item, selection, toppings, totals } of rows) {
      if (!selection || !totals) throw new OrderValidationError("장바구니에서 상품을 다시 확인해 주세요.");

      // 나중에 메뉴 이름이나 가격이 바뀌어도 주문 당시 내용을 볼 수 있게 남긴다
      const itemResult = await client.query<{ order_item_id: number }>(
        `INSERT INTO public.order_items
          (order_id, size_name, container_name, unit_price, quantity, calories, sugar_g)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
          RETURNING order_item_id`,
        [orderId, selection.size.name, selection.container?.name ?? null, totals.price, item.quantity,
          Math.round(totals.nutrition.calories), totals.nutrition.sugar.toFixed(1)],
      );
      const itemId = itemResult.rows[0].order_item_id;

      // 같은 맛을 두 칸 골랐으면 배열에 두 번 남겨 두고 그대로 저장한다
      await client.query(
        `INSERT INTO public.order_item_flavors (order_item_id, flavor_id, flavor_name)
          SELECT $1, chosen.id, chosen.name
          FROM unnest($2::int[], $3::text[]) WITH ORDINALITY AS chosen(id, name, slot)
          ORDER BY chosen.slot`,
        [itemId, item.flavorIds, selection.flavors.map((flavor) => flavor.name)],
      );
      if (toppings.length > 0) {
        await client.query(
          `INSERT INTO public.order_item_toppings (order_item_id, topping_id, topping_name, price)
            SELECT $1, chosen.id, chosen.name, chosen.price
            FROM unnest($2::int[], $3::text[], $4::int[]) AS chosen(id, name, price)`,
          [itemId, toppings.map((topping) => topping.id), toppings.map((topping) => topping.name),
            toppings.map((topping) => topping.price)],
        );
      }
    }

    // 상품과 맛과 토핑까지 다 저장된 뒤에 주문을 확정한다
    await client.query("COMMIT");
    return orderId;
  } catch (error) {
    // 중간에 하나라도 실패하면 앞에서 넣은 주문 데이터도 전부 되돌린다
    try {
      await client.query("ROLLBACK");
    } catch {
      releaseError = new Error("주문 저장 연결을 정리할 수 없습니다.");
    }
    throw error;
  } finally {
    client.release(releaseError);
  }
}

export async function getOrderForMember(memberId: number, id: string) {
  if (!/^\d+$/.test(id) || !isId(Number(id))) return null;

  // 주소의 주문 번호와 로그인 회원번호를 같이 확인해서 내 주문만 보여 준다
  const { rows: orders } = await pool.query<StoredOrder>(
    `SELECT order_id, order_no, order_status, total_price
       FROM public.orders WHERE order_id = $1 AND member_id = $2`,
    [id, memberId],
  );
  const order = orders[0];
  if (!order) return null;

  const { rows } = await pool.query<StoredItem>(
    `SELECT i.order_item_id, i.size_name, i.container_name, i.unit_price, i.quantity,
            (SELECT count(*)::int FROM public.order_item_flavors f WHERE f.order_item_id = i.order_item_id) AS flavor_count,
            (SELECT count(*)::int FROM public.order_item_toppings t WHERE t.order_item_id = i.order_item_id) AS topping_count
       FROM public.order_items i JOIN public.orders o ON o.order_id = i.order_id
      WHERE i.order_id = $1 AND o.member_id = $2
      ORDER BY i.order_item_id`,
    [order.order_id, memberId],
  );
  return {
    orderNo: order.order_no,
    status: order.order_status,
    totalPrice: order.total_price,
    items: rows.map((item) => ({
      key: item.order_item_id,
      sizeName: item.size_name,
      containerName: item.container_name,
      quantity: item.quantity,
      flavorCount: item.flavor_count,
      toppingCount: item.topping_count,
      linePrice: item.unit_price * item.quantity,
    })),
  };
}

export type CompletedOrder = NonNullable<Awaited<ReturnType<typeof getOrderForMember>>>;
