// 관리자만 로그인 통과시키는 공통함수
import "server-only"; //서버에서만
import { redirect } from "next/navigation"; // 다른 주소로 연결(보내기)
import { getCurrentUser } from "@/lib/auth"; // 지금 로그인한 회원 정보

export async function requireAdmin() {
  const user = await getCurrentUser(); // 로그인 여부 확인해서 담기
  // 없거나 탈퇴한 회원, 비로그인이면 null로 반환됨, 있으면 DB 해당 멤버id 한줄 반환

  //로그인 안했으면(null이면)
  if (!user) redirect("/login");

  //관리자 아니면 홈으로
  if (user.role !== "admin") redirect("/");

  return user; //권한 확인된 유저만 되돌려줌
}
