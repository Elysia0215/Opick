"use server"; // 이 파일 함수는 서버에서 실행됨 (지우지 말기)
// 16. 사이즈·용기 관리 → [저장] 눌렀을 때 DB 고치기

import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

// 사이즈 한 줄 저장
export async function updateSize(formData: FormData) {
  // 1. 관리자 확인 (꼭 맨 첫 줄): await requireAdmin();

  // 2. 폼에서 값 꺼내기: size_id · size_name · weight_basis · flavor_count · weight_g · price
  //    (전부 글자로 옴 → 숫자 칸은 Number)

  // 3. 값이 이상하면 저장 안 하기 (빈 이름 · 음수 · 숫자 아님)

  // 4. DB 고치기: UPDATE sizes ... WHERE size_id = $6
  //    주의: SQL 에 값을 직접 끼우지 말고 $숫자 + 배열로

  // 5. 표로 돌아가기: redirect("/admin/sizes")
}

// 용기 한 줄 저장
export async function updateContainer(formData: FormData) {
  // 1. 관리자 확인 (꼭 맨 첫 줄): await requireAdmin();

  // 2. 폼에서 값 꺼내기: container_id · container_name · extra_price

  // 3. 값이 이상하면 저장 안 하기

  // 4. DB 고치기: UPDATE containers ... WHERE container_id = $3

  // 5. 표로 돌아가기: redirect("/admin/sizes")
}

// 다 쓰면 이 2줄 지우기
void pool;
void requireAdmin;
