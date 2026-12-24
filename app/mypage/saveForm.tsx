"use client";

import { useState } from "react";
import type { ReactNode, FormEvent } from "react";
import { useToast } from "@/app/components/ToastProvider";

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
  // 공통 토스트 알림 기능 가져오기
  const showToast = useToast();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    const formData = new FormData(event.currentTarget);

    setSaving(true);

    try {
      // DB에 저장이 끝날 때까지 기다리기
      await saveAction(formData);
      // 저장 성공 시 토스트 메시지 표시
      showToast(message, "success");
    } catch {
      // 저장 실패 시 오류 토스트 표시
      showToast("저장 중 오류가 발생했습니다.", "error");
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
