import Image from "next/image";
import Link from "next/link";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between bg-white px-10 py-5 shadow-sm">
      {/*로고 클릭 시 메인 페이지로 이동*/}
      <Link href="/" className="flex items-center gap-2">
        {/*아이스크림 로고 이미지*/}
        <Image
          src="/logo.png"
          alt="OPICK 아이스크림 로고"
          width={45}
          height={78}
        />
        {/*브랜드 이름*/}
        <span className="text-3xl font-bold text-primary">OPICK</span>
      </Link>

      {/* 가운데 메뉴 */}
      <nav className="flex gap-8 font-semibold">
        <Link href="/flavors">전체 메뉴</Link>
        <Link href="/recommend">추천 메뉴</Link>
        <Link href="/order">주문하기</Link>
      </nav>

      {/* 오른쪽 메뉴 */}
      <div className="flex items-center gap-5">
        <form action="/search">
          <input
            type="search"
            name="q"
            placeholder="맛 검색"
            className="border rounded-full px-4 py-2"
          />
        </form>

        <Link href="/cart">장바구니</Link>
        <Link href="/login">로그인</Link>
      </div>
    </header>
  );
}
