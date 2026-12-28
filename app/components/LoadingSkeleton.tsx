// 페이지 데이터를 불러오는 동안 보여주는 공통 로딩 화면
export default function LoadingSkeleton() {
    return (
        <section
            role="status"
            aria-busy="true"
            className="mx-auto w-full max-w-7xl px-6 py-12"
        >
            {/* 화면 읽기 프로그램에 로딩 상태 전달 */}
            <span className="sr-only">불러오는 중...</span>

            {/* 페이지 제목이 들어갈 자리 */}
            <div className="mb-6 h-7 w-40 rounded-md bg-gray-200
        motion-safe:animate-pulse"
            />

            {/* 실제 카드가 나타나기 전 회색 뼈대 3개 표시 */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {Array.from({ length: 3 }, (_, index) => (
                    <div
                        key={index}
                        aria-hidden="true"
                        className="rounded-2xl border border-gray-200
              p-4 motion-safe:animate-pulse"
                    >
                        {/* 이미지 영역 */}
                        <div className="h-40 rounded-xl bg-gray-200" />

                        {/* 제목 영역 */}
                        <div className="mt-4 h-4 w-3/4 rounded bg-gray-200" />

                        {/* 설명 영역 */}
                        <div className="mt-3 h-3 w-1/2 rounded bg-gray-100" />
                    </div>
                ))}
            </div>
        </section>
    );
}