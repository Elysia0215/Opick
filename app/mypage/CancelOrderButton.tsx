// 클릭 이벤트를 사용하기 때문에 브라우저에서 실행
"use client";

// 주문 취소 처리 상태 관리
import { useState } from "react";
import { useToast } from "@/app/components/ToastProvider";
// 화면 갱신에 사용하는 함수
import { useRouter } from "next/navigation";

// 주문 취소 서버 액션
import { cancelOrder } from "./cancelOrderAction";

export default function CancelOrderButton({ orderId }: { orderId: number }) {
  const router = useRouter();

  // 주문 취소 처리 중인지 저장
  const [loading, setLoading] = useState(false);
  // 공통 토스트 알림 기능 가져오기
  const showToast = useToast();
  // 주문 취소 버튼을 누르면 실행되는 함수
  async function handleCancel() {
    // 중복 클릭 방지
    if (loading) return;

    // 사용자에게 정말 취소할 것인지 확인
    const confirmed = confirm("정말 주문을 취소하시겠습니까?");

    // 팝업에서 취소를 누르면 실행 중단
    if (!confirmed) return;

    setLoading(true);

    try {
      // 서버에 주문 취소 요청 보내기
      const result = await cancelOrder(orderId);

      // 주문 취소 성공 여부에 따라 토스트 종류 설정
      showToast(result.message, result.success ? "success" : "error");

      // 성공하면 변경된 주문 상태 화면에 반영
      if (result.success) {
        router.refresh();
      }
    } catch {
      // DB 오류 등의 예외 처리
      showToast("주문 취소 중 오류가 발생했습니다.", "error");
    } finally {
      // 처리 종료
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCancel}
      disabled={loading}
      className="w-full rounded-xl border border-gray-300
        bg-white px-5 py-3 font-semibold text-gray-600
        hover:bg-gray-100 transition-all
        disabled:opacity-50"
    >
      {loading ? "취소 중..." : "주문 취소"}
    </button>
  );
}
