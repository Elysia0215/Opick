// 페이지 연결 확인
// requireAdmin: 현재 로그인한 사용자가 관리자인지 검사하는 함수
import { requireAdmin } from "@/lib/admin";
// PostgresSQL 데이터 베이스와 연결된 객체
// pool.query()를 사용하여  SQL문을 실행할 수 있음
import { pool } from "@/lib/db";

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
};

// 관리자 회원 관리 페이지
export default async function AdminMemberPage() {
  // 관리자 계정인지 확인
  // 일반 회원은 메인 페이지로 이동
  // 비로그인 사용자는 로그인 페이지로 이동
  await requireAdmin();
  // 관리자 권환 확인 후 데이터베이스에서 회원 정보 조회
  // pool.query<MemberRow>: 조회 결과의 데이터 타입을 MemberRow로 지정
  // await: 데이터베이스 조회가 끝날 때까지 기다림
  // rows: SQL 문을 실행하여 가져온 데이터 목록
  // rows: members -> rows라는 결과를 members라는 변수명으로 사용
  const { rows: members } = await pool.query<MemberRow>(
    `SELECT member_id, member_name, email,
                phone, role, is_active
        FROM members
        ORDER BY member_id DESC`,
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
      {/* members.length: 조회된 회원 배열의 전체 개수 */}
      {/* text-sm: 작은 글자 크기 적용 */}
      {/* text-gray-600: 회색 글자색 적용 */}
      <p className="text-sm text-gray-600">전체 {members.length}명</p>
    </div>
  );
}
