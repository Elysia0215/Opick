"use client";

// 버튼 클릭 이벤트를 사용하기 때문에
// 클라이언트 컴포넌트로 선언해야함

import Link from "next/link";

// 예상하지 못한 실행 오류가 발생하면
// Next.js가 자동으로 호출하는 에러 컴포넌트
export default function ErrorPage({
  retry,
}: {
  // retry: 실패한 페이지를 다시 불러오는 함수
  // void: 함수가 별도의 결과값을 반환하지 않음
  retry: () => void;
}) {
  return (
    // 헤더와 푸터 사이의 남은 공간을 채우
    //내용을 가로, 세로 방향으로 가운데 정렬
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      {/*오류 화면의 메인 타이틀*/}
      {/*기존 OPICK 메인 핑크 색상사용*/}
      <h1 className="text-7xl font-black text-primary">OOPS!</h1>
      {/*사용자에게 오류 발생 사실을 안내*/}
      <h2 className="mt-6 text-2xl font-bold">
        잠시 문제가 생겼어요
      </h2>
      {/* 실제 서버 오류는 노출하지 않고 사용자에게 안내 */}
      <p className="mt-3 text-sm leading-relaxed text-gray-500">
        잠시 뒤에 다시 시도해 주세요.
        <br />
        문제가 계속되면 매장에 문의해 주세요.
      </p>

      {/*두 버튼을 가로로 배치하고 12px 간격을 적용*/}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {/* 버튼을 클릭하면 실패한 페이지를 다시 요청 */}
        <button
          type="button"
          onClick={() => retry()}
          className="cursor-pointer rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:brightness-95"
        >
          다시 시도하기
        </button>

        {/* 오류가 계속 발생하면 메인 페이지로 이동 */}
        <Link
          href="/"
          prefetch={false}
          className="rounded-full border border-primary px-6 py-3 text-sm font-semibold text-primary hover:bg-surface"
        >
          홈으로 돌아가기
        </Link>
      </div>
    </main>
  );
}
