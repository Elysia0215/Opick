import { requireOrderUser } from "@/lib/order-auth";
import { getOrderCatalog } from "@/lib/order-catalog";
import CartPreview from "./cart-preview";

// /cart가 열리면 lib/order-catalog.ts에서 지금 판매하는 메뉴를 읽어 온다
// 메뉴는 cart-preview.tsx에 넘기고 담은 목록은 거기서 브라우저 저장소를 읽는다
export default async function CartPage() {
  const { member_id: memberId, sugarGoalG } = await requireOrderUser();

  // 장바구니에 담긴 ID를 이름과 가격으로 바꾸려면 메뉴 전체가 필요하다
  const catalog = await getOrderCatalog();

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-10">
      <h1 className="text-2xl font-bold">장바구니</h1>
      <CartPreview key={memberId} memberId={memberId} catalog={catalog} sugarGoalG={sugarGoalG} />
    </main>
  );
}
