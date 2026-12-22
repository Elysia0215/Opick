// 로그인 서버 준비하기
"use server"; // 이 파일의 함수를 서버에서 실행하기

import { redirect } from "next/navigation"; // 로그아웃 후 로그인 페이지로 이동하기
import { pool } from "@/lib/db"; // db에서 가입한 회원을 찾을게
import bcrypt from "bcryptjs"; // 입력한 비밀번호와 저장된 해시를 비교할게
import { getSession } from "@/lib/session"; // 로그인 세션을 불러오는 공통 함수 가져오기

// 로그인 정보 가져오기
export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "") // 아메일이 없으면 빈 문자열로 사용하기
    .trim() //이메일 앞뒤 공백 제거
    .toLowerCase(); // 이메일 작성할 때 소문자로 작성하기

  //비밀번호는 사용자가 입력한 그대로 가져오기
  const password = String(formData.get("password") ?? "");
  //필수 입력값 검사하기
  // 이메일 또는 비밀번호가 비어 있으면 로그인 중단
  if (!email || !password) {
    return {
      success: false, // 로그인 실패
      message: "이메일과 비밀번호를 입력해주세요.",
    };
  }
  // DB에서 이메일로 회원 조회하기
  // 입력한 이메일과 일치하는 활성 회원만 조회
  const result = await pool.query(
    `SELECT member_id, member_name, password, role 
    FROM members
    WHERE email = $1 AND is_active = true`,
    // SELECT:조회할 항목 선택, FROM:조회할 테이블 지정
    // WHERE: 조회 조건 설정, AND: 두 조건을 모두 만족해야함
    // is_active = true : 활성 회원만 조회
    [email], // SQL $1에 입력한 이메일 전달
  );
  // 조회 결과에서 첫 번째 회원 정보 가져오기
  const member = result.rows[0];

  //조회된 회원이 없으면 로그인 중단
  if (!member) {
    return {
      success: false,
      message: "이메일 또는 비밀번호가 일치하지 않습니다.",
    };
  }
  // 입력한 비밀번호와 DB에 저장된 해시 비교
  const isMatch = await bcrypt.compare(password, member.password);

  // 비밀번호가 일치 하지 않으면 로그인 중단
  if (!isMatch) {
    return {
      success: false,
      message: "이메일 또는 비밀번호가 일치하지 않습니다.",
    };
  }
  // 로그인 세션 블러오기
  const session = await getSession();
  // 로그인한 회원의 고유 번호를 세션에 넣기
  session.memberId = member.member_id;
  // 세션 정보를 암호화하여 쿠키에 저장하기
  await session.save();
  // 로그인 성공 결과 반환하기
  return {
    success: true,
    message: "로그인에 성공했습니다.",
  };
} //로그인 함수 끝

// 로그아웃 처리하기
export async function logOut() {
  // 현재 로그인 세션 가져오기
  const session = await getSession();
  // 로그인 세션 삭제하기
  session.destroy();
  // 로그인 페이지로 이동하기
  redirect("/login");
} // 로그아웃 함수 끝
