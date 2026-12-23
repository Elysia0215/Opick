// 로딩 화면에서 사용할 아이스크림 색상과 움직임 시작 시간
// delay: 각 아이스크림이 움직이기 시작하는 시간 차이
const iceCreams = [
  { color: "#F6B4CC", delay: "0ms" },
  { color: "#BDE9D9", delay: "1000ms" },
  { color: "#D8B9F7", delay: "2000ms" },
];

// 페이지 데이터를 불러오는 동안 자동으로 표시되는 화면
export default function Loading() {
  return (
    <main
      role="status"
      className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center"
    >
      {/* 아이스크림 3개를 가로로 배치하는 영역 */}
      <div className="flex items-center justify-center gap-4">
        {/* map: 색상 배열을 하나씩 꺼내 아이스크림 생성 */}
        {iceCreams.map((iceCream) => (
          <div
            key={iceCream.color}
            // animate-bounce: 위아래로 움직이는 애니메이션
            // duration: 한 번 움직이는 데 5.0초 소요
            // motion-reduce: 움직임 최소화 설정을 사용하는 경우 정지
            className="animate-[scoop-loading_5s_ease-in-out_infinite_both] motion-reduce:animate-none"
            // 각 아이스크림의 애니메이션 시작 시간 설정
            style={{ animationDelay: iceCream.delay }}
          >
            {/* SVG: 확대해도 깨지지 않는 벡터 이미지 */}
            <svg viewBox="0 0 80 125" className="h-24 w-16" aria-hidden="true">
              {/* 바닥 그림자 */}
              <ellipse
                cx="40"
                cy="119"
                rx="23"
                ry="4"
                fill="#DED0D5"
                opacity="0.5"
              />

              {/* 와플 콘 몸통 */}
              <path
                d="M17 60 L63 60 L40 115 Z"
                fill="#E9B678"
                stroke="#D5A064"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />

              {/* 와플 콘의 사선 무늬 */}
              <path
                d="M24 77 L46 99
                   M31 66 L53 88
                   M56 77 L34 99
                   M46 66 L26 88"
                fill="none"
                stroke="#C58C52"
                strokeWidth="1.5"
                opacity="0.6"
              />

              {/* 몽글몽글한 아이스크림 몸통 */}
              {/* fill에 배열의 색상을 적용 */}
              <path
                d="M14 45
                   C5 20 22 8 40 8
                   C58 8 75 20 66 45
                   C80 60 62 72 51 65
                   C43 75 31 67 27 65
                   C9 75 0 57 14 45Z"
                fill={iceCream.color}
              />

              {/* 아이스크림의 반짝이는 하이라이트 */}
              <path
                d="M20 30 Q25 18 35 18"
                fill="none"
                stroke="white"
                strokeWidth="5"
                strokeLinecap="round"
                opacity="0.8"
              />

              {/* 귀여운 왼쪽 눈 */}
              <circle cx="29" cy="43" r="2.5" fill="#654D57" />

              {/* 귀여운 오른쪽 눈 */}
              <circle cx="51" cy="43" r="2.5" fill="#654D57" />

              {/* 웃는 입 */}
              <path
                d="M35 51 Q40 57 45 51"
                fill="none"
                stroke="#654D57"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* 양쪽 볼터치 */}
              <ellipse
                cx="23"
                cy="51"
                rx="5"
                ry="3"
                fill="#F19BAD"
                opacity="0.6"
              />

              <ellipse
                cx="57"
                cy="51"
                rx="5"
                ry="3"
                fill="#F19BAD"
                opacity="0.6"
              />
            </svg>
          </div>
        ))}
      </div>

      {/* 로딩 화면 제목 */}
      <h2 className="mt-6 text-2xl font-bold tracking-wide text-primary">
        Sweet Loading...
      </h2>

      {/* 사용자에게 현재 로딩 중이라는 상황 안내 */}
      <p className="mt-3 text-sm text-gray-500">
        맛있는 아이스크림을 준비하고 있어요.
      </p>
    </main>
  );
}
