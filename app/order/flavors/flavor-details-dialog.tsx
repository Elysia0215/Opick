// 팝업을 여는 useEffect를 써야 해서 클라이언트 컴포넌트로 만든다
"use client";

import { useEffect, useRef } from "react";
import {
  nutritionRows,
  type FlavorDetails,
} from "@/features/order/order-options";

// flavor는 보여 줄 맛 한 개  onClose는 팝업이 닫힐 때 flavor-picker.tsx에 알려 주는 함수
type FlavorDetailsDialogProps = {
  flavor: FlavorDetails;
  onClose: () => void;
};

// flavor-picker.tsx에서 ⓘ를 누른 맛 한 개를 받아서 보여 주는 팝업
// 여기서는 lib/order-flavors.ts에서 읽은 115g 값을 그대로 보여 준다
export default function FlavorDetailsDialog({
  flavor,
  onClose,
}: FlavorDetailsDialogProps) {
  // 화면에 있는 dialog 태그를 직접 잡아 두려고 ref를 만든다
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    // 팝업이 화면에 올라왔을 때 브라우저의 showModal로 연다
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  // 빈 배열을 넣어서 팝업이 처음 나타날 때 한 번만 실행된다
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="flavor-details-title"
      // ESC를 누르거나 닫기 버튼을 누르면 dialog가 닫히면서 onClose가 실행된다
      onClose={onClose}
      className="fixed inset-0 m-auto max-h-[85vh] w-11/12 max-w-md
        overflow-y-auto rounded-xl border bg-white p-6 text-zinc-900
        backdrop:bg-black/50"
    >
      <h2 id="flavor-details-title" className="text-xl font-bold">
        {flavor.name}
      </h2>

      {/* 칼로리부터 나트륨까지 다섯 줄을 nutritionRows 순서대로 그린다 */}
      {/* 소수점 자리수는 digits에 맞춰서 자른다 */}
      <section className="mt-4">
        <h3 className="font-semibold">영양 정보 (115g 기준)</h3>
        <dl className="mt-2 space-y-1 text-sm">
          {nutritionRows.map(({ key, label, unit, digits }) => (
            <div key={key} className="flex justify-between gap-4">
              <dt>{label}</dt>
              <dd>
                {flavor.nutrition[key].toFixed(digits)}
                {unit}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-4 border-t pt-4">
        {/* DB의 flavor_ingredients에서 읽은 원물 목록을 한 줄로 이어서 보여 준다 */}
        <h3 className="font-semibold">원물</h3>
        <p className="mt-1 text-sm">
          {flavor.ingredients.length > 0
            ? flavor.ingredients.join(", ")
            : "등록된 원물 정보가 없습니다."}
        </p>
      </section>

      <section className="mt-4">
        <h3 className="font-semibold">알레르기 정보</h3>
        {/* DB에 값이 비어 있으면 등록된 정보가 없다고 보여 준다 */}
        <p className="mt-1 text-sm">
          {flavor.allergens.length > 0
            ? flavor.allergens.join(", ")
            : "등록된 알레르기 정보가 없습니다."}
        </p>
      </section>

      {/* 닫기 버튼을 누르면 method="dialog" 덕분에 브라우저가 팝업을 닫아 준다 */}
      <form method="dialog" className="mt-6 flex justify-end">
        <button type="submit" className="rounded-lg border px-4 py-2">
          닫기
        </button>
      </form>
    </dialog>
  );
}
