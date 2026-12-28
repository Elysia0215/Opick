"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginLink() {
    const router = useRouter();

    return (
        <Link
            href="/login"
            prefetch={false}
            onNavigate={(event) => {
                // 기본 로그인 페이지 이동을 중단
                event.preventDefault();

                //현재 페이지 주소와 검색 조건을 저장
                const currentPath =
                    window.location.pathname +
                    window.location.search +
                    window.location.hash;

                // 현재 주소를 next 에 담아서 로그인 페이지로 이동
                router.push(
                    `/login?next=${encodeURIComponent(currentPath)}`
                );
            }}
        >
            로그인
        </Link>
    );
}