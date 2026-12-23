import { requireOrderUser } from "@/lib/order-auth";
import { redirect } from "next/navigation";
import {
  readOrderSelection,
  type OrderSearchParams,
} from "@/features/order/order-options";
import { pool } from "@/lib/db";
import { getFlavorBadgeRules } from "@/lib/flavor-badge-rules";
import { getOrderMenu } from "@/lib/order-catalog";
import FlavorPicker from "./flavor-picker";

// Next js가 주소 뒤 ?sizeId=1&flavorId=3 같은 값을 searchParams로 넣어 준다
// Promise라서 쓰기 전에 await로 꺼내야 한다
type FlavorPageProps = {
  searchParams: Promise<OrderSearchParams>;
};

// 사이즈 화면에서 오거나 토핑 화면에서 돌아오면 주소부터 읽는다
// lib/order-catalog.ts에서 메뉴를 읽고 flavor-picker.tsx에 맛 목록을 넘겨준다
export default async function FlavorPage({ searchParams }: FlavorPageProps) {
  const { member_id: memberId, sugarGoalG } = await requireOrderUser();

  // 마이페이지가 저장한 성분 중 지금 로그인한 회원이 고른 것만 읽는다
  const [menu, badgeRules, memberAllergens] = await Promise.all([
    getOrderMenu(),
    getFlavorBadgeRules(),
    pool.query<{ allergen: string }>(
      `SELECT allergen
         FROM public.member_allergens
        WHERE member_id = $1
        ORDER BY allergen`,
      [memberId],
    ),
  ]);
  // 주소에 적힌 ID가 진짜 메뉴에 있는지 order-options.ts의 readOrderSelection으로 확인한다
  const draft = await searchParams;
  const selection = readOrderSelection(draft, menu);

  // 주소를 직접 고쳤거나 없는 ID가 들어 있으면 처음 단계로 돌려보낸다
  if (!selection) {
    redirect("/order");
  }

  // 확인이 끝난 사이즈와 용기와 이미 고른 맛을 꺼내 둔다
  const { size, container, flavors } = selection;

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <h1 className="text-2xl font-bold">주문하기</h1>

      {/* ② 맛 단계에 aria-current를 붙여서 지금 위치를 알려 준다 */}
      <ol aria-label="주문 단계" className="mt-6 flex flex-wrap gap-3">
        <li className="rounded-full border px-3 py-1">① 사이즈·용기</li>
        <li
          aria-current="step"
          className="rounded-full bg-zinc-900 px-3 py-1 text-white"
        >
          ② 맛
        </li>
        <li className="rounded-full border px-3 py-1">③ 토핑</li>
      </ol>

      {/* 토핑 화면에서 돌아올 때는 주소에 있던 맛 ID로 선택 칸을 채운다 */}
      {/* 맛 목록에 들어 있는 nameEn은 카드에서 쓰고 category는 필터에서 쓴다 */}
      <FlavorPicker
        key={memberId}
        sugarGoalG={sugarGoalG}
        badgeRules={badgeRules}
        memberAllergens={memberAllergens.rows.map(({ allergen }) => allergen)}
        size={size}
        container={container}
        flavorOptions={menu.flavors}
        initialFlavorIds={flavors.map((flavor) => flavor.id)}
        draft={{ editKey: draft.editKey, toppingId: draft.toppingId }}
      />
    </main>
  );
}
