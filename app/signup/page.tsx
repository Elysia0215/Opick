"use client";

import Link from "next/link";

export default function SignupPage() {
  function handleSignup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const email = formData.get("email");
    const password = formData.get("password");
    const passwordConfirm = formData.get("passwordConfirm");
    const name = formData.get("member_name");
    const phone = formData.get("phone");

    if (password !== passwordConfirm) {
      alert("비밀번호가 일치하지 않습니다.");
      return;
    }

    alert("입력값 확인 완료!");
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

      <button type="submit" className="bg-purple-500 text-white rounded-xl p-3">
        가입하기
      </button>

      <p>
        이미 회원이신가요?
        <Link href="/login"> 로그인</Link>
      </p>
    </form>
  );
}
