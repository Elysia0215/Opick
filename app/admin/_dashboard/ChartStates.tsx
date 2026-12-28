// 📄 app/admin/_dashboard/ChartStates.tsx (설명용)

// #region 📋 이 파일이 하는 일 (와이어프레임 23. 관리자 상태 화면)
// 1. ChartEmpty     차트에 그릴 주문이 없을 때 나오는 상자
// 2. ChartSkeleton  차트를 불러오는 동안 나오는 회색 막대
// 막대 차트와 도넛이 같이 쓰려고 따로 파일로 뺌
// export default가 아니라 export인 이유: 한 파일에서 2개를 내보내니까
//   → 가져올 때 { } 를 씀: import { ChartEmpty } from "./ChartStates";
// #endregion

// #region 🖼️ ChartEmpty 화면 그림
//
// ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐  ← div (점선 상자)
//                                      ↕ 위 여백 40px (py-10)
// │              📊                │  ← p ① 큰 그림
//                                      ↕ 12px (mt-3)
// │    이 기간에는 주문이 없어요      │  ← p ② 진한 회색 글자
//                                      ↕ 4px (mt-1)
// │  기간을 바꿔 보세요 (7일 · 30일) │  ← p ③ 작고 연한 글자
//                                      ↕ 아래 여백 40px (py-10)
// └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘
//
// p는 원래 위에서 아래로 쌓여서 flex가 필요 없음. text-center로 가운데만 맞춤
// #endregion

export function ChartEmpty() {
  return (
    // 🏷️ 점선 상자
    // mt-4 = 제목과 16px 띄우기      rounded-xl = 모서리 12px 둥글게
    // border = 테두리 1px           border-dashed = 테두리를 점선으로
    // border-gray-300 = 연한 회색 선  py-10 = 위아래 안쪽 여백 40px
    // text-center = 안의 글자 가운데 맞춤
    <div className="mt-4 rounded-xl border border-dashed border-gray-300 py-10 text-center">
      {/* 🏷️ ① 📊 그림. text-3xl = 30px로 크게 */}
      {/* aria-hidden = 그림일 뿐이라 화면 읽어 주는 프로그램은 건너뛰기 - 시각장애인용 읽어주는 */}
      <p className="text-3xl" aria-hidden="true">
        📊
      </p>

      {/* 🏷️ ② 안내 글. mt-3 = 위와 12px, text-gray-700 = 진한 회색 */}
      <p className="mt-3 text-gray-700">이 기간에는 주문이 없어요</p>

      {/* 🏷️ ③ 도움말. mt-1 = 위와 4px, text-sm = 14px, text-gray-500 = 연한 회색 */}
      <p className="mt-1 text-sm text-gray-500">
        기간을 바꿔 보세요 (7일 · 30일)
      </p>
    </div>
  );
}

// 🏷️ 회색 막대 5개의 높이(%). 진짜 값이 아니라 모양만 흉내 낸 것
const SKELETON_HEIGHTS = [45, 75, 60, 90, 65];

// #region 🖼️ ChartSkeleton 화면 그림
//
// ┌────────────────────────────────┐  ← section (흰 상자, admin-card)
// │ 주문 수 · 매출                   │  ← h2 제목 (title로 받은 글자)
// │ ┌────────────────────────────┐ │  ← div (연회색 바탕, 높이 176px, 깜빡임)
// │ │                   ▓▓▓      │ │
// │ │      ▓▓▓          ▓▓▓      │ │
// │ │      ▓▓▓   ▓▓▓    ▓▓▓  ▓▓▓ │ │  ← div 5개 (조금 진한 회색 막대)
// │ │ ▓▓▓  ▓▓▓   ▓▓▓    ▓▓▓  ▓▓▓ │ │     높이 45, 75, 60, 90, 65%
// │ └────────────────────────────┘ │
// │          불러오는 중...          │  ← p 안내 글
// └────────────────────────────────┘
//
// flex      = 막대 5개를 가로로 나란히
// items-end = 막대를 바닥에 붙이기 (없으면 막대가 위에 매달림)
// #endregion

// { title } = 받은 값에서 title 꺼내기, { title: string } = title은 글자
// 부르는 쪽: <ChartSkeleton title="주문 수 · 매출" />
export function ChartSkeleton({ title }: { title: string }) {
  return (
    // 🏷️ 흰 상자. admin-card = 흰 배경 + 테두리 + 안쪽 여백 20px, mt-6 = 위와 24px
    <section className="admin-card mt-6">
      {/* 🏷️ 제목. admin-card-title = 18px 굵은 글자 */}
      <h2 className="admin-card-title">{title}</h2>

      {/* 🏷️ 막대가 서는 연회색 바탕 */}
      {/* mt-4 = 제목과 16px          flex = 막대를 가로로 나란히 */}
      {/* h-44 = 높이 176px           animate-pulse = 천천히 깜빡이기 */}
      {/* items-end = 바닥에 붙이기     gap-4 = 막대 사이 16px */}
      {/* rounded-xl = 모서리 12px     bg-gray-100 = 아주 연한 회색 */}
      {/* px-5 = 양옆 여백 20px        pt-5 = 위 여백 20px (아래는 없음 → 막대가 바닥에 닿음) */}
      <div className="mt-4 flex h-44 animate-pulse items-end gap-4 rounded-xl bg-gray-100 px-5 pt-5">
        {/* map = 높이 5개를 하나씩 꺼내 막대 5개로 만듦 */}
        {SKELETON_HEIGHTS.map((height) => (
          // 🏷️ 회색 막대 하나
          // flex-1 = 5개가 똑같은 너비로 나눠 갖기
          // rounded-t = 위쪽 모서리만 둥글게, bg-gray-200 = 바탕보다 조금 진한 회색
          // height: 45% = 바탕 높이의 45%
          <div
            key={height}
            className="flex-1 rounded-t bg-gray-200"
            style={{ height: `${height}%` }}
          />
        ))}
      </div>

      {/* 🏷️ 바탕 아래 안내 글. mt-3 = 위와 12px, text-center = 가운데 */}
      {/* text-sm = 14px, text-gray-500 = 연한 회색 */}
      {/* role="status" = 불러오는 중이라고 소리로도 알려 주기 */}
      <p role="status" className="mt-3 text-center text-sm text-gray-500">
        불러오는 중...
      </p>
    </section>
  );
}
