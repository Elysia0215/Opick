// 서버에서만 실행하도록 설정
import "server-only";
// 회원 정보를 조회하기 위한 DB연결 객체
import { pool } from "@/lib/db";
// 로그인 한 회원의 세션을 가져오는 함수
import { getSession } from "@/lib/session";

// 현재 로그인한 회원 정보를 조회하는 공통 함수
export async function getCurrentUser() {
  // 현재 로그인 세션 가져오기
  const session = await getSession();
  // 세션에 회원 번호가 없으면 비로그인 상태
  if (!session.memberId) {
    return null;
  }
  // 세션에 저장된 회원 번호를 회원 정보 조회
  // 비밀 번호는 조회 대상에서 제외
  const result = await pool.query(
    `SELECT member_id, email, member_name, phone, role, sugar_goal_g
          FROM members
          WHERE member_id = $1
          AND is_active = true`,
    [session.memberId],
  );

  // 조회된 첫 번째 회원 정보 반환하기
  // 회원 정보가 없거나 탈퇴한 회원이면 null 반환
  return result.rows[0] ?? null;
} // getCurrentUser 함수 끝
