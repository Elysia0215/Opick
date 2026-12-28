// 이 파일의 함수를 서버에서 실행하도록 설정
"use server";
// 알레르기 저장 서버 액션 가져오기
// 로그인한 회원 정보 가져오기
import { getCurrentUser } from "@/lib/auth";

// DB에 연결하기
import { pool } from "@/lib/db";

// DB 변경 후 마이페이지 화면 갱신하기
import { revalidatePath } from "next/cache";

// 비밀번호 비교 도구
import bcrypt from "bcryptjs";

// 로그인 세션 가져오기
import { getSession } from "@/lib/session";

// 페이지 이동 함수
import { redirect } from "next/navigation";

// 회원 탈퇴 함수
export async function withdrawMember(formData: FormData) {
  // 로그인한 회원 확인
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }
  // 관리자 계정은 회원 탈퇴 불가능
  if (user.role === "admin") {
    redirect("/mypage");
  }
  // 입력한 비밀번호 가져오기
  const password = String(formData.get("password") ?? "");

  // DB에 저장된 비밀번호 조회
  const result = await pool.query(
    `SELECT password FROM members
     WHERE member_id = $1 AND is_active = true`,
    [user.member_id],
  );

  const member = result.rows[0];

  // 비밀번호가 일치하지 않으면 탈퇴 중단
  if (
    !member ||
    !password ||
    !(await bcrypt.compare(password, member.password))
  ) {
    redirect("/mypage?withdraw=invalid");
  }

  // 회원이 직접 탈퇴하면 계정을 비활성화하고 탈퇴 날짜를 저장
  // 관리자가 비활성화한 회원과 직접 탈퇴한 회원을 구분하기 위함
  const updated = await pool.query(
    `UPDATE members
   SET is_active = false,
       withdrawn_at = NOW()
   WHERE member_id = $1
     AND is_active = true
     AND password = $2
     AND role <> 'admin'
     AND withdrawn_at IS NULL`,
    [user.member_id, member.password],
  );

  // 회원 비활성화 실패 처리
  if (updated.rowCount !== 1) {
    redirect("/mypage?withdraw=invalid");
  }

  // 로그인 세션 삭제
  const session = await getSession();
  session.destroy();

  // 메인 화면으로 이동
  redirect("/");
}
// 알레르기 저장 함수
export async function saveAllergies(formData: FormData) {
  // 현재 로그인한 회원 조회
  const user = await getCurrentUser();

  // 로그인하지 않은 회원은 저장 중단
  if (!user) {
    throw new Error("로그인이 필요합니다.");
  }

  // 체크박스에서 선택한 알레르기 값을 배열로 가져오기
  // Set을 사용하여 중복된 값 제거
  const selectedAllergies = [
    ...new Set(formData.getAll("allergies").map(String)),
  ];

  // 사용자가 변경할 수 있는 알레르기 목록
  const allowedAllergies = ["대두", "계란", "밀", "쇠고기", "땅콩", "복숭아"];

  // 허용되지 않은 알레르기 값이 하나라도 있으면 저장 중단
  if (
    selectedAllergies.some((allergy) => !allowedAllergies.includes(allergy))
  ) {
    throw new Error("잘못된 알레르기 정보입니다.");
  }

  // DB 연결 객체 가져오기
  const client = await pool.connect();

  try {
    // 여러 SQL 작업을 하나의 작업으로 묶기
    await client.query("BEGIN");

    // 같은 회원의 저장 요청이 동시에 실행되지 않도록 잠금
    await client.query(
      "SELECT member_id FROM members WHERE member_id = $1 FOR UPDATE",
      [user.member_id],
    );

    // 현재 회원의 기존 알레르기 중 수정 가능한 항목만 삭제
    // 수정 불가능한 우유 등의 정보는 유지
    await client.query(
      `DELETE FROM member_allergens
       WHERE member_id = $1
       AND allergen = ANY($2::varchar[])`,
      [user.member_id, allowedAllergies],
    );

    // 새롭게 선택한 알레르기를 하나씩 DB에 저장
    for (const allergy of selectedAllergies) {
      await client.query(
        `INSERT INTO member_allergens (member_id, allergen)
         VALUES ($1, $2)`,
        [user.member_id, allergy],
      );
    }

    // 모든 DB 작업이 성공하면 변경사항 확정
    await client.query("COMMIT");
  } catch (error) {
    // 저장 중 오류가 발생하면 기존 상태로 되돌리기
    await client.query("ROLLBACK");
    throw error;
  } finally {
    // 사용한 DB 연결 반환하기
    client.release();
  }

  // 변경된 알레르기 정보가 보이도록 마이페이지 갱신
  revalidatePath("/mypage");
}
// 하루 당류 목표 저장 함수
export async function saveSugarGoal(formData: FormData) {
  // 로그인한 회원 확인
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("로그인이 필요합니다.");
  }
  // 사용자가 입력한 값을 숫자로 변환
  const sugarGoal = Number(formData.get("sugarGoal"));

  // 올바른 양의 정수인지 확인
  // 입력값이 양의 정수이고 최대 입력 범위 이내인지 확인
  if (!Number.isSafeInteger(sugarGoal) || sugarGoal <= 0 || sugarGoal > 999) {
    throw new Error("올바른 당류 목표를 입력해주세요.");
  }

  // 로그인한 회원의 당류 목표만 수정
  await pool.query(
    `UPDATE members
        SET sugar_goal_g = $1
        WHERE member_id =$2`,
    [sugarGoal, user.member_id],
  );
  // 마이페이지 화면 갱신
  revalidatePath("/mypage");
}
// 회원 정보 수정 함수
export async function updateProfile(formData: FormData) {
  // 현재 로그인한 회원 조회
  const user = await getCurrentUser();

  // 로그인하지 않은 사용자는 수정 중단
  if (!user) {
    throw new Error("로그인이 필요합니다.");
  }

  // 입력한 이름과 전화번호 가져오기
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  // 필수 입력값 확인
  // 이름 필수 여부 및 입력 길이 검사
  if (!name || name.length > 30 || phone.length > 20) {
    throw new Error("입력값을 확인해주세요.");
  }

  // 현재 로그인한 회원의 정보만 수정
  await pool.query(
    `UPDATE members
        SET member_name = $1, phone = $2
        WHERE member_id = $3`,
    [name, phone || null, user.member_id],
  );
  // 변경된 회원 정보 화면에 반영
  revalidatePath("/mypage");
}
// 로그인한 회원의 비밀번호 변경 함수
export async function changePassword(formData: FormData) {
  // 1. 현재 로그인한 회원 확인
  const user = await getCurrentUser();

  if (!user) {
    return {
      success: false,
      message: "로그인이 필요합니다.",
    };
  }

  // 2. 입력한 비밀번호 정보 가져오기
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const passwordConfirm = String(formData.get("passwordConfirm") ?? "");

  // 3. 필수 입력값 및 비밀번호 확인
  if (!currentPassword || newPassword !== passwordConfirm) {
    return {
      success: false,
      message: "비밀번호 입력값을 확인해주세요.",
    };
  }

  // 4. 기존 회원가입과 동일한 비밀번호 조건 적용
  // 영문, 숫자 포함 8자 이상 및 bcrypt 길이 제한 검사
  if (
    newPassword.length < 8 ||
    !/[a-zA-Z]/.test(newPassword) ||
    !/[0-9]/.test(newPassword) ||
    bcrypt.truncates(newPassword)
  ) {
    return {
      success: false,
      message: "영문과 숫자를 포함하여 8자 이상, 72바이트 이하로 입력해주세요.",
    };
  }

  // 5. 기존 비밀번호와 동일한지 확인
  if (currentPassword === newPassword) {
    return {
      success: false,
      message: "기존 비밀번호와 다른 비밀번호를 입력해주세요.",
    };
  }

  // 6. 로그인한 회원의 기존 비밀번호 조회
  const { rows } = await pool.query(
    `SELECT password FROM members
     WHERE member_id = $1
       AND is_active = true`,
    [user.member_id],
  );

  const member = rows[0];

  // 7. DB에 저장된 비밀번호와 입력한 비밀번호 비교
  if (
    !member ||
    bcrypt.truncates(currentPassword) ||
    !(await bcrypt.compare(currentPassword, member.password))
  ) {
    return {
      success: false,
      message: "현재 비밀번호가 일치하지 않습니다.",
    };
  }

  // 8. 새 비밀번호를 해시 처리
  // 회원가입과 동일한 bcrypt 설정 사용
  const hashedPassword = await bcrypt.hash(newPassword, 12);

  // 9. 로그인한 회원의 비밀번호만 변경
  // 동시에 다른 요청에서 변경된 경우 덮어쓰지 않도록 검사
  const result = await pool.query(
    `UPDATE members
     SET password = $1
     WHERE member_id = $2
       AND is_active = true
       AND password = $3`,
    [hashedPassword, user.member_id, member.password],
  );

  // 10. 실제 변경 여부 확인
  if (result.rowCount !== 1) {
    return {
      success: false,
      message: "비밀번호 변경에 실패했습니다.",
    };
  }

  return {
    success: true,
    message: "비밀번호가 변경되었습니다.",
  };
}
{
  /*
    1. 로그인 회원 확인
    2. 체크박스 선택값 가져오기
    3. 잘못된 입력값 검사
    4. 기존 수정 가능한 알레르기 삭제
    5. 새로 선택한 알레르기 저장
    6. 마이페이지 갱신
    */
}
