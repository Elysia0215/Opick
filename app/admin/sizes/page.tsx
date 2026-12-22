// 와이어프레임 16. 사이즈·용기 관리  (주소: /admin/sizes)  🥝 유석 담당: 「화면 내용」 전부
// 왼쪽 관리자 메뉴 · 위 헤더는 🍓 채연 담당 (app/admin/layout.tsx 쪽) → 여기서는 안 만듦
// 관리자 확인은 팀장님 공통 함수 requireAdmin 을 페이지 첫 줄에 (팀장님 공지 #75)
//
// 화면 위에서부터:
//   사이즈 표 (사이즈 이름 · 맛 개수 · 중량 · 가격 · [수정])
//   용기 표 (용기 이름 · 추가금 · [수정])
//   아래 왼쪽: 사이즈 수정 폼 (이름 · 중량 기준 · 맛 개수 · 중량 · 가격 · [취소] [저장])
//   아래 오른쪽: 용기 수정 폼 (이름 · 추가금 · [취소] [저장])
//   맨 아래 안내: "수정하면 주문하기 ① 사이즈·용기 화면 가격에 바로 반영돼요"
//
// [수정] 을 누르면 어떤 줄을 고칠지 기억해야 함
//   → useState 대신 주소로 기억하기: /admin/sizes?size=3  /admin/sizes?container=2
//   → 이렇게 하면 "use client" 없이 서버 컴포넌트만으로 됨

import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { updateSize, updateContainer } from "./actions";

export const dynamic = "force-dynamic";

// 주의: Next.js 16 에서는 searchParams 가 Promise 라서 await 해서 꺼내야 함
export default async function AdminSizesPage({
  searchParams,
}: {
  searchParams: Promise<{ size?: string; container?: string }>;
}) {
  // 0. 맨 첫 줄: await requireAdmin();   ← 관리자 아니면 여기서 다른 화면으로 보내짐

  // 1. 주소에서 "지금 고치는 줄" 번호 꺼내기
  //    힌트: const { size, container } = await searchParams;
  //    주의: 주소 값은 글자 → Number(size) 로 숫자로. 없으면 undefined (아무 줄도 안 고치는 중)

  // 2. DB 에서 사이즈 · 용기 목록 가져오기
  //    힌트: const { rows: sizes } = await pool.query(`SELECT ... FROM sizes ORDER BY sort_order`);
  //    용기: containers 표, ORDER BY container_id
  //    타입: types/admin.ts 에 만들 Size · Container  (const sizes: Size[] = ...)
  //    지금 DB: 사이즈 9개(싱글레귤러 4,300원 ~ 하프갤론 33,900원) · 용기 4개(컵 · 콘 · 와플콘 · 콜라보 컵)

  // 3. 고치는 중인 사이즈 한 줄 찾기
  //    힌트: const editingSize = sizes.find((s) => s.size_id === 1번에서 꺼낸 숫자);
  //    못 찾으면 undefined → 수정 폼을 빈칸으로 두거나 안 보여 주기
  //    용기도 똑같이 → editingContainer

  // 4. 화면 그리기 (return)
  //
  //    [사이즈 1] 사이즈 표 <table>
  //       머리줄 <th>: 사이즈 이름 · 맛 개수 · 중량 · 가격 · (빈칸)
  //       sizes.map((s) => <tr key={s.size_id}> ... </tr>)
  //       칸: 이름 · {s.flavor_count}개 · {s.weight_g}g · {s.price.toLocaleString()}원
  //       마지막 칸 [수정] → <Link href={`/admin/sizes?size=${s.size_id}`}>수정</Link>
  //       지금 고치는 줄은 배경색을 다르게 (editingSize?.size_id === s.size_id ? "bg-gray-100" : "")
  //
  //    [용기 1] 용기 표: 용기 이름 · 추가금 · [수정]  (사이즈 표와 같은 방법, 주소는 ?container=번호)
  //       추가금이 0 이면 "0원", 있으면 "+500원" 처럼 → 삼항연산자
  //
  //    [사이즈 2] 사이즈 수정 폼 → <form action={updateSize}>
  //       ① 안 보이는 칸: <input type="hidden" name="size_id" defaultValue={editingSize.size_id} />
  //       ② 사이즈 이름: <input name="size_name" defaultValue={...} />
  //       ③ 중량 기준: <select name="weight_basis" defaultValue={...}>
  //            <option value="cone_cup">콘·컵 제외</option>
  //            <option value="hand_pack">용기 포함 (핸드팩)</option>
  //       ④ 맛 개수 · 중량(g) · 가격(원): <input type="number" name="..." defaultValue={...} />
  //       ⑤ [취소] → <Link href="/admin/sizes">  (주소에서 ?size 를 지우면 수정 끝)
  //          [저장] → <button type="submit">
  //       주의: value 가 아니라 defaultValue! (value 로 쓰면 글자를 고칠 수 없음)
  //       주의: name 은 actions.ts 에서 formData.get("...") 하는 이름과 똑같이
  //       주의: 고치는 줄이 바뀌면 폼 칸이 안 바뀌는 경우가 있음 → <form key={editingSize.size_id}> 처럼 key 붙이기
  //       [수정] 을 아직 안 눌렀으면(editingSize 가 없으면) → "표에서 [수정]을 눌러 주세요" 글자만
  //
  //    [용기 2] 용기 수정 폼 → <form action={updateContainer}>  (hidden container_id · 이름 · 추가금 · [취소] [저장])
  //
  //    배치: 두 폼을 가로로 → <div className="flex gap-6">, 사이즈 폼이 더 넓게 (flex-[2] / flex-1)
  //    맨 아래 회색 안내 상자 한 줄

  // 5. 사이즈·용기 관리 완료!
  //    확인: [수정] → 가격 바꾸고 [저장] → 표에 바로 바뀐 값 → 다시 원래 가격으로 돌려놓기
  //    주의: 진짜 DB 라 팀 전체에 보임! 테스트 전에 채연님께 말하고, 끝나면 꼭 원래대로

  void pool; // ← 위를 다 채우면 이 2줄은 지우기 (빈 틀이라 경고가 안 나게 넣어 둔 것)
  void [updateSize, updateContainer, searchParams, requireAdmin];
  return null; // ← 4번을 다 쓰면 이 줄도 지우기
}
