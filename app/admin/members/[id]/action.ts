"use server";

import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { revalidatePath } from "next/cache";
// 관리자가 일반 회원의 활성화 상태를 변경하는 함수
export async function updateMemberStatus(
  memberId: number,
  nextActive: boolean,
) {
  // 서버에서 현재 로그인한 사용자의 관리자 권한 확인
  await requireAdmin();

  // 잘못된 회원번호와 상태값이 전달되는 것을 방지
  if (
    !Number.isInteger(memberId) ||
    memberId <= 0 ||
    memberId > 2147483647 ||
    typeof nextActive !== "boolean"
  ) {
    return {
      success: false,
      message: "잘못된 요청입니다.",
    };
  }

  // 탈퇴하지 않은 일반 회원만 상태 변경 허용
  // 관리자는 변경 대상에서 제외
  const result = await pool.query(
    `UPDATE members
   SET is_active = $2
   WHERE member_id = $1
     AND role <> 'admin'
     AND withdrawn_at IS NULL
     AND is_active <> $2`,
    [memberId, nextActive],
  );

  // 관리자 또는 탈퇴 회원이면 상태 변경 실패 처리
  if (result.rowCount !== 1) {
    return {
      success: false,
      message: "회원 상태를 변경할 수 없습니다.",
    };
  }

  // 변경된 회원 정보가 화면에 반영되도록 갱신
  revalidatePath("/admin/members");
  revalidatePath(`/admin/members/${memberId}`);

  // 변경된 상태에 따라 성공 메시지 반환
  return {
    success: true,
    message: nextActive
      ? "회원이 활성화되었습니다."
      : "회원이 비활성화되었습니다.",
  };
}
