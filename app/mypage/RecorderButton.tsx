// 브라우저에서 실행되는 컴포넌트
// 클릭 이벤트와 localStorage를 사용하기 때문에 필요
"use client";

// 로딩 상태를 관리하는 함수
import { useState } from "react";
import { useToast } from "@/app/components/ToastProvider";
// 다른 페이지로 이동하는 기능
import { useRouter } from "next/navigation";

// 이전 주문 정보를 가져오는 서버 액션
import { getReorderItems } from "./reorderAction";

// 기존 장바구니에 상품을 추가하는 함수
import { addToCart } from "@/features/cart/cart";

// 장바구니 데이터를 브라우저에 저장하는 함수
import { updatePreviewCart } from "@/features/cart/preview-cart";

// 같은 메뉴 다시 담기 버튼
export default function ReorderButton({ orderId }: { orderId: number }) {
  const router = useRouter();

  // 재주문 처리 중인지 확인
  const [loading, setLoading] = useState(false);
  // 공통 토스트 알림 기능 가져오기
  const showToast = useToast();
  // 버튼 클릭 시 실행되는 함수
  async function handleReorder() {
    // 중복 클릭 방지
    if (loading) return;

    // 처리 시작
    setLoading(true);

    try {
      // 1. DB에서 이전 주문 정보 가져오기
      const { memberId, items } = await getReorderItems(orderId);

      // 2. 기존 회원의 장바구니에 상품 추가
      updatePreviewCart(memberId, (currentItems) => {
        // reduce: 여러 상품을 장바구니에 순서대로 추가
        // 기존 상품은 삭제하지 않고 유지
        return items.reduce(
          (cart, item) => addToCart(cart, item),
          currentItems,
        );
      });

      // 장바구니 담기 성공 알림
      showToast("장바구니에 담았습니다.", "success");

      // 4. 장바구니 페이지로 이동
      router.push("/cart");
    } catch {
      // 품절 또는 장바구니 담기 실패 알림
      showToast(
        "다시 담을 수 없습니다. 상품 판매 상태를 확인해주세요.",
        "error",
      );
    } finally {
      // 성공하거나 실패해도 로딩 상태 종료
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleReorder}
      disabled={loading}
      className="w-full rounded-xl border border-primary
        bg-white px-5 py-3 font-semibold text-primary
        hover:bg-pink-50 transition-all
        disabled:opacity-50"
    >
      {/* 처리 상태에 따라 버튼 문구 변경 */}
      {loading ? "담는 중..." : "같은 메뉴 다시 담기"}
    </button>
  );
}
