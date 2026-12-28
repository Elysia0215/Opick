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
  withdrawn_at: Date | null; // 탈퇴 날짜, 미탈퇴 회원은 null
  created_at: Date; // 회원 가입 날짜
  allergens: string[]; // 회원 알레르기 목록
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
  // 회원 기본 정보와 알레르기 목록을 한 번에 조회
  const { rows } = await pool.query<MemberDetail>(
    `SELECT member_id, member_name, email, phone,
          role, is_active, sugar_goal_g, withdrawn_at, created_at,
          ARRAY(
            SELECT allergen::text
            FROM member_allergens
            WHERE member_id = $1
          ) AS allergens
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
  // 주문 상태를 한글로 변환하기 위한 정보
  const orderStatusLabels: Record<string, string> = {
    paid: "주문완료",
    preparing: "준비중",
    ready: "픽업가능",
    done: "수령완료",
    canceled: "취소",
  };

  // 최근 주문 3건과 전체 주문 통계를 한 번의 DB 조회로 가져오기
  const { rows: recentOrders } = await pool.query(
    `SELECT order_id, order_status, total_price, created_at,
          ROW_NUMBER() OVER (ORDER BY order_id) AS member_order_no,
          COUNT(*) OVER () AS total_count,
          COALESCE(
            SUM(total_price) FILTER (
              WHERE order_status <> 'canceled'
            ) OVER (), 0
          ) AS total_paid
   FROM orders
   WHERE member_id = $1
   ORDER BY created_at DESC, order_id DESC
   LIMIT 3`,
    [memberId],
  );

  // 주문이 없는 회원은 건수와 결제금액을 0으로 표시
  const totalCount = Number(recentOrders[0]?.total_count ?? 0);
  const totalPaid = Number(recentOrders[0]?.total_paid ?? 0);


  return (
    <div className="flex flex-col gap-6">
      {/* 관리자 공통 제목 */}
      <h1 className="admin-title">회원 상세 정보</h1>

      {/*pc에서는 회원 정보와 최근 주문을 좌우로 배치*/}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 회원 정보 카드 */}
        <section className="admin-card space-y-4">
          <p>회원번호: {member.member_id}</p>
          <p>이름: {member.member_name}</p>
          <p>이메일: {member.email}</p>
          <p>전화번호: {member.phone ?? "-"}</p>
          {/* 회원 가입일을 한국 시간으로 표시 */}
          <p>
            가입일:{" "}
            {new Date(member.created_at).toLocaleDateString("ko-KR", {
              timeZone: "Asia/Seoul",
            })}
          </p>
          {/* 탈퇴한 회원의 탈퇴일을 한국 시간 기준으로 표시 */}
          {/* 탈퇴 기록이 없는 회원은 '-'로 표시 */}
          <p>
            탈퇴일:{" "}
            {member.withdrawn_at
              ? new Date(member.withdrawn_at).toLocaleDateString("ko-KR", {
                timeZone: "Asia/Seoul",
              })
              : "-"}
          </p>

          {/* 회원이 등록한 알레르기 목록 */}
          <p>내 알레르기: {member.allergens.join(", ") || "미등록"}</p>
          <p>권한: {member.role === "admin" ? "관리자" : "일반 회원"}</p>
          {/* 탈퇴 여부를 우선 확인하고 활성화 상태 표시 */}
          <p>
            상태:{" "}
            {member.withdrawn_at !== null
              ? "탈퇴"
              : member.is_active
                ? "활성"
                : "비활성"}
          </p>
          <p>
            하루 당류 목표: {member.sugar_goal_g ?? "-"}
            {member.sugar_goal_g != null ? "g" : ""}
          </p>
          {/* 일반 회원만 활성화 및 비활성화 가능 */}
          {member.role !== "admin" ? (
            <MemberStatusButton
              memberId={member.member_id}
              isActive={member.is_active}
              isWithdrawn={member.withdrawn_at !== null}
            />
          ) : (
            <p className="text-sm text-gray-500">
              관리자 계정의 상태는 변경할 수 없습니다.
            </p>
          )}
        </section>
        {/* 해당 회원의 최근 주문 내역 */}
        <section className="admin-card space-y-4">
          <h2 className="text-lg font-bold">최근 주문 3건</h2>

          {/* 주문 내역이 없으면 안내 메시지 표시 */}
          {recentOrders.length === 0 && (
            <p className="text-sm text-gray-400">
              주문 내역이 없습니다.
            </p>
          )}

          {/* 최근 주문부터 순서대로 표시 */}
          {recentOrders.map((order) => (
            <div
              key={order.order_id}
              className="flex flex-wrap justify-between gap-2
          border-b border-gray-200 pb-3 text-sm"
            >
              <div>
                {new Date(order.created_at).toLocaleDateString("ko-KR", {
                  timeZone: "Asia/Seoul",
                })}
                {" · "}
                주문 {String(order.member_order_no).padStart(3, "0")}
              </div>

              <div>
                {Number(order.total_price).toLocaleString()}원
                {" · "}
                {orderStatusLabels[order.order_status] ?? order.order_status}
              </div>
            </div>
          ))}

          {/* 전체 주문 건수와 취소 주문을 제외한 결제금액 */}
          <div className="flex flex-wrap justify-between gap-2 font-semibold">
            <p>총 주문 {totalCount}건</p>
            <p>총 결제 {totalPaid.toLocaleString()}원</p>
          </div>
        </section>
      </div>

      {/* 회원 목록으로 돌아가는 버튼 */}
      <Link href="/admin/members" prefetch={false} className="admin-btn w-fit">
        목록으로 돌아가기
      </Link>
    </div>
  );
}
