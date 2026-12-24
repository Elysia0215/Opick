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

  // 토스트가 표시되면 1초 뒤 자동으로 숨기
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 1000);
    // 기존 타이머가 중복 실행더ㅣ지 않도록 정리
    return () => clearTimeout(timer);
  }, [toast]);
  return (
    <ToastContext.Provider value={showToast}>
      {children}

      {/*토스트 메세지가 있을 때만 화면에 표시*/}
      {toast && (
        <div
          role="status"
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-110
            flex items-center gap-3 rounded-2xl
            border border-pink-200 bg-white
            px-5 py-4 shadow-lg"
        >
          {/*성공 또는 오류 아이콘*/}
          <span
            className={
              toast.type === "success" ? "text-pink-500" : "text-red-500"
            }
          >
            {toast.type === "success" ? "✓" : "!"}
          </span>

          {/*전달받은 메세지 표시*/}
          <p className="text-sm font-semibold">{toast.message}</p>
          {/*사용자가 직접 알림을 닫을 수 있는 버튼*/}
          <button
            type="button"
            aria-label="알림 닫기"
            onClick={() => setToast(null)}
            className="ml-3 text-gray-400"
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
