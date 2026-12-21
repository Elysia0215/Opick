// 서버에서만 사용할 수 있도록 설정
import "server-only";

// 세션을 생성하고 불러오는 함수
import { getIronSession } from "iron-session";

// 브라우저의 쿠키를 읽고 설정하는 함수
import { cookies } from "next/headers";

// 세션에 저장할 정보 정하기
// 세션에 저장할 데이터의 타입 정의
interface SessionData {
  memberId?: number; // 로그인한 회원의 고유 번호
}

// 로그인 세션을 불러오는 공통 함수
export async function getSession() {
  // .env.local에 저장한 세션 비밀키 가져오기
  // process.env 환경변수에 접근하기
  const password = process.env.SESSION_SECRET;

  //비밀키가 없으면 오류 발생
  // 오류를 발생시키고 실행 중단하기
  if (!password) {
    throw new Error("세션 비밀키가 설정되지 않았습니다.");
  }
  // 세션을 불러오고 쿠키 설정하고
  // getIronSession :세션을 가지져오거나 새로준비
  // <SessionData> : 세션에 사용한 데이터 타입 지정
  return getIronSession<SessionData>(await cookies(), {
    password, // 세션 암호화에 사용할 비밀키
    cookieName: "opick-session", // 쿠키 이름

    cookieOptions: {
      httpOnly: true, // 브라우저 자바스크립트에서 쿠키 접근 방지
      secure: process.env.NODE_ENV === "production", // 배포 환경에서 HTTPS로만 전송
      sameSite: "lax", // 다른 사이트에서 오는 요청에 쿠키 전송 제한
      path: "/", //사이트 전체에서 쿠키 사용
    },
  });
}
