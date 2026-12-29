# 🗄️ OPICK DB 안내

2026년 12월 29일 기준이에요. DB는 Supabase PostgreSQL이고, 코드에서는 `import { pool } from "@/lib/db"`로 서버에서만 읽어요.
**DB 데이터를 바꾸기 전엔 박채연(DB 담당)에게 먼저 말해 주세요.**

## 🧩 테이블 19개

<img src="../docs/images/erd.png" alt="OPICK 테이블 19개의 관계" width="820" />

| 묶음                 | 테이블                                                                  | 무엇을 담나요                             |
| -------------------- | ----------------------------------------------------------------------- | ----------------------------------------- |
| 회원                 | `members` · `member_allergens`                                          | 회원 정보, 하루 당류 목표, 내 알레르기    |
| 맛                   | `flavors` · `flavor_ingredients` · `flavor_allergens`                   | 115g 기준 성분, 판매 상태, 원물, 알레르기 |
| 색 · 태그            | `colors` · `flavor_colors` · `tags` · `flavor_tags`                     | 오늘의 색깔과 취향 태그, 맛과 잇는 표     |
| 사이즈 · 용기 · 토핑 | `sizes` · `containers` · `toppings`                                     | 가격, 중량, 고를 맛 개수, 추가금          |
| 배지                 | `badge_rules`                                                           | 저당 · 고단백 기준값                      |
| 추천 메뉴            | `recommended_menus` · `recommended_menu_flavors`                        | 맛 3개 조합과 사이즈 · 용기               |
| 주문                 | `orders` · `order_items` · `order_item_flavors` · `order_item_toppings` | 주문한 때의 이름과 가격, 합계             |

장바구니는 테이블이 없고 브라우저 저장소(localStorage, 키 `cart_회원번호`)에 저장해요.

## 📦 들어 있는 데이터

| 무엇            | 테이블 · 칸                                      | 값                                                                     |
| --------------- | ------------------------------------------------ | ---------------------------------------------------------------------- |
| 맛              | `flavors`                                        | 37종 (성분은 전부 115g = 싱글레귤러 1개 기준)                          |
| 사이즈 · 용기   | `sizes` · `containers`                           | 9개 · 4개 (와플콘 · 콜라보 컵 +500원)                                  |
| 원물 · 알레르기 | `flavor_ingredients` · `flavor_allergens`        | 100줄 · 81줄                                                           |
| 카테고리        | `flavors.category`                               | 6개 (chocolate · fruit · nut · dessert · mint_tea · milk)              |
| 색              | `colors` · `flavor_colors`                       | 9색 · 연결 61줄 (맛마다 대표 색 `is_main` 1개)                         |
| 무게감          | `flavors.weight`                                 | light 6 · medium 20 · heavy 11                                         |
| 출시 순서       | `flavors.release_order`                          | 1(가장 오래됨) ~ 37(가장 최신), 출처 없는 맛은 추정                    |
| 출시일          | `flavors.released_on`                            | 출처가 있는 19종만, 나머지는 NULL                                      |
| 배지 기준       | `badge_rules`                                    | 저당 = 당류 17g 이하 · 고단백 = 단백질 6g 이상                         |
| 취향 태그       | `tags` · `flavor_tags`                           | 달콤 · 상큼 · 고소 · 진한 · 시원 · 쌉싸름 · 연결 67줄                  |
| 토핑            | `toppings`                                       | 5종 (그래놀라 · 코코넛젤리 · 과자 500원, 냉동과일 700원, 케이크 800원) |
| 추천 메뉴       | `recommended_menus` · `recommended_menu_flavors` | 3개 (상큼한 맛 · 진한 맛 · 가벼운 맛), 메뉴마다 맛 3개                 |
| 이달의 맛       | `flavors.is_monthly`                             | 관리자가 맛 관리 화면에서 켜고 꺼요. 여러 개도 켤 수 있어요            |

처음 넣은 값 기준이에요. 가격, 품절, 이달의 맛은 관리자 화면에서 바꾸면 달라져요.

- 맛 원본: [`data/21_baskinrobbins_icecream.json`](../data/21_baskinrobbins_icecream.json) (배스킨라빈스 공식 홈페이지, 12/17 수집)
- 시드 기록: [`seed/seed_1221.sql`](seed/seed_1221.sql) (12/21에 실행한 기록이라 그 뒤에 바뀐 값은 들어 있지 않아요. 다시 실행하지 마세요.)

### 🍪 토핑 성분

