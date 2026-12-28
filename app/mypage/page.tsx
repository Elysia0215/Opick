// 현재 로그인한 회원 정보 가져오기
import { getCurrentUser } from "@/lib/auth";
// 로그인 하지 않은 사용자를 다른 페이지로 이동시키기
import { redirect } from "next/navigation";
// DB 연결
import { pool } from "@/lib/db";
import {
  saveAllergies,
  saveSugarGoal,
  updateProfile,
  withdrawMember,
} from "./action";
// 저장완료 팝업
import SaveForm from "./saveForm";
// 이전 주문을 장바구니에 다시 담는 버튼
import ReorderButton from "./RecorderButton";
// 주문 취소 버튼
import CancelOrderButton from "./CancelOrderButton";
// 비밀번호 변경 입력 폼
import ChangePasswordForm from "./ChangePasswordForm";

// DB 주문 상태를 사용자에게 보여줄 한글로 변환
const orderStatusLabels: Record<string, string> = {
  paid: "주문완료",
  preparing: "준비중",
  ready: "픽업가능",
  done: "수령완료",
  canceled: "취소",
};
// 마이페이지
export default async function Mypage({
  searchParams,
}: {
  searchParams: Promise<{
    withdraw?: string;
    period?: string;
    page?: string;
    sugarGoalError?: string;
  }>;
}) {
  // URL에서 탈퇴 결과, 조회 기간, 당류 입력 오류 가져오기
  const { withdraw, period, page, sugarGoalError } = await searchParams;

  // 조회기간 설정 (기본값: 최근 1개월)
  const selectedPeriod = period === "3" || period === "all" ? period : "1";
  // 현재 로그인한 회원 정보 조회하기
  const user = await getCurrentUser();

  // 로그인하지 않은 회원은 로그인 페이지로 이동
  // next에 원래 방문하려던 페이지 주소를 전달
  if (!user) {
    redirect("/login?next=/mypage");
  }
  const allergyResult = await pool.query(
    `SELECT allergen
    FROM member_allergens
    WHERE member_id = $1`,
    [user.member_id],
  );
  // DB 에서 조회환 알레르기 이름만 배열로 만들기
  const memberAllergies = allergyResult.rows.map((row) => row.allergen);
  // 조회 기간을 SQL에서 사용할 숫자로 변환
  const months = selectedPeriod === "all" ? null : Number(selectedPeriod);
  // 한 페이지에 주문 5개씩 표시
  const pageSize = 5;

  // 사용자가 요청한 페이지 번호 확인
  const requestedPage = Math.max(1, Number(page) || 1);

  // 해당 기간 전체 주문 수 조회
  const countResult = await pool.query(
    `SELECT COUNT(*) AS total
   FROM orders
   WHERE member_id = $1
     AND (
       $2::int IS NULL
       OR created_at >= NOW() - make_interval(months => $2::int)
     )`,
    [user.member_id, months],
  );

  // 전체 페이지 수 계산
  const totalPages = Math.max(
    1,
    Math.ceil(Number(countResult.rows[0].total) / pageSize),
  );

  // 실제 표시할 페이지
  const currentPage = Math.min(Math.floor(requestedPage), totalPages);

  // 앞 페이지에서 보여준 주문 개수
  const offset = (currentPage - 1) * pageSize;

  // 선택한 기간의 주문 내역 조회
  // 선택한 기간의 주문 내역 조회
  const orderResult = await pool.query(
    `SELECT order_id, order_no, order_status,
          total_price, total_sugar_g,
          total_calories, created_at, orderer_name, phone,
          (
            SELECT COUNT(*)
            FROM orders AS previous
            WHERE previous.member_id = orders.member_id
              AND previous.order_id <= orders.order_id
          ) AS member_order_no
   FROM orders
   WHERE member_id = $1
     AND (
       $2::int IS NULL
       OR created_at >= NOW() - make_interval(months => $2::int)
     )
   ORDER BY created_at DESC, order_id DESC
   LIMIT $3 OFFSET $4`,
    [user.member_id, months, pageSize, offset],
  );

  // 기간에 해당하는 주문 목록
  const orders = orderResult.rows;

  // 최근 주문 조회
  const recentResult = await pool.query(
    `SELECT order_id, order_no, order_status,
          total_price, total_sugar_g,
          total_calories, created_at,
          (
            SELECT COUNT(*)
            FROM orders AS previous
            WHERE previous.member_id = orders.member_id
              AND previous.order_id <= orders.order_id
          ) AS member_order_no
   FROM orders
   WHERE member_id = $1
   ORDER BY created_at DESC, order_id DESC
   LIMIT 1`,
    [user.member_id],
  );

  const recentOrder = recentResult.rows[0];
  // 로그인한 회원의 주문 상품 및 선택한 맛 조회
  const itemResult = await pool.query(
    `SELECT oi.order_item_id, oi.order_id,
          oi.size_name, oi.container_name,
          oi.unit_price, oi.quantity,
          ARRAY(
            SELECT f.flavor_name
            FROM order_item_flavors f
            WHERE f.order_item_id = oi.order_item_id
          ) AS flavor_names,
          ARRAY(
            SELECT t.topping_name
            FROM order_item_toppings t
            WHERE t.order_item_id = oi.order_item_id
          ) AS topping_names
   FROM order_items oi
   JOIN orders o ON o.order_id = oi.order_id
   WHERE o.member_id = $1
     AND oi.order_id = ANY($2::int[])
   ORDER BY oi.order_item_id`,
    [
      user.member_id,
      [
        ...orders.map((order) => order.order_id),
        ...(recentOrder ? [recentOrder.order_id] : []),
      ],
    ],
  );
  // 주문 상품 목록 저장
  const orderItems = itemResult.rows;

  // 최근 주문에 해당하는 상품만 선택
  const recentItems = orderItems.filter(
    (item) => item.order_id === recentOrder?.order_id,
  );
  {
    /*마이페이지 전체 영역*/
  }
  return (
    <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {" "}
      {/*마이페이지 제목*/}
      <h1 className="text-3xl font-bold text-primary">마이페이지</h1>
      {/*로그인한 회원 이름 표시*/}
      <p className="mt-4 text-xl">{user.member_name}님, 반가워요!</p>
      {/*최근 주문과 회원정보를 좌우로 배치*/}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 my-8">
        {/*왼쪽 최근 주문 영역*/}
        <section className="md:col-span-3">
          <h2 className="text-xl font-bold mb-6">최근주문</h2>
          {/* 최근 주문이 있을 때 주문 정보 표시 */}
          {recentOrder ? (
            <div className="border border-gray-200 bg-white rounded-2xl p-6 space-y-4">
              {/* 주문번호와 주문 날짜 */}
              <div className="flex justify-between text-sm">
                <span>
                  주문번호{" "}
                  {String(recentOrder.member_order_no).padStart(3, "0")}
                </span>

                <span>
                  {new Date(recentOrder.created_at).toLocaleDateString(
                    "ko-KR",
                    {
                      timeZone: "Asia/Seoul",
                    },
                  )}
                </span>
              </div>

              {/* 주문 진행 단계 표시 */}
              <div className="flex flex-wrap items-center gap-2">
                {["주문완료", "준비중", "픽업가능", "수령완료"].map(
                  (status, index) => (
                    <div key={status} className="flex items-center gap-2">
                      {/* 현재 주문 상태 강조 */}
                      <span
                        className={`rounded-full border px-3 py-2 text-sm ${orderStatusLabels[recentOrder.order_status] === status
                            ? "bg-primary text-white"
                            : "bg-white text-gray-500"
                          }`}
                      >
                        {status}
                      </span>

                      {/* 마지막 단계에는 화살표 표시하지 않음 */}
                      {index < 3 && <span>→</span>}
                    </div>
                  ),
                )}
              </div>

              {/* 실제 DB에 저장된 주문 상태 표시 */}
              <p className="text-sm">
                현재 상태:{" "}
                {orderStatusLabels[recentOrder.order_status] ??
                  recentOrder.order_status}
              </p>

              {/* 주문 상품 영양정보 합계 */}
              {/* 최근 주문에 포함된 상품 표시 */}
              {recentItems.map((item) => (
                <div
                  key={item.order_item_id}
                  className="border-b pb-3 space-y-1"
                >
                  {/* 사이즈, 용기, 수량 */}
                  <p className="font-semibold">
                    {item.size_name} · {item.container_name}
                    {" × "}
                    {item.quantity}
                  </p>

                  {/* 선택한 아이스크림 맛 */}
                  <p className="text-sm text-gray-500">
                    맛: {item.flavor_names.join(", ")}
                  </p>

                  {/* 선택한 토핑 */}
                  {item.topping_names.length > 0 && (
                    <p className="text-sm text-gray-500">
                      토핑: {item.topping_names.join(", ")}
                    </p>
                  )}

                  {/* 상품 금액 */}
                  <p className="text-right font-semibold">
                    {(item.unit_price * item.quantity).toLocaleString()}원
                  </p>
                </div>
              ))}
              <div className="flex justify-between text-sm">
                <span>당류 · 칼로리 합계</span>
                <span>
                  {recentOrder.total_sugar_g}g ·{recentOrder.total_calories}kcal
                </span>
              </div>

              {/* 결제 금액 */}
              <div className="border-t pt-4 flex justify-between font-bold">
                <span>결제 금액</span>
                <span>
                  {Number(recentOrder.total_price).toLocaleString()}원
                </span>
              </div>
            </div>
          ) : (
            // 주문 이력이 없는 회원에게 표시
            <div className="border border-gray-200 bg-white rounded-2xl p-10 text-center text-gray-500">
              아직 주문 내역이 없습니다.
            </div>
          )}
        </section>
        {/*회원정보 카드*/}
        <section className="md:col-span-2 bg-surface border border-gray-200 rounded-2xl p-5 sm:p-8">
          <h2 className="text-xl font-bold mb-6">내 정보</h2>
          {/* 이름 */}
          <div className="flex justify-between">
            <span className="font-semibold">이름</span>
            <span>{user.member_name}</span>
          </div>

          {/* 이메일 */}
          <div className="flex justify-between">
            <span className="font-semibold">이메일</span>
            <span>{user.email}</span>
          </div>

          {/* 전화번호 */}
          <div className="flex justify-between">
            <span className="font-semibold">전화번호</span>
            <span>{user.phone || "미등록"}</span>
          </div>
          {/*회원정보 목록*/}
          <div className="space-y-5">
            <h2 className="font-semibold mb-3">내 알레르기</h2>
            {/* 우유 알레르기 안내 */}
            <p className="text-xs text-orange-600 mb-3">
              현재 등록된 모든 아이스크림에 우유가 포함되어 있습니다.
            </p>
            {/*알레르기 저장 폼*/}
            <SaveForm saveAction={saveAllergies} message="저장되었습니다.">
              {/*알레르기 종류별 체크박스 생성*/}
              <div className="flex flex-wrap gap-2">
                {["우유", "대두", "계란", "밀", "쇠고기", "땅콩", "복숭아"].map(
                  (allergy) => (
                    <label
                      key={allergy}
                      className="flex items-center gap-2 border rounded-full px-3 py-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        name="allergies"
                        value={allergy}
                        defaultChecked={memberAllergies.includes(allergy)}
                        disabled={allergy === "우유"}
                      />
                      {allergy}
                    </label>
                  ),
                )}
              </div>
              {/*알레르기 저장 버튼*/}
              <button
                type="submit"
                className="mt-4 w-full rounded-xl bg-primary text-white py-3"
              >
                알레르기 저장
              </button>
            </SaveForm>
            {/*하루 당류 목표*/}
            {/*하루 당류 목표 수정 폼*/}
            <SaveForm
              saveAction={saveSugarGoal}
              message="당류 목표가 저장되었습니다."
              className="space-y-3"
            >
              <label className="font-semibold">하루 당류 목표</label>

              {/*기존 DB 값을 입력창에 표시*/}
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  name="sugarGoal"
                  defaultValue={user.sugar_goal_g ?? ""}
                  min={1}
                  max={999}
                  step={1}
                  required
                  className="w-full border rounded-xl p-3"
                />
                <span>g</span>
              </div>
              {/* 입력값이 허용 범위를 벗어나면 오류 메시지 표시 */}
              {sugarGoalError === "invalid" && (
                <p role="alert" className="text-red-500 text-sm">
                  1부터 999 사이의 정수를 입력해주세요.
                </p>
              )}
              {/*당류 목표 저장 버튼*/}
              <button
                type="submit"
                className="w-full bg-primary text-white rounded-xl py-3"
              >
                당류 목표 저장
              </button>
            </SaveForm>
            {/* 회원 정보 수정 영역 */}
            <details className="mt-4 pt-6">
              {/* 클릭하면 입력창 펼치기 */}
              <summary className="cursor-pointer border rounded-lg p-2 text-center">
                정보 수정
              </summary>

              {/* 회원 정보 수정 폼 시작 */}
              <SaveForm
                saveAction={updateProfile}
                message="수정되었습니다."
                className="space-y-3 mt-6"
              >
                {/* 이름 수정 */}
                <div>
                  <label
                    htmlFor="profile-name"
                    className="block text-xs text-gray-500 mb-1"
                  >
                    이름
                  </label>

                  <input
                    id="profile-name"
                    type="text"
                    name="name"
                    defaultValue={user.member_name}
                    maxLength={30}
                    required
                    className="w-full border rounded-lg p-2"
                  />
                </div>

                {/* 전화번호 수정 */}
                <div>
                  <label
                    htmlFor="profile-phone"
                    className="block text-xs text-gray-500 mb-1"
                  >
                    전화번호
                  </label>

                  <input
                    id="profile-phone"
                    type="tel"
                    name="phone"
                    defaultValue={user.phone ?? ""}
                    maxLength={20}
                    className="w-full border rounded-lg p-2"
                  />
                </div>

                {/* 수정된 정보 저장 */}
                <button
                  type="submit"
                  className="w-full bg-primary text-white rounded-lg py-2"
                >
                  정보 저장
                </button>
              </SaveForm>
            </details>
            {/* 비밀번호 변경 영역 */}
            <details className="mt-4">
              {/* 클릭하면 비밀번호 변경 입력창 펼치기 */}
              <summary className="cursor-pointer rounded-lg border p-2 text-center">
                비밀번호 변경
              </summary>

              {/* 비밀번호 변경 폼 표시 */}
              <ChangePasswordForm />
            </details>
          </div>
        </section>
      </div>
      {/* 회원 탈퇴 영역 */}
      {/* 전체 주문 내역 영역 */}
      <section className="mt-10 border border-gray-200 bg-white rounded-2xl p-4 sm:p-6">
        {/* 주문 내역 제목과 기간 선택 영역 */}
        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
          {" "}
          <h2 className="text-xl font-bold">주문 내역</h2>
          {/* 조회 기간 선택 폼 */}
          <form method="GET" className="flex gap-2">
            <select
              name="period"
              defaultValue={selectedPeriod}
              className="border rounded-lg p-2 text-sm"
            >
              <option value="1">최근 1개월</option>
              <option value="3">최근 3개월</option>
              <option value="all">전체 기간</option>
            </select>

            {/* 선택한 기간으로 조회 */}
            <button
              type="submit"
              className="bg-primary text-white rounded-lg px-4"
            >
              조회
            </button>
          </form>
        </div>
        {/* 작은 화면에서도 주문 목록을 가로로 스크롤 */}
        <div className="overflow-x-auto">
          <div className="min-w-160">
            {/* 주문 목록 제목 */}
            <div className="grid grid-cols-6 gap-2 border-b p-3 text-sm font-bold">
              <span>주문일</span>
              <span>주문번호</span>
              <span>메뉴</span>
              <span>금액</span>
              <span>상태</span>
              <span>상세</span>
            </div>

            {/* 주문이 없는 경우 */}
            {orders.length === 0 && (
              <p className="py-10 text-center text-gray-500">
                주문 내역이 없습니다.
              </p>
            )}

            {/* 주문 내역 목록 반복 */}
            {orders.map((order) => (
              <details key={order.order_id} className="border-b">
                {/* 주문 내역 요약 */}
                <summary className="grid grid-cols-6 gap-2 p-3 text-sm cursor-pointer">
                  <span>
                    {new Date(order.created_at).toLocaleDateString("ko-KR", {
                      timeZone: "Asia/Seoul",
                    })}
                  </span>

                  <span>{String(order.member_order_no).padStart(3, "0")}</span>
                  <span className="text-sm">
                    {orderItems
                      .filter((item) => item.order_id === order.order_id)
                      .map(
                        (item) =>
                          `${item.size_name} • 맛 ${item.flavor_names.length}개`,
                      )
                      .join(",")}
                    상품{" "}
                  </span>

                  <span>{Number(order.total_price).toLocaleString()}원</span>

                  <span>
                    {orderStatusLabels[order.order_status] ??
                      order.order_status}
                  </span>

                  <span className="text-primary underline">상세</span>
                </summary>

                {/* 클릭하면 펼쳐지는 주문 상세 영역 */}
                <div className="bg-surface rounded-xl p-5 space-y-3">
                  <p className="font-bold">
                    주문 상세 · 주문번호{" "}
                    {String(order.member_order_no).padStart(3, "0")}
                  </p>

                  {/* 해당 주문의 상품만 표시 */}
                  {orderItems
                    .filter((item) => item.order_id === order.order_id)
                    .map((item) => (
                      <div key={item.order_item_id}>
                        <p>
                          {item.size_name} · {item.container_name} ×{" "}
                          {item.quantity}
                        </p>
                        <p className="text-sm">
                          맛: {item.flavor_names.join(", ")}
                        </p>
                        <p className="text-sm">
                          토핑: {item.topping_names.join(", ") || "없음"}
                        </p>
                      </div>
                    ))}

                  <p className="text-sm">
                    당류 {order.total_sugar_g}g ·{order.total_calories}kcal
                  </p>
                  {/*주문자 정보*/}
                  <div className="flex flex-wrap justify-between gap-2 text-sm text-gray-500">
                    <span>주문자 • 연락처 • 픽업 매장</span>

                    <span>
                      {order.orderer_name} • {order.phone} • OPICK 매장
                    </span>
                  </div>

                  <p className="border-t pt-3 font-bold">
                    결제 금액: {Number(order.total_price).toLocaleString()}원
                  </p>
                  {/* 주문 관련 버튼 영역 */}
                  <div className="mt-5 flex justify-end">
                    <div className="w-full md:w-64 space-y-3">
                      {/* 같은 메뉴 다시 담기 */}
                      <ReorderButton orderId={order.order_id} />

                      {/* 주문완료 상태인 경우에만 취소 가능 */}
                      {order.order_status === "paid" && (
                        <CancelOrderButton orderId={order.order_id} />
                      )}
                    </div>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
      {/* 주문 내역 페이지 이동 */}
      <nav className="flex justify-center gap-2 mt-6">
        {/* 페이지 번호를 반복해서 생성 */}
        {Array.from({ length: totalPages }, (_, index) => {
          const pageNumber = index + 1;

          return (
            <a
              key={pageNumber}
              href={`/mypage?period=${selectedPeriod}&page=${pageNumber}`}
              className={`border rounded-lg px-4 py-2 ${currentPage === pageNumber
                  ? "bg-primary text-white"
                  : "bg-white"
                }`}
            >
              {pageNumber}
            </a>
          );
        })}
      </nav>
      {user.role !== "admin" && (
        <details className="mt-12 text-right" open={withdraw === "invalid"}>
          <summary className="cursor-pointer text-sm text-gray-500 underline">
            회원 탈퇴
          </summary>

          {/* 회원 탈퇴 확인 폼 */}
          <form
            action={withdrawMember}
            className="max-w-sm ml-auto mt-4 border border-gray-200 bg-white rounded-xl p-5"
          >
            <p className="font-bold">정말 탈퇴하시겠어요?</p>

            <p className="text-sm text-gray-500 my-3">
              탈퇴하면 해당 계정으로 로그인할 수 없습니다.
            </p>

            {/* 비밀번호 확인 입력창 */}
            <input
              type="password"
              name="password"
              placeholder="현재 비밀번호 입력"
              required
              className="w-full border rounded-lg p-3"
            />

            {/* 비밀번호가 틀렸을 때 오류 표시 */}
            {withdraw === "invalid" && (
              <p className="text-red-500 text-sm mt-2">
                회원 탈퇴에 실패했습니다. 비밀번호를 확인해주세요.
              </p>
            )}

            {/* 최종 탈퇴 버튼 */}
            <button
              type="submit"
              className="w-full bg-red-500 text-white rounded-lg py-3 mt-4"
            >
              탈퇴하기
            </button>
          </form>
        </details>
      )}
    </main>
  );
}
