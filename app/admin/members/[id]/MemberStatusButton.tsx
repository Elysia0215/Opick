"use client";

import { useState } from "react";
import { useToast } from "@/app/components/ToastProvider";
import { updateMemberStatus } from "./action";

// 부모 상세 페이지에서 회원번호와 현재 상태를 전달받음
type Props = {
  memberId: number;
  isActive: boolean;
  isWithdrawn: boolean; // 직접 탈퇴한 회원인지 확인
};

export default function MemberStatusButton({
  memberId,
  isActive,
  isWithdrawn,
}: Props) {
  // 상태 변경 처리 여부
  const [loading, setLoading] = useState(false);

  // 공통 토스트 메시지 기능
  const showToast = useToast();

  async function handleStatusChange() {
    // 중복 클릭 방지
    // 처리 중이거나 탈퇴한 회원은 상태 변경 차단
    if (loading || isWithdrawn) return;

    // 현재 회원 상태의 반대값으로 변경
    const nextActive = !isActive;

    // 변경하려는 상태에 따라 확인창 표시
    const confirmed = confirm(
      nextActive
        ? "회원을 활성화하시겠습니까?"
        : "회원을 비활성화하시겠습니까?",
    );

    if (!confirmed) return;
    setLoading(true);

    try {
      // 서버 액션에 회원번호와 변경할 상태 전달
      const result = await updateMemberStatus(memberId, nextActive);

      // 성공 또는 실패 토스트 표시
      showToast(result.message, result.success ? "success" : "error");
    } catch {
      showToast("회원 상태 변경 중 오류가 발생했습니다.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleStatusChange}
      disabled={loading || isWithdrawn}
      className={`admin-btn w-fit disabled:opacity-50
      disabled:cursor-not-allowed ${
        isWithdrawn
          ? "text-gray-500"
          : isActive
            ? "text-red-600"
            : "text-green-600"
      }`}
    >
      {loading
        ? "처리 중..."
        : isWithdrawn
          ? "탈퇴 회원"
          : isActive
            ? "회원 비활성화"
            : "회원 활성화"}
    </button>
  );
}
