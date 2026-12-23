// 페이지의 데이터를 불러오는 동안
// Next.js가 자동으로 보여주는 로딩 화면
export default function Loading() {
  return (
    // flex-1: 헤더와 푸터 사이의 남은 공간 채우기
    // items-center: 가로 방향 가운데 정렬
    // jsutify-center : 세로 방향 가운데 정렬
    <main
      role="status"
      className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center"
    >
      {/*로딩 에니메이션 영역*/}
      {/*gap-3 : 원 사이의 간격을 12px로 설정*/}
      <div className="flex items-center gap-3">
        {/* 첫 번째 원 - OPICK 핑크 색상 */}
        {/* rounded-full: 완전한 원 모양 */}
        {/* animate-bounce: 위아래로 움직이는 애니메이션 */}
        <span className="h-5 w-5 animate-bounce rounded-full bg-primary" />

        {/* 두 번째 원 - 민트 색상 */}
        {/* animation-delay: 첫 번째 원보다 150ms 늦게 움직임 */}
        <span className="h-5 w-5 animate-bounce rounded-full bg-accent [animation-delay:150ms]" />

        {/* 세 번째 원 - 연보라 색상 */}
        {/* 300ms 늦게 움직여 순차적인 애니메이션을 구현 */}
        <span className="h-5 w-5 animate-bounce rounded-full bg-purple-300 [animation-delay:300ms]" />
      </div>

      {/*로딩화면 제목*/}
      <h2 className="mt-6 text-2xl font-bold text-primary">
        잠시만 기다려 주세요!
      </h2>

      {/*현재 페이지를 불러오는 중이라는 안내 문구*/}
      <p className="mt-3 text-sm text-gray-500">
        맛있는 아이스크림을 준비하고 있어요.
      </p>
    </main>
  );
}
