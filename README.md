<div align="center">

<img src="docs/images/cover.png" alt="OPICK 표지: 취향은 더하고, 걱정은 덜고" width="820" />

# OPICK

**취향은 더하고, 걱정은 덜고.**<br />
취향으로 추천받고, 성분을 보면서 담는 배스킨라빈스 웹 주문 서비스

[**배포 사이트 보기**](https://opick-liard.vercel.app) · [**발표 보기**](https://opick-liard.vercel.app/presentation/index.html) ([PDF](docs/OPICK-final-presentation.pdf)) · [주요 기능](#-주요-기능) · [구조](#-구조) · [문제 해결](#-문제-해결) · [팀](#-팀)

![Next.js 16](https://img.shields.io/badge/Next.js%2016-000000?style=for-the-badge&logo=nextdotjs&logoColor=white) ![React 19](https://img.shields.io/badge/React%2019-61DAFB?style=for-the-badge&logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white) ![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS%204-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

</div>

<br />

<div align="center">
  <img src="docs/images/demo.gif" alt="맛 추천부터 토핑 고르기까지의 시연" width="760" />

<sub>색깔 추천 → 필터 → 사이즈 → 맛과 당류 게이지 → 토핑 (약 2배속)</sub>

</div>

## 📌 프로젝트 소개

배스킨라빈스 맛은 37개나 되는데, 이름만 보고는 어떤 맛인지 알기 어렵습니다. 알레르기나 당류가 걱정되는 손님은 맛마다 성분표를 하나씩 열어 봐야 하고, 결국 늘 먹던 맛을 고르게 됩니다.

OPICK은 **O**(동그란 아이스크림)와 **PICK**(고르다)을 합친 이름입니다. 맛을 고르는 기준을 손님에게 맞췄습니다.

| 배스킨라빈스 홈페이지 (2026.12.28 확인) | OPICK                                               |
| --------------------------------------- | --------------------------------------------------- |
| 해시태그가 글자로만 보임                | 취향 태그나 색을 누르면 어울리는 맛 3개를 추천      |
| 필터가 없음                             | 맛 종류, 저당, 고단백, 품절, 알레르기로 바로 거르기 |
| 성분은 맛을 하나씩 눌러서 확인          | 고를 때마다 성분을 합쳐 내 당류 목표와 비교         |
| 주문은 앱이나 배달 서비스로 안내        | 웹에서 고르고 담아 결제까지 (모의 결제)             |

- **기간:** 2026.12.17 ~ 12.29
- **인원:** 4명 (아이스크림 팀)
- **결과:** 계획한 기능 67개 중 57개 완성, 필수 기능 34개는 모두 완성

## ✨ 주요 기능

### 1. 색깔과 취향으로 추천받기

<img src="docs/images/recommend-color.png" alt="오늘의 색깔에서 색을 골라 추천받은 화면" width="760" />

- **오늘의 색깔:** 색 9개 중 하나를 고르면 그 색이 들어간 맛을 추천합니다. 럭키 스쿱은 무작위로 뽑습니다.
- **취향 태그:** 달콤, 상큼, 고소처럼 여러 개를 고르면 많이 겹치는 맛부터 3개를 보여 줍니다. 겹치는 수가 같으면 안 먹어 본 맛이 먼저 나옵니다.

### 2. 못 먹는 재료 한 번에 빼기

<img src="docs/images/allergy-filter.png" alt="계란 알레르기를 빼서 37개 중 32개만 남은 화면" width="760" />

- 알레르기, 저당, 고단백, 품절 빼기를 함께 쓸 수 있고 결과 개수가 바로 바뀝니다.
- 저당은 당류 17g 이하, 고단백은 단백질 6g 이상입니다 (맛 1개 115g 기준).

### 3. 당류 목표를 보면서 주문하기

<img src="docs/images/order-gauge.png" alt="맛을 고를 때마다 합계와 저당 게이지가 바뀌는 주문 화면" width="760" />

- **사이즈 · 용기 → 맛 → 토핑** 순서로 고르면 칼로리, 당류, 가격이 바로 합산됩니다.
- **저당 게이지**가 회원이 정한 하루 당류 목표와 비교해 줍니다. 목표가 없으면 50g을 기준으로 합니다.
- 결제는 모의 결제입니다. 실제 돈은 나가지 않고, 서버가 가격과 품절을 다시 확인한 뒤 주문을 저장합니다.

### 4. 추천 조합 바로 담기

<img src="docs/images/recommend-menu.png" alt="맛 3개 조합을 합계와 함께 보여 주는 추천 메뉴" width="760" />

- 상큼한 맛, 진한 맛, 가벼운 맛 조합을 합계 칼로리, 가격과 함께 보여 줍니다.
- 품절인 맛이 있으면 담기를 막습니다.

### 5. 관리자 화면

<img src="docs/images/admin-dashboard.png" alt="매출, 카테고리별 판매 비율, 성분 비교 차트" width="760" />

<sub>시연용 데이터로 채운 화면입니다.</sub>

- **대시보드:** 7일, 30일 매출과 카테고리별 판매 비율, 성분 비교, 최근 주문, 인기 맛 TOP 5
- **관리:** 맛 등록 · 수정 · 삭제와 품절, 사이즈 · 용기 · 토핑, 주문 상태, 회원

## 🏗 구조

```mermaid
flowchart LR
  U["브라우저<br/>장바구니는 localStorage"] -->|화면 요청| P["서버 컴포넌트<br/>app/**/page.tsx"]
  U -->|저장 · 수정 · 삭제| A["서버 액션<br/>actions.ts"]
  subgraph V["Vercel · Next.js 16"]
    P --> L["lib<br/>세션 · 권한 확인 · 조회"]
    A --> L
  end
  L -->|"pg Pool (SSL)"| D[("Supabase<br/>PostgreSQL")]
```

| 구분   | 사용 기술                                                     | 이렇게 썼습니다                                                   |
| ------ | ------------------------------------------------------------- | ----------------------------------------------------------------- |
| 화면   | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 | 화면은 서버에서 DB를 읽고, 클릭이 필요한 부분만 브라우저에서 동작 |
| 서버   | 서버 액션                                                     | API 주소를 따로 만들지 않고 함수로 저장                           |
| DB     | PostgreSQL (Supabase), `pg`                                   | SQL을 직접 작성하고, 값은 `$1` 자리로 넘김                        |
| 로그인 | `iron-session`, `bcryptjs`                                    | 암호화한 쿠키로 로그인 유지, 비밀번호는 해시로 저장               |
| 배포   | Vercel, GitHub Actions                                        | PR마다 코드 검사와 빌드, `main`에 합치면 자동 배포                |

<details>
<summary><b>화면 구조 (IA)</b></summary>
<br />
<img src="docs/images/ia.png" alt="사용자 화면과 관리자 화면 구조" width="820" />
</details>

### ERD

받은 맛 데이터 37종을 테이블 4개로 나누고, 서비스에 필요한 15개를 더해 **19개**로 설계했습니다.

<img src="docs/images/erd.png" alt="테이블 19개의 관계" width="820" />

테이블에 들어간 값과 기준은 [db/README.md](db/README.md)에 있습니다.

### 설계하면서 정한 것

| 고민                       | 결정                        | 이유                                                 |
| -------------------------- | --------------------------- | ---------------------------------------------------- |
| 탈퇴하면 주문 기록은?      | 삭제 대신 비활성화          | 주문과 매출 기록을 그대로 남기기 위해                |
| 메뉴 가격이 바뀌면?        | 주문에 이름과 가격을 복사   | 예전 주문은 주문한 때의 값으로 보여야 해서           |
| 장바구니는 어디에?         | 브라우저에 저장             | 결제할 때 서버가 가격을 다시 계산하면 되어서         |
| 맛 하나에 색이 여러 개면?  | 색 테이블을 따로 만들기     | 대표 색 1개와 섞인 색을 함께 담기 위해               |
| 관리자 권한은 어디서 확인? | 페이지와 저장 함수마다 확인 | 한 곳에서만 막으면 저장 함수로 바로 들어올 수 있어서 |

## 🔧 문제 해결

### DB 동시 연결 한도 초과 · 박채연

- **문제:** 중간 발표 직전, 배포 사이트에 가끔 오류 화면이 나왔습니다.
- **원인:** Vercel 로그에서 동시 연결 15개를 넘긴 것(`EMAXCONNSESSION`)을 확인했습니다. 서버마다 연결을 최대 5개씩 잡아, 서버가 3개면 한도가 찹니다.
- **해결:** 쓸 때만 연결을 빌리는 포트(6543)로 바꾸고, 홈 링크의 미리 불러오기를 껐습니다 ([#90](https://github.com/Elysia0215/Opick/pull/90)).
- **결과:** 바꾼 뒤 36번 열어도 오류가 없었습니다.

### 홈을 열 때마다 같은 목록을 다시 조회 · 황현정

- **문제:** 이달의 맛, 색깔, 태그처럼 잘 안 바뀌는 목록도 매번 DB에서 가져왔습니다.
- **해결:** `unstable_cache`로 60초 동안 다시 쓰게 했습니다 ([#98](https://github.com/Elysia0215/Opick/pull/98)).
- **결과:** 홈을 한 번 열 때 DB 조회가 5번에서 2번으로 줄었습니다.

### 큰 원본 사진을 그대로 받던 전체 메뉴 · 진유석

- **문제:** 화면에는 120px로 보이는 사진을 원본 크기로 받아 늦게 떴습니다.
- **해결:** `img`를 Next.js `Image`로 바꿔 화면 크기에 맞는 사진을 받게 했습니다 ([#84](https://github.com/Elysia0215/Opick/pull/84)).
- **결과:** 사진 한 장이 225KB에서 약 26KB로, 약 88% 줄었습니다.

### 결제 버튼을 여러 번 누르면 주문도 여러 개 · 김동현

- **문제:** 같은 요청이 다시 오면 주문이 중복으로 저장될 수 있었습니다.
- **해결:** 누르면 버튼을 잠그고, 결제마다 고유 번호를 붙여 `ON CONFLICT (order_no) DO NOTHING`으로 저장했습니다.
- **결과:** 같은 번호의 주문은 한 번만 저장됩니다.

<details>
<summary><b>문제 해결 더 보기</b></summary>
<br />

| 문제                                           | 해결                                                      | 담당           | PR                                                                                                       |
| ---------------------------------------------- | --------------------------------------------------------- | -------------- | -------------------------------------------------------------------------------------------------------- |
| 배포 사이트에서만 DB 연결 실패                 | 인증서를 환경 변수로도 읽게 변경                          | 박채연         | [#72](https://github.com/Elysia0215/Opick/pull/72)                                                       |
| 관리자 화면을 한 곳에서만 막으면 부족함        | 페이지와 저장 함수마다 `requireAdmin()` 확인              | 박채연         | [#75](https://github.com/Elysia0215/Opick/pull/75)                                                       |
| 당류 목표에 아주 큰 숫자를 넣으면 오류 화면    | 1에서 999까지만 받고 안내 글 보여 주기                    | 황현정         | [#81](https://github.com/Elysia0215/Opick/pull/81)                                                       |
| 아침 9시 전 주문이 어제로 잡힘                 | 세계 표준시에 9시간을 더해 한국 날짜로 계산               | 김동현, 박채연 | [#99](https://github.com/Elysia0215/Opick/pull/99), [#101](https://github.com/Elysia0215/Opick/pull/101) |
| 휴대폰에서 사진이 상자 밖으로 나감             | 좁은 화면에서는 위아래로 쌓고 사진을 작게                 | 진유석         | [#106](https://github.com/Elysia0215/Opick/pull/106)                                                     |
| 관리자가 토핑을 바꿔도 열린 주문 화면은 그대로 | `BroadcastChannel`로 다른 탭에 알리고 담기 직전 다시 확인 | 김동현         | [#109](https://github.com/Elysia0215/Opick/pull/109)                                                     |
| "초콜릿칩"을 검색하면 0개                      | 띄어쓰기를 빼고 비교 (0개에서 4개로)                      | 진유석         | [#124](https://github.com/Elysia0215/Opick/pull/124)                                                     |

</details>

## 👥 팀

기획은 네 명이 함께 정하고, 화면은 네 영역으로 나눠 손님 화면과 관리자 화면을 모두 만들었습니다.

| 이름               | GitHub                                         | 영역        | 손님 화면                                            | 관리자 화면                       |
| ------------------ | ---------------------------------------------- | ----------- | ---------------------------------------------------- | --------------------------------- |
| 박채연<br />(팀장) | [@Elysia0215](https://github.com/Elysia0215)   | DB · 관리자 | DB 설계 · 연결 · 배포, 깃허브 · 노션 세팅            | 맛 관리, 대시보드 차트, 접근 차단 |
| 황현정             | [@ellly0121](https://github.com/ellly0121)     | 회원 · 메인 | 가입 · 로그인, 마이페이지, 색깔 · 취향 추천          | 회원 관리                         |
| 진유석             | [@db39500-oss](https://github.com/db39500-oss) | 메뉴        | 맛 목록 · 검색 · 필터 · 상세, 추천 메뉴              | 사이즈 · 용기 관리, 대시보드 일부 |
| 김동현             | [@murur](https://github.com/murur)             | 주문        | 사이즈 · 맛 · 토핑, 저당 게이지, 장바구니, 모의 결제 | 주문 관리, 토핑 관리              |

### 함께 일한 방법

- **칸반 보드:** 할 일부터 완료까지의 진행 상태를 [GitHub Projects](https://github.com/users/Elysia0215/projects/5)에서 함께 봤습니다.
- **이슈:** 기능마다 하나씩, 모두 [68개](https://github.com/Elysia0215/Opick/issues?q=is%3Aissue)를 만들고 영역(회원, 탐색, 주문, 관리자)과 우선순위(필수, 권장, 차별화, 도전) 라벨을 붙였습니다.
- **일정:** MVP 0부터 3까지 [단계별 마감 날짜](https://github.com/Elysia0215/Opick/milestones)를 정하고, 먼저 필요한 기능부터 만들었습니다.
- **브랜치:** `feature/member`, `feature/menu`, `feature/order`, `feature/admin`으로 나눴습니다.
- **PR:** `main`에 바로 올리지 못하게 막고, 자동 검사를 통과한 PR만 확인한 뒤 합쳤습니다.
- **기록:** 회의에서 정한 것을 ERD, 노션, 이슈에 같이 반영했습니다. 12월 18일 기획 산출물은 [제출자료](제출자료/1218)에 있습니다.

## 📁 폴더 구조

```
opick/
├─ app/         화면과 서버 액션 (폴더 이름이 곧 주소)
├─ features/    합계, 필터, 장바구니처럼 계산만 하는 코드
├─ lib/         DB 연결, 로그인 세션, 권한 확인, 조회
├─ types/       같이 쓰는 타입
├─ db/ · data/  DB 안내와 시드 기록, 맛 37종 원본 데이터
└─ public/      로고와 이미지
```

<details>
<summary><b>폴더 자세히 보기</b></summary>
<br />

Next.js App Router 방식이라 **`app/` 안의 폴더 이름이 곧 주소**입니다. (예: `app/flavors/page.tsx` → `/flavors`)

- `page.tsx`: 그 주소의 화면
- `actions.ts`, `action.ts`: 서버 액션 (폼을 제출하면 서버에서 DB에 저장)
- `loading.tsx`: 불러오는 동안 보이는 화면
- `[id]`: 주소의 번호를 받는 폴더 (예: `/flavors/1227`)

```
opick/
├─ app/                              화면 (주소별 폴더)
│  ├─ layout.tsx                     모든 화면 공통 틀 (헤더 · 푸터)
│  ├─ page.tsx                       메인: 이달의 맛, 오늘의 색깔 · 취향 추천
│  ├─ globals.css                    공통 스타일 (관리자 화면 클래스 포함)
│  ├─ not-found.tsx · error.tsx      404 화면 · 에러 화면
│  │
│  ├─ components/                    여러 화면에서 같이 쓰는 부품
│  │  ├─ Header.tsx · Footer.tsx     상단 메뉴 · 검색창, 하단
│  │  ├─ HomeBanner.tsx              메인 배너
│  │  ├─ LuckyScoopLink.tsx          취향 태그 추천
│  │  ├─ CartCountBadge.tsx          헤더 장바구니 개수
│  │  ├─ ToastProvider.tsx           알림 메시지
│  │  └─ Loading*.tsx                로딩 화면 · 스켈레톤
│  │
│  ├─ signup/ · login/               회원가입 · 로그인 (page + action)
│  ├─ mypage/                        마이페이지: 내 정보, 당류 목표, 비밀번호 변경,
│  │                                 주문 내역 · 취소 · 다시 담기
│  │
│  ├─ flavors/                       전체 메뉴
│  │  ├─ page.tsx                    DB에서 맛 목록 읽기
│  │  ├─ FlavorList.tsx              검색 · 필터 · 정렬 · 페이지 · 결과 없음 화면
│  │  └─ [id]/                       맛 상세: 성분표 · 알레르기 · 배지
│  ├─ recommend/                     추천 메뉴 목록 · [id] 상세 (합계 · 품절 안내 · 담기)
│  │
│  ├─ order/                         주문 1단계: 사이즈 · 용기 (size-picker)
│  │  ├─ flavors/                    2단계: 맛 고르기 + 당류 게이지
│  │  ├─ toppings/                   3단계: 토핑 고르기
│  │  └─ OrderSteps.tsx              단계 표시
│  ├─ cart/                          장바구니 · 선택 주문
│  ├─ checkout/                      모의 결제 (서버에서 금액 · 품절 확인 후 저장)
│  ├─ orders/[id]/complete/          주문 완료 화면
│  │
│  └─ admin/                         관리자 화면 (관리자만 들어감)
│     ├─ layout.tsx · AdminMenu.tsx  관리자 전용 상단 · 메뉴
│     ├─ page.tsx                    대시보드
│     ├─ _dashboard/                 대시보드 부품
│     │  ├─ SalesChart.tsx           매출 차트
│     │  ├─ CategoryChart.tsx        분류별 판매 비율
│     │  ├─ NutritionChart.tsx       분류별 성분 비교
│     │  ├─ PeriodTabs.tsx           기간 [7일][30일] 버튼
│     │  ├─ RecentOrders.tsx         최근 주문 5건
│     │  ├─ PopularFlavors.tsx       인기 맛 TOP5 가로 막대
│     │  └─ ChartStates.tsx          데이터 없음 · 로딩 화면
│     ├─ flavors/                    맛 등록(new) · 수정([id]) · 삭제 · 품절
│     ├─ orders/                     주문 목록 · 상세 · 상태 바꾸기
│     ├─ members/                    회원 목록 · 상세 · 활성화 · 비활성화
│     ├─ sizes/                      사이즈 · 용기 가격 수정
│     └─ toppings/                   토핑 수정
│
├─ features/                         화면 없이 계산만 하는 코드
│  ├─ flavors/flavor-filters.ts      분류 · 저당 · 고단백 기준
│  ├─ order/
│  │  ├─ order-options.ts            사이즈 · 맛 · 토핑 타입, 영양 합계 계산 (115g 기준)
│  │  ├─ order-flavor-filters.ts     주문 화면 맛 필터 · 배지 판단
│  │  └─ preview-order.ts            결제 후 장바구니에서 주문한 상품 빼기
│  └─ cart/
│     ├─ cart.ts                     담기 · 바꾸기, 같은 조합 판단(조합 키)
│     ├─ cart-summary.ts             장바구니 합계
│     └─ preview-cart.ts             브라우저 저장소(localStorage)에 장바구니 저장
│
├─ lib/                              서버에서 쓰는 공통 코드
│  ├─ db.ts                          DB 연결 (pg Pool)
│  ├─ session.ts                     로그인 세션 (iron-session)
│  ├─ auth.ts                        지금 로그인한 회원 가져오기
│  ├─ admin.ts                       관리자 확인 requireAdmin()
│  ├─ order-auth.ts                  주문할 수 있는 회원인지 확인
│  ├─ flavor-catalog.ts              맛 목록 읽기
│  ├─ flavor-badge-rules.ts          배지 기준 읽기 (badge_rules 테이블)
│  ├─ flavor-status.ts               판매중 · 품절 상태 이름
│  ├─ order-catalog.ts               사이즈 · 용기 · 토핑 읽기
│  ├─ order-flavors.ts               주문 화면용 맛 읽기
│  └─ orders.ts                      모의 주문 저장 · 주문 조회
│
├─ types/                            타입 정의 (flavor.ts, admin.ts)
├─ db/                               DB 안내(README)와 시드 기록
├─ data/                             맛 37종 원본 데이터 (JSON)
└─ public/                           이미지 · 로고
```

DB 테이블과 기준은 [db/README.md](db/README.md)에 정리되어 있습니다.

</details>

<details>
<summary><b>폴더별 개발 리스트</b></summary>
<br />

| 폴더                                                                    | 개발한 기능                                                             | 담당   |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------ |
| `app/page.tsx`, `app/components`                                        | 메인 화면, 이달의 맛, 오늘의 색깔 · 취향 추천, 헤더 · 푸터, 로딩 · 알림 | 황현정 |
| `app/signup`, `login`, `mypage`                                         | 회원가입, 로그인, 내 정보 · 당류 목표, 주문 내역 · 취소 · 다시 담기     | 황현정 |
| `app/flavors`, `recommend`                                              | 맛 목록, 검색, 필터 · 정렬, 결과 없음 화면, 맛 상세, 추천 메뉴          | 진유석 |
| `app/order`, `cart`, `checkout`, `orders`                               | 사이즈 · 맛 · 토핑 고르기, 당류 게이지, 장바구니, 모의 결제, 주문 완료  | 김동현 |
| `app/admin` (layout, `flavors`, 대시보드 차트)                          | 관리자 접근 차단 · 메뉴, 맛 등록 · 수정 · 삭제, 매출 · 분류별 차트      | 박채연 |
| `app/admin/_dashboard` (기간 버튼 · 최근 주문 · 인기 맛), `admin/sizes` | 기간 [7일][30일], 최근 주문 5건, 인기 맛 TOP5, 사이즈 · 용기 관리       | 진유석 |
| `app/admin/members`                                                     | 회원 목록 · 상세 · 활성화 · 비활성화                                    | 황현정 |
| `app/admin/orders`, `admin/toppings`                                    | 주문 목록 · 상태 바꾸기, 토핑 관리                                      | 김동현 |
| `features/order`, `features/cart`, `features/flavors`                   | 영양 합계 계산, 장바구니 담기 · 조합 키, 저당 · 고단백 기준             | 김동현 |
| `lib` (`db`, `admin`, `flavor-status`)                                  | DB 연결, 관리자 확인, 판매 상태                                         | 박채연 |
| `lib` (`session`, `auth`)                                               | 로그인 세션, 로그인한 회원 가져오기                                     | 황현정 |
| `lib` (`order-*`, `orders`, `flavor-catalog`, `flavor-badge-rules`)     | 주문용 메뉴 · 맛 읽기, 모의 주문 저장, 배지 기준 읽기                   | 김동현 |
| `types`                                                                 | 맛 · 관리자 화면 타입                                                   | 진유석 |
| `db`, `data`                                                            | DB 설계 · 시드, 맛 원본 데이터                                          | 박채연 |

</details>

## 🔜 다음에 만들 것

- 관리자 화면에서 추천 메뉴 조합과 저당 기준 직접 바꾸기
- "#상큼"처럼 태그로 맛 검색하기
- 찜하기, 최근 본 맛, 비회원 주문

---

<sub>배스킨라빈스와 관계없는 교육용 프로젝트입니다. 맛 이름, 사진, 성분 정보의 출처는 배스킨라빈스 공식 홈페이지입니다.</sub>
