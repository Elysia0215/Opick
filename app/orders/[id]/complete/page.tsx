import { requireOrderUser } from "@/lib/order-auth";
import { getOrderForMember } from "@/lib/orders";
import OrderComplete from "./order-complete";

// 주문서에서 모의 결제를 마치면 주소에 주문 ID를 넣어 이 화면으로 돌아온다
export default async function OrderCompletePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ cartUpdate?: string }>;
}) {
  const { member_id: memberId } = await requireOrderUser();

  // 폴더 이름이 [id]라서 주소의 주문 ID가 params id로 들어온다
  const [{ id }, { cartUpdate }] = await Promise.all([params, searchParams]);
  // 주소에 다른 주문 ID를 넣어도 지금 로그인한 회원의 주문만 가져온다
  const order = await getOrderForMember(memberId, id);

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="text-center text-2xl font-bold">주문 완료</h1>
      {/* 저장소에서 상품을 빼지 못했으면 완료 화면에서도 알려 준다 */}
      <OrderComplete order={order} cartUpdateFailed={cartUpdate === "failed"} />
    </main>
  );
}
