# 🗄️ OPICK DB 안내

팀원 참고용이에요. DB는 Supabase PostgreSQL이고, 코드에서는 `import { pool } from "@/lib/db"`로 서버에서만 읽어요.
**DB 데이터를 바꾸기 전엔 박채연(DB 담당)에게 먼저 말해 주세요.**

- 테이블 설명 · ERD: 노션 「ERD」 페이지
- 테이블 만드는 SQL 전체: 노션 「Supabase 세팅 SQL (초안)」 페이지
- 12/21에 실행한 시드 기록: [`seed/seed_1221.sql`](seed/seed_1221.sql) (참고용, 다시 실행하지 않아도 돼요)

## 📦 지금 들어간 데이터 (12/22 기준)

| 무엇          | 테이블 · 칸                                      | 값                                                                     |
| ------------- | ------------------------------------------------ | ---------------------------------------------------------------------- |
| 맛            | `flavors`                                        | 37종 (성분은 전부 115g = 싱글레귤러 1개 기준)                          |
| 사이즈 · 용기 | `sizes` · `containers`                           | 9개 · 4개 (와플콘 · 콜라보 컵 +500원)                                  |
| 원물 · 알러지 | `flavor_ingredients` · `flavor_allergens`        | 100줄 · 81줄                                                           |
| 카테고리      | `flavors.category`                               | 6개 (chocolate · fruit · nut · dessert · mint_tea · milk)              |
| 색            | `colors` · `flavor_colors`                       | 9색 · 연결 61줄 (맛마다 대표 색 `is_main` 1개)                         |
| 무게감        | `flavors.weight`                                 | light 6 · medium 20 · heavy 11                                         |
| 출시 순서     | `flavors.release_order`                          | 1(가장 오래됨) ~ 37(가장 최신), 출처 없는 맛은 추정                    |
| 출시일        | `flavors.released_on`                            | 출처가 있는 19종만, 나머지는 NULL                                      |
| 배지 기준     | `badge_rules`                                    | 저당 = 당류 17g 이하 · 고단백 = 단백질 6g 이상                         |
| 취향 태그     | `tags`                                           | 달콤 · 상큼 · 고소 · 진한 · 시원 · 쌉싸름                              |
| 맛별 태그     | `flavor_tags`                                    | 67줄 (임시 초안, 진유석 확인 예정)                                     |
| 토핑          | `toppings`                                       | 5종 (그래놀라 · 코코넛젤리 · 과자 500원, 냉동과일 700원, 케이크 800원) |
| 추천 메뉴     | `recommended_menus` · `recommended_menu_flavors` | 3개 · 맛 9줄 (맛 3개 조합 + 사이즈 · 용기)                             |
| 이달의 맛     | `flavors.is_monthly`                             | 12월 길리안 헤이즐넛 프랄린 (product_seq 1227)                         |

### ⏳ 값이 바뀔 수 있는 것

- `toppings` 성분은 임시값이에요. 식약처 값으로 바꿀 예정이에요. (#67)
- `flavor_tags` 맛별 태그는 초안이에요. 진유석이 확인한 뒤 바뀔 수 있어요.
- `recommended_menus` 이름과 맛 조합은 임시예요. 다시 넣으면 추천 메뉴 번호가 바뀌니, 코드에 번호를 적지 말고 표에서 읽어 주세요.

## 📏 알아 둘 기준

- **무게감**: 가벼움 = 샤베트 또는 포화지방 4g 미만 / 꾸덕 = 포화지방 9g 이상, 또는 8g 이상이면서 290kcal 이상 / 나머지 중간.
  홈페이지가 총지방은 공개하지 않고 포화지방만 공개해서 포화지방으로 나눴어요.
- **배지**: `compare`가 `max`면 「이 값 이하」, `min`이면 「이 값 이상」일 때 배지를 붙여요. 기준값이 바뀔 수 있으니 숫자를 코드에 박지 말고 `badge_rules`에서 읽어 주세요.
- **`flavor_id`**: 배라 공식 홈페이지 상품 번호(`product_seq`)와 같은 값이에요. 관리자가 새로 등록하는 맛은 10001부터예요.
- **최신순 정렬**: `ORDER BY release_order DESC`를 써요. 새로 등록한 맛은 값이 비어 있을 수 있으니 뒤로 보내려면 `NULLS LAST`를 붙여요. `flavor_id`와 `product_seq`는 출시 순서가 아니에요.
- **출시일 표시**: 화면에 날짜를 보여 줄 땐 `released_on`이 있을 때만 보여 줘요.
- **`flavors.created_at`**: DB에 넣은 시각이에요. 37종은 12/18에 한꺼번에 넣어서 출시 순서를 알려 주지 않아요.
- **장바구니**: DB 테이블이 없고 브라우저 저장소(localStorage, 키 `cart_회원번호`)에 저장해요.

## 🔍 자주 쓰는 확인 쿼리 (Supabase SQL Editor · 읽기만 해요)

```sql
-- 시드가 잘 들어갔는지 개수로 확인
SELECT 'weight '||weight AS 항목, COUNT(*) AS 개수 FROM flavors GROUP BY weight
UNION ALL SELECT 'badge_rules', COUNT(*) FROM badge_rules
UNION ALL SELECT 'tags', COUNT(*) FROM tags
UNION ALL SELECT 'flavor_tags', COUNT(*) FROM flavor_tags
UNION ALL SELECT 'toppings', COUNT(*) FROM toppings
UNION ALL SELECT 'recommended_menus', COUNT(*) FROM recommended_menus
UNION ALL SELECT 'recommended_menu_flavors', COUNT(*) FROM recommended_menu_flavors
UNION ALL SELECT 'release_order', COUNT(release_order) FROM flavors
UNION ALL SELECT 'released_on', COUNT(released_on) FROM flavors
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

DB 주소 · 비밀번호 · 인증서 · 관리자 계정 SQL은 깃에서 제외된 `.env.local` · `certs/` · `db/private/`에만 두고 절대 커밋하지 않아요.
커밋 전 `git status` 확인, `git add 파일이름`으로 하나씩 올리기.
