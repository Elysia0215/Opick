// Next.js 에서 페이지를 이동할 때 사용하는 Link 컴포넌트
import Link from "next/link";

// 존재하지 않는 주소에 접근하면 Next.js가 자동으로 보여주는 화면
export default function NotFound() {
  return (
    // flex-l: 헤더와 푸터 사이의 남은 공간을 채움
    // items-center: 가로 방향 가운데 정렬
    // justify-center: 세로 방향 가운데 정렬
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      {/*404 오류 번호 표시*/}
      {/*text-promary: globals.css에 설정한 OPICK 메인 핑크 색상*/}
      <h1 className="text-8xl font-black text-primary">404</h1>

      {/*사용자에게 보여주는 오류 제목*/}
      <h2 className="mt-6 text-2xl font-bold">앗! 페이지를 찾을 수 없어요.</h2>

      {/*오류가 발생한 이유를 안내하는 문구*/}
      <p className="mt-3 text-sm leading-relaxed text-gray-500">
        존재하지 않거나 이동된 페이지입니다.
        <br />
        입력하신 주소를 다시 확인해 주세요.
      </p>

      {/*페이지 이동 버튼 영역*/}
      {/* flex: 버튼을 가로로 배치 */}
      {/* gap-3: 버튼 사이에 12px 간격 적용 */}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:brightness-95"
        >
          홈으로 돌아가기
        </Link>

        {/*href="/flavors": 전체 메뉴 페이지로 이동*/}
        <Link
          href="/flavors"
          className="rounded-full border border-primary px-6 py-3 text-sm font-semibold text-primary transition hover:bg-surface"
        >
          전체 메뉴 보기
        </Link>
      </div>
    </main>
  );
}
