import "server-only";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

// 주문 화면을 열기 전에 기존 로그인 세션으로 회원을 확인한다
// 로그인한 회원이 없으면 주문 데이터 대신 로그인 화면으로 보낸다
export async function requireOrderUser(): Promise<{ member_id: number }> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  // 장바구니에 쓸 회원번호는 현재 로그인 세션에서 확인한 값으로 넘긴다
  return user;
}
