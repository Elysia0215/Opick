const steps = ["사이즈·용기", "맛", "토핑"];

// 각 화면에서 지금 몇 번째 단계인지만 넘겨주면 지난 단계는 체크로 바뀐다
export default function OrderSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <>
      <h1 className="text-2xl font-bold sm:text-3xl">주문하기</h1>
      <ol aria-label="주문 단계" className="mt-7 flex max-w-xl items-center text-xs sm:text-base">
        {steps.map((label, index) => {
          const number = index + 1;
          const active = number === current;
          const completed = number < current;

          return (
            <li
              key={label}
              aria-current={active ? "step" : undefined}
              className="flex items-center whitespace-nowrap font-semibold not-last:flex-1"
            >
              <span
                aria-hidden="true"
                className={`mr-1.5 grid size-6 place-items-center rounded-full border-2 sm:mr-2.5 sm:size-8 ${
                  completed || active ? "border-primary bg-primary text-white" : "border-gray-300 text-zinc-600"
                } ${active ? "ring-4 ring-pink-50" : ""}`}
              >
                {completed ? "✓" : number}
              </span>
              {completed && <span className="sr-only">완료 </span>}
              <span className={number > current ? "text-zinc-500" : ""}>{label}</span>
              {/* 완료한 단계에서 다음 단계로 이어지는 선만 분홍색으로 바꾼다 */}
              {number < steps.length && (
                <span aria-hidden="true" className={`mx-2 h-0.5 flex-1 rounded-full sm:mx-4 ${completed ? "bg-primary" : "bg-gray-200"}`} />
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
