"use server"; // 이 파일 함수는 서버에서 실행됨 (지우지 말기)
// 16. 사이즈·용기 관리 → [저장] 눌렀을 때 DB 고치기

import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { redirect } from "next/navigation";

// 사이즈 한 줄 저장
export async function updateSize(formData: FormData) {
  // 1. 관리자 확인 (꼭 맨 첫 줄): await requireAdmin();
  await requireAdmin();

  // 2. 폼에서 값 꺼내기: size_id · size_name · weight_basis · flavor_count · weight_g · price
  //    (전부 글자로 옴 → 숫자 칸은 Number)
  const sizeId = Number(formData.get("size_id"));
  const sizeName = String(formData.get("size_name") ?? "").trim();
  const weightBasis = String(formData.get("weight_basis"));
  const flavorCount = Number(formData.get("flavor_count"));
  const weightG = Number(formData.get("weight_g"));
  const price = Number(formData.get("price"));

  // 3. 값이 이상하면 저장 안 하기 (빈 이름 · 음수 · 숫자 아님)
  if (
    !sizeName ||
    !Number.isInteger(sizeId) ||
    !Number.isInteger(flavorCount) ||
    flavorCount < 1 ||
    !Number.isInteger(weightG) ||
    weightG < 1 ||
    !Number.isInteger(price) ||
    price < 0
  ) {
    return;
  }

  // 4. DB 고치기: UPDATE sizes ... WHERE size_id = $6
  //    주의: SQL 에 값을 직접 끼우지 말고 $숫자 + 배열로
  await pool.query(
    `
    UPDATE sizes
    SET size_name = $1, weight_basis = $2, flavor_count =$3, weight_g = $4, price = $5 
      WHERE size_id = $6`,
    [sizeName, weightBasis, flavorCount, weightG, price, sizeId],
  );

  // 5. 표로 돌아가기: redirect("/admin/sizes")
  redirect("/admin/sizes");
}

// 용기 한 줄 저장
export async function updateContainer(formData: FormData) {
  // 1. 관리자 확인 (꼭 맨 첫 줄): await requireAdmin();
  await requireAdmin();
  // 2. 폼에서 값 꺼내기: container_id · container_name · extra_price
  const containerId = Number(formData.get("container_id"));
  const containerName = String(formData.get("container_name") ?? "").trim();
  const extraPrice = Number(formData.get("extra_price"));

  // 3. 값이 이상하면 저장 안 하기

  if (
    !containerName ||
    !Number.isInteger(containerId) ||
    !Number.isInteger(extraPrice) ||
    extraPrice < 0
  ) {
    return;
  }
  // 4. DB 고치기: UPDATE containers ... WHERE container_id = $3
  await pool.query(
    `
    UPDATE containers SET container_name = $1, extra_price = $2
    WHERE container_id = $3 `,
    [containerName, extraPrice, containerId],
  );
  // 5. 표로 돌아가기: redirect("/admin/sizes")
  redirect("/admin/sizes");
}
