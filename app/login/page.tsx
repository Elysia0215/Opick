"use client";

import Link from "next/link";
// 로그인 서버 함수 가져오기
import { login } from "./action";
// 로그인 성공 후 페이지 이동하기
import { useRouter } from "next/navigation";
// 로그인 처리 중인지 기억하기
import { useState } from "react";
// 기존 우주선 로딩 컴포넌트 재사용
import Loading from "../components/Loading"; // ✏️ 옮긴 위치 - 로그인때만 실행
import { useToast } from "../components/ToastProvider"; // ➕ 공통 알림

export default function LoginPage() {
  // 로그인 성공 후 다른 페이지로 이동하기
  const router = useRouter();
  // 로그인 처리 중인지 상태 관리하기
  const [loading, setLoading] = useState(false);
  // ➕ 사이트 안에서 알림을 띄우는 함수
  const showToast = useToast();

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
      // ✏️ alert → showToast. "error" = 빨간 느낌표
      showToast("이메일과 비밀번호를 입력해주세요.", "error");
      return; // ✅ 함수 실행 중단
    }
    setLoading(true); // ✅ 우주선 켜기

    try {
      // ✅ 서버에 로그인 정보를 전달하고 결과 기다리기
      const result = await login(formData);

      if (result.success) {
        // ➕ 우주선 1.2초 더 보여 주기 (전구 0.6초 × 2바퀴)
        await new Promise((resolve) => setTimeout(resolve, 1000));
        // ✏️ 화면에 "✓ 로그인에 성공했습니다."
        showToast(result.message);
        // 로그인 URL에서 돌아갈 페이지 주소를 가져옴
        const next = new URLSearchParams(window.location.search).get("next");

        // 기본 이동 위치는 메인페이지
        let destination = "/";

        // 외부 사이트로 이동하지 않도록 내부 주소만 허용
        if (next?.startsWith("/") && !next.startsWith("//")) {
          try {
            const target = new URL(next, window.location.origin);

            if (
              target.origin === window.location.origin &&
              !target.pathname.startsWith("//") &&
              target.pathname !== "/login"
            ) {
              destination = target.pathname + target.search + target.hash;
            }
          } catch {
            // 잘못된 주소이면 기본 이동 위치 유지
          }
        }

        // 로그인 성공 후 기존 페이지로 복귀
        router.replace(destination);

        router.refresh(); // ✅ 로그인 상태 반영
      } else {
        // ✏️ 화면에 "! 이메일 또는 비밀번호가 일치하지 않습니다."
        showToast(result.message, "error");
        setLoading(false); // ✅ 우주선 끄고 다시 입력
      }
    } catch {
      showToast("로그인 중 오류가 발생했습니다.", "error"); // ✏️
      setLoading(false); // ✅ 우주선 끄기
    }
  }

  return (
    // 로그인 페이지 전체 배경
    <main className="flex-1 bg-surface px-6 py-12">
      {/* 로그인 요청 중에만 우주선 로딩 화면 표시 */}
      {loading && (
        <div className="fixed inset-0 z-100 flex bg-white">
          <Loading />
        </div>
      )}
      <form
        onSubmit={handleLogin}
        className="mx-auto max-w-md rounded-3xl
        bg-white border border-gray-200
        p-8 shadow-sm space-y-5"
      >
        {/* 로그인 제목 */}
        <h1 className="text-3xl font-bold text-primary">로그인</h1>

        {/* 이메일 입력 */}
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-semibold">
            이메일
          </label>
          <input
            id="email"
            type="email"
            name="email"
            placeholder="이메일을 입력해주세요"
            className="w-full border border-gray-300 rounded-xl p-3"
            required
          />
        </div>

        {/* 비밀번호 입력 */}
        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-semibold">
            비밀번호
          </label>
          <input
            id="password"
            type="password"
            name="password"
            placeholder="비밀번호를 입력해주세요"
            className="w-full border border-gray-300 rounded-xl p-3"
            required
          />
        </div>

        {/* 로그인 처리 중에는 중복 클릭 방지 */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-primary
          py-3 font-semibold text-white
          hover:brightness-95 transition-all
          disabled:opacity-40"
        >
          {loading ? "로그인 중..." : "로그인"}
        </button>

        {/* 회원가입 페이지 이동 */}
        <p className="text-center text-sm text-gray-500">
          아직 회원이 아니신가요?{" "}
          <Link href="/signup" className="font-semibold text-primary underline">
            회원가입
          </Link>
        </p>
      </form>
    </main>
  );
}
