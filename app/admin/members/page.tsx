// 페이지 연결 확인
// requireAdmin: 현재 로그인한 사용자가 관리자인지 검사하는 함수
import { requireAdmin } from "@/lib/admin";
// PostgresSQL 데이터 베이스와 연결된 객체
// pool.query()를 사용하여  SQL문을 실행할 수 있음
import { pool } from "@/lib/db";
import Link from "next/link";
import MemberStatusButton from "./[id]/MemberStatusButton";

// DB에서 가져올 회원 정보의 타입을 정의
// TypeScript에서 데이터의 형태를 미리 지정하면
// 잘못된 변수 사용이나 자료형 오류를 줄일 수 있음
type MemberRow = {
  member_id: number; // 회원 고유번호
  member_name: string; // 회원 이름
  email: string; // 회원 이메일
  phone: string | null; // 전화번호 또는 미등록 상태(null)
  role: string; // 회원 권한
  is_active: boolean; // 활성화 여부 true or false
  created_at: Date; // 회원이 가입한 날짜와 시간
  withdrawn_at: Date | null; // 회원 탈퇴 날짜
};

// 관리자 회원 관리 페이지
// searchParams: URL에 포함된 검색 조건을 전달 받음
export default async function AdminMemberPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  // 관리자 계정인지 확인
  // 일반 회원은 메인 페이지로 이동
  // 비로그인 사용자는 로그인 페이지로 이동
  await requireAdmin();
  // URL에 전달된 검색어 가져오기
  const { q } = await searchParams;
  // 문자열이 경우 앞뒤 공백 제거
  // 검색어가 없으면 빈 문자열로 설정
  const keyword = typeof q === "string" ? q.trim() : "";
  // 관리자 권환 확인 후 데이터베이스에서 회원 정보 조회
  // pool.query<MemberRow>: 조회 결과의 데이터 타입을 MemberRow로 지정
  // await: 데이터베이스 조회가 끝날 때까지 기다림
  // rows: SQL 문을 실행하여 가져온 데이터 목록
  // rows: members -> rows라는 결과를 members라는 변수명으로 사용

  // 검색어가 있으면 이름 또 는 이메일에 검색어가 포함된 회원 조회
  // 검색어가 없으면 전체 회원 조회
  const { rows: members } = await pool.query<MemberRow>(
    `SELECT member_id, member_name, email,
                phone, role, is_active, created_at, withdrawn_at
        FROM members
        WHERE (
          $1::text = ''
          OR member_name ILIKE '%' || $1 || '%'
          OR email ILIKE '%' || $1 || '%'
          )
        ORDER BY member_id DESC`,
    [keyword],
  );

  // 2. 관리자에게 보여줄 화면 반환
  // return: 사용자에게 보여줄 JSX 화면을 반환
  return (
    // div: 화면 요소들을 하나의 영역으로 묶는 태그
    // flex: 내부 요소들의 배치 방식을 설정
    // flex-col: 내부 요소들을 세로 방향으로 배치
    // gap-6: 각 요소 사이에 24px 간격을 설정
    <div className="flex flex-col gap-6">
      {/*관리자 공통 제목 스타일 적용(global.css)*/}
      {/* 기존 관리자 페이지와 글자 크기 및 굵기를 통일 */}
      <h1 className="admin-title">회원 관리</h1>
      {/*회원 이름 및 이메일 검색 영역*/}
      <form
        action="/admin/members"
        method="get"
        className="flex items-center gap-2"
      >
        {/* name="q": 검색어를 URL의 q: 값으로 전달*/}
        <input
          type="search"
          name="q"
          defaultValue={keyword}
          placeholder="이름 또는 이메일 검색"
          aria-label="회원 이름 또는 이메일 검색"
          className="admin-input max-w-sm"
        />
        {/* 검색 버튼: 입력한 검색어를 서버로 전달 */}
        <button type="submit" className="admin-btn admin-btn-main">
          검색
        </button>
        {/* 검색어가 있을 때만 초기화 버튼 표시 */}
        {keyword && (
          <Link href="/admin/members" prefetch={false} className="admin-btn">
            초기화
          </Link>
        )}
      </form>

      {/* members.length: 조회된 회원 배열의 전체 개수 */}
      {/* text-sm: 작은 글자 크기 적용 */}
      {/* text-gray-600: 회색 글자색 적용 */}
      {/* 검색어 여부에 따라 전체 회원 수 또는 검색 결과 수 표시 */}
      <p className="text-sm text-gray-600">
        {keyword ? "검색 결과" : "전체"} {members.length}명
      </p>
      {/*회원 목록 테이블을 감싸는 공통 관리자 박스*/}
      <div className="admin-table-box">
        <table className="admin-table">
          {/*thead: 테이블의 제목 영역*/}
          <thead>
            <tr>
              <th>회원번호</th>
              <th>이름</th>
              <th>이메일</th>
              <th>전화번호</th>
              <th>가입일</th>
              <th>탈퇴일</th>
              <th>권한</th>
              <th>상태</th>
              <th>상세</th>
              <th>상태 변경</th>
            </tr>
          </thead>

          {/*tbody:> 실제 회원 정보를 표시하는 영역*/}
          <tbody>
            {/* 검색 조건에 맞는 회원이 없을 때 안내 메시지 표시 */}
            {members.length === 0 && (
              <tr>
                {/* 회원이 없으면 10개 열을 합쳐 안내 메시지 표시 */}
                <td colSpan={10} className="py-10 text-center text-gray-400">
                  {keyword ? "검색 결과가 없습니다." : "등록된 회원이 없습니다."}
                </td>
              </tr>
            )}
            {/*DB에서 조화한 회원 배열을 한 명씩 반복*/}
            {members.map((member) => (
              <tr key={member.member_id}>
                {/*회원고유번호*/}
                <td>{member.member_id}</td>
                {/*회원기본정보*/}
                <td>{member.member_name}</td>
                <td>{member.email}</td>
                {/*전화번호가 없으면 - 표시*/}
                <td>{member.phone ?? "-"}</td>
                {/* 회원 가입일을 한국 시간 기준으로 표시 */}
                <td>
                  {new Date(member.created_at).toLocaleDateString("ko-KR", {
                    timeZone: "Asia/Seoul",
                  })}
                </td>

                {/* 탈퇴한 회원의 탈퇴 날짜 표시 */}
                {/* 탈퇴하지 않은 회원은 '-'로 표시 */}
                <td>
                  {member.withdrawn_at
                    ? new Date(member.withdrawn_at).toLocaleDateString("ko-KR", {
                      timeZone: "Asia/Seoul",
                    })
                    : "-"}
                </td>
                {/* 회원 권한에 따라 관리자 또는 일반 회원 표시 */}
                <td>{member.role === "admin" ? "관리자" : "일반 회원"}</td>

                {/* 활성, 비활성, 탈퇴 상태에 따라 배지 색상 변경 */}
                <td>
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${member.withdrawn_at !== null
                      ? "bg-red-100 text-red-700"
                      : member.is_active
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-gray-100 text-gray-500"
                      }`}
                  >
                    {member.withdrawn_at !== null
                      ? "탈퇴"
                      : member.is_active
                        ? "활성"
                        : "비활성"}
                  </span>
                </td>
                {/* 선택한 회원의 상세 정보 페이지로 이동 */}
                <td>
                  <Link
                    href={`/admin/members/${member.member_id}`}
                    prefetch={false}
                    className="admin-btn admin-btn-small"
                  >
                    상세 보기
                  </Link>
                </td>
                {/* 관리자 계정은 상태 변경 불가능 */}
                <td>
                  {member.role === "admin" ? (
                    <button
                      type="button"
                      disabled
                      className="admin-btn opacity-40 cursor-not-allowed"
                    >
                      변경 불가
                    </button>
                  ) : (
                    <MemberStatusButton
                      memberId={member.member_id}
                      isActive={member.is_active}
                      isWithdrawn={member.withdrawn_at !== null}
                    />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div >
  );
}
