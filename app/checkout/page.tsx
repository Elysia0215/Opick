import { requireOrderUser } from "@/lib/order-auth";
import { getOrderCatalog } from "@/lib/order-catalog";
import CheckoutPreview from "./checkout-preview";

// 장바구니에서 주문하기를 누르면 이 페이지가 열린다
// lib/order-catalog.ts에서 읽은 메뉴로 checkout-preview.tsx가 주문 내용을 보여 준다
export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ item?: string | string[] }>;
}) {
  const { member_id: memberId } = await requireOrderUser();

  // 저장된 ID를 이름과 가격으로 바꾸려고 메뉴 전체를 서버에서 읽는다
  const catalog = await getOrderCatalog();
  // 장바구니에서 체크하고 넘어온 상품의 조합 키를 읽는다
  const { item } = await searchParams;
  const selectedKeys = typeof item === "string" ? [item] : item;

  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-bold">주문서·결제</h1>
      <CheckoutPreview
        key={memberId}
        memberId={memberId}
        catalog={catalog}
        selectedKeys={selectedKeys}
      />
    </main>
  );
}
