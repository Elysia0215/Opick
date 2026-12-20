"use client";

import Link from "next/link";
// 로그인 서버 함수 가져오기
import { login } from "./action";
// 로그인 성공 후 페이지 이동하기
import { useRouter } from "next/navigation";
// 로그인 처리 중인지 기억하기
import { useState } from "react";

export default function LoginPage() {
  function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const email = formData.get("email");
    const password = formData.get("password");

    if (!email || !password) {
      alert("이메일과 비밀번호를 입력해주세요.");
      return;
    }

    alert("입력값 확인 완료!");
  }

  return (
    <form
      onSubmit={handleLogin}
      className="flex flex-col gap-4 w-96 mx-auto mt-20"
    >
      <h1 className="text-3xl font-bold">로그인</h1>

      <label>이메일</label>
      <input
        type="email"
        name="email"
        placeholder="이메일을 입력해주세요"
        className="border border-gray-300 rounded-xl p-3"
        required
      />

      <label>비밀번호</label>
      <input
        type="password"
        name="password"
        placeholder="비밀번호를 입력해주세요"
        className="border border-gray-300 rounded-xl p-3"
        required
      />

      <button type="submit" className="bg-purple-500 text-white rounded-xl p-3">
        로그인
      </button>

      <p>
        아직 회원이 아니신가요?
        <Link href="/signup"> 회원가입</Link>
      </p>
    </form>
  );
}
