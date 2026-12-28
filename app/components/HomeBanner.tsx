"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./HomeBanner.module.css";

// 배너에서 사용할 아이스크림 정보
type Flavor = {
    flavor_id: number;
    flavor_name: string;
    description: string | null;
    image_url: string | null;
};

export default function HomeBanner({
    flavors,
}: {
    flavors: Flavor[];
}) {
    // 현재 보여주는 배너 번호
    const [index, setIndex] = useState(0);

    // 사용자가 자동 재생을 멈출 수 있도록 상태 관리
    const [paused, setPaused] = useState(false);

    // 4초마다 다음 배너로 이동
    useEffect(() => {
        if (flavors.length <= 1 || paused) return;

        // 움직임 최소화 설정을 사용하는 경우 자동 재생하지 않음
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }
        const timer = setInterval(() => {
            setIndex((prev) => (prev + 1) % flavors.length);
        }, 4000);

        //페이지 이동 시 기존 타이머 정리
        return () => clearInterval(timer);
    }, [flavors.length, paused]);

    //현재 배너에 표시할 맛
    const flavor = flavors[index % Math.max(flavors.length, 1)];

    return (
        <section className="relative rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 md:p-10">

            {/* 아이스크림 소개 및 이미지 영역 */}
            <div
                key={flavor?.flavor_id ?? "empty"}
                className={`flex min-h-80 flex-col items-center
    justify-between gap-8 lg:flex-row ${styles.slide}`}
            >

                <div className="flex-1">
                    <p className="font-bold tracking-widest text-primary">
                        FLAVOR OF THE MONTH
                    </p>

                    <h1 className="mt-3 text-2xl sm:text-3xl md:text-4xl font-bold">
                        {flavor?.flavor_name ?? "달콤한 하루, OPICK"}
                    </h1>

                    <p className="mt-4 text-sm sm:text-base md:text-lg">
                        {flavor?.description ?? "오늘은 어떤 맛을 골라볼까요?"}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                        <Link
                            href="/order"
                            prefetch={false}
                            className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white"
                        >
                            주문하기 →
                        </Link>

                        <Link
                            href="/flavors"
                            prefetch={false}
                            className="rounded-lg border border-gray-200 px-6 py-3 text-sm font-semibold"
                        >
                            전체 메뉴
                        </Link>
                    </div>
                </div>

                {/* 현재 선택된 아이스크림 이미지 */}
                {flavor?.image_url && (
                    <div className="flex min-h-44 sm:min-h-64 w-full items-center justify-center rounded-xl bg-surface p-6 lg:w-1/2">
                        <Image
                            src={flavor.image_url}
                            alt={flavor.flavor_name}
                            width={288}
                            height={288}
                            className="h-auto w-full max-w-72 object-contain"
                        />
                    </div>
                )}
            </div>

            {/* 맛이 2개 이상일 때만 이동 버튼 표시 */}
            {flavors.length > 1 && (
                <div className="mt-5 flex items-center justify-center gap-3">

                    <button
                        type="button"
                        aria-label="이전 배너"
                        onClick={() =>
                            setIndex((prev) =>
                                (prev - 1 + flavors.length) % flavors.length
                            )
                        }
                        className="cursor-pointer rounded-full border px-3 py-1"
                    >
                        ‹
                    </button>

                    {/* 현재 배너 순서를 표시하는 동그라미 */}
                    {flavors.map((item, i) => (
                        <button
                            key={item.flavor_id}
                            type="button"
                            aria-label={`${i + 1}번 배너`}
                            aria-current={index === i}
                            onClick={() => setIndex(i)}
                            className={`h-2.5 w-2.5 cursor-pointer rounded-full ${index === i ? "bg-primary" : "bg-gray-300"
                                }`}
                        />
                    ))}

                    <button
                        type="button"
                        aria-label="다음 배너"
                        onClick={() =>
                            setIndex((prev) => (prev + 1) % flavors.length)
                        }
                        className="cursor-pointer rounded-full border px-3 py-1"
                    >
                        ›
                    </button>

                    <button
                        type="button"
                        onClick={() => setPaused((prev) => !prev)}
                        className="cursor-pointer text-xs text-gray-500"
                    >
                        {paused ? "재생" : "일시정지"}
                    </button>
                </div>
            )}
        </section>
    );
}