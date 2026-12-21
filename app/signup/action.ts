"use server";

import { pool } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function signup(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  const password = String(formData.get("password") ?? "");
  const passwordConfirm = String(formData.get("passwordConfirm") ?? "");
  const name = String(formData.get("member_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  // 1. 필수 입력값 확인
  if (!email || !password || !name) {
    return { success: false, message: "필수 항목을 입력해주세요." };
  }

  // 2. 이메일 형식 확인
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, message: "이메일 형식을 확인해주세요." };
  }

  // 3. 비밀번호 일치 확인
  if (password !== passwordConfirm) {
    return { success: false, message: "비밀번호가 일치하지 않습니다." };
  }

  // 4. 입력 길이 확인
  if (email.length > 100 || name.length > 30 || phone.length > 20) {
    return { success: false, message: "입력값이 너무 깁니다." };
  }

  if (password.length < 8 || bcrypt.truncates(password)) {
    return {
      success: false,
      message: "비밀번호는 8자 이상, 72바이트 이하로 입력해주세요.",
    };
  }

  try {
    // 5. 비밀번호 해시 처리
    const hashedPassword = await bcrypt.hash(password, 12);

    // 6. 회원 정보 저장 및 이메일 중복 확인
    const result = await pool.query(
      `INSERT INTO members
       (email, password, member_name, phone)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING
       RETURNING member_id`,
      [email, hashedPassword, name, phone || null],
    );

    if (result.rowCount === 0) {
      return { success: false, message: "이미 가입된 이메일입니다." };
    }

    return { success: true, message: "회원가입이 완료되었습니다." };
  } catch {
    return { success: false, message: "회원가입 중 오류가 발생했습니다." };
  }
}
