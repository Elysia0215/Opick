-- 📄 db/seed/seed_1221.sql : 12/21에 실행한 시드 모음 (#45 · #66 · #67)
-- ✅ 전부 Supabase 실행 완료. 이 파일은 참고용 기록이라 다시 실행하지 않아도 돼요
-- ⚠️ 다시 실행하면 맛별 태그 · 추천 메뉴는 지우고 다시 넣고, 토핑 · 배지 · 이달의 맛은 이 파일 값으로 덮어써요
--    관리자 페이지에서 고친 값이 사라질 수 있으니 실행 전에 박채연에게 먼저 말하기
-- 원본: 노션 「Supabase 세팅 SQL (초안)」 ⑤-3 · ⑦ ~ ⑪
 
BEGIN;   -- 여기부터 COMMIT까지 한 묶음 (중간에 에러가 나면 전부 취소)
 
-- ① 무게감 : 가벼움 = 샤베트 또는 포화지방 4g 미만 / 꾸덕 = 9g 이상, 또는 8g 이상 + 290kcal 이상 / 나머지 중간
--    weight = 무게감 (light 가벼움 6 · medium 중간 20 · heavy 꾸덕 11)
--    saturated_fat_g = 포화지방(g), calories = 칼로리(kcal) → 둘 다 115g 기준
UPDATE flavors SET weight = CASE
  WHEN flavor_name LIKE '%샤베트%' OR saturated_fat_g < 4 THEN 'light'
  WHEN saturated_fat_g >= 9 OR (saturated_fat_g >= 8 AND calories >= 290) THEN 'heavy'
  ELSE 'medium'
END;
 
-- ② 배지 기준 : 저당 = 당류 17g 이하 / 고단백 = 단백질 6g 이상 (맛 1개 115g 기준)
--    target = 어떤 성분을 볼지, compare = max 이 값 이하 / min 이 값 이상, threshold = 기준값
INSERT INTO badge_rules (badge_rule_name, target, compare, threshold) VALUES
  ('저당',   'sugar_g',   'max', 17),
  ('고단백', 'protein_g', 'min', 6)
ON CONFLICT (badge_rule_name) DO UPDATE
  SET target = EXCLUDED.target, compare = EXCLUDED.compare, threshold = EXCLUDED.threshold;
 
-- ③ 취향 태그 6개
INSERT INTO tags (tag_name) VALUES ('달콤'), ('상큼'), ('고소'), ('진한'), ('시원'), ('쌉싸름')
ON CONFLICT (tag_name) DO NOTHING;
 
-- ④ 이달의 맛 : 12월 = 길리안 헤이즐넛 프랄린 (1227) · 11월은 도우와줘요 호빵맨 (1192)
UPDATE flavors SET is_monthly = COALESCE(product_seq = 1227, false);   -- 상품 번호가 없는 새 맛은 false
 
-- ⑤ 출시 순서 · 출시일
--    release_order = 출시 순서 (1 = 가장 오래됨, 37 = 가장 최신) → 최신순은 ORDER BY release_order DESC
--                    출처 없는 맛은 순서를 맞추려고 추정한 값
--    released_on   = 출처가 있는 실제 출시일만 (없으면 NULL). 화면에 날짜를 보여 줄 땐 이 칸만 쓰기
ALTER TABLE flavors ADD COLUMN IF NOT EXISTS release_order INTEGER UNIQUE;
ALTER TABLE flavors ADD COLUMN IF NOT EXISTS released_on DATE;
 
UPDATE flavors f SET release_order = v.ord, released_on = v.d
FROM (VALUES
  (7, 1, NULL::date),   -- 바닐라
  (27, 2, NULL::date),   -- 초콜릿
  (6, 3, NULL::date),   -- 민트 초콜릿 칩
  (24, 4, NULL::date),   -- 체리쥬빌레
  (12, 5, NULL::date),   -- 베리베리 스트로베리
  (16, 6, NULL::date),   -- 아몬드 봉봉
  (23, 7, NULL::date),   -- 자모카 아몬드 훠지
  (1070, 8, NULL::date),   -- 레인보우 샤베트
  (1179, 9, DATE '1986-01-01'),   -- 프랄린 앤 크림
  (1, 10, NULL::date),   -- 31요거트
  (1060, 11, NULL::date),   -- 그린티
  (8, 12, NULL::date),   -- 바람과 함께 사라지다
  (19, 13, NULL::date),   -- 오레오 쿠키 앤 크림
  (15, 14, NULL::date),   -- 슈팅스타
  (1178, 15, DATE '2004-01-01'),   -- 아이엠, 샘
  (17, 16, DATE '2004-09-01'),   -- 엄마는 외계인
  (3, 17, DATE '2007-01-01'),   -- 뉴욕 치즈케이크
  (996, 18, DATE '2008-05-01'),   -- 애플민트
  (1125, 19, DATE '2008-06-01'),   -- 망고 탱고
  (966, 20, NULL::date),   -- 블루베리 요거트
  (1156, 21, NULL::date),   -- 골드 메달 리본
  (1228, 22, NULL::date),   -- 피스타치오 아몬드
  (469, 23, DATE '2022-02-17'),   -- 소금 우유 아이스크림
  (691, 24, DATE '2022-12-26'),   -- 윈터 민트 초콜릿 칩
  (1189, 25, DATE '2023-01-19'),   -- 루나 치즈 케이크
  (1149, 26, DATE '2024-03-18'),   -- 팥있는 말차당
  (777, 27, DATE '2025-05-01'),   -- (Lessly Edition) 엄마는 외계인
  (1229, 28, DATE '2026-03-01'),   -- 두바이에서 온 엄마는 외계인
  (944, 29, DATE '2026-03-23'),   -- (Lessly Edition) 바 베 바
  (1037, 30, DATE '2026-06-01'),   -- 우디의 후르츠 어드벤처
  (1180, 31, DATE '2026-10-19'),   -- 바나나 스플릿
  (1192, 32, DATE '2026-11-01'),   -- 도우와줘요 호빵맨
  (1196, 33, DATE '2026-11-05'),   -- 레몬베리 코튼캔디
  (1197, 34, NULL::date),   -- 잘 될거예엿
  (1199, 35, DATE '2026-11-20'),   -- 초코볼 시리얼 크런틴
  (1227, 36, DATE '2026-12-01'),   -- 길리안 헤이즐넛 프랄린
  (1239, 37, NULL::date)   -- 길리안 헤이즐넛 솔티드 카라멜
) AS v(seq, ord, d)
WHERE f.product_seq = v.seq;
 
-- ⑥ 맛별 취향 태그 67줄 (임시 초안 · 진유석 확인 예정)
DELETE FROM flavor_tags;   -- 먼저 비우고 다시 넣기
 
INSERT INTO flavor_tags (flavor_id, tag_id)
SELECT f.flavor_id, t.tag_id FROM (VALUES
  (1,'상큼'),(1,'시원'),                    -- 31요거트
  (3,'달콤'),(3,'진한'),                    -- 뉴욕 치즈케이크
  (6,'시원'),(6,'달콤'),                    -- 민트 초콜릿 칩
  (7,'달콤'),                               -- 바닐라
  (8,'상큼'),(8,'달콤'),                    -- 바람과 함께 사라지다
  (12,'상큼'),(12,'달콤'),                  -- 베리베리 스트로베리
  (15,'달콤'),(15,'상큼'),                  -- 슈팅스타
  (16,'고소'),(16,'달콤'),                  -- 아몬드 봉봉
  (17,'달콤'),(17,'진한'),                  -- 엄마는 외계인
  (19,'달콤'),(19,'진한'),                  -- 오레오 쿠키 앤 크림
  (23,'쌉싸름'),(23,'고소'),                -- 자모카 아몬드 훠지
  (24,'상큼'),                              -- 체리쥬빌레
  (27,'진한'),(27,'달콤'),                  -- 초콜릿
  (469,'달콤'),(469,'고소'),                -- 소금 우유 아이스크림
  (691,'시원'),(691,'달콤'),                -- 윈터 민트 초콜릿 칩
  (777,'달콤'),                             -- (Lessly Edition) 엄마는 외계인
  (944,'달콤'),(944,'상큼'),                -- (Lessly Edition) 바 베 바
  (966,'상큼'),                             -- 블루베리 요거트
  (996,'시원'),(996,'상큼'),                -- 애플민트
  (1037,'상큼'),(1037,'시원'),              -- 우디의 후르츠 어드벤처
  (1060,'쌉싸름'),                          -- 그린티
  (1070,'상큼'),(1070,'시원'),              -- 레인보우 샤베트
  (1125,'상큼'),(1125,'달콤'),              -- 망고 탱고
  (1149,'쌉싸름'),(1149,'달콤'),            -- 팥있는 말차당
  (1156,'달콤'),                            -- 골드 메달 리본
  (1178,'진한'),(1178,'고소'),              -- 아이엠, 샘
  (1179,'고소'),(1179,'달콤'),              -- 프랄린 앤 크림
  (1180,'달콤'),(1180,'고소'),              -- 바나나 스플릿
  (1189,'진한'),(1189,'달콤'),              -- 루나 치즈 케이크
  (1192,'달콤'),(1192,'진한'),              -- 도우와줘요 호빵맨
  (1196,'상큼'),(1196,'달콤'),              -- 레몬베리 코튼캔디
  (1197,'고소'),(1197,'달콤'),              -- 잘 될거예엿
  (1199,'고소'),(1199,'달콤'),              -- 초코볼 시리얼 크런틴
  (1227,'고소'),(1227,'진한'),              -- 길리안 헤이즐넛 프랄린
  (1228,'고소'),                            -- 피스타치오 아몬드
  (1229,'고소'),(1229,'진한'),              -- 두바이에서 온 엄마는 외계인
  (1239,'진한'),(1239,'고소')               -- 길리안 헤이즐넛 솔티드 카라멜
) AS v(seq, tag)
JOIN flavors f ON f.product_seq = v.seq
JOIN tags    t ON t.tag_name    = v.tag;
 
-- ⑦ 토핑 5종 : 가격은 확정, 성분은 임시값 (#67에서 식약처 값으로 교체 예정)
INSERT INTO toppings (topping_name, price, calories, sugar_g, protein_g, saturated_fat_g, sodium_mg, sort_order) VALUES
  ('그래놀라',   500, 120,  6, 3, 1.0, 40, 1),
  ('코코넛젤리', 500,  50, 11, 0, 0.0, 10, 2),
  ('냉동과일',   700,  35,  7, 0, 0.0,  0, 3),
  ('케이크',     800, 150, 12, 2, 4.0, 80, 4),
  ('과자',       500, 100,  7, 1, 2.5, 70, 5)
ON CONFLICT (topping_name) DO UPDATE
  SET price = EXCLUDED.price, calories = EXCLUDED.calories, sugar_g = EXCLUDED.sugar_g,
      protein_g = EXCLUDED.protein_g, saturated_fat_g = EXCLUDED.saturated_fat_g,
      sodium_mg = EXCLUDED.sodium_mg, sort_order = EXCLUDED.sort_order;
 
-- ⑧ 추천 메뉴 3개 = 맛 3개 조합 + 사이즈 · 용기 (이름 · 맛은 임시)
--    핸드팩(파인트)은 용기가 없어서 container_id = NULL
DELETE FROM recommended_menus;   -- 임시 추천 메뉴만 지움 (맛 연결 줄은 CASCADE로 같이 지워짐)
 
INSERT INTO recommended_menus (recommended_menu_name, description, size_id, container_id, sort_order)
SELECT v.name, v.descr, s.size_id, c.container_id, v.ord
FROM (VALUES
  ('상큼한 맛 추천', '새콤달콤 과일맛 3가지를 한 번에',          '파인트',        NULL, 1),
  ('진한 맛 추천',   '초콜릿 · 견과를 진하게 즐기고 싶을 때',    '파인트',        NULL, 2),
  ('가벼운 맛 추천', '당류 · 칼로리를 줄이고 싶을 때 (저당 위주)', '트리플 주니어', '컵', 3)
) AS v(name, descr, size_name, container_name, ord)
JOIN sizes s ON s.size_name = v.size_name
LEFT JOIN containers c ON c.container_name = v.container_name;
 
INSERT INTO recommended_menu_flavors (recommended_menu_id, flavor_id)
SELECT r.recommended_menu_id, f.flavor_id
FROM (VALUES
  ('상큼한 맛 추천', 1196),  -- 레몬베리 코튼캔디
  ('상큼한 맛 추천', 1125),  -- 망고 탱고
  ('상큼한 맛 추천', 24),    -- 체리쥬빌레
  ('진한 맛 추천',   17),    -- 엄마는 외계인
  ('진한 맛 추천',   16),    -- 아몬드 봉봉
  ('진한 맛 추천',   27),    -- 초콜릿
  ('가벼운 맛 추천', 944),   -- (Lessly Edition) 바 베 바
  ('가벼운 맛 추천', 777),   -- (Lessly Edition) 엄마는 외계인
  ('가벼운 맛 추천', 1070)   -- 레인보우 샤베트
) AS v(menu, seq)
JOIN recommended_menus r ON r.recommended_menu_name = v.menu
JOIN flavors f ON f.product_seq = v.seq;
 
ALTER TABLE recommended_menus ALTER COLUMN size_id SET NOT NULL;   -- 사이즈는 필수
 
-- ⑨ 맛 번호(flavor_id) = 배라 상품 번호(product_seq)로 통일
--    ON UPDATE CASCADE = 맛 번호가 바뀌면 연결된 표 6개도 같이 바뀜
ALTER TABLE flavor_ingredients DROP CONSTRAINT flavor_ingredients_flavor_id_fkey,
  ADD FOREIGN KEY (flavor_id) REFERENCES flavors(flavor_id) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE flavor_allergens DROP CONSTRAINT flavor_allergens_flavor_id_fkey,
  ADD FOREIGN KEY (flavor_id) REFERENCES flavors(flavor_id) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE flavor_tags DROP CONSTRAINT flavor_tags_flavor_id_fkey,
  ADD FOREIGN KEY (flavor_id) REFERENCES flavors(flavor_id) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE flavor_colors DROP CONSTRAINT flavor_colors_flavor_id_fkey,
  ADD FOREIGN KEY (flavor_id) REFERENCES flavors(flavor_id) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE recommended_menu_flavors DROP CONSTRAINT recommended_menu_flavors_flavor_id_fkey,
  ADD FOREIGN KEY (flavor_id) REFERENCES flavors(flavor_id) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE order_item_flavors DROP CONSTRAINT order_item_flavors_flavor_id_fkey,
  ADD FOREIGN KEY (flavor_id) REFERENCES flavors(flavor_id) ON UPDATE CASCADE ON DELETE SET NULL;
 
-- 이미 바뀐 맛 · 관리자가 새로 등록한 맛(상품 번호 없음)은 건너뜀
UPDATE flavors SET flavor_id = flavor_id + 100000 WHERE product_seq IS NOT NULL AND flavor_id <> product_seq;   -- 번호가 겹치지 않게 잠깐 피하기
UPDATE flavors SET flavor_id = product_seq        WHERE product_seq IS NOT NULL AND flavor_id <> product_seq;
SELECT setval('flavors_flavor_id_seq', GREATEST(10000, (SELECT MAX(flavor_id) FROM flavors)));   -- 새로 등록하는 맛은 10001부터
 
COMMIT;
 
-- 🔍 확인 (읽기만 해요)
-- light 6 · medium 20 · heavy 11 / 배지 2 / 태그 6 / 맛별 태그 67 / 토핑 5 / 추천 메뉴 3 (맛 9줄) / 출시 순서 37 · 출시일 19 / 이달의 맛 1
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
 