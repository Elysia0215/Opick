"use client";

import Link from "next/link";
import { signup } from "./action"; //회원가입 저장
import { useRouter } from "next/navigation"; // 로그인 화면으로 이동하기
import { useState } from "react"; // 가입 처리 중인지 기억하기

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  //  async 시간걸리는 작업 처리
  async function handleSignup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return; // 이미 처리 중이면 멈춰라
    const formData = new FormData(event.currentTarget); //입력한 회원정보 모아 줘

    setLoading(true); //가입 처리 시작

    try {
      // 일단 실행해 봐
      const result = await signup(formData); // action.ts 에 정봏를 보내고 결과 기다리기 **젤중요

      alert(result.message); // 회원가입 처리 결과 확인 메세지

      if (result.success) {
        // 가입에 성공 했으면
        router.push("/login"); // 로그인 페이지로 이동해라
      }
      // 실행중 오류가 발생하면
    } catch {
      alert("서버 연결 중 오류가 발생했습니다.");
      // 성공하든실패하든 마지막
    } finally {
      setLoading(false); // 가입처리 종료
    }
  }

  return (
    <form
      onSubmit={handleSignup}
      className="flex flex-col gap-4 w-96 mx-auto mt-20"
    >
      <h1 className="text-3xl font-bold">회원가입</h1>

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

      <label>비밀번호 확인</label>
      <input
        type="password"
        name="passwordConfirm"
        placeholder="비밀번호를 다시 입력해주세요"
        className="border border-gray-300 rounded-xl p-3"
        required
      />

      <label>이름</label>
      <input
        type="text"
        name="member_name"
        placeholder="이름을 입력해주세요"
        className="border border-gray-300 rounded-xl p-3"
        required
      />

      <label>연락처 (선택)</label>
      <input
        type="tel"
        name="phone"
        placeholder="010-0000-0000"
        className="border border-gray-300 rounded-xl p-3"
      />

      <button
        type="submit"
        disabled={loading}
        className="bg-purple-500 text-white rounded-xl p-3 hover:bg-purple-600 disabled:opacity-50"
      >
        {loading ? "가입 중..." : "가입하기"}
      </button>

      <p>
        이미 회원이신가요?
        <Link href="/login"> 로그인</Link>
      </p>
    </form>
  );
}
