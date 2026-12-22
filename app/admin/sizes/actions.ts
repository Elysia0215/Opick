"use server";
// 와이어프레임 16. 사이즈·용기 관리 → [저장] 눌렀을 때 서버에서 DB 를 고치는 함수들
// "use server" 는 지우지 말기! 이 파일 함수는 브라우저가 아니라 서버에서 실행됨

import { pool } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
// (저장 뒤 화면 돌아가기는 redirect 를 쓸 거라 refresh 는 안 써도 됨 → 나중에 지워도 됨)
import { refresh } from "next/cache";

// ─────────────────────────────────────────────
// [사이즈 4] 사이즈 한 줄 저장하기
// ─────────────────────────────────────────────
export async function updateSize(formData: FormData) {
  // 1. 관리자인지 먼저 확인해야지
  //    힌트: const user = await getCurrentUser();
  //    로그인 안 했거나(null) role 이 "admin" 이 아니면 → throw new Error("관리자만 바꿀 수 있어요");
  //    주의: 화면은 채연님 layout 이 막아 주지만, 저장 함수는 여기서 꼭 한 번 더!
  //          이 함수는 화면을 안 거치고도 부를 수 있어서 (채연님 쪽에 공통 함수가 생기면 그걸 써도 됨)

  // 2. 폼에서 값 꺼내기 (와이어프레임 「사이즈 수정」 폼의 칸 6개)
  //    힌트: formData.get("size_id") 처럼 <input name="..."> 의 name 으로 꺼냄
  //    꺼낼 것: size_id · size_name · weight_basis · flavor_count · weight_g · price
  //    주의: 꺼낸 값은 전부 글자 → 숫자 칸 4개는 Number(...) 로 바꾸기
  //    주의: 이름은 String(...).trim() 으로 앞뒤 빈칸 없애기

  // 3. 값이 이상하면 저장하지 말기
  //    이름이 빈칸이면 안 됨
  //    weight_basis 는 "cone_cup" 아니면 "hand_pack" 만 됨
  //    가격은 0 이상, 맛 개수 · 중량은 1 이상 (DB 도 이렇게 막혀 있음)
  //    숫자가 아니면 → Number.isNaN(값) 이 true
  //    이상하면 → throw new Error("값을 다시 확인해 주세요");

  // 4. DB 고치기
  //    힌트: await pool.query(`UPDATE sizes SET size_name = $1, weight_basis = $2, flavor_count = $3, weight_g = $4, price = $5 WHERE size_id = $6`, [ ... ]);
  //    주의: $1 $2 순서와 배열 순서가 같아야 함
  //    주의: SQL 안에 ${price} 처럼 값을 직접 끼우지 말기! 꼭 $숫자 + 배열 (보안 문제)
  //    참고: 이름을 바꿔도 지난 주문 내역은 안 바뀜 (주문할 때 이름을 따로 저장해 둬서)

  // 5. 저장 끝 → 수정 폼 닫고 표로 돌아가기
  //    힌트: import { redirect } from "next/navigation"; 하고 redirect("/admin/sizes");
  //    (주소에서 ?size= 가 사라지니까 폼이 닫히고, 표는 새로 읽어서 바뀐 값이 보임)
  //    redirect 를 쓰면 refresh() 는 안 불러도 됨

  // 6. updateSize 완료!
}

// ─────────────────────────────────────────────
// [용기 3] 용기 추가금 저장하기
// ─────────────────────────────────────────────
export async function updateContainer(formData: FormData) {
  // 1. 관리자 확인 (updateSize 1번과 똑같이)

  // 2. container_id · container_name · extra_price 꺼내기 (숫자 칸은 Number)

  // 3. 이름이 빈칸이거나, 추가금이 0 보다 작거나 숫자가 아니면 → 저장하지 말기

  // 4. UPDATE containers SET container_name = $1, extra_price = $2 WHERE container_id = $3

  // 5. redirect("/admin/sizes");  (updateSize 5번과 같음)

  // 6. updateContainer 완료!
}

// 빈 틀이라 지금은 안 쓰는 import 경고가 남아 있음 → 위 함수를 채우면 사라짐
void pool;
void getCurrentUser;
void refresh;
