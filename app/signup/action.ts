"use server";

import { pool } from "@/lib/db";
import bcrypt from "bcryptjs";

//이메일 중복 확인 함수
export async function checkEmail(emailInput: string) {
  // 이메일 앞뒤 공백 제거 및 소문자 변환
  const email = emailInput.trim().toLowerCase();

  // 이메일 형식 확인
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 100) {
    return {
      available: false,
      message: "이메일 형식을 확인해주세요.",
    };
  }

  // DB에 같은 이메일이 있는지 확인
  const result = await pool.query(
    `SELECT member_id
     FROM members
     WHERE email = $1`,
    [email],
  );

  // 가입된 이메일이 이미 존재하는 경우
  if (result.rows.length > 0) {
    return {
      available: false,
      message: "이미 가입된 이메일입니다.",
    };
  }

  // 중복된 이메일이 없는 경우
  return {
    available: true,
    message: "사용할 수 있는 이메일이에요.",
  };
}

// 회원가입 처리 함수
export async function signup(formData: FormData) {
  // 1. 회원가입 화면에서 입력한 정보 가져오기
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  const password = String(formData.get("password") ?? "");
  const passwordConfirm = String(formData.get("passwordConfirm") ?? "");

  const name = String(formData.get("member_name") ?? "").trim();

  const phone = String(formData.get("phone") ?? "").trim();

  // 선택한 알레르기 목록 가져오기
  // Set을 사용해 중복 선택값 제거
  const allergies = [...new Set(formData.getAll("allergies").map(String))];

  // 하루 당류 목표 가져오기
  const sugarInput = String(formData.get("sugarGoal") ?? "").trim();

  // 입력하지 않았다면 null 처리
  const sugarGoal = sugarInput === "" ? null : Number(sugarInput);

  // 2. 필수 항목 확인
  if (!email || !password || !name) {
    return {
      success: false,
      message: "필수 항목을 입력해주세요.",
    };
  }

  // 3. 이메일 형식 확인
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      success: false,
      message: "이메일 형식을 확인해주세요.",
    };
  }

  // 4. 비밀번호 일치 확인
  if (password !== passwordConfirm) {
    return {
      success: false,
      message: "비밀번호가 일치하지 않습니다.",
    };
  }

  // 5. 비밀번호 조건 확인
  // 영문과 숫자를 포함하며 8자 이상
  if (
    password.length < 8 ||
    !/[a-zA-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    bcrypt.truncates(password)
  ) {
    return {
      success: false,
      message:
        "비밀번호는 영문과 숫자를 포함하여 8자 이상, 72바이트 이하로 입력해주세요.",
    };
  }

  // 6. 입력 길이 확인
  if (email.length > 100 || name.length > 30 || phone.length > 20) {
    return {
      success: false,
      message: "입력값이 너무 깁니다.",
    };
  }

  // 7. 허용되는 알레르기 종류
  const allowedAllergies = ["대두", "밀", "계란", "땅콩", "복숭아", "쇠고기"];

  // 허용되지 않은 값이 들어오면 가입 중단
  if (allergies.some((allergy) => !allowedAllergies.includes(allergy))) {
    return {
      success: false,
      message: "알레르기 정보를 확인해주세요.",
    };
  }

  // 8. 당류 목표 입력값 검증
  if (
    sugarGoal !== null &&
    (!Number.isSafeInteger(sugarGoal) || sugarGoal < 1 || sugarGoal > 999)
  ) {
    return {
      success: false,
      message: "당류 목표 입력값을 확인해주세요.",
    };
  }

  // 9. 비밀번호 암호화
  const hashedPassword = await bcrypt.hash(password, 12);

  // DB 연결 가져오기
  const client = await pool.connect();

  try {
    // 여러 DB 작업을 하나의 작업으로 묶기
    await client.query("BEGIN");

    // 10. 회원 기본 정보 저장
    const result = await client.query(
      `INSERT INTO members
       (email, password, member_name, phone)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING
       RETURNING member_id`,
      [email, hashedPassword, name, phone || null],
    );

    // 이메일 중복 시 작업 취소
    if (result.rowCount === 0) {
      await client.query("ROLLBACK");

      return {
        success: false,
        message: "이미 가입된 이메일입니다.",
      };
    }

    // 새로 생성된 회원의 고유 번호 가져오기
    const memberId = result.rows[0].member_id;

    // 11. 선택한 알레르기 정보를 저장
    for (const allergy of allergies) {
      await client.query(
        `INSERT INTO member_allergens
         (member_id, allergen)
         VALUES ($1, $2)`,
        [memberId, allergy],
      );
    }

    // 12. 당류 목표를 입력한 경우에만 저장
    if (sugarGoal !== null) {
      await client.query(
        `UPDATE members
         SET sugar_goal_g = $1
         WHERE member_id = $2`,
        [sugarGoal, memberId],
      );
    }

    // 모든 DB 작업이 성공하면 저장 확정
    await client.query("COMMIT");

    return {
      success: true,
      message: "회원가입이 완료되었습니다.",
    };
  } catch {
    // 저장 중 오류 발생 시 모든 작업 되돌리기
    await client.query("ROLLBACK");

    return {
      success: false,
      message: "회원가입 중 오류가 발생했습니다.",
    };
  } finally {
    // 사용한 DB 연결 반환
    client.release();
  }
}
