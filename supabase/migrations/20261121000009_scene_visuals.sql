-- =====================================================================
-- 情境劇插圖:每個場景可設定背景、人物、表情、道具(前端以動畫插圖呈現)
-- visual 為 null 時,前端依「地點」「說話的人」自動推斷;有 media_url 時優先播放影片/圖片。
-- 格式:{"bg": "kitchen", "customer": "auntie", "mood": "angry", "tech": "neutral", "props": ["leak"]}
--   bg       kitchen | bathroom | balcony | living | door | office | news
--   customer auntie | man | grandma | none
--   mood     neutral | angry | worried | happy | sad | surprised   (客戶表情)
--   tech     neutral | worried | happy | none                     (技師表情,none = 不出場)
--   props    leak | rust | soot | heater | toilet | tablet | phone | flood | ambulance | cabinet
-- =====================================================================

alter table public.scenario_scenes add column if not exists visual jsonb;

create function public._sc_visual(p_title text, p_key text, p_visual jsonb) returns void
language sql as $$
  update public.scenario_scenes s set visual = p_visual
  from public.scenarios c
  where c.id = s.scenario_id and c.title = p_title and s.key = p_key;
$$;

-- 劇本一:客戶嫌報價太貴
select public._sc_visual('客戶嫌報價太貴', 'start',     '{"bg":"kitchen","customer":"auntie","mood":"angry","tech":"neutral","props":["leak","cabinet"]}');
select public._sc_visual('客戶嫌報價太貴', 'explained', '{"bg":"kitchen","customer":"auntie","mood":"worried","tech":"neutral","props":["tablet","leak"]}');
select public._sc_visual('客戶嫌報價太貴', 'cold',      '{"bg":"living","customer":"auntie","mood":"neutral","tech":"worried","props":[]}');
select public._sc_visual('客戶嫌報價太貴', 'discount',  '{"bg":"kitchen","customer":"auntie","mood":"angry","tech":"worried","props":[]}');
select public._sc_visual('客戶嫌報價太貴', 'end_good',  '{"bg":"kitchen","customer":"auntie","mood":"happy","tech":"happy","props":[]}');
select public._sc_visual('客戶嫌報價太貴', 'end_lost',  '{"bg":"door","customer":"none","mood":"neutral","tech":"worried","props":[]}');
select public._sc_visual('客戶嫌報價太貴', 'end_cheap', '{"bg":"office","customer":"auntie","mood":"neutral","tech":"none","props":["phone"]}');
select public._sc_visual('客戶嫌報價太貴', 'end_burst', '{"bg":"office","customer":"auntie","mood":"angry","tech":"none","props":["phone","flood"]}');

-- 劇本二:施工中發現追加問題
select public._sc_visual('施工中發現追加問題', 'start',         '{"bg":"bathroom","customer":"none","mood":"neutral","tech":"worried","props":["rust"]}');
select public._sc_visual('施工中發現追加問題', 'told',          '{"bg":"bathroom","customer":"man","mood":"angry","tech":"neutral","props":["rust"]}');
select public._sc_visual('施工中發現追加問題', 'argue',         '{"bg":"bathroom","customer":"man","mood":"angry","tech":"worried","props":[]}');
select public._sc_visual('施工中發現追加問題', 'end_good',      '{"bg":"bathroom","customer":"man","mood":"happy","tech":"happy","props":["tablet"]}');
select public._sc_visual('施工中發現追加問題', 'end_ok',        '{"bg":"bathroom","customer":"man","mood":"sad","tech":"neutral","props":[]}');
select public._sc_visual('施工中發現追加問題', 'end_complaint', '{"bg":"office","customer":"man","mood":"angry","tech":"none","props":["phone"]}');
select public._sc_visual('施工中發現追加問題', 'end_bill',      '{"bg":"living","customer":"man","mood":"angry","tech":"worried","props":[]}');
select public._sc_visual('施工中發現追加問題', 'end_leak',      '{"bg":"office","customer":"man","mood":"angry","tech":"none","props":["phone","leak"]}');

-- 劇本三:封閉陽台的熱水器
select public._sc_visual('封閉陽台的熱水器', 'start',        '{"bg":"balcony","customer":"none","mood":"neutral","tech":"worried","props":["heater","soot"]}');
select public._sc_visual('封閉陽台的熱水器', 'resist',       '{"bg":"living","customer":"grandma","mood":"happy","tech":"worried","props":[]}');
select public._sc_visual('封閉陽台的熱水器', 'vague',        '{"bg":"door","customer":"grandma","mood":"neutral","tech":"worried","props":[]}');
select public._sc_visual('封閉陽台的熱水器', 'end_good',     '{"bg":"living","customer":"grandma","mood":"happy","tech":"happy","props":[]}');
select public._sc_visual('封閉陽台的熱水器', 'end_ok',       '{"bg":"door","customer":"grandma","mood":"neutral","tech":"neutral","props":[]}');
select public._sc_visual('封閉陽台的熱水器', 'end_pressure', '{"bg":"office","customer":"man","mood":"angry","tech":"none","props":["phone"]}');
select public._sc_visual('封閉陽台的熱水器', 'end_tragedy',  '{"bg":"news","customer":"none","mood":"neutral","tech":"none","props":["ambulance"],"caption":"寒流夜 獨居長者洗澡一氧化碳中毒送醫"}');

-- 劇本四:回修客訴
select public._sc_visual('回修客訴', 'start',        '{"bg":"door","customer":"man","mood":"angry","tech":"worried","props":[]}');
select public._sc_visual('回修客訴', 'inspect',      '{"bg":"bathroom","customer":"none","mood":"neutral","tech":"neutral","props":["toilet"]}');
select public._sc_visual('回修客訴', 'compensation', '{"bg":"bathroom","customer":"man","mood":"worried","tech":"neutral","props":["toilet"]}');
select public._sc_visual('回修客訴', 'end_good',     '{"bg":"living","customer":"man","mood":"happy","tech":"happy","props":[]}');
select public._sc_visual('回修客訴', 'end_ok',       '{"bg":"living","customer":"man","mood":"neutral","tech":"worried","props":[]}');
select public._sc_visual('回修客訴', 'end_blame',    '{"bg":"office","customer":"man","mood":"angry","tech":"none","props":["phone"]}');
select public._sc_visual('回修客訴', 'end_lie',      '{"bg":"office","customer":"man","mood":"angry","tech":"none","props":["phone","toilet"]}');

drop function public._sc_visual(text, text, jsonb);
