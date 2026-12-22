// 관리자 화면에서 🥝 유석이 쓰는 모양들 (와이어프레임 14. 대시보드 일부 · 16. 사이즈·용기 관리)

// [사이즈 0] DB sizes 표 한 줄의 모양
//    칸: size_id · size_name · flavor_count(맛 개수) · weight_g(중량) · weight_basis · price · sort_order
//    힌트: types/flavor.ts 의 Flavor 처럼 export type Size = { 칸이름: 타입; ... };
//    힌트: 숫자 칸은 number, 글자 칸은 string
//    주의: weight_basis 는 "cone_cup"(컵·콘) 아니면 "hand_pack"(포장) 둘 중 하나 → FlavorStatus 처럼 | 로 묶기
//    주의: sort_order 는 DB에서 비어 있을 수 있음(NULL) → number | null

// [용기 0] DB containers 표 한 줄의 모양
//    칸: container_id · container_name · extra_price(추가금)

// [대시보드 0] 내 담당(최근 주문 · 인기 맛)에서 쓸 모양 2개
//    RecentOrder: order_id · order_no · orderer_name · total_price · order_status
//       주의: order_status 는 "paid" | "preparing" | "ready" | "done" | "canceled" 다섯 개 → | 로 묶기
//    PopularFlavor: flavor_name · cnt
//       주의: COUNT 결과는 DB 에서 글자로 옴 → 타입은 string 으로 두고 쓸 때 Number(...)
//    (숫자 카드 · 차트 모양은 🍓 채연님 담당이라 여기엔 안 넣음)
