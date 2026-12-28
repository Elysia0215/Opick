// 📄 app/admin/flavors/FlavorControls.tsx (함수 설명용. 코드는 복붙본과 똑같음)
"use client"; // use client = 브라우저에서 도는 파일. 누르는 동작(onChange)이 있어서 필요함

// #region 📋 이 파일이 하는 일
// StatusSelect  = 판매 상태 고르는 칸 (판매중 · 품절 · 숨김)
// MonthlySwitch = 이달의 맛 스위치
// page.tsx는 서버에서 돌아서 onChange를 못 씀 → 누르는 부분만 따로 만듦
// #endregion

// #region 🦄 함수 사전 (이 파일에 나오는 함수 전부)
//
// [React가 주는 함수]  use로 시작하는 함수 = 훅(hook)
// useState(처음 값)
//   - state = 상태. 화면이 기억할 값을 만듦
//   - 돌려주는 것 2개: [지금 값, 값 바꾸는 함수]
//   - 바꾸는 함수를 부르면 화면이 새 값으로 다시 그려짐
//   - ❌ value = "sold_out"         화면이 안 바뀜
//   - ✅ setValue("sold_out")       화면이 바뀜
//
// useTransition()
//   - transition = 넘어가는 중. 시간이 걸리는 일을 맡김
//   - 돌려주는 것 2개: [하는 중인지, 일을 시작하는 함수]
//   - 일이 끝나면 isSaving이 저절로 false가 됨
//
// [우리가 만든 함수]
// handleChange(새 값)
//   - handle = 처리하다, change = 바뀜. 값을 고르면 실행됨
// changeFlavorStatus(맛 번호, 새 상태)
//   - actions.ts에 만든 함수. 서버에서 DB의 판매 상태를 고침
//   - 저장되면 true, 안 되면 false를 돌려줌
// changeFlavorMonthly(맛 번호, 켜짐)
//   - actions.ts에 만든 함수. DB의 이달의 맛을 고침
//
// [자바스크립트 · 브라우저가 주는 함수]
// .catch(함수)
//   - catch = 잡다. 앞의 일이 오류 나면 이 함수를 대신 실행함
//   - () => false = 받는 값 없이 false만 돌려주는 짧은 함수
// 목록.map(함수)
//   - 목록을 하나씩 꺼내서 다른 모양으로 바꿈 (여기서는 고르는 항목)
// alert("글자")
//   - alert = 알림. 브라우저 안내 창을 띄움
// #endregion

// #region 🦄 값 따라가기: 3번 맛을 판매중 → 품절로 고르면
// 1) onChange         e.target.value = "sold_out"
// 2) handleChange     nextStatus = "sold_out", before = "on_sale"
// 3) setValue         value = "sold_out" → 화면 글자가 "품절"
// 4) startSaving      isSaving = true → 잠깐 흐려지고 못 누름
// 5) 저장 함수         changeFlavorStatus(3, "sold_out")
// 6) 성공이면         isSaved = true  → 그대로 둠
//    실패면           isSaved = false → "판매중"으로 되돌리고 안내 창
// 7) 끝               isSaving = false → 다시 누를 수 있음
// #endregion

// ───── 가져오기 ─────

import { useState, useTransition } from "react"; // 값 기억하기, 저장 중인지 알기

import { FLAVOR_STATUS } from "@/lib/flavor-status"; // 판매 상태 한글 이름
import type { FlavorStatus } from "@/types/flavor"; // 판매 상태 타입
import { changeFlavorMonthly, changeFlavorStatus } from "./actions"; // 저장 함수

// 고를 수 있는 상태 3개 (보이는 순서)
const STATUS_LIST: FlavorStatus[] = ["on_sale", "sold_out", "hidden"];

// ───── 1. 판매 상태 고르기 ─────

