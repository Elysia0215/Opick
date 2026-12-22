// 이 파일은 DB를 직접 읽어서 서버에서만 쓸 수 있다
// 클라이언트 컴포넌트에서 import하면 server-only가 에러로 막아 준다
import "server-only";

import { connection } from "next/server";

import { pool } from "@/lib/db";
import { getOrderFlavors } from "@/lib/order-flavors";
import type {
  OrderCatalog,
  OrderMenu,
  SizeAndContainerOptions,
} from "@/features/order/order-options";

// DB sizes 테이블에서 읽어 오는 한 줄의 모양
// weight_basis가 cone_cup이면 콘·컵이고 hand_pack이면 핸드팩
type SizeRow = {
  size_id: number;
  size_name: string;
  flavor_count: number;
  weight_g: number;
  weight_basis: "cone_cup" | "hand_pack";
  price: number;
};

// DB containers 테이블에서 읽어 오는 한 줄의 모양
type ContainerRow = {
  container_id: number;
  container_name: string;
  extra_price: number;
};

// DB toppings 테이블에서 읽어 오는 한 줄의 모양
type ToppingRow = {
  topping_id: number;
  topping_name: string;
  price: number;
  calories: number;
  sugar_g: number;
  protein_g: number;
  saturated_fat_g: number;
  sodium_mg: number;
};

// 사이즈랑 용기 화면에서 필요한 두 목록은 서버에서 같이 읽어 온다
export async function getSizeAndContainerOptions(): Promise<SizeAndContainerOptions> {
  // 빌드할 때 메뉴를 고정하지 않고 페이지를 열 때 DB에서 다시 읽는다
  await connection();

  // 사이즈랑 용기를 하나씩 기다리지 않고 Promise all로 동시에 읽어서 더 빨리 끝난다
  const [sizes, containers] = await Promise.all([
    pool.query<SizeRow>(`
      SELECT size_id, size_name, flavor_count, weight_g, weight_basis, price
      FROM public.sizes
      WHERE weight_basis IN ('cone_cup', 'hand_pack')
        AND flavor_count > 0 AND weight_g > 0
      ORDER BY sort_order NULLS LAST, size_id
    `),
    pool.query<ContainerRow>(`
      SELECT container_id, container_name, extra_price
      FROM public.containers
      ORDER BY container_id
    `),
  ]);

  return {
    // DB의 구분을 화면에서 쓰는 값으로 바꾸고 중량은 사이즈 전체로 넘긴다
    sizes: sizes.rows.map((row) => ({
      id: row.size_id,
      name: row.size_name,
      kind: row.weight_basis === "cone_cup" ? "cup-cone" : "hand-pack",
      flavorCount: row.flavor_count,
      weightG: row.weight_g,
      price: row.price,
    })),
    // 용기도 DB 이름을 화면에서 쓰는 이름으로 바꾼다
    containers: containers.rows.map((row) => ({
      id: row.container_id,
      name: row.container_name,
      extraPrice: row.extra_price,
    })),
  };
}

// 맛 고르기 화면에서 쓰는 함수
// 사이즈와 용기 목록이랑 lib/order-flavors.ts에서 읽은 맛 목록을 합쳐서 돌려준다
export async function getOrderMenu(): Promise<OrderMenu> {
  const [options, flavors] = await Promise.all([
    getSizeAndContainerOptions(),
    getOrderFlavors(),
  ]);

  return { ...options, flavors };
}

// 토핑 화면과 장바구니와 주문서는 같은 메뉴를 받아서 가격과 영양을 계산한다
export async function getOrderCatalog(): Promise<OrderCatalog> {
  // 메뉴랑 판매 중인 토핑을 동시에 읽는다
  // sugar_g 같은 소수 칸은 double precision으로 바꿔야 문자열이 아니라 숫자로 받아진다
  const [menu, toppings] = await Promise.all([
    getOrderMenu(),
    pool.query<ToppingRow>(`
      SELECT topping_id, topping_name, price, calories,
        sugar_g::double precision AS sugar_g,
        protein_g::double precision AS protein_g,
        saturated_fat_g::double precision AS saturated_fat_g,
        sodium_mg
      FROM public.toppings
      WHERE is_active = true
      ORDER BY sort_order NULLS LAST, topping_id
    `),
  ]);

  // 아직 토핑이 없으면 빈 목록을 넘겨서 토핑 없이 담을 수 있게 한다
  return {
    ...menu,
    toppings: toppings.rows.map((row) => ({
      id: row.topping_id,
      name: row.topping_name,
      price: row.price,
      nutrition: {
        calories: row.calories,
        sugar: row.sugar_g,
        protein: row.protein_g,
        saturatedFat: row.saturated_fat_g,
        sodium: row.sodium_mg,
      },
    })),
  };
}
