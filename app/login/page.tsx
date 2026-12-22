"use client";

import Link from "next/link";
// 로그인 서버 함수 가져오기
import { login } from "./action";
// 로그인 성공 후 페이지 이동하기
import { useRouter } from "next/navigation";
// 로그인 처리 중인지 기억하기
import { useState } from "react";

export default function LoginPage() {
  // 로그인 성공 후 다른 페이지로 이동하기
  const router = useRouter();
  // 로그인 처리 중인지 상태 관리하기
  const [loading, setLoading] = useState(false);
  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    // 폼 제출 시 브라우저의 기본 새로 고침 방지
    event.preventDefault();
    // 이미로그인 처리 중이면 함수 종료
    if (loading) return;
    // 사용자가 입력한 로그인 정보를 한 번에 수집
    const formData = new FormData(event.currentTarget);
    // 입력한 이메일과 비밀번호를 각각 가져오기
    const email = formData.get("email");
    const password = formData.get("password");
    // 이메일 or 비밀번호를 각각 가져오기
    if (!email || !password) {
      alert("이메일과 비밀번호를 입력해주세요.");
      return; // 함수  실행 중단
    }
    setLoading(true);

    try {
      // 서버에 로그인 정보를 전달하고 결과 기다리기
      const result = await login(formData);
      // 서버에서 받은 결과 메세지 출력
      alert(result.message);
      // 로그인에 성공하면 메인 페이지로 이동
      if (result.success) {
        router.push("/");
        // 로그인 상태를 반영하도록 서버 화면 갱신
        router.refresh();
      }
    } catch {
      // 서버 요청 중 오류가 발생하면 실행
      alert("로그인 중 오류가 발생했습니다.");
    } finally {
      // 성공하든 실패하든 로그인 처리 종료
      setLoading(false);
    }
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

      <button
        type="submit"
        disabled={loading}
        className="bg-secondary text-white rounded-xl p-3 hover:brightness-90 disabled:opacity-50"
      >
        {loading ? "로그인 중..." : "로그인"}
      </button>

      <p>
        아직 회원이 아니신가요?
        <Link href="/signup"> 회원가입</Link>
      </p>
    </form>
  );
}
