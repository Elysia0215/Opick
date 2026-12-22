import { requireOrderUser } from "@/lib/order-auth";
import { getSizeAndContainerOptions } from "@/lib/order-catalog";
import type { OrderSearchParams } from "@/features/order/order-options";
import SizePicker from "./size-picker";

// /order 주소로 들어오면 제일 먼저 열리는 주문 ① 사이즈·용기 화면
// 이 페이지는 서버에서 사이즈와 용기를 읽고 고르는 화면에 넘겨준다
// 서버 컴포넌트라서 DB를 바로 읽을 수 있고 버튼 누르는 일은 size-picker.tsx가 맡는다
export default async function OrderPage({ searchParams }: { searchParams: Promise<OrderSearchParams> }) {
  await requireOrderUser();

  // getSizeAndContainerOptions는 lib/order-catalog.ts에 있고 sizes랑 containers 두 목록을 돌려준다
  const options = await getSizeAndContainerOptions();

  // 받은 두 목록을 펼쳐서 그대로 props로 넘긴다
  return <SizePicker {...options} initialSelection={await searchParams} />;
}
