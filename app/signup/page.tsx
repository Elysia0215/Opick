"use client";

import Link from "next/link";
import { signup, checkEmail } from "./action";
import { useRouter } from "next/navigation";
import { useState } from "react";

// 선택할 수 있는 알레르기 목록
const allergies = ["대두", "밀", "계란", "땅콩", "복숭아", "쇠고기"];

// 입력창에 공통으로 사용할 디자인
const inputClass =
  "w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-primary";

export default function SignupPage() {
  // 페이지 이동 기능
  const router = useRouter();

  // 회원가입 처리 상태
  const [loading, setLoading] = useState(false);

  // 이메일 중복 확인 처리 상태
  const [checking, setChecking] = useState(false);

  // 사용자가 입력한 정보
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  // 이메일 중복 확인 결과
  const [emailResult, setEmailResult] = useState<{
    email: string;
    available: boolean;
    message: string;
  } | null>(null);

  // 중복 확인한 이메일과 현재 이메일이 같은지 확인
  const normalizedEmail = email.trim().toLowerCase();

  const emailVerified =
    emailResult?.email === normalizedEmail && emailResult.available;

  // 비밀번호 조건 검사
  const passwordValid =
    password.length >= 8 && /[a-zA-Z]/.test(password) && /[0-9]/.test(password);

  // 비밀번호 일치 여부 확인
  const passwordMatched = password !== "" && password === passwordConfirm;

  // 이메일 중복 확인 버튼 실행
  async function handleCheckEmail() {
    if (checking) return;

    setChecking(true);

    try {
      const result = await checkEmail(normalizedEmail);

      // 어떤 이메일을 확인했는지 함께 저장
      setEmailResult({
        email: normalizedEmail,
        ...result,
      });
    } catch {
      alert("이메일 확인 중 오류가 발생했습니다.");
    } finally {
      setChecking(false);
    }
  }

  // 회원가입 버튼 실행
  async function handleSignup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    // 이메일 중복 확인 필수
    if (!emailVerified) {
      alert("이메일 중복 확인을 해주세요.");
      return;
    }

    // 비밀번호 조건 및 일치 여부 확인
    if (!passwordValid || !passwordMatched) {
      alert("비밀번호를 확인해주세요.");
      return;
    }

    // 모든 입력 정보를 FormData로 저장
    const formData = new FormData(event.currentTarget);

    setLoading(true);

    try {
      // 서버에 회원가입 정보 전달
      const result = await signup(formData);

      alert(result.message);

      // 가입 성공 시 로그인 페이지로 이동
      if (result.success) {
        router.push("/login");
      }
    } catch {
      alert("서버 연결 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    // 회원가입 페이지 전체 영역
    <main className="min-h-screen bg-surface px-6 py-12">
      <form
        onSubmit={handleSignup}
        className="mx-auto max-w-md rounded-3xl
          bg-white border border-gray-200 p-8
          shadow-sm space-y-5"
      >
        {/* 회원가입 제목 */}
        <h1 className="text-3xl font-bold text-primary">회원가입</h1>

        {/* 이메일 입력 */}
        <div className="space-y-2">
          <label className="text-sm font-semibold">이메일</label>

          <div className="flex gap-2">
            <input
              type="email"
              name="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);

                // 이메일 변경 시 기존 중복 확인 결과 초기화
                setEmailResult(null);
              }}
              placeholder="email@example.com"
              maxLength={100}
              className={inputClass}
              required
            />

            <button
              type="button"
              onClick={handleCheckEmail}
              disabled={checking || !email.trim()}
              className="shrink-0 rounded-lg border
                border-primary px-3 text-sm
                font-semibold text-primary
                hover:bg-pink-50 disabled:opacity-50"
            >
              {checking ? "확인 중..." : "중복 확인"}
            </button>
          </div>

          {/* 이메일 중복 확인 결과 표시 */}
          {emailResult && emailResult.email === normalizedEmail && (
            <p
              className={`text-xs ${
                emailResult.available ? "text-green-600" : "text-red-500"
              }`}
            >
              {emailResult.message}
            </p>
          )}
        </div>

        {/* 비밀번호 */}
        <div className="space-y-2">
          <label className="text-sm font-semibold">비밀번호</label>

          <input
            type="password"
            name="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="8자 이상"
            className={inputClass}
            required
          />

          <p
            className={`text-xs ${
              !password
                ? "text-gray-500"
                : passwordValid
                  ? "text-green-600"
                  : "text-red-500"
            }`}
          >
            영문 · 숫자 포함 8자 이상
          </p>
        </div>

        {/* 비밀번호 확인 */}
        <div className="space-y-2">
          <label className="text-sm font-semibold">비밀번호 확인</label>

          <input
            type="password"
            name="passwordConfirm"
            value={passwordConfirm}
            onChange={(event) => setPasswordConfirm(event.target.value)}
            placeholder="비밀번호 한 번 더"
            className={inputClass}
            required
          />

          {/* 실시간 비밀번호 일치 확인 */}
          {passwordConfirm && (
            <p
              className={`text-xs ${
                passwordMatched ? "text-green-600" : "text-red-500"
              }`}
            >
              {passwordMatched
                ? "비밀번호가 일치합니다."
                : "비밀번호가 서로 달라요."}
            </p>
          )}
        </div>

        {/* 이름 입력 */}
        <div className="space-y-2">
          <label className="text-sm font-semibold">이름</label>

          <input
            type="text"
            name="member_name"
            placeholder="이름"
            maxLength={30}
            className={inputClass}
            required
          />
        </div>

        {/* 전화번호 입력 */}
        <div className="space-y-2">
          <label className="text-sm font-semibold">전화번호</label>

          <input
            type="tel"
            name="phone"
            placeholder="010-0000-0000"
            maxLength={20}
            className={inputClass}
          />

          <p className="text-xs text-gray-500">픽업 알림에 사용돼요.</p>
        </div>

        {/* 알레르기 선택 */}
        <div className="border-t border-gray-200 pt-5">
          <h2 className="text-sm font-semibold">내 알레르기 (선택)</h2>

          <p className="text-xs text-gray-500 mt-1">
            해당하는 알레르기를 선택해주세요.
          </p>

          <p className="text-xs text-orange-600 mt-2">
            현재 등록된 모든 아이스크림에 우유가 포함되어 있습니다.
          </p>

          <div className="flex flex-wrap gap-2 mt-3">
            {allergies.map((allergy) => (
              <label
                key={allergy}
                className="flex items-center gap-2
                  rounded-full border border-gray-300
                  px-3 py-2 text-sm cursor-pointer
                  has-checked:border-primary
                  has-checked:bg-pink-50"
              >
                <input
                  type="checkbox"
                  name="allergies"
                  value={allergy}
                  className="accent-primary"
                />

                {allergy}
              </label>
            ))}
          </div>
        </div>

        {/* 하루 당류 목표 */}
        <div className="flex items-center justify-between gap-2">
          <label className="text-sm font-semibold">하루 당류 목표 (선택)</label>

          <div className="flex items-center gap-2">
            <input
              type="number"
              name="sugarGoal"
              min={1}
              max={999}
              step={1}
              placeholder="00"
              className="w-24 rounded-lg border
                border-gray-300 p-2"
            />
            <span>g</span>
          </div>
        </div>

        {/* 회원가입 버튼 */}
        <button
          type="submit"
          disabled={
            loading || !emailVerified || !passwordValid || !passwordMatched
          }
          className="w-full rounded-xl bg-primary
            py-3 font-semibold text-white
            hover:brightness-95 transition-all
            disabled:opacity-40"
        >
          {loading ? "가입 중..." : "가입하기"}
        </button>

        {/* 로그인 페이지 이동 */}
        <p className="text-center text-sm text-gray-500">
          이미 회원이신가요?{" "}
          <Link href="/login" className="font-semibold text-primary underline">
            로그인
          </Link>
        </p>
      </form>
    </main>
  );
}
