import OrderSteps from "@/app/order/OrderSteps";
import { requireOrderUser } from "@/lib/order-auth";
import { redirect } from "next/navigation";
import {
  makeOrderQuery,
  readOrderSelection,
  type OrderSearchParams,
} from "@/features/order/order-options";
import { getOrderCatalog } from "@/lib/order-catalog";
import ToppingPicker from "./topping-picker";

// 주소 뒤에 붙은 sizeId랑 containerId랑 flavorId를 searchParams로 받는다
type ToppingsPageProps = {
  searchParams: Promise<OrderSearchParams>;
};

// 맛 고르기에서 넘긴 사이즈·용기·맛 ID가 메뉴에 있는지 확인한다
// 확인한 조합은 topping-picker.tsx에 건네서 토핑을 고를 수 있게 한다
export default async function ToppingsPage({
  searchParams,
}: ToppingsPageProps) {
  const { member_id: memberId } = await requireOrderUser();

  // 토핑까지 들어 있는 메뉴 전체를 DB에서 읽는다
  const catalog = await getOrderCatalog();
  const draft = await searchParams;
  const selection = readOrderSelection(draft, catalog);

  // 주소가 잘못됐으면 처음 단계로 돌려보낸다
  if (!selection) {
    redirect("/order");
  }

  const { size, container, flavors } = selection;
  // 이전 버튼에 쓸 주소를 만들려고 고른 맛을 ID만 다시 모은다
  const flavorIds = flavors.map((flavor) => flavor.id);
  const query = makeOrderQuery(size.id, container?.id ?? null, flavorIds, draft);
  // 이전으로 돌아갈 주소에도 맛 ID를 넣어 두면 먼저 고른 순서까지 살아 있다
  const previousHref = `/order/flavors?${query}`;

  // 맛 칸이 비어 있으면 여기서 멈추고 맛 고르기로 돌려보낸다
  if (flavors.length !== size.flavorCount) {
    redirect(previousHref);
  }

  // 주소에 담긴 토핑 중 지금도 고를 수 있는 것만 처음 선택으로 넣는다
  const requestedToppingIds = new Set([draft.toppingId ?? []].flat());
  const initialToppingIds = catalog.toppings
    .filter((topping) => requestedToppingIds.has(String(topping.id)))
    .map((topping) => topping.id);

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <OrderSteps current={3} />

      {/* 확인이 끝난 조합과 판매 중인 토핑과 이전 주소를 넘긴다 */}
      <ToppingPicker key={memberId} memberId={memberId}
        selection={selection}
        toppings={catalog.toppings}
        initialToppingIds={initialToppingIds}
        editKey={typeof draft.editKey === "string" ? draft.editKey : undefined}
      />
    </main>
  );
}
