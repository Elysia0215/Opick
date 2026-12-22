"use client";

import { useState } from "react";
import type { ReactNode, FormEvent } from "react";

export default function SaveForm({
  saveAction,
  message,
  children,
  className,
}: {
  saveAction: (FormData: FormData) => Promise<void>;
  message: string;
  children: ReactNode;
  className?: string;
}) {
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    const formData = new FormData(event.currentTarget);

    setSaving(true);

    try {
      // DB에 저장이 끝날 때까지 기다리기
      await saveAction(formData);

      // 저장 성공 시 팝업 표시
      alert(message);
    } catch {
      alert("저장 중 오류가 발생했습니다.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <form onSubmit={handleSubmit} className={className}>
      <fieldset disabled={saving} className="flex min-w-0 flex-col gap-4">
        {children}
      </fieldset>
    </form>
  );
}
