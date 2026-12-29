import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { pool } from "@/lib/db";
import OrderDetails from "./OrderDetails";
import { orderListHref, parseOrderId, statusLabels } from "./order-status";

// DB에서 주문 한 건을 읽었을 때 들어 있는 값이다
type OrderRow = {
  order_id: number;
  order_no: string;
  orderer_name: string;
  order_time: string;
  total_price: number;
  order_status: string;
};

// 주소에 붙은 status는 Next가 searchParams로 넘겨 준다
type AdminOrdersPageProps = {
  searchParams: Promise<{
    status?: string | string[];
    order?: string;
    error?: string;
    date?: string;
    page?: string;
    q?: string;
  }>;
};

// 전체 탭은 상태를 따로 고르지 않으니까 빈 문자열을 쓴다
const statusTabs = [
  { value: "", label: "전체" },
  ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
];

const dateOptions = [
  { value: "", label: "전체 보기" },
  { value: "today", label: "오늘" },
  { value: "yesterday", label: "어제" },
  { value: "week", label: "1주일" },
  { value: "month", label: "1달" },
];

const pageSize = 10;
const visiblePageCount = 5;
const pageButton =
  "admin-btn admin-btn-small";

// 한국 날짜를 기준으로 오늘과 어제를 나누고 목록과 건수에 같은 조건을 쓴다
const orderFilter = `
  FROM public.orders AS o
  LEFT JOIN public.members AS m ON m.member_id = o.member_id
  CROSS JOIN (SELECT (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Seoul')::date AS today) AS dates
  WHERE ($1::text IS NULL OR o.order_status = $1)
    AND ($3::text IS NULL OR strpos(lower(o.order_no), lower($3)) > 0)
    AND o.created_at >= CASE $2::text
      WHEN 'today' THEN dates.today::timestamp AT TIME ZONE 'Asia/Seoul'
      WHEN 'yesterday' THEN (dates.today - 1)::timestamp AT TIME ZONE 'Asia/Seoul'
      WHEN 'week' THEN (dates.today - 6)::timestamp AT TIME ZONE 'Asia/Seoul'
      WHEN 'month' THEN (dates.today + INTERVAL '1 day' - INTERVAL '1 month') AT TIME ZONE 'Asia/Seoul'
      ELSE '-infinity'::timestamptz
    END
    AND o.created_at < CASE WHEN $2::text = 'yesterday'
      THEN dates.today::timestamp AT TIME ZONE 'Asia/Seoul'
      ELSE 'infinity'::timestamptz
    END
`;

