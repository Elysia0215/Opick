// 관리자 화면에서 쓰는 모양 (14. 대시보드 일부 · 16. 사이즈·용기 관리)

// 1. Size: sizes 표 한 줄
//    size_id · size_name · flavor_count · weight_g · weight_basis · price · sort_order
//    weight_basis 는 "cone_cup" | "hand_pack" · sort_order 는 number | null

export type Size = {
  size_id: number;
  size_name: string;
  flavor_count: number;
  weight_g: number;
  weight_basis: "cone_cup" | "hand_pack";
  price: number;
  sort_order: number | null;
};

// 2. Container: containers 표 한 줄
//    container_id · container_name · extra_price

export type Container = {
  container_id: number;
  container_name: string;
  extra_price: number;
};

// 3. RecentOrder: order_id · order_no · orderer_name · total_price · order_status
//    order_status 는 "paid" | "preparing" | "ready" | "done" | "canceled"

export type RecentOrder = {
  order_id: number;
  order_no: string;
  orderer_name: string;
  total_price: number;
  order_status: "paid" | "preparing" | "ready" | "done" | "canceled";
};

// 4. PopularFlavor: flavor_name · cnt (COUNT 결과는 글자로 와서 string)
// COUNT(*) 는 아주 큰 수 까지 셀 수 있게 만들어져서 나중에 Number(cnt)로 할 예정
export type PopularFlavor = {
  flavor_name: string;
  cnt: string;
};
