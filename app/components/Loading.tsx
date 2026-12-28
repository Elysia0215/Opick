import Image from "next/image";

// 우주선에 있는 흰색 전구 5개의 위치와 점등 시간
// x: 가로 위치, y: 세로 위치
// delay: 전구마다 반짝이기 시작하는 시간
const lights = [
  { x: 15.6, y: 36.6, delay: "0s" }, // 🏷️ 맨 왼쪽 전구
  { x: 32.8, y: 40.7, delay: "0.12s" },
  { x: 49.9, y: 41.8, delay: "0.24s" }, // 🏷️ 가운데 전구
  { x: 67, y: 40.7, delay: "0.36s" },
  { x: 84.2, y: 36.6, delay: "0.48s" }, // 🏷️ 맨 오른쪽 전구
];

// 우주선 주변에 배치할 미니 아이스크림 4개
// color: 아이스크림 색상
// x, y: 우주선 기준 위치
// delay: 움직임이 시작되는 시간
// rotate: 아이스크림이 기울어진 각도
const miniIceCreams = [
  {
    color: "#F6B4CC",
    x: -14,
    y: 25,
    delay: "0s",
    rotate: -18,
    face: "smile",
  },
  {
    color: "#83D6BF",
    x: 114,
    y: 25,
    delay: "-0.3s",
    rotate: 18,
    face: "wink",
  },
  {
    color: "#CDB0EB",
    x: -10,
    y: 78,
    delay: "-0.5s",
    rotate: -12,
    face: "happy",
  },
  {
    color: "#FFE09B",
    x: 110,
    y: 78,
    delay: "-0.7s",
    rotate: 12,
    face: "surprise",
  },
];

export default function Loading() {
  return (
    <main
      role="status"
      className="flex flex-1 flex-col items-center
        justify-center px-6 py-24 text-center"
    >
      {/* 우주선 로고와 전구를 겹쳐서 배치 */}
      <div className="relative w-48">
        {/* 기존 우주선 로고 이미지 */}
        <Image
          src="/uni-logo.png"
          alt="OPICK 우주선"
          width={2000}
          height={2094}
          className="block h-auto w-full"
        />
        {/* 우주선 가운데 민트 아이스크림의 얼굴 */}
        <svg
          viewBox="0 0 80 40"
          aria-hidden="true"
          className="absolute left-1/2 top-[62%]
    w-[22%] -translate-x-1/2"
        >
          {/* 왼쪽 눈 */}
          <circle cx="23" cy="12" r="4" fill="#465750" />

          {/* 오른쪽 눈 */}
          <circle cx="57" cy="12" r="4" fill="#465750" />

          {/* 웃는 입 */}
          <path
            d="M33 19 Q40 28 47 19"
            fill="none"
            stroke="#465750"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* 분홍색 볼터치 */}
          <ellipse cx="14" cy="24" rx="7" ry="4" fill="#F5AABF" />
          <ellipse cx="66" cy="24" rx="7" ry="4" fill="#F5AABF" />
        </svg>
        {/* 우주선 주변에 미니 아이스크림 4개 배치 */}
        {miniIceCreams.map((iceCream) => (
          <div
            key={iceCream.color}
            aria-hidden="true"
            className="absolute w-10"
            style={{
              left: `${iceCream.x}%`,
              top: `${iceCream.y}%`,
              transform: `translate(-50%, -50%) rotate(${iceCream.rotate}deg)`,
            }}
          >
            {/* 아이스크림의 모양과 얼굴을 SVG로 표현 */}
            <svg
              viewBox="0 0 80 115"
              className="mini-icecream h-auto w-full"
              style={{ animationDelay: iceCream.delay }}
            >
              {/* 와플콘 몸체 */}
              <path
                d="M16 60 L64 60 L40 110 Z"
                fill="#EDBE7D"
                strokeLinejoin="round"
              />

              {/* 와플콘의 격자무늬 */}
              <path
                d="M23 74 L48 96
           M32 64 L57 86
           M57 73 L32 96
           M48 64 L23 86"
                fill="none"
                stroke="#CC945A"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* 동글동글한 아이스크림 몸체 */}
              <path
                d="M14 45
           C4 20 22 7 40 7
           C58 7 76 20 66 45
           C79 60 62 72 51 65
           C43 75 31 67 27 65
           C9 75 0 57 14 45Z"
                fill={iceCream.color}
              />

              {/* 아이스크림의 반짝이는 하이라이트 */}
              <path
                d="M20 29 Q23 18 35 18"
                fill="none"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
              />

              {/* 왼쪽 눈: 윙크 또는 웃는 눈 */}
              {iceCream.face === "wink" || iceCream.face === "happy" ? (
                <path
                  d="M24 44 Q29 37 34 44"
                  fill="none"
                  stroke="#624854"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              ) : (
                <circle cx="29" cy="43" r="2.7" fill="#624854" />
              )}

              {/* 오른쪽 눈: 활짝 웃는 눈 또는 동그란 눈 */}
              {iceCream.face === "happy" ? (
                <path
                  d="M46 44 Q51 37 56 44"
                  fill="none"
                  stroke="#624854"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              ) : (
                <circle cx="51" cy="43" r="2.7" fill="#624854" />
              )}

              {/* 입: 놀란 표정 또는 웃는 표정 */}
              {iceCream.face === "surprise" ? (
                <ellipse cx="40" cy="53" rx="4" ry="4.5" fill="#624854" />
              ) : (
                <path
                  d="M35 51 Q40 58 45 51"
                  fill="none"
                  stroke="#624854"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              )}

              {/* 귀여운 분홍색 볼터치 */}
              <ellipse cx="23" cy="52" rx="5" ry="3" fill="#F08EAB" />
              <ellipse cx="57" cy="52" rx="5" ry="3" fill="#F08EAB" />
            </svg>
          </div>
        ))}

        {/* 전구 5개를 각각의 좌표에 배치 */}
        {lights.map((light) => (
          <span
            key={light.x}
            aria-hidden="true"
            className="ufo-light"
            style={{
              left: `${light.x}%`,
              top: `${light.y}%`,
              animationDelay: light.delay,
            }}
          />
        ))}
      </div>

      {/* 로딩 화면 제목 */}
      <h2 className="mt-6 text-2xl font-bold text-primary">Sweet Loading...</h2>

      {/* 로딩 진행 안내 문구 */}
      <p className="mt-3 text-sm text-gray-500">
        맛있는 아이스크림을 준비하고 있어요.
      </p>
    </main>
  );
}
