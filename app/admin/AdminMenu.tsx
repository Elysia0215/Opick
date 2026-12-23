"use client"; //브라우저에서만

import Link from "next/link";
import { usePathname } from "next/navigation"; //열려있는 주소를 글자로 알려주는 함수
import { text } from "stream/consumers";

//관리자 화면만 파란테마
//layout.tsx는 서버에서 도는 파일 -> 권한검사 ->db읽음
//usePathname 브라우저에서만 됨, 같이 못써서 나눔

// 주소가 지정된거와 같을떄만 current=page -> 파란색
// 주소가 사이트 이름과 ? 뒤를 뺀 가운데 글자로 돌려줌
//   http://localhost:3000/admin/flavors?page=2 → "/admin/flavors"
// 메뉴를 눌러 주소가 바뀌면 이 파일이 다시 그려지면서 새 주소가 들어옴 → 파란 표시도 옮겨 감

const MENUS = [
  { href: "/admin", label: "대시보드" },
  { href: "/admin/flavors", label: "맛 관리" },
  { href: "/admin/sizes", label: "사이즈·용기 관리", ready: false }, // 유석
  { href: "/admin/toppings", label: "토핑 관리", ready: false }, // 동현
  { href: "/admin/badges", label: "배지 기준", ready: false }, // 채연
  { href: "/admin/recommend", label: "추천 메뉴 관리", ready: false }, // 채연
  { href: "/admin/orders", label: "주문 관리", ready: false }, // 동현
  { href: "/admin/members", label: "회원 관리", ready: true }, // 현정
];

export default function AdminMenu() {
  const pathname = usePathname(); // 주소이름( "/admin/flavors")

  return (
    // aria-label = 화면을 읽어 주는 프로그램에 알려 줄 이름, flex-col = 세로로 쌓기
    <nav aria-label="관리자 메뉴" className="flex flex-col gab-1">
      {MENUS.map((menu) =>
        menu.ready ? (
          // a)준비된 화면만 누를수 있는 링크
          <Link
            key={menu.href}
            href={menu.href} // 리엑트 구분값
            aria-current={pathname === menu.href ? "page" : undefined} // 지금 있는곳이라는 표시 , undefined ->값없음
            className="admin-menu-item" // global.css 표시
          >
            {menu.label}
          </Link>
        ) : (
          // b)아직 없는 화면
          <span
            key={menu.href}
            className="flex min-h-11 items-center justify-between px-3.5 text-sm text-gray-500"
          >
            {menu.label}
            <span className="text-[10px] ">준비중</span>
          </span>
        ),
      )}
    </nav>
  );
}
