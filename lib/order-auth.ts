import "server-only";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

// 주문 화면을 열기 전에 기존 로그인 세션으로 회원을 확인한다
// 로그인한 회원이 없으면 주문 데이터 대신 로그인 화면으로 보낸다
export async function requireOrderUser() {
  if (!(await getCurrentUser())) {
    redirect("/login");
  }
}
