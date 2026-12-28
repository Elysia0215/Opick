// 비밀번호 변경 입력 화면 만들기
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { changePassword } from "./action";
import { useToast } from "@/app/components/ToastProvider";

export default function ChangePasswordForm() {
  // 비밀번호 변경 진행 상태 관리
  const [saving, setSaving] = useState(false);

  // 공통 토스트 알림 불러오기
  const showToast = useToast();

  // 비밀번호 변경 버튼을 누르면 실행되는 함수
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // 브라우저 기본 새로고침 방지
    event.preventDefault();

    // 중복 요청 방지
    if (saving) return;

    // 입력한 비밀번호를 FormData로 가져오기
    const form = event.currentTarget;
    const formData = new FormData(form);

    setSaving(true);

    try {
      // 서버에 비밀번호 변경 요청
      const result = await changePassword(formData);

      // 변경 결과에 따라 토스트 표시
      showToast(result.message, result.success ? "success" : "error");

      // 비밀번호 변경 성공 시 입력창 초기화
      if (result.success) {
        form.reset();
      }
    } catch {
      showToast("비밀번호 변경 중 오류가 발생했습니다.", "error");
    } finally {
      // 성공 또는 실패 후 처리 상태 종료
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4">
      {/* 변경 요청 중에는 입력 및 버튼 비활성화 */}
      <fieldset disabled={saving} className="space-y-3">
        {/* 현재 비밀번호 입력 */}
        <div>
          <label
            htmlFor="current-password"
            className="mb-1 block text-xs text-gray-500"
          >
            현재 비밀번호
          </label>
          <input
            id="current-password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            placeholder="현재 비밀번호"
            required
            className="w-full rounded-lg border p-2"
          />
        </div>

        {/* 새 비밀번호 입력 */}
        <div>
          <label
            htmlFor="new-password"
            className="mb-1 block text-xs text-gray-500"
          >
            새 비밀번호
          </label>
          <input
            id="new-password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            placeholder="영문·숫자 포함 8자 이상"
            minLength={8}
            required
            className="w-full rounded-lg border p-2"
          />
        </div>

        {/* 새 비밀번호 일치 확인 */}
        <div>
          <label
            htmlFor="password-confirm"
            className="mb-1 block text-xs text-gray-500"
          >
            새 비밀번호 확인
          </label>
          <input
            id="password-confirm"
            name="passwordConfirm"
            type="password"
            autoComplete="new-password"
            placeholder="새 비밀번호 다시 입력"
            minLength={8}
            required
            className="w-full rounded-lg border p-2"
          />
        </div>

        {/* 비밀번호 변경 버튼 */}
        <button
          type="submit"
          className="w-full rounded-lg bg-primary py-2
            font-semibold text-white disabled:opacity-50"
        >
          {saving ? "변경 중..." : "비밀번호 변경"}
        </button>
      </fieldset>
    </form>
  );
}