const won = new Intl.NumberFormat("ko-KR");

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  // 주문 데이터를 읽기 전에 관리자 권한부터 확인한다
  await requireAdmin();

  // 주소에서 받은 상태가 탭 목록에 없으면 전체 주문을 보여 준다
  const { status, order, error, date, page, q } = await searchParams;
  const selectedStatus =
    typeof status === "string" && statusTabs.some((tab) => tab.value === status)
      ? status
      : "";

  const selectedDate =
    dateOptions.find((option) => option.value === date)?.value ?? "";
  // 주문번호 앞뒤에 공백이 붙어도 찾을 수 있게 먼저 공백을 지운다
  // 주문번호와 검색어를 둘 다 소문자로 바꿔서 번호 일부만 입력해도 찾을 수 있다
  const keyword = typeof q === "string" ? q.trim() : "";
  const filters = [selectedStatus || null, selectedDate, keyword || null];
  const requestedPage = parseOrderId(page) ?? 1;
  const {
    rows: [{ count }],
  } = await pool.query<{ count: string }>(
    `SELECT COUNT(*) AS count ${orderFilter}`,
    filters,
  );

  // 상태가 바뀌어 마지막 페이지가 없어지면 현재 볼 수 있는 마지막 페이지로 맞춘다
  const totalPages = Math.max(1, Math.ceil(Number(count) / pageSize));
  const currentPage = Math.min(requestedPage, totalPages);
  // 현재 페이지 주변 번호를 최대 다섯 개 보여 준다
  const firstVisiblePage = Math.max(
    1,
    Math.min(currentPage - 2, totalPages - visiblePageCount + 1),
  );
  const visiblePages = Array.from(
    { length: Math.min(totalPages, visiblePageCount) },
    (_, index) => firstVisiblePage + index,
  );
  const listQuery = {
    status: selectedStatus,
    date: selectedDate,
    page: currentPage,
    keyword,
  };

  const { rows: orders } = await pool.query<OrderRow>(
    `
      SELECT
        o.order_id,
        o.order_no,
        o.orderer_name,
        to_char(o.created_at + interval '9 hours', 'YYYY-MM-DD HH24:MI') AS order_time,
        o.total_price,
        o.order_status
      ${orderFilter}
      ORDER BY o.created_at DESC, o.order_id DESC
      LIMIT $4 OFFSET $5
    `,
    [...filters, pageSize, (currentPage - 1) * pageSize],
  );

  // 상세를 눌렀으면 주소에 있는 주문을 열고 처음이면 첫 주문을 보여 준다
  const selectedOrderId = parseOrderId(order) ?? orders[0]?.order_id;

  return (
    <section aria-labelledby="admin-orders-title">
      <h1 id="admin-orders-title" className="admin-title">
        주문 관리
      </h1>

      {/* 검색할 때는 고른 상태와 날짜만 같이 보내고 첫 페이지부터 다시 보여 준다 */}
      <form action="/admin/orders" method="get" role="search" className="mt-4 flex flex-wrap items-center gap-2">
        {selectedStatus && <input type="hidden" name="status" value={selectedStatus} />}
        {selectedDate && <input type="hidden" name="date" value={selectedDate} />}
        <input
          key={keyword}
          type="search"
          name="q"
          defaultValue={keyword}
          placeholder="주문번호 전체 또는 일부 입력"
          aria-label="주문번호 검색"
          className="admin-input max-w-xs"
        />
        <button type="submit" className="admin-btn admin-btn-main">
          검색
        </button>
        {keyword && (
          <Link
            href={orderListHref({ ...listQuery, keyword: "", page: 1 })}
            className="admin-btn"
          >
            검색 초기화
          </Link>
        )}
      </form>

      {/* 탭을 누르면 주소의 상태가 바뀌고 서버가 주문을 다시 읽는다 */}
      <nav aria-label="주문 상태 필터" className="mt-4 flex flex-wrap gap-2">
        {statusTabs.map(({ value, label }) => {
          const isSelected = selectedStatus === value;

          return (
            <Link
              key={value}
              href={orderListHref({ ...listQuery, status: value, page: 1 })}
              aria-current={isSelected ? "page" : undefined}
              className={`admin-btn admin-btn-small ${isSelected ? "admin-btn-main" : ""}`}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      {/* 날짜를 바꾸면 현재 상태 필터를 유지하고 첫 페이지부터 보여 준다 */}
      <details key={selectedDate} className="mt-3 w-fit">
        <summary className="admin-btn admin-btn-small">
          날짜 필터 ·{" "}
          {dateOptions.find((option) => option.value === selectedDate)?.label}
        </summary>
        <nav aria-label="주문 날짜 필터" className="mt-2 flex flex-wrap gap-2">
          {dateOptions.map(({ value, label }) => (
            <Link
              key={value}
              href={orderListHref({ ...listQuery, date: value, page: 1 })}
              aria-current={selectedDate === value ? "page" : undefined}
              className={`admin-btn admin-btn-small ${selectedDate === value ? "admin-btn-main" : ""}`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </details>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(19rem,24rem)]">
        {orders.length === 0 ? (
          <p className="admin-notice">
            {keyword || selectedStatus || selectedDate
              ? "선택한 조건에 맞는 주문이 없어요."
              : "등록된 주문이 없어요."}
          </p>
        ) : (
          <div className="min-w-0">
            <div className="admin-table-box px-0">
              <table className="admin-table">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col">
                      주문번호
                    </th>
                    <th scope="col">
                      주문자명
                    </th>
                    <th scope="col" className="text-right">
                      금액
                    </th>
                    <th scope="col">
                      주문 시각
                    </th>
                    <th scope="col">
                      상태
                    </th>
                    <th scope="col">
                      <span className="sr-only">상세</span>
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {/* 주문 하나를 표 한 줄로 보여 준다 */}
                  {orders.map((order) => (
                    <tr
                      key={order.order_id}
                      className={
                        selectedOrderId === order.order_id
                          ? "bg-secondary/10"
                          : undefined
                      }
                    >
                      <td>{order.order_no}</td>
                      <td>{order.orderer_name}</td>
                      <td className="whitespace-nowrap text-right">
                        {won.format(order.total_price)}원
                      </td>
                      <td className="whitespace-nowrap tabular-nums">
                        {order.order_time}
                      </td>
                      <td className="whitespace-nowrap">
                        <span className="admin-badge">
                          {statusLabels[order.order_status] ??
                            order.order_status}
                        </span>
                      </td>
                      <td>
                        {/* 검색어와 상태와 날짜와 페이지를 유지하면서 오른쪽에 열 주문만 바꾼다 */}
                        <Link
                          href={orderListHref(listQuery, order.order_id)}
                          aria-label={`${order.order_no} 상세`}
                          aria-current={
                            selectedOrderId === order.order_id
                              ? "true"
                              : undefined
                          }
                          scroll={false}
                          className="admin-btn admin-btn-small"
                        >
                          상세
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <nav
                aria-label="주문 목록 페이지"
                className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm"
              >
                {currentPage > 1 ? (
                  <Link
                    className={pageButton}
                    href={orderListHref({
                      ...listQuery,
                      page: currentPage - 1,
                    })}
                  >
                    [이전]
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className={pageButton}
                  >
                    [이전]
                  </button>
                )}
                {visiblePages.map((pageNumber) =>
                  pageNumber === currentPage ? (
                    <span
                      key={pageNumber}
                      aria-current="page"
                      aria-label={`${pageNumber}페이지`}
                      className={`${pageButton} admin-btn-main`}
                    >
                      {pageNumber}
                    </span>
                  ) : (
                    <Link
                      key={pageNumber}
                      href={orderListHref({ ...listQuery, page: pageNumber })}
                      aria-label={`${pageNumber}페이지`}
                      className={pageButton}
                    >
                      {pageNumber}
                    </Link>
                  ),
                )}
                {currentPage < totalPages ? (
                  <Link
                    className={pageButton}
                    href={orderListHref({
                      ...listQuery,
                      page: currentPage + 1,
                    })}
                  >
                    [다음]
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className={pageButton}
                  >
                    [다음]
                  </button>
                )}
              </nav>
            )}
          </div>
        )}
        {selectedOrderId !== undefined && (
          <aside className="admin-card min-w-0">
            <OrderDetails
              orderId={selectedOrderId}
              error={error}
              listQuery={listQuery}
            />
          </aside>
        )}
      </div>
    </section>
  );
}
