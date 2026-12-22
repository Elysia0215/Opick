{
  /* console.log('admin:'admin); */
}
// 📄 app/admin/page.tsx (먼저 화면 확인용)
import { requireAdmin } from "@/lib/admin";

export default async function AdminPage() {
  //페이지에서 한번더 권한 검사
  const admin = await requireAdmin(); //권한있으면 멤버 데이터 / 없으면 홈로그인 이동
  return (
    <>
      <h1 className="text-2xl font-bold">대시보드</h1>
      <p className="mt-4">{admin.member_name}님, 관리자 화면이에요.</p>
    </>
  );
}
