import Image from "next/image";
import Link from "next/link";
import { logOut } from "@/app/login/action";
// 로그인 전에 현재 페이지 주소를 저장하는 컴포넌트
import LoginLink from "./LoginLink";
import CartCountBadge from "./CartCountBadge";

// 로그인한 회원 정보를 가져오는 공통 함수
import { getCurrentUser } from "@/lib/auth";

export default async function Header() {
  // 현재 로그인한 회원 정보 조회하기
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-50 flex flex-wrap items-center gap-3 bg-white px-4 py-3 shadow-sm xl:flex-nowrap xl:px-10 xl:py-5">
      {/*로고 클릭 시 메인 페이지로 이동*/}
      {/* 공통 브랜드 로고: 클릭하면 메인 페이지로 이동 */}
      <Link href="/" prefetch={false} className="flex shrink-0 items-center">
        {" "}
        {/* OPICK 우주선 캐릭터와 브랜드 글자가 포함된 로고 */}
        <Image
          src="/ice.logo.png"
          alt="OPICK 로고"
          width={2172}
          height={724}
          className="h-12 md:h-16 w-auto object-contain"
        />
      </Link>

      {/* 가운데 메뉴 */}
      <nav className="flex w-full justify-center gap-4 text-sm font-semibold xl:w-auto xl:ml-6 xl:text-base">
        <Link href="/flavors" prefetch={false}>
          전체 메뉴
        </Link>
        <Link href="/recommend" prefetch={false}>
          추천 메뉴
        </Link>
        <Link href="/order" prefetch={false}>
          주문하기
        </Link>
      </nav>

      {/* 오른쪽 메뉴 */}
      <div className="flex w-full flex-wrap items-center justify-center gap-3 xl:w-auto xl:ml-auto xl:justify-end">
        {/* 관리자(role이 admin)일 때만 [관리자] 버튼 표시 */}
        {user?.role === "admin" && (
          <Link
            href="/admin"
            prefetch={false}
            className="flex h-11 items-center rounded-full border border-gray-300 bg-white px-5 text-sm font-semibold hover:bg-gray-100"
          >
            관리자
          </Link>
        )}

        {/* 검색창 */}
        <form
          action="/flavors"
          method="get"
          className="flex w-full sm:w-auto items-center gap-1 rounded-full border border-pink-200 bg-white p-1"
        >
          <input
            type="search"
            name="q"
            placeholder="맛 이름 · 재료(아몬드)"
            aria-label="맛 이름 또는 재료 검색"
            className="min-w-0 flex-1 sm:w-44 bg-transparent px-3 py-2 text-sm outline-none"
          />

          <button
            type="submit"
            className="shrink-0 rounded-full bg-primary
      px-5 py-2 text-sm font-semibold
      text-white whitespace-nowrap"
          >
            검색
          </button>
        </form>
        <Link
          href="/cart"
          prefetch={false}
          className="inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 3h3l3 13h11l3-10H6" />
            <circle cx="9" cy="20" r="1" />
            <circle cx="18" cy="20" r="1" />
          </svg>

          장바구니

          {/* 로그인한 회원의 장바구니 개수 표시 */}
          {user && <CartCountBadge memberId={user.member_id} />}
        </Link>
        {/*로그인 상태에 따라 메뉴 변경하기*/}
        {user ? (
          // 로그인한 경우 회원이름 표시
          <>
            {/*회원 이름 클릭 시 마이페이지로 이동*/}
            <Link
              href="/mypage"
              prefetch={false}
              className="font-semibold hover:text-primary"
            >
              {user.member_name}님
            </Link>
            {/*로그아웃 버튼 클릭 시 서버 액션 실행*/}
            <form action={logOut}>
              <button
                type="submit"
                className="cursor-pointer hover:text-primary"
              >
                로그아웃
              </button>
            </form>
          </>
        ) : (
          // 비로그인 회원은 현재 페이지 주소를 저장하고 로그인
          <LoginLink />
        )}
      </div>
    </header>
  );
}