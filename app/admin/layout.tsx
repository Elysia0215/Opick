//관리자 화면 공통 틀: 권한검사 + 왼쪽 메뉴
// 관리자 로그인, 관리자외 차단, 일반회원차단
// 관리자는 시드로만 생성, role = admin만 입장가능, 일반회원은 메인으로'/'redirect 보냄
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

//관리자_왼쪽 메뉴 목록
const MENUS = [
  { href: "/admin", label: "대시보드" },
  { href: "/admin/flavors", label: "맛 관리" },
  { href: "/admin/orders", label: "주문 관리" },
];

// export default -> 파일 대표 내보내기
// props.에서 칠드런만 꺼내기. 열린페이지 내용, page.tsx
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdmin(); //관리자면 회원정보, 아니면 홈이나 로그인으로 이동됨

  return (
    //flex 자식들 가로로 나란히, flex-1 남은공간 다 채우기
    <div className="flex flex-1">
      {/* 옆쪽 aside 사이드바용 태그 */}
      <aside className="w-56 shrink-0 border-r bg-surface p-5">
        <p className="mb-4 font-bold text-primary">[⚙️OPICK 관리자]</p>
        {/* 페이지안 네비게이터 */}
        <nav className="flex flex-col gap-1">
          {/* map -> 배열 하나씩 꺼내서 화면으로 바꾸기 */}
          {/* 소괄호는 자동으로 돌려주고() 중괄호는 {} 돌려주라는 말 없어서 버려짐(return)-> 화면에 아무것도 안나옴 */}
          {MENUS.map((menu) => (
            <Link
              key={menu.href} //리엑트 구분값 (겹치면 안됨)
              href={menu.href} // 누르면 이동할 주소
              className="rounded-lg px-3 py-2 hover:bg-white"
            >
              {menu.label}
            </Link>
          ))}
        </nav>
        <p className="mt-6 p-4 text-sm text-gray-500">
          안녕하세요. {admin.member_name}님
        </p>
      </aside>
      {/* main = 본문 태그, p-8 = 안쪽 여백 32px, {children} = 각 관리자 페이지가 들어가는 자리 */}
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
