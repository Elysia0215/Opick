import { requireOrderUser } from "@/lib/order-auth";
import OrderComplete from "./order-complete";

// 주문서에서 모의 결제를 마치면 주소에 주문 ID를 넣어 이 화면으로 돌아온다
export default async function OrderCompletePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireOrderUser();

  // 폴더 이름이 [id]라서 주소의 주문 ID가 params id로 들어온다
  const { id } = await params;

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="text-center text-2xl font-bold">주문 완료</h1>
      {/* 화면은 브라우저 저장소를 읽어야 해서 order-complete.tsx에 주문 ID만 넘긴다 */}
      <OrderComplete orderId={id} />
    </main>
  );
}
