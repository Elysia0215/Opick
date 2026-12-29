<div align="center">

<img src="public/OPICK-logo.svg" alt="OPICK 로고" width="300" />

# OPICK

> 내 몸과 취향에 맞는 맛을 고르는 배스킨라빈스 웹 주문
>
> **O**(동그란 아이스크림) + **PICK**(고르다)

- 배포 주소: https://opick-liard.vercel.app
- 팀: 아이스크림 팀 (I조) · 박채연, 황현정, 진유석, 김동현

</div>

## 📌 프로젝트 소개

아이스크림 맛은 많은데, 알레르기나 당류가 걱정되는 손님은 어떤 맛을 골라야 할지 알기 어렵습니다.
OPICK은 **색깔 · 취향 추천, 알레르기 빼기, 당류 합계 게이지**로 나에게 맞는 맛을 고르고 바로 주문까지 할 수 있는 웹 서비스입니다.

## 🛠 개발 스택

![Next.js 16](https://img.shields.io/badge/Next.js%2016-000000?style=for-the-badge&logo=nextdotjs&logoColor=white) ![React 19](https://img.shields.io/badge/React%2019-61DAFB?style=for-the-badge&logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white) ![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS%204-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white) ![Notion](https://img.shields.io/badge/Notion-000000?style=for-the-badge&logo=notion&logoColor=white) ![Slack](https://img.shields.io/badge/Slack-4A154B?style=for-the-badge&logo=slack&logoColor=white)

| 구분       | 사용 기술                                                  |
| ---------- | ---------------------------------------------------------- |
| 프레임워크 | Next.js 16 (App Router), React 19                          |
| 언어       | TypeScript                                                 |
| 스타일     | Tailwind CSS 4                                             |
| DB         | PostgreSQL (Supabase), `pg`                                |
| 로그인     | `iron-session` (로그인 유지), `bcryptjs` (비밀번호 암호화) |
| 배포       | Vercel                                                     |
| 협업       | GitHub (이슈 · PR · 자동 검사), Notion                     |

## ✨ 주요 기능

### 손님 화면

| 기능      | 설명                                                                                      |
| --------- | ----------------------------------------------------------------------------------------- |
| 회원      | 회원가입 · 로그인, 마이페이지 (주문 내역, 당류 목표)                                      |
| 메인 추천 | 오늘의 색깔 · 취향 태그로 맛 3개씩 추천                                                   |
| 전체 메뉴 | 맛 목록 · 검색 · 정렬, 분류 · 저당 · 고단백 · 품절 빼기 · **알레르기 빼기** 필터          |
| 맛 상세   | 성분표, 알레르기, 저당 · 고단백 배지                                                      |
| 추천 메뉴 | 맛 3개 조합 추천, 합계 칼로리 · 당류 · 가격, 품절 맛 안내                                 |
| 주문      | 사이즈 · 용기 · 맛 · 토핑 고르기, **내 당류 목표 게이지**, 장바구니, 선택 주문, 모의 결제 |

### 관리자 화면

| 기능                 | 설명                                                       |
| -------------------- | ---------------------------------------------------------- |
| 대시보드             | 매출 차트, 기간 [7일][30일], 최근 주문 5건, 인기 맛 TOP5   |
| 맛 관리              | 맛 등록 · 수정 · 삭제, 품절 처리                           |
| 주문 관리            | 주문 상태 바꾸기 (주문완료 → 준비중 → 픽업가능 → 수령완료) |
| 회원 관리            | 회원 목록 · 상세                                           |
| 사이즈 · 용기 · 토핑 | 가격 · 중량 · 추가금 수정                                  |

> 모의 결제: 실제 돈은 나가지 않고, 금액과 품절을 서버에서 확인한 뒤 주문을 저장합니다.

## 👥 팀원과 맡은 일

| 이름   | GitHub                                         | 영역        | 손님 화면                                 | 관리자 화면                       |
| ------ | ---------------------------------------------- | ----------- | ----------------------------------------- | --------------------------------- |
| 박채연 | [@Elysia0215](https://github.com/Elysia0215)   | DB · 관리자 | DB 설계 · 연결 · 배포, 노션 · 깃허브 세팅 | 맛 관리, 대시보드, 접근 차단      |
| 황현정 | [@ellly0121](https://github.com/ellly0121)     | 회원        | 가입 · 로그인, 마이페이지, 메인 추천      | 회원 관리                         |
| 진유석 | [@db39500-oss](https://github.com/db39500-oss) | 메뉴        | 맛 목록 · 검색 · 상세, 필터, 추천 메뉴    | 사이즈 · 용기 관리, 대시보드 일부 |
| 김동현 | [@murur](https://github.com/murur)             | 주문        | 사이즈 · 맛 · 토핑, 장바구니, 모의 결제   | 주문 관리, 토핑 관리              |

## 📁 폴더 구조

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

## 🧑‍💻 폴더별 개발 리스트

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

## 🔜 다음에 만들 것

- 태그로 맛 검색하기
- 찜하기
- 최근 본 맛
- 관리자 화면에서 추천 메뉴 조합 추가 · 수정
