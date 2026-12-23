// 버튼을 누를 때마다 고른 값을 기억해야 해서 useState를 쓰는 클라이언트 컴포넌트로 만든다
// 맨 위 "use client"는 지우면 안 된다
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  makeOrderQuery,
  type OrderSearchParams,
  type SizeAndContainerOptions,
  type SizeOption,
} from "@/features/order/order-options";

// 같은 폴더의 page.tsx가 DB에서 가져온 사이즈랑 용기를 여기서 보여 준다
// 고른 ID는 주소에 넣어서 app/order/flavors/page.tsx로 넘겨준다
// DB에 있는 kind 값으로 사이즈 카드를 콘·컵 묶음이랑 핸드팩 묶음으로 나눠서 보여 준다
const sizeGroups = [
  { kind: "cup-cone", label: "콘·컵" },
  { kind: "hand-pack", label: "핸드팩" },
];

// 가격을 천 단위마다 쉼표를 찍은 모양으로 바꿔 주는 도구
// 화면에서는 won format(가격) 모양으로 쓴다
const won = new Intl.NumberFormat("ko-KR");

// 사이즈랑 용기에서 고른 카드는 같은 분홍색 테두리로 보여 준다
const optionCardClass =
  "cursor-pointer rounded-2xl border border-gray-200 bg-white p-4 text-left text-zinc-900 shadow-sm transition hover:-translate-y-1 hover:border-pink-300 hover:shadow-lg aria-pressed:border-pink-500 aria-pressed:bg-pink-50";

// page.tsx에서 펼쳐서 넘긴 sizes랑 containers를 받는다
export default function SizePicker({
  sizes,
  containers,
  initialSelection,
}: SizeAndContainerOptions & { initialSelection: OrderSearchParams }) {
  // 다음 버튼을 누르면 맛 고르기 화면으로 보내 주려고 router를 꺼내 둔다
  const router = useRouter();
  // 지금 고른 사이즈 카드  아직 안 골랐으면 null
  const initialSize = sizes.find((size) => String(size.id) === initialSelection.sizeId) ?? null;
  const [selectedSize, setSelectedSize] = useState<SizeOption | null>(initialSize);
  // 지금 고른 용기 ID  핸드팩이거나 아직 안 골랐으면 null
  const [containerId, setContainerId] = useState<number | null>(
    initialSize?.kind === "cup-cone"
      ? containers.find((container) => String(container.id) === initialSelection.containerId)?.id ?? null
      : null,
  );

  // 사이즈 카드를 눌렀을 때 실행된다
  function handleSelectSize(size: SizeOption) {
    setSelectedSize(size);

    // 핸드팩으로 바꾸면 앞에서 고른 컵이나 콘은 비워 둔다
    if (size.kind === "hand-pack") {
      setContainerId(null);
    }
  }

  // 사이즈는 꼭 고르고 콘·컵일 때는 용기까지 골라야 다음으로 갈 수 있다
  const canContinue =
    selectedSize !== null &&
    (selectedSize.kind === "hand-pack" || containerId !== null);

  // 다음 버튼을 눌렀을 때 실행된다
  // 조건이 안 맞으면 아무것도 안 하고 끝낸다
  function handleNext() {
    if (selectedSize === null || !canContinue) {
      return;
    }

    // 주소를 만드는 건 order-options.ts에서 맡는다
    // 같은 사이즈로 돌아가면 앞에서 골랐던 맛을 다시 넘긴다
    const savedFlavorIds = [initialSelection.flavorId ?? []].flat().map(Number);
    const flavorIds = selectedSize.id === initialSize?.id
      ? savedFlavorIds.filter((id) => Number.isSafeInteger(id) && id > 0).slice(0, selectedSize.flavorCount)
      : [];
    const query = makeOrderQuery(selectedSize.id, containerId, flavorIds, initialSelection);
    router.push(`/order/flavors?${query}`);
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <h1 className="text-2xl font-bold">주문하기</h1>

      {/* 주문이 몇 단계 중 어디인지 보여 주는 줄  지금 단계에는 aria-current를 붙인다 */}
      <ol aria-label="주문 단계" className="mt-6 flex flex-wrap gap-3">
        <li
          aria-current="step"
          className="rounded-full bg-zinc-900 px-3 py-1 text-white"
        >
          ① 사이즈·용기
        </li>
        <li className="rounded-full border px-3 py-1">② 맛</li>
        <li className="rounded-full border px-3 py-1">③ 토핑</li>
      </ol>

      <section className="mt-8">
        <h2 className="text-xl font-bold">사이즈</h2>

        {/* DB에 판매 중인 사이즈가 하나도 없을 때만 안내 문구를 보여 준다 */}
        {sizes.length === 0 && (
          <p className="mt-2">현재 주문할 수 있는 사이즈가 없어요.</p>
        )}

        {sizeGroups.map((group) => (
          <div key={group.kind} className="mt-4">
            <h3 className="font-medium">{group.label}</h3>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {/* 콘·컵이랑 핸드팩은 각각 자기 그룹에 속한 카드만 보여 준다 */}
              {sizes
                .filter((size) => size.kind === group.kind)
                .map((size) => (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => handleSelectSize(size)}
                    // 지금 고른 카드면 aria-pressed가 true가 되고 배경색이 바뀐다
                    aria-pressed={selectedSize?.id === size.id}
                    className={optionCardClass}
                  >
                    <span className="block break-keep font-bold text-pink-600">{size.name}</span>
                    <span className="mt-1 block text-sm text-zinc-600">
                      맛 {size.flavorCount}칸 · {size.weightG}g
                    </span>
                    <span className="mt-2 block text-sm font-semibold">{won.format(size.price)}원</span>
                  </button>
                ))}
            </div>
          </div>
        ))}
      </section>

      {/* 콘·컵 사이즈를 골랐을 때만 용기 고르는 칸이 나온다 */}
      {selectedSize?.kind === "cup-cone" && (
        <section className="mt-8">
          <h2 className="text-xl font-bold">용기</h2>
          {containers.length === 0 && (
            <p className="mt-2">현재 고를 수 있는 용기가 없어요.</p>
          )}
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {containers.map((container) => (
              <button
                key={container.id}
                type="button"
                onClick={() => setContainerId(container.id)}
                aria-pressed={containerId === container.id}
                className={optionCardClass}
              >
                <span className="block break-keep font-bold text-pink-600">{container.name}</span>
                <span className="mt-2 block text-sm">
                  {container.extraPrice > 0
                    ? `+${won.format(container.extraPrice)}원`
                    : "추가금 없음"}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="mt-8 flex justify-end">
        <button
          type="button"
          onClick={handleNext}
          // canContinue가 false면 버튼이 흐려지고 눌리지 않는다
          disabled={!canContinue}
          className="w-full rounded-lg bg-zinc-900 px-6 py-3 font-semibold text-white disabled:opacity-40 sm:w-auto"
        >
          다음
        </button>
      </div>
    </main>
  );
}
