// 모든 페이지 하단에 표시되는 공통 푸터
export default function Footer() {
  return (
    <footer className="bg-surface mt-auto py-10 px-8">
      <div className="max-w-7xl mx-auto text-center">
        {/*브랜드 이름*/}
        <h2 className="text-2xl font-bold text-primary">OPICK</h2>

        {/*서비스소개*/}
        <p className="mt-3 text-sm text-gray-600">
          나만의 아이스크림을 만드는 즐거움
        </p>

        {/*이미지 및 정보 출처*/}
        <p className="mt-4 text-xs text-gray-500">
          맛 이미지 및 정보 출처: 배스킨라빈스 공식 홈페이지
        </p>
      </div>
    </footer>
  );
}
