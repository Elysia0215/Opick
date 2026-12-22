"use client";
// 와이어프레임 4-2 맨 아래 「최근 본 맛」 (기능표 도전 과제)
// 로그인 없이 이 브라우저에만 저장 → localStorage 사용
// localStorage 는 브라우저에만 있어서 "use client" 파일에서만 쓸 수 있음

import { useEffect, useState } from "react";

// 저장할 맛 한 칸의 모양 (화면에 보여 줄 것만)
type RecentItem = {
  id: number;
  name: string;
  image: string;
};

const STORAGE_KEY = "recentFlavors"; // localStorage 안에서 쓸 이름
const MAX_COUNT = 4; // 최대 몇 개까지 기억할지 (와이어프레임: 4개)

export default function RecentFlavors({ current }: { current: RecentItem }) {
  // 1. 화면에 보여 줄 "최근 본 맛 목록" state 만들기
  //    힌트: useState<RecentItem[]>([]) 처음엔 빈 배열

  // 2. 페이지가 열리면 한 번: 저장된 목록 꺼내기 → 지금 맛 넣기 → 다시 저장하기
  //    힌트: useEffect(() => { ... }, [current.id])  지금 맛이 바뀔 때마다 다시 실행
  //    ① 꺼내기: localStorage.getItem(STORAGE_KEY) → 글자라서 JSON.parse(...) 로 배열로
  //       저장된 게 없으면 null 이 오니까 → ?? "[]" 붙여서 빈 배열로
  //    ② 지금 맛이 이미 있으면 빼기 (같은 맛이 두 번 안 나오게)
  //       힌트: filter((item) => item.id !== current.id)
  //    ③ 지금 맛을 맨 앞에 넣기 → [current, ...앞에서 거른 배열]
  //    ④ MAX_COUNT 개까지만 남기기 → slice(0, MAX_COUNT)
  //    ⑤ 저장: localStorage.setItem(STORAGE_KEY, JSON.stringify(배열))
  //    ⑥ 화면용 state 에도 넣기
  //       주의: 화면에는 "지금 보고 있는 맛"은 빼고 보여 주기 → state 에 넣을 땐 slice(1)

  // 3. [지우기] 버튼 누르면
  //    localStorage.removeItem(STORAGE_KEY) + state 를 빈 배열로

  // 4. 보여 줄 게 없으면(길이 0) → 아무것도 안 그리기 (return null)

  // 5. 화면 그리기
  //    제목 "최근 본 맛" + 오른쪽 [지우기] 버튼
  //    카드 4칸 가로로: <div className="grid grid-cols-4 gap-3">
  //    카드: 작은 사진 + 이름, 누르면 그 맛 상세로 → <Link href={`/flavors/${item.id}`}>
  //    주의: map 으로 그릴 때 key={item.id}

  // 6. 최근 본 맛 완료! 맛 상세를 2~3개 돌아다닌 뒤 맨 아래 확인

  return null; // ← 5번을 다 쓰면 이 줄은 지우기
}
