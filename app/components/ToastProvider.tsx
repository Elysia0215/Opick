"use client";

import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";

// 토스트 메시지의 종류
type ToastType = "success" | "error";

// 토스트에 표시할 데이터
type Toast = {
  message: string;
  type: ToastType;
};

// 다른 컴포넌트에서도 토스트를 호출할 수 있도록 설정
const ToastContext = createContext<
  ((message: string, type?: ToastType) => void) | null
>(null);

export default function ToastProvider({ children }: { children: ReactNode }) {
  // 현재 표시할 토스트 메세지 관리
  const [toast, setToast] = useState<Toast | null>(null);

  // 메세지와 종류를 전달받아 토스트 표시
  function showToast(message: string, type: ToastType = "success") {
    setToast({ message, type });
  }

  // 토스트가 표시되면 3초 뒤 자동으로 숨기
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);
    // 기존 타이머가 중복 실행더ㅣ지 않도록 정리
    return () => clearTimeout(timer);
  }, [toast]);
  return (
    <ToastContext.Provider value={showToast}>
      {children}

      {/* 토스트 메시지가 있을 때 화면 아래 중앙에 표시 */}
      {toast && (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          className={`fixed inset-x-4 bottom-6 z-110 mx-auto
      flex max-w-sm items-center gap-3 rounded-xl
      border px-5 py-4 shadow-lg ${toast.type === "success"
              ? "border-gray-700 bg-gray-800 text-white"
              : "border-red-200 bg-white text-red-600"
            }`}
        >
          {/* 성공과 오류 상태를 아이콘으로 구분 */}
          <span aria-hidden="true" className="font-bold">
            {toast.type === "success" ? "✓" : "!"}
          </span>

          {/* 사용자에게 처리 결과 안내 */}
          <p className="flex-1 text-sm font-medium">
            {toast.message}
          </p>

          {/* 자동 종료 전에 직접 닫을 수 있는 버튼 */}
          <button
            type="button"
            aria-label="알림 닫기"
            onClick={() => setToast(null)}
            className="cursor-pointer text-lg opacity-70 hover:opacity-100"
          >
            ×
          </button>
        </div>
      )}
    </ToastContext.Provider>
  );
}

// 다른 컴포넌트에서 토스트를 사용할 수 있도록 제공
export function useToast() {
  const toast = useContext(ToastContext);

  if (!toast) {
    throw new Error("ToastProvider가 필요합니다.");
  }

  return toast;
}
