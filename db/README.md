# 🗄️ OPICK DB 안내

팀원 참고용이에요. DB는 Supabase PostgreSQL이고, 코드에서는 `import { pool } from "@/lib/db"`로 서버에서만 읽어요.
**DB 데이터를 바꾸기 전엔 박채연(DB 담당)에게 먼저 말해 주세요.**

- 테이블 설명 · ERD: 노션 「ERD」 페이지
- 테이블 만드는 SQL 전체: 노션 「Supabase 세팅 SQL (초안)」 페이지
- 실행한 시드 기록: 이 폴더의 `seeds/` (파일 이름 = 실행 날짜)

## 📦 지금 들어간 데이터 (12/21 기준)

| 무엇          | 테이블 · 칸                               | 값                                                        |
| ------------- | ----------------------------------------- | --------------------------------------------------------- |
| 맛            | `flavors`                                 | 37종 (성분은 전부 115g = 싱글레귤러 1개 기준)             |
| 사이즈 · 용기 | `sizes` · `containers`                    | 9개 · 4개 (와플콘 · 콜라보 컵 +500원)                     |
| 원물 · 알러지 | `flavor_ingredients` · `flavor_allergens` | 100줄 · 81줄                                              |
| 카테고리      | `flavors.category`                        | 6개 (chocolate · fruit · nut · dessert · mint_tea · milk) |
| 색            | `colors` · `flavor_colors`                | 9색 · 연결 61줄 (맛마다 대표 색 `is_main` 1개)            |
| 무게감        | `flavors.weight`                          | light 6 · medium 20 · heavy 11                            |
| 배지 기준     | `badge_rules`                             | 저당 = 당류 17g 이하 · 고단백 = 단백질 6g 이상            |
| 취향 태그     | `tags`                                    | 달콤 · 상큼 · 고소 · 진한 · 시원 · 쌉싸름                 |
| 이달의 맛     | `flavors.is_monthly`                      | 도우와줘요 호빵맨 (product_seq 1192)                      |

### ⏳ 아직 비어 있는 것 (그동안 임시 값으로 개발 OK)

- `flavor_tags` 맛별 태그 연결
- `toppings` 토핑 5종 (#67, 성분 출처 = 식약처)
- `recommended_menus` · `recommended_menu_flavors` 추천 메뉴 3개
- `flavors` 출시일 칸 (최신순 정렬용, 정리 중)

## 📏 알아 둘 기준

- **무게감**: 가벼움 = 샤베트 또는 포화지방 4g 미만 / 꾸덕 = 포화지방 9g 이상, 또는 8g 이상이면서 290kcal 이상 / 나머지 중간.
  홈페이지가 총지방은 공개하지 않고 포화지방만 공개해서 포화지방으로 나눴어요.
- **배지**: `compare`가 `max`면 「이 값 이하」, `min`이면 「이 값 이상」일 때 배지를 붙여요. 기준값이 바뀔 수 있으니 숫자를 코드에 박지 말고 `badge_rules`에서 읽어 주세요.
- **`product_seq`**: 배라 공식 홈페이지 상품 번호예요. 출시 순서가 아니라서 최신순 정렬에 쓰면 안 돼요.
- **`flavors.created_at`**: DB에 넣은 시각이에요. 37종은 12/18에 한꺼번에 넣어서 출시 순서를 알려 주지 않아요.
- **장바구니**: DB 테이블이 없고 브라우저 저장소(localStorage, 키 `cart_회원번호`)에 저장해요.

## 🔍 자주 쓰는 확인 쿼리 (Supabase SQL Editor · 읽기만 해요)

```sql
-- 시드가 잘 들어갔는지 개수로 확인
SELECT 'weight '||weight AS 항목, COUNT(*) FROM flavors GROUP BY weight
UNION ALL SELECT 'badge_rules', COUNT(*) FROM badge_rules
UNION ALL SELECT 'tags', COUNT(*) FROM tags
UNION ALL SELECT 'monthly '||flavor_name, 1 FROM flavors WHERE is_monthly;

-- 맛 하나에 무게감 · 대표 색 · 카테고리 같이 보기
SELECT f.product_seq, f.flavor_name, f.weight, f.category, c.color_name AS 대표색
FROM flavors f
LEFT JOIN flavor_colors fc ON fc.flavor_id = f.flavor_id AND fc.is_main
LEFT JOIN colors c ON c.color_id = fc.color_id
ORDER BY f.flavor_id;

-- 배지가 붙는 맛 보기
SELECT f.flavor_name, b.badge_rule_name
FROM flavors f JOIN badge_rules b ON b.is_active
WHERE (b.compare = 'max' AND
       CASE b.target WHEN 'sugar_g' THEN f.sugar_g WHEN 'protein_g' THEN f.protein_g END <= b.threshold)
   OR (b.compare = 'min' AND
       CASE b.target WHEN 'sugar_g' THEN f.sugar_g WHEN 'protein_g' THEN f.protein_g END >= b.threshold);
```

## 🔒 레포에 올리면 안 되는 것

DB 주소 · 비밀번호 · 인증서 · 관리자 계정 SQL은 `.env.local` · `certs/` · `secrets/`에만 두고 절대 커밋하지 않아요.
커밋 전 `git status` 확인, `git add 파일이름`으로 하나씩 올리기.
