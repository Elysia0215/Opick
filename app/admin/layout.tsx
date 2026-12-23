//관리자 화면 공통 틀: 권한검사 + 왼쪽 메뉴
// 관리자 로그인, 관리자외 차단, 일반회원차단
// 관리자는 시드로만 생성, role = admin만 입장가능, 일반회원은 메인으로'/'redirect 보냄
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { logOut } from "../login/action";
import AdminMenu from "./AdminMenu";

//관리자_왼쪽 메뉴 목록
const MENUS = [
  { href: "/admin", label: "대시보드" },
  { href: "/admin/flavors", label: "맛 관리" },
];

// export default -> 파일 대표 내보내기
// props.에서 칠드런만 꺼내기. 열린페이지 내용, page.tsx
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdmin(); //관리자면 회원정보, 아니면 홈이나 로그인으로 이동됨

  return (
    <div className="flex flex-1 flex-col bg-gray-50">
      {/* 위쪽 헤더 */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-6">
        <div className="flex items-center gap-2.5">
          {/* 왼 상단 로고 파란동그라미 */}
          <span className="size-6 rounded-full border-8 border-secondary" />
          <span className="font-bold">OPICK 관리자</span>
        </div>

        {/* 오른쪽 묶음 */}
        <div className="flex itms-center gap-3">
          <span className="text-sm font-semibold">{admin.member_name}님</span>
          <Link href="/" className="admin-btn admin-btn-small">
            사이트로
          </Link>
          {/* 로그아웃버튼 */}
          <form action={logOut}>
            <button type="submit" className="admin-btn admin-btn-small">
              로그아웃
            </button>
          </form>
        </div>
      </header>

      {/* 헤더아래 */}
      <div className="flex flex-1">
        <aside className="w-56 shrink-0 border-gray-200 bg-white p-3">
          <AdminMenu />
        </aside>

        <main className="min-w-0 flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}