// StatusSelect = 우리가 만든 컴포넌트(화면 조각을 돌려주는 함수)
// 앞의 { } = page.tsx에서 받는 값, : 뒤의 { } = 그 값들의 타입
export function StatusSelect({
  flavorId, // 맛 번호
  flavorName, // 맛 이름
  status, // 지금 판매 상태
}: {
  flavorId: number; // 숫자
  flavorName: string; // 글자
  status: FlavorStatus; // "on_sale" | "sold_out" | "hidden"
}) {
  // useState(처음 값) = 화면이 기억할 값 만들기
  // value = 지금 보이는 값, setValue = 그 값을 바꾸는 함수
  const [value, setValue] = useState(status);

  // useTransition() = 시간이 걸리는 일 맡기기
  // isSaving = 저장 중이면 true, startSaving = 저장을 시작하는 함수
  const [isSaving, startSaving] = useTransition();

  // handleChange = 상태를 고르면 실행되는 함수. nextStatus = 새로 고른 상태
  function handleChange(nextStatus: FlavorStatus) {
    const before = value; // 실패하면 돌아갈 값
    setValue(nextStatus); // 화면 먼저 바꾸기

    // startSaving(할 일) = 이 안의 일이 끝날 때까지 isSaving이 true
    // async = 안에서 await(기다리기)를 쓰는 함수라는 표시
    startSaving(async () => {
      // await  = 저장이 끝날 때까지 기다림
      // .catch = 인터넷이 끊기는 등 오류가 나면 false로 바꿈
      const isSaved = await changeFlavorStatus(flavorId, nextStatus).catch(
        () => false,
      );

      // ! = 아니면. 저장이 안 됐으면
      if (!isSaved) {
        setValue(before); // 원래 값으로 되돌리기
        alert("저장하지 못했어요. 다시 시도해 주세요."); // 안내 창 띄우기
      }
    });
  }

  // return = 화면에 그릴 것
  return (
    // select = 고르는 칸, option = 고를 항목
    <select
      value={value} // 지금 골라진 값
      // onChange = 값을 바꾸면 할 일
      // e = 일어난 일(event), e.target = 이 칸, e.target.value = 방금 고른 값
      // as FlavorStatus = 그냥 글자가 아니라 판매 상태라고 알려 줌
      onChange={(e) => handleChange(e.target.value as FlavorStatus)}
      disabled={isSaving} // 저장 중에는 못 누름
      // aria-label = 화면 읽어 주는 프로그램이 읽는 이름
      aria-label={`${flavorName} 판매 상태`}
      // disabled:opacity-50 = 못 누를 때 반쯤 흐리게
      className="admin-input admin-input-small disabled:opacity-50"
    >
      {/* map = 상태 3개를 하나씩 꺼내 option으로 만듦 */}
      {STATUS_LIST.map((item) => (
        // key = React가 항목을 구분하는 이름표
        // value = 저장할 값("sold_out"), 보이는 글자 = "품절"
        <option key={item} value={item}>
          {FLAVOR_STATUS[item].label}
        </option>
      ))}
    </select>
  );
}

// ───── 2. 이달의 맛 스위치 ─────

// 위의 StatusSelect와 순서가 똑같음. 값만 켜짐(true) · 꺼짐(false)
export function MonthlySwitch({
  flavorId,
  flavorName,
  isMonthly, // 지금 이달의 맛인지
}: {
  flavorId: number;
  flavorName: string;
  isMonthly: boolean; // true 또는 false
}) {
  // isOn = 켜져 있는지, setIsOn = 켜고 끄는 함수
  const [isOn, setIsOn] = useState(isMonthly);
  const [isSaving, startSaving] = useTransition();

  // nextIsOn = 누른 뒤의 값
  function handleChange(nextIsOn: boolean) {
    setIsOn(nextIsOn); // 화면 먼저 바꾸기

    startSaving(async () => {
      const isSaved = await changeFlavorMonthly(flavorId, nextIsOn).catch(
        () => false,
      );

      if (!isSaved) {
        // !nextIsOn = 반대 값. 켜려다 실패했으면 다시 끔
        setIsOn(!nextIsOn);
        alert("저장하지 못했어요. 다시 시도해 주세요.");
      }
    });
  }

  return (
    <input
      type="checkbox" // 체크 칸 (admin-switch가 스위치 모양으로 바꿔 줌)
      role="switch" // 읽어 주는 프로그램에 스위치라고 알림
      checked={isOn} // 켜져 있는지
      // e.target.checked = 누른 뒤 켜졌으면 true, 꺼졌으면 false
      onChange={(e) => handleChange(e.target.checked)}
      disabled={isSaving} // 저장 중에는 못 누름
      aria-label={`${flavorName} 이달의 맛`}
      className="admin-switch disabled:opacity-50"
    />
  );
}
