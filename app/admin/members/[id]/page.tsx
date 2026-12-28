import { requireAdmin } from "@/lib/admin";
import { pool } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
// 회원 상태 변경 버튼 불러오기
import MemberStatusButton from "./MemberStatusButton";

// 상세 페이지에서 사용할 회원 정보 타입
type MemberDetail = {
  member_id: number;
  member_name: string;
  email: string;
  phone: string | null;
  role: string;
  is_active: boolean;
  sugar_goal_g: number | string | null;
};

export default async function AdminMemberDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // 관리자만 회원 상세 정보에 접근할 수 있도록 검사
  await requireAdmin();

  // URL에 포함된 회원번호 가져오기
  const { id } = await params;
  const memberId = Number(id);

  // 잘못된 회원번호라면 404 페이지 표시
  if (!Number.isInteger(memberId) || memberId <= 0 || memberId > 2147483647) {
    notFound();
  }

  // 선택한 회원 한 명의 정보만 조회
  // 보안을 위해 비밀번호는 조회하지 않음
  const { rows } = await pool.query<MemberDetail>(
    `SELECT member_id, member_name, email,
            phone, role, is_active, sugar_goal_g
     FROM members
     WHERE member_id = $1`,
    [memberId],
  );

  // 조회된 회원 정보 가져오기
  const member = rows[0];

  // 해당 회원이 존재하지 않으면 404 표시
  if (!member) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      {/* 관리자 공통 제목 */}
      <h1 className="admin-title">회원 상세 정보</h1>

      {/* 회원 정보 카드 */}
      <section className="admin-card space-y-4">
        <p>회원번호: {member.member_id}</p>
        <p>이름: {member.member_name}</p>
        <p>이메일: {member.email}</p>
        <p>전화번호: {member.phone ?? "-"}</p>
        <p>권한: {member.role === "admin" ? "관리자" : "일반 회원"}</p>
        <p>상태: {member.is_active ? "활성" : "비활성"}</p>
        <p>
          하루 당류 목표: {member.sugar_goal_g ?? "-"}
          {member.sugar_goal_g != null ? "g" : ""}
        </p>
        {/* 일반 회원만 활성화 및 비활성화 가능 */}
        {member.role !== "admin" ? (
          <MemberStatusButton
            memberId={member.member_id}
            isActive={member.is_active}
          />
        ) : (
          <p className="text-sm text-gray-500">
            관리자 계정의 상태는 변경할 수 없습니다.
          </p>
        )}
      </section>

      {/* 회원 목록으로 돌아가는 버튼 */}
      <Link href="/admin/members" prefetch={false} className="admin-btn w-fit">
        목록으로 돌아가기
      </Link>
    </div>
  );
}
