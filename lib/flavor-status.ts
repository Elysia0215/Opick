// 판매중/ 품절/ 숨김
import type { FlavorStatus } from "@/types/flavor";

// Record<키, 값>  -> 키,값, 기록표 3개를 전부 적어야함, 하나라도 빠지면 에러 처리
export const FLAVOR_STATUS: Record<
  FlavorStatus,
  { label: string; badge: string }
  // > = 어떤 모양의 객체다라고 설명
> = {
  on_sale: { label: "판매중", badge: "admin-badge-onsale" }, // on_sale 판매중
  sold_out: { label: "품절", badge: "admin-badge-soldout" }, // 화면에 보이지만 주문은 못함
  hidden: { label: "숨김", badge: "admin-badge-hidden" }, // 사용자 화면에서 사라짐
};
