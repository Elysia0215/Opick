// 현재 로그인한 회원 정보 가져오기
import { getCurrentUser } from "@/lib/auth";
// 로그인 하지 않은 사용자를 다른 페이지로 이동시키기
import { redirect } from "next/navigation";
// DB 연결
import { pool } from "@/lib/db";
// 마이페이지
export default async function Mypage() {
  // 현재 로그인한 회원 정보 조회하기
  const user = await getCurrentUser();

  // 로그인하지 않은 경우 로그인 페이지로 이동
  if (!user) {
    redirect("/login");
  }
  {
    /*마이페이지 전체 영역*/
  }
  return (
    <main className="max-w-7xl mx-auto px-6 py-12">
      {/*마이페이지 제목*/}
      <h1 className="text-3xl font-bold text-primary">마이페이지</h1>
      {/*로그인한 회원 이름 표시*/}
      <p className="mt-4 text-xl">{user.member_name}님, 반가워요!</p>
      {/*최근 주문과 회원정보를 좌우로 배치*/}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 my-8">
        {/*왼쪽 최근 주문 영역*/}
        <section className="md:col-span-3">
          <h2 className="text-xl font-bold mb-6">최근주문</h2>
        </section>
        {/*회원정보 카드*/}
        <section className="md:col-span-2 bg-surface rounded-2xl p-8">
          <h2 className="text-xl font-bold mb-6">내 정보</h2>

          {/*회원정보 목록*/}
          <div className="space-y-5">
            {/*이름*/}
            <div className="flex justify-between">
              <span className="font-semibold">이름</span>
              <span>{user.member_name}</span>
            </div>
            {/*이메일*/}
            <div className="flex justify-between">
              <span className="font-semibold">이메일</span>
              <span>{user.email}</span>
            </div>
            {/*전화번호*/}
            <div className="flex justify-between">
              <span className="font-semibold">전화번호</span>
              <span>{user.phone || "미등록"}</span>
            </div>
            <h2 className="font-semibold mb-3">내 알레르기</h2>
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
                      disabled={allergy === "우유"}
                    />
                    {allergy}
                  </label>
                ),
              )}
            </div>
            {/*하루 당류 목표*/}
            <div className="flex justify-between">
              <span className="font-semibold">하루 당류 목표</span>
              <span>{user.sugar_goal_g}g</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