12월 24일에 임시값을 식약처 값으로 바꿨어요 (#67). 출처는 [식품영양성분 데이터베이스](https://various.foodsafetykorea.go.kr/nutrient/)이고, 1회 분량은 팀이 정했어요.

| 토핑       | 1회 분량 | 참고 식품    | 칼로리 | 당류 | 단백질 | 포화지방 | 나트륨 |
| ---------- | -------- | ------------ | ------ | ---- | ------ | -------- | ------ |
| 그래놀라   | 15g      | 그래놀라 S   | 73kcal | 3.5g | 1.5g   | 1.5g     | 27mg   |
| 코코넛젤리 | 30g      | 나타드코코   | 20kcal | 4.2g | 0.0g   | 0.2g     | 5mg    |
| 냉동과일   | 30g      | 냉동블루베리 | 18kcal | 3.3g | 0.3g   | 0.0g     | 0mg    |
| 케이크     | 20g      | 카스텔라     | 67kcal | 6.8g | 2.0g   | 0.2g     | 13mg   |
| 과자       | 10g      | 초코칩쿠키   | 52kcal | 2.8g | 0.7g   | 1.2g     | 32mg   |

## 🔄 바뀐 것

| 날짜  | 바뀐 것                                                                      | 이유                                       |
| ----- | ---------------------------------------------------------------------------- | ------------------------------------------ |
| 12/18 | 색 테이블 2개, 토핑 · 추천 메뉴 테이블, `flavors.is_monthly` 추가            | 맛 하나에 색이 여러 개, 회의에서 기능 추가 |
| 12/21 | `flavors.release_order` · `released_on` 추가, `flavor_id`를 상품 번호로 통일 | 최신순 정렬, 같은 맛의 번호가 서로 달라서  |
| 12/22 | `sizes` · `containers`에 `image_url` 추가                                    | 사이즈와 용기 사진 자리                    |
| 12/24 | `toppings` 성분을 식약처 값으로 교체                                         | 임시값 정리                                |
| 12/28 | `members.withdrawn_at` 추가                                                  | 본인 탈퇴와 관리자 비활성화 구분           |

## 📏 알아 둘 기준

- **성분 계산**: 맛 1개 무게 = 사이즈 중량 ÷ 맛 개수. 115g 값에 `맛 1개 무게 ÷ 115`를 곱해서 더해요. 용기 성분은 넣지 않아요.
- **무게감**: 가벼움 = 샤베트 또는 포화지방 4g 미만 / 무거움 = 포화지방 9g 이상, 또는 8g 이상이면서 290kcal 이상 / 나머지 중간.
  홈페이지가 총지방은 공개하지 않고 포화지방만 공개해서 포화지방으로 나눴어요.
- **배지**: `compare`가 `max`면 「이 값 이하」, `min`이면 「이 값 이상」일 때 배지를 붙여요. 숫자를 코드에 박지 말고 `badge_rules`에서 읽어 주세요.
- **`flavor_id`**: 배라 공식 홈페이지 상품 번호(`product_seq`)와 같은 값이에요. 관리자가 새로 등록하는 맛은 10001부터예요.
- **최신순 정렬**: `ORDER BY release_order DESC NULLS LAST`를 써요. `flavor_id`와 `created_at`은 출시 순서가 아니에요.
- **출시일 표시**: 화면에 날짜를 보여 줄 땐 `released_on`이 있을 때만 보여 줘요.
- **판매 상태**: `on_sale`(판매중) · `sold_out`(품절) · `hidden`(숨김). 관리자가 직접 바꿔요.
- **주문 상태**: `paid`(주문완료) → `preparing`(준비중) → `ready`(픽업가능) → `done`(수령완료), 또는 `canceled`(취소).
- **주문 기록**: 이름과 가격을 주문할 때 값으로 복사해서, 나중에 메뉴가 바뀌어도 예전 주문은 그대로예요.
- **탈퇴와 비활성화**: 둘 다 회원을 지우지 않고 `is_active`를 끄고, 본인이 탈퇴한 경우에만 `withdrawn_at`에 시각이 남아요.
- **날짜**: DB 시각은 세계 표준시라서 화면과 집계에서는 9시간을 더해 한국 시각으로 계산해요.

<details>
<summary><b>🔍 자주 쓰는 확인 쿼리 (읽기만 해요)</b></summary>
<br />

Supabase SQL Editor에 붙여 넣어 확인해요.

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

</details>

## 🔒 레포에 올리면 안 되는 것

DB 주소 · 비밀번호 · 인증서 · 관리자 계정 SQL은 깃에서 제외된 `.env.local` · `certs/` · `db/private/`에만 두고 절대 커밋하지 않아요.
커밋 전 `git status` 확인, `git add 파일이름`으로 하나씩 올리기.
