"use client"; // localStorage 는 브라우저에만 있어서 꼭 필요
// 4-2 맨 아래 「최근 본 맛」 (도전) · 이 브라우저에만 저장

import { useEffect, useState } from "react";

type RecentItem = {
  id: number;
  name: string;
  image: string;
};

const STORAGE_KEY = "recentFlavors";
const MAX_COUNT = 4; // 최근 4개

export default function RecentFlavors({ current }: { current: RecentItem }) {
  // 1. 최근 본 맛 목록 state (처음엔 빈 배열)

  // 2. 열리면: 꺼내기 → 지금 맛을 맨 앞에 → 4개만 남기기 → 저장하기
  //    (화면에는 지금 맛은 빼고 보여 주기)

  // 3. [지우기] 누르면 저장한 것과 state 비우기

  // 4. 보여 줄 게 없으면 아무것도 안 그리기

  // 5. 화면: 제목 + [지우기] · 카드 4칸 (작은 사진 + 이름, 누르면 그 맛 상세로)

  void [useEffect, useState, STORAGE_KEY, MAX_COUNT, current]; // ← 다 쓰면 이 줄 지우기
  return null;
}
