// 브라우저 localStorage를 읽고 수량 버튼을 눌러야 해서 클라이언트 컴포넌트로 만든다
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { combinationKey, type CartSelection } from "@/features/cart/cart";
import {
  parsePreviewCart,
  usePreviewCart,
  updatePreviewCart,
} from "@/features/cart/preview-cart";
import { getCartSummary } from "@/features/cart/cart-summary";
import { makeOrderQuery, type OrderCatalog } from "@/features/order/order-options";

// won은 가격을 천 단위마다 쉼표를 찍은 모양으로 바꿔 주는 도구
// buttonClass는 수량과 수정과 삭제 버튼이 같이 쓰는 모양
const won = new Intl.NumberFormat("ko-KR");
const buttonClass = "rounded-md border px-4 py-2 text-sm hover:bg-zinc-100";

// 같은 폴더의 page.tsx에서 서버가 읽어 온 DB 메뉴를 받는다
// 이 화면의 수량 변경이랑 삭제랑 비우기는 preview-cart.ts에 저장한다
export default function CartPreview({
  memberId,
  catalog,
  sugarGoalG,
}: {
  memberId: number;
  catalog: OrderCatalog;
  sugarGoalG: number;
}) {
  const router = useRouter();

  // 장바구니를 바꾸다 실패했을 때 보여 줄 문구
  const [error, setError] = useState("");
  // 처음에는 모두 선택하고 체크를 푼 상품의 조합 키만 기억한다
  const [uncheckedKeys, setUncheckedKeys] = useState<string[]>([]);

  function toggleItem(key: string, checked: boolean) {
    setUncheckedKeys((keys) =>
      checked ? keys.filter((value) => value !== key) : [...keys, key],
    );
  }

  // 로딩이 끝나면 현재 회원의 키로 담아 둔 목록을 읽는다
  const raw = usePreviewCart(memberId);

  // 수량 변경과 삭제와 비우기가 모두 이 함수를 거쳐서 저장된다
  // 저장에 성공하면 에러 문구를 지우고 실패하면 안내 문구를 띄운다
  function changeItems(update: (items: CartSelection[]) => CartSelection[]) {
    try {
      updatePreviewCart(memberId, update);
      setError("");
      return true;
    } catch {
      setError("장바구니를 변경하지 못했습니다.");
      return false;
    }
  }

  // 같은 조합 키를 가진 줄만 바꾸고 수량은 1 밑으로 내려가지 않게 한다
  function changeQuantity(key: string, difference: number) {
    changeItems((items) =>
      items.map((item) =>
        combinationKey(item) === key
          ? { ...item, quantity: Math.max(1, item.quantity + difference) }
          : item,
      ),
    );
  }

  // 삭제 버튼은 누른 줄의 조합 키로 그 항목을 뺀다
  function removeItem(key: string) {
    const removed = changeItems((items) =>
      items.filter((item) => combinationKey(item) !== key),
    );
    if (removed) toggleItem(key, true);
    return removed;
  }

  // 수정 중에는 장바구니를 건드리지 않고 원래 조합을 주문 화면으로 넘긴다
  function editItem(item: CartSelection) {
    const query = makeOrderQuery(item.sizeId, item.containerId, item.flavorIds, {
      editKey: combinationKey(item),
      toppingId: item.toppingIds.map(String),
    });
    router.push(`/order?${query}`);
  }

  // 서버에서 처음 그릴 때는 브라우저 저장소를 못 읽어서 불러오는 중 문구를 보여 준다
  if (raw === undefined) {
    return <p className="mt-4">장바구니를 불러오는 중입니다.</p>;
  }

  // 브라우저가 저장소를 막아 둔 경우
  if (raw === null) {
    return (
      <p role="alert" className="mt-4">
        임시 장바구니를 열 수 없습니다.
      </p>
    );
  }

  // 저장된 문자열을 배열로 바꾸다 실패하면 안내 문구를 보여 주고 끝낸다
  let items: CartSelection[];

  try {
    items = parsePreviewCart(raw);
  } catch {
    return (
      <p role="alert" className="mt-4">
        담아 둔 목록을 읽을 수 없습니다.
      </p>
    );
  }

  // cart-summary.ts에서 저장된 ID에 메뉴를 붙이고 금액이랑 당류를 계산한다
  // 주문서에서도 이 함수를 써서 같은 목록이면 같은 금액이 나온다
  const { rows } = getCartSummary(items, catalog);
  // 오른쪽 합계와 주문서는 체크된 상품만 계산한다
  const selectedItems = items.filter((item) => !uncheckedKeys.includes(combinationKey(item)));
  const { totalPrice, totalSugar, hasUnavailableItem } = getCartSummary(selectedItems, catalog);
  // 선택한 상품의 당류 합계를 마이페이지 목표와 비교한다
  // 선택한 상품의 당류가 목표를 넘으면 빨간색으로 바꾸고 다시 줄이면 파란색으로 돌아온다
  const isSugarOver = totalSugar > sugarGoalG;
  const allSelected = items.length > 0 && selectedItems.length === items.length;
  const checkoutQuery = new URLSearchParams();
  for (const item of selectedItems) {
    checkoutQuery.append("item", combinationKey(item));
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-4">
      <section aria-label="담은 상품" className="lg:col-span-3">
        {/* 담은 게 없으면 비어 있다는 문구를 보여 주고 있으면 한 줄씩 그린다 */}
        {rows.length === 0 ? (
          <p className="rounded-lg border p-4">장바구니가 비어 있습니다.</p>
        ) : (
          <>
            <label className="mb-3 flex w-fit cursor-pointer items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                className="size-[26px] shrink-0 cursor-pointer"
                checked={allSelected}
                ref={(input) => {
                  if (input) input.indeterminate = selectedItems.length > 0 && !allSelected;
                }}
                onChange={(event) =>
                  setUncheckedKeys(event.target.checked ? [] : items.map(combinationKey))
                }
              />
              전체 선택 ({selectedItems.length}/{items.length})
            </label>
            <ul className="space-y-3">
              {rows.map(({ item, selection, toppings, totals }) => {
                // 이 줄의 조합 키  수량과 수정과 삭제 버튼이 어느 줄인지 찾을 때 쓴다
                const key = combinationKey(item);
                // 현재 장바구니에 담긴 맛 중 품절된 맛 이름만 가져오기
                const soldOutNames = catalog.flavors
                  .filter(
                    (flavor) =>
                      flavor.isSoldOut && item.flavorIds.includes(flavor.id)
                  )
                  .map((flavor) => flavor.name);

                return (
                  <li
                    key={key}
                    className="flex flex-wrap items-center justify-between gap-4
                      rounded-lg border p-4"
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="checkbox"
                        className="size-[26px] shrink-0 cursor-pointer"
                        aria-label={`${selection ? selection.size.name + " " + selection.flavors.map((flavor) => flavor.name).join(" ") : "판매 정보 확인 필요"} 상품 선택`}
                        checked={!uncheckedKeys.includes(key)}
                        onChange={(event) => toggleItem(key, event.target.checked)}
                      />
                      <div>
                        {/* 메뉴에서 조합을 다 찾았으면 이름을 보여 주고 판매가 끝난 메뉴가 섞여 있으면 확인할 수 없다고 보여 준다 */}
                        {selection && totals ? (
                          <>
                            <h2 className="font-bold">
                              {selection.size.name} ·{" "}
                              {selection.container?.name ?? "용기 없음"}
                            </h2>
                            <p className="mt-1 text-sm">
                              맛{" "}
                              {selection.flavors
                                .map((flavor) => flavor.name)
                                .join(", ")}
                            </p>
                            <p className="text-sm">
                              토핑{" "}
                              {toppings.map((topping) => topping.name).join(", ") ||
                                "없음"}
                            </p>
                          </>
                        ) : (
                          <>
                            <p>품절되었거나 현재 메뉴에서 주문할 수 없는 조합입니다.</p>

                            {/* 품절된 맛의 이름 표시 */}
                            {soldOutNames.length > 0 && (
                              <p className="mt-1 text-sm text-red-600">
                                품절된 맛: {soldOutNames.join(", ")}
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        aria-label="수량 줄이기"
                        onClick={() => changeQuantity(key, -1)}
                        // 수량이 1이면 더 줄일 수 없어서 빼기 버튼을 막는다
                        disabled={item.quantity === 1}
                        className={`${buttonClass} disabled:opacity-40`}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="수량 늘리기"
                        onClick={() => changeQuantity(key, 1)}
                        className={buttonClass}
                      >
                        +
                      </button>
                      <span className="min-w-20 text-right font-semibold">
                        {totals
                          ? `${won.format(totals.price * item.quantity)}원`
                          : "확인 필요"}
                      </span>
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => editItem(item)}
                          className={buttonClass}
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(key)}
                          className={buttonClass}
                        >
                          삭제
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        {/* 추가 주문하기를 누르면 새 조합을 고르러 /order로 돌아간다 */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              if (changeItems(() => [])) setUncheckedKeys([]);
            }}
            disabled={items.length === 0}
            className={`${buttonClass} disabled:opacity-40`}
          >
            장바구니 비우기
          </button>
          <Link href="/order" className={buttonClass}>
            추가 주문하기
          </Link>
        </div>

        {error && (
          <p role="alert" className="mt-2 text-sm">
            {error}
          </p>
        )}
      </section>

      {/* 오른쪽 칸  총 금액과 총 당류 게이지와 주문하기 버튼 */}
      <aside className="h-fit rounded-lg border p-4">
        <div className="flex justify-between gap-3 font-bold">
          <h2>총 금액</h2>
          <span>
            {hasUnavailableItem ? "확인 필요" : `${won.format(totalPrice)}원`}
          </span>
        </div>

        {/* 확인할 수 없는 줄이 있으면 당류도 정확하지 않아서 게이지를 숨긴다 */}
        {!hasUnavailableItem && (
          <div className="mt-4 border-t pt-3">
            <div className="flex justify-between gap-2 text-sm">
              <span>총 당류</span>
              <span className={isSugarOver ? "font-semibold text-red-600" : "font-semibold text-blue-600"}>
                {totalSugar.toFixed(1)}g / {sugarGoalG}g
                {isSugarOver && " · 목표 초과"}
              </span>
            </div>
            <progress
              aria-label="하루 당류 목표 대비 장바구니 당류"
              max={sugarGoalG}
              // 목표를 넘어도 막대가 넘치지 않게 목표값에서 멈춘다
              value={Math.min(totalSugar, sugarGoalG)}
              className={`mt-2 h-3 w-full ${isSugarOver ? "accent-red-600" : "accent-blue-600"}`}
            />
          </div>
        )}

        {/* 담은 상품이 전부 확인되면 app/checkout/page.tsx로 이동한다
            주문서도 같은 탭에 담긴 목록을 읽는다 */}
        {selectedItems.length > 0 && !hasUnavailableItem ? (
          <Link
            href={`/checkout?${checkoutQuery}`}
            className="mt-4 block w-full rounded-md bg-zinc-900 px-4 py-2
              text-center font-semibold text-white hover:bg-zinc-800"
          >
            주문하기
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="mt-4 w-full rounded-md bg-zinc-600 px-4 py-2
              font-semibold text-white disabled:opacity-50"
          >
            주문하기
          </button>
        )}
      </aside>
    </div>
  );
}
