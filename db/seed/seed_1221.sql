-- 📄 OPICK 시드 #45 최종본 (12/21) · 레포 db/seed_1221.sql 용
-- ✅ 12/21 15:44 Supabase 실행 완료 (지금 DB 상태 = 이 파일)
-- 몇 번을 실행해도 결과가 같아요 (덮어쓰기 · 이미 있으면 건너뜀)
-- 아직 안 넣은 것: 맛별 태그 flavor_tags · 토핑 5종(#67, 식약처) · 추천 메뉴 3개

-- ① 무게감 (Q3-3: 대안 A·B 합친 안으로 최종)
--    꾸덕 = 포화지방 9g 이상, 또는 (8g 이상 + 290kcal 이상) / 가벼움 = 샤베트 · 4g 미만 / 나머지 중간
--    결과: light 6 · medium 20 · heavy 11
-- flavors         : 맛 37종 표
-- weight          : 무게감 칸 (light 가벼움 / medium 중간 / heavy 꾸덕)
-- saturated_fat_g : 포화지방(g), 115g 기준
-- calories        : 칼로리(kcal), 115g 기준
-- CASE ... END    : 위에서부터 조건을 보고 처음 맞는 값을 넣어요
UPDATE flavors SET weight = CASE
  WHEN flavor_name LIKE '%샤베트%' OR saturated_fat_g < 4 THEN 'light'
  WHEN saturated_fat_g >= 9 OR (saturated_fat_g >= 8 AND calories >= 290) THEN 'heavy'
  ELSE 'medium'
END;

-- ② 배지 기준 (Q3-4: 저당 17g 이하 = Lessly 2종 / 고단백 6g 이상 = 루나 치즈 케이크 · 애플민트)
-- badge_rules     : 배지 기준 표 (한 줄 = 배지 하나)
-- badge_rule_name : 배지 이름 (화면에 보이는 글자)
-- target          : 어떤 성분을 볼지 (sugar_g 당류 / protein_g 단백질)
-- compare         : max = 이 값 이하면 배지 / min = 이 값 이상이면 배지
-- threshold       : 기준값 (g, 맛 1개 115g 기준)
-- is_active       : 안 적으면 true (배지 켜짐)
-- ON CONFLICT ... DO UPDATE : 같은 이름이 이미 있으면 에러 대신 값만 덮어쓰기
INSERT INTO badge_rules (badge_rule_name, target, compare, threshold) VALUES
  ('저당',   'sugar_g',   'max', 17),
  ('고단백', 'protein_g', 'min', 6)
ON CONFLICT (badge_rule_name) DO UPDATE
  SET target = EXCLUDED.target, compare = EXCLUDED.compare, threshold = EXCLUDED.threshold;

-- ③ 취향 태그 6개 (Q3-2)
-- tags     : 취향 태그 표 (한 줄 = 태그 하나)
-- tag_id   : 번호, 자동으로 1, 2, 3… 매겨져요
-- tag_name : 태그 이름 (겹치면 안 돼요)
-- ON CONFLICT DO NOTHING : 같은 이름이 있으면 아무것도 안 함
INSERT INTO tags (tag_name) VALUES ('달콤'), ('상큼'), ('고소'), ('진한'), ('시원'), ('쌉싸름')
ON CONFLICT (tag_name) DO NOTHING;

-- ④ 이달의 맛 (Q3-6: 배라 홈페이지 12월 이달의 맛 = 도우와줘요 호빵맨, product_seq 1192)
-- is_monthly : 이달의 맛 여부 (true 켜짐 / false 꺼짐) · 매달 번호만 바꿔서 다시 실행
UPDATE flavors SET is_monthly = (product_seq = 1192);

-- 확인: weight light 6 · medium 20 · heavy 11 / badge_rules 2 / tags 6 / monthly 1
SELECT 'weight '||weight AS 항목, COUNT(*) FROM flavors GROUP BY weight
UNION ALL SELECT 'badge_rules', COUNT(*) FROM badge_rules
UNION ALL SELECT 'tags', COUNT(*) FROM tags
UNION ALL SELECT 'monthly '||flavor_name, 1 FROM flavors WHERE is_monthly;
