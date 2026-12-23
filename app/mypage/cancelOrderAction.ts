// 서버에서만 실행되는 파일
"use server";

// 데이터베이스 연결
import { pool } from "@/lib/db";

// 현재 로그인한 회원 정보 조회
import { getCurrentUser } from "@/lib/auth";

// DB 변경 이후 화면 갱신
import { revalidatePath } from "next/cache";

// 주문 취소 함수
export async function cancelOrder(orderId: number) {
  // 1. 현재 로그인한 회원 확인
  const user = await getCurrentUser();

  // 로그인하지 않았다면 취소 중단
  if (!user) {
    return {
      success: false,
      message: "로그인이 필요합니다.",
    };
  }

  // 2. 올바른 주문 번호인지 확인
  if (!Number.isSafeInteger(orderId) || orderId < 1) {
    return {
      success: false,
      message: "잘못된 주문 번호입니다.",
    };
  }

  // 3. DB에 저장된 주문 상태 변경
  const result = await pool.query(
    `
    UPDATE orders
    SET order_status = 'canceled'
    WHERE order_id = $1
      AND member_id = $2
      AND order_status = 'paid'
    `,

    // $1: 취소할 주문의 고유 번호
    // $2: 현재 로그인한 회원의 고유 번호
    [orderId, user.member_id],
  );

  // 4. 실제로 주문이 취소되었는지 확인
  // rowCount는 변경된 데이터의 개수
  if (result.rowCount !== 1) {
    return {
      success: false,
      message: "취소할 수 없는 주문입니다.",
    };
  }

  // 5. 마이페이지 화면 갱신
  revalidatePath("/mypage");

  // 6. 주문 취소 성공 결과 반환
  return {
    success: true,
    message: "주문이 취소되었습니다.",
  };
}
