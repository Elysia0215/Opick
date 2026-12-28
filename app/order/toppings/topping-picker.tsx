// 토핑을 누를 때마다 합계가 바뀌고 브라우저 저장소에 장바구니를 넣어야 해서 클라이언트 컴포넌트로 만든다
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { addToCart, MissingCartItemError, replaceCartItem } from "@/features/cart/cart";
import { checkOrderOptions } from "../actions";
import { updatePreviewCart } from "@/features/cart/preview-cart";
import {
  calculateOrderTotals,
  makeOrderQuery,
  nutritionRows,
  type OrderSelection,
  type ToppingOption,
} from "@/features/order/order-options";

// selection은 page.tsx에서 확인을 마친 사이즈·용기·맛 조합
// editKey는 다시 담을 때만 바꿀 원래 장바구니 항목을 가리킨다
type ToppingPickerProps = {
  memberId: number;
  selection: OrderSelection;
  toppings: ToppingOption[];
  initialToppingIds: number[];
  editKey?: string;
};

// 가격을 천 단위마다 쉼표를 찍은 모양으로 바꿔 주는 도구
const won = new Intl.NumberFormat("ko-KR");

// 같은 폴더의 page.tsx에서 고른 조합이랑 DB에서 읽은 토핑을 받는다
// 토핑이 바뀌면 order-options.ts에서 합계를 다시 구하고 담기를 마치면 /cart로 간다
export default function ToppingPicker({
  memberId,
  selection,
  toppings,
  initialToppingIds,
  editKey,
}: ToppingPickerProps) {
  const router = useRouter();
  const { size, container, flavors } = selection;
  // 수정하러 왔으면 장바구니에서 고른 토핑부터 보여 준다
  const [pickedIds, setToppingIds] = useState(initialToppingIds);
  // 판매를 중지한 토핑은 지금 고른 목록과 합계에서 빼고 담을 때도 넘기지 않는다
  const toppingIds = pickedIds.filter((id) => toppings.some((item) => item.id === id));
  if (toppingIds.length !== pickedIds.length) setToppingIds(toppingIds);

  useEffect(() => {
    // 관리자가 다른 탭에서 저장하거나 주문 창으로 돌아오면 최신 가격과 성분을 가져온다
    // 화면을 다시 읽어도 판매 중인 토핑은 고른 상태로 남아 있다
    const refresh = () => router.refresh();
    const channel = "BroadcastChannel" in window ? new BroadcastChannel("opick-toppings") : null;
    channel?.addEventListener("message", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      channel?.close();
      window.removeEventListener("focus", refresh);
    };
  }, [router]);
  const flavorIds = flavors.map((flavor) => flavor.id);
  // 뒤로 갔다가 돌아와도 방금 고른 토핑이 남아 있게 주소로 넘긴다
  const previousQuery = makeOrderQuery(size.id, container?.id ?? null, flavorIds, {
    editKey,
    toppingId: toppingIds.map(String),
  });
  // 담기 버튼을 누른 뒤 처리 중인지  두 번 눌려서 두 번 담기는 걸 막는다
  const [adding, setAdding] = useState(false);
  // 담기에 실패했을 때 보여 줄 문구  비어 있으면 아무것도 안 보인다
  const [cartError, setCartError] = useState("");

  // 토핑 카드를 누를 때마다 고르기와 빼기가 번갈아 된다
  function handleToggleTopping(toppingId: number) {
    setToppingIds((previousIds) => {
      // 이미 고른 토핑을 한번 더 누르면 목록에서 뺀다
      if (previousIds.includes(toppingId)) {
        return previousIds.filter((id) => id !== toppingId);
      }

      return [...previousIds, toppingId];
    });
  }

  // 장바구니 담기 버튼을 눌렀을 때 실행된다
  async function handleAddToCart() {
    // 이미 담는 중이면 다시 실행하지 않는다
    if (adding) {
      return;
    }

    setAdding(true);
    setCartError("");

    try {
      // 담기 전에 맛과 토핑이 아직 판매 중인지 확인하고 토핑 가격이 바뀌었으면 화면을 다시 읽는다
      const optionError = await checkOrderOptions(memberId, flavorIds, selectedToppings);
      if (optionError) {
        setCartError(optionError);
        router.refresh();
        setAdding(false);
        return;
      }

      const nextSelection = {
        sizeId: size.id,
        containerId: container?.id ?? null,
        flavorIds,
        toppingIds,
        quantity: 1,
      };

      // 다시 담을 때만 원래 상품을 새 조합으로 바꾸고 그 전까지는 그대로 둔다
      updatePreviewCart(memberId, (items) =>
        editKey === undefined
          ? addToCart(items, nextSelection)
          : replaceCartItem(items, editKey, nextSelection),
      );
      // 브라우저 저장소가 꽉 찼거나 막혀 있으면 여기로 와서 안내 문구를 보여 주고 버튼을 다시 살린다
    } catch (error) {
      setCartError(error instanceof MissingCartItemError
        ? error.message
        : "장바구니에 담지 못했습니다. 다시 시도해 주세요.");
      setAdding(false);
      return;
    }

    // 저장에 성공했을 때만 장바구니 화면으로 넘어간다
    router.push("/cart");
  }

  // 고른 토핑 ID로 실제 토핑 정보를 찾아 가격이랑 영양성분을 다시 더한다
  const selectedToppings = toppings.filter((topping) =>
    toppingIds.includes(topping.id),
  );
  // totals에는 price와 nutrition이 들어 있다  맛 고르기 화면과 같은 계산 함수를 써서 값이 맞는다
  const totals = calculateOrderTotals(selection, selectedToppings);

  return (
    <div className="mt-8 grid gap-6 md:grid-cols-3">
      <section className="md:col-span-2">
        <h2 className="text-xl font-bold">토핑</h2>

        {/* 판매 중인 토핑이 없으면 안내 문구만 보여 주고 있으면 토핑 카드를 그린다 */}
        {toppings.length === 0 ? (
          <p className="mt-4 text-sm">
            지금 고를 수 있는 토핑이 없어요. 토핑 없이 담을 수 있어요.
          </p>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {toppings.map((topping) => (
              <button
                key={topping.id}
                type="button"
                onClick={() => handleToggleTopping(topping.id)}
                // 고른 토핑이면 aria-pressed가 true가 되고 배경색이 바뀐다
                aria-pressed={toppingIds.includes(topping.id)}
                className="relative cursor-pointer rounded-2xl border border-gray-200 bg-white p-4 text-left text-zinc-900 shadow-sm transition hover:-translate-y-1 hover:border-pink-300 hover:shadow-lg aria-pressed:border-pink-500 aria-pressed:bg-pink-50"
              >
                {/* 토핑을 누르면 카드 오른쪽 위에 체크가 생기고 다시 누르면 사라진다 */}
                {/* 토핑 없이 버튼을 누르면 고른 번호가 전부 빠져서 체크도 같이 사라진다 */}
                {toppingIds.includes(topping.id) && (
                  <span
                    aria-hidden="true"
                    className="absolute right-3 top-3 z-10 grid size-6 place-items-center rounded-full bg-pink-600 font-bold text-white"
                  >
                    ✓
                  </span>
                )}
                <span className="block pr-7 font-bold text-pink-600">{topping.name}</span>
                <span className="mt-1 block text-sm text-zinc-600">
                  {topping.nutrition.calories} kcal
                </span>
                <span className="mt-2 block text-sm font-semibold">
                  +{won.format(topping.price)}원
                </span>
              </button>
            ))}
          </div>
        )}

        {/* 토핑을 빼고 싶으면 빈 배열로 돌려놓는다 */}
        <button
          type="button"
          onClick={() => setToppingIds([])}
          aria-pressed={toppingIds.length === 0}
          className="mt-4 cursor-pointer rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold hover:border-pink-300 aria-pressed:border-pink-500 aria-pressed:bg-pink-50 aria-pressed:text-pink-700"
        >
          토핑 없이
        </button>
      </section>

      {/* 오른쪽 내 주문 칸  고른 맛과 토핑과 토핑까지 더한 합계를 보여 준다 */}
      <aside className="h-fit rounded-xl border p-5">
        <h2 className="text-lg font-bold">내 주문</h2>
        <p className="mt-3">
          {size.name} · {container?.name ?? "용기 선택 없음"}
        </p>

        <ol aria-label="선택한 맛" className="mt-4 space-y-2">
          {flavors.map((flavor, index) => (
            // 같은 맛을 두 번 고를 수 있어서 맛 ID 대신 순서 번호를 key로 쓴다
            <li key={index} className="rounded-lg border px-3 py-2">
              {flavor.name}
            </li>
          ))}
        </ol>

        <p className="mt-4 text-sm">
          토핑{" "}
          {selectedToppings.length > 0
            ? selectedToppings.map((topping) => topping.name).join(", ")
            : "없음"}
        </p>

        <div className="mt-4 border-t pt-4">
          <h3 className="font-semibold">합계 (토핑 포함)</h3>

          <dl className="mt-2 space-y-1 text-sm">
            {nutritionRows.map(({ key, label, unit, digits }) => (
              <div key={key} className="flex justify-between">
                <dt>{label}</dt>
                <dd>
                  {totals.nutrition[key].toFixed(digits)}
                  {unit}
                </dd>
              </div>
            ))}
          </dl>

          <p
            className="mt-4 flex justify-between font-semibold"
            // 가격이 바뀌면 화면 낭독기가 읽어 준다
            aria-live="polite"
          >
            <span>가격</span>
            <span>{won.format(totals.price)}원</span>
          </p>
        </div>
        <Link
          href={`/order/flavors?${previousQuery}`}
          className="mt-4 block w-full rounded-lg border py-3 text-center text-sm font-semibold"
        >
          뒤로가기
        </Link>

        <div className="mt-2">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={adding}
            className="w-full rounded-lg bg-zinc-900 px-4 py-3 font-semibold
              text-white hover:bg-zinc-800 disabled:opacity-50"
          >
            {/* 담는 중에는 버튼 글자를 바꿔서 눌렸다는 걸 알려 준다 */}
            {adding ? "담는 중..." : editKey === undefined ? "장바구니 담기" : "장바구니에 다시 담기"}
          </button>

          {/* 실패 문구가 있을 때만 role alert로 보여 준다 */}
          {cartError && (
            <p role="alert" className="mt-2 text-sm">
              {cartError}
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
