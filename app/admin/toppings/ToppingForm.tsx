"use client";

import { useState, useTransition, type FormEvent } from "react";
import { fields, type ToppingRow } from "./fields";
import { saveTopping } from "./actions";

export default function ToppingForm({ topping }: { topping: ToppingRow }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  // 수정 버튼을 누른 줄만 입력창으로 바꾸고 그때 읽은 버전을 기억해 둔다
  const [editVersion, setEditVersion] = useState<string | null>(null);
  const editing = editVersion !== null;
  const formId = `topping-${topping.topping_id}`;

  function save(change: FormData | boolean) {
    if (pending) return;
    setMessage("");
    startTransition(async () => {
      try {
        const result = await saveTopping(topping.topping_id, editVersion ?? topping.version, change);
        if (result.error !== undefined) {
          setMessage(result.error);
          return;
        }
        // 수정 중에 판매만 바꾼 경우에는 적어 둔 값을 남겨 두고 버전만 바꾼다
        const isSwitch = typeof change === "boolean";
        setEditVersion(isSwitch && editing ? result.version : null);
        setMessage(isSwitch ? "판매 상태 저장 완료" : "저장 완료");
        // 저장이 끝나면 같은 브라우저에서 열어 둔 주문 탭에 새 토핑을 읽으라고 알려 준다
        if ("BroadcastChannel" in window) {
          const channel = new BroadcastChannel("opick-toppings");
          channel.postMessage("updated");
          channel.close();
        }
      } catch {
        setMessage("저장 결과를 확인할 수 없어요. 새로고침 후 확인해 주세요.");
      }
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save(new FormData(event.currentTarget));
  }

  return (
    <tr className={editing ? "bg-blue-50" : "hover:bg-gray-50"}>
      <th scope="row">
        {topping.topping_name}
        <span role="status" className="block max-w-36 whitespace-normal text-xs font-normal">
          {pending ? "저장 중" : message}
        </span>
      </th>
      {fields.map(({ name, label, unit }) => (
        <td key={name} className="text-right">
          {editing ? (
            // 입력창은 서로 다른 칸에 있어서 같은 줄의 저장 버튼과 form 번호로 연결한다
            <input
              form={formId}
              aria-label={`${topping.topping_name} ${label} (${unit})`}
              className="admin-input w-20 px-1 text-right"
              type="number"
              name={name}
              min={0}
              max={unit === "g" ? 9999.9 : 2147483647}
              step={unit === "g" ? 0.1 : 1}
              required
              disabled={pending}
              defaultValue={topping[name]}
              onChange={() => setMessage("")}
            />
          ) : Number(topping[name]).toLocaleString("ko-KR")}
        </td>
      ))}
      <td className="text-center">
        {editing ? (
          <form id={formId} onSubmit={handleSubmit} className="flex justify-center gap-1">
            <button type="submit" disabled={pending} className="admin-btn admin-btn-small admin-btn-main">저장</button>
            {/* 취소하면 입력창을 닫고 DB에서 읽어 둔 원래 값을 보여 준다 */}
            <button type="button" disabled={pending} className="admin-btn admin-btn-small"
              onClick={() => {
                setEditVersion(null);
                setMessage("");
              }}>
              취소
            </button>
          </form>
        ) : (
          <button type="button" disabled={pending} className="admin-btn admin-btn-small"
            onClick={() => {
              setEditVersion(topping.version);
              setMessage("");
            }}>
            수정
          </button>
        )}
      </td>
      <td className="text-center">
        <input
          type="checkbox"
          role="switch"
          aria-label={`${topping.topping_name} 판매`}
          className="admin-switch"
          checked={topping.is_active}
          disabled={pending}
          onChange={(event) => save(event.target.checked)}
        />
      </td>
    </tr>
  );
}
