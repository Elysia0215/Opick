// 이 파일의 함수는 서버에서만 실행하도록 설정
// DB 정보가 브라우저에 직접 노출되지 않도록 보호
"use server";

// PostgreSQL 데이터베이스 연결 객체
import { pool } from "@/lib/db";
// 현재로그인한 회원 정보를 가져오는 함수
import { getCurrentUser } from "@/lib/auth";
//현재 판매 중인 메뉴 목록을 가져오는 함수
import { getOrderCatalog } from "@/lib/order-catalog";
//장바구니 상품의 가격과 주문 가능 여부를 확인하는 함수
import { getCartSummary } from "@/features/cart/cart-summary";
//장바구니에 저장할 상품 데이터의 타입
import type { CartSelection } from "@/features/cart/cart";

//같은 메뉴 다시 담기 기능
//orderId: 사용자가 다시 담으려는 주문의 고유 번호
export async function getReorderItems(orderId: number) {
  // 1. 현재 로그인한 회원 정보 확인
  const user = await getCurrentUser();
  // 로그인하지 않았다면 함수 실행 중단
  if (!user) {
    throw new Error("로그인이 필요합니다.");
  }
  // 2. 이전 주문에 포함된 상품 정보 조회
  // 사이즈, 용기, 수량, 맛 ID, 토핑 ID를 가져옴
  const result = await pool.query(
    `
        SELECT oi.size_name,
               oi.container_name,
               oi.quantity,

               -- 선택했던 아이스크림 맛 ID를 배열로 저장
               ARRAY(
                SELECT f.flavor_id
                FROM order_item_flavors f
                WHERE f.order_item_id = oi.order_item_id
               ) AS flavor_ids,

               --선택했던 토핑 ID를 배열로 저장
               ARRAY(
                SELECT t.topping_id
                FROM order_item_toppings t
                WHERE t.order_item_id = oi.order_item_id
                ) AS topping_ids

            FROM order_items oi

            -- 주문 상품과 주문 정보를 연결
            JOIN orders o ON o.order_id = oi.order_id

            -- 사용자가 선택한 주문만 조회
            WHERE o.order_id = $1

                -- 현재 로그인한 회원의 주문만 조회
                -- 다른 회원의 주문에 접근할 수 없도록 제한
                AND o.member_id = $2
            `,
    // $1: 주문번호
    // $2: 현재 로그인한 회원번호
    [orderId, user.member_id],
  );

  // 3. 조회한 주문 상품이 있는지 확인
  // rows는 DB에서 조회한 행들의 배열
  // length가 0이면 조회된 상품이 없다는 의미
  if (result.rows.length === 0) {
    throw new Error("주문 내역이 없습니다.");
  }
  // 4. 현재 주문 가능한 메뉴 목록 가져오기
  // 과거 주문 이후 품절되거나 메뉴가 변경될 수 있기 때문
  const catalog = await getOrderCatalog();

  // 5. 조회한 주문 상품을 장바구니 형식으로 변환
  // map(): 배열의 각 데이터를 새로운 형태로 변환하는 함수
  const items: CartSelection[] = result.rows.map((row) => {
    // 현재 사이즈 목록에서 이전 주문과 이름이 같은 사이즈 찾기
    // find(): 조건에 일치하는 첫 번째 데이터 반환
    const size = catalog.sizes.find((item) => item.name === row.size_name);

    // 현재 용기 목록에서 이전 주문과 이름이 같은 용기 찾기
    const container = catalog.containers.find(
      (item) => item.name === row.container_name,
    );

    // 기존에 주문했던 사이즈 또는 용기가 사라졌다면
    // 재주문하지 못하도록 실행 중단
    if (!size || (row.container_name && !container)) {
      throw new Error("현재 주문할 수 없는 상품입니다.");
    }

    // 장바구니에서 필요로 하는 데이터 형태로 반환
    return {
      // 사이즈 고유 번호
      sizeId: size.id,

      // 용기 고유 번호
      // 용기가 없는 상품이라면 null 저장
      containerId: container?.id ?? null,

      // 이전에 선택한 아이스크림 맛 ID 배열
      flavorIds: row.flavor_ids,

      // 이전에 선택한 토핑 ID 배열
      toppingIds: row.topping_ids,

      // 이전 주문 수량
      // Number()를 사용해 숫자 자료형으로 변환
      quantity: Number(row.quantity),
    };
  });

 // 다시 담기에서는 품절된 맛도 장바구니로 이동할 수 있도록 허용
// 단, 사라진 상품이나 잘못된 조합은 기존처럼 차단
const reorderCatalog = {
  ...catalog,
  flavors: catalog.flavors.map((flavor) => ({
    ...flavor,
    isSoldOut: false,
  })),
};

// 다시 담기 전용 검증에만 사용
// 실제 DB의 품절 상태와 결제 검증은 변경하지 않음
if (getCartSummary(items, reorderCatalog).hasUnavailableItem) {
  throw new Error("현재 판매하지 않는 상품이 포함되어 있습니다.");
}
  // 7. 장바구니에 담을 정보 반환
  // 아직 실제 장바구니에 저장한 것은 아님
  // 다음 단계에서 버튼을 통해 장바구니 저장 함수에 전달
  return {
    // 장바구니를 사용할 회원 번호
    memberId: user.member_id,

    // 다시 담을 상품 목록
    items,
  };
}
