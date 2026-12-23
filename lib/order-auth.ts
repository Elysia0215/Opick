import "server-only";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { DEFAULT_SUGAR_GOAL_G } from "@/features/order/order-options";

// 주문 화면을 열기 전에 기존 로그인 세션으로 회원을 확인한다
// 로그인한 회원이 없으면 주문 데이터 대신 로그인 화면으로 보낸다
export async function requireOrderUser(): Promise<{ member_id: number; sugarGoalG: number }> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  // 회원번호와 마이페이지에 저장된 당류 목표를 같은 회원 정보에서 가져온다
  const savedGoal = Number(user.sugar_goal_g);
  return {
    member_id: user.member_id,
    sugarGoalG: Number.isSafeInteger(savedGoal) && savedGoal > 0
      ? savedGoal
      : DEFAULT_SUGAR_GOAL_G,
  };
}
