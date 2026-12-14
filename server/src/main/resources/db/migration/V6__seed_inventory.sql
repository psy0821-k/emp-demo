-- 화면의 목 서버(src/mocks/inv-logic.ts)와 같은 예시 데이터. 유효기간은 적용한 날 기준이다
insert into warehouse (id, code, name, active) values (1, 'WH01', '본사 창고', true), (2, 'WH02', '지점 창고', true);
select setval(pg_get_serial_sequence('warehouse', 'id'), 2);
insert into storage_location (id, warehouse_id, name, condition_type, active) values
    (1, 1, '상온 선반 A', 'ambient', true), (2, 1, '냉장실', 'cold', true), (3, 2, '상온 선반 B', 'ambient', true);
select setval(pg_get_serial_sequence('storage_location', 'id'), 3);

-- 사용 중인 품목 앞에서 다섯 개에 재고, 안전재고, 입고 이력을 하나씩 둔다
create temporary table seed_stock on commit drop as
select item.id as item_id, data.no, data.quantity, data.days, data.location_id, data.safety
from (select id, row_number() over (order by id) as no from item where active) item
join (values (1, 120, 400, 1, 100), (2, 30, 45, 2, 50), (3, 200, 700, 3, 80), (4, 15, -3, 2, 10), (5, 60, 200, 1, 100))
    as data (no, quantity, days, location_id, safety) on data.no = item.no;

insert into stock (item_id, lot_number, expiry_date, location_id, quantity)
select item_id, 'LOT-' || (2600 + no), current_date + days, location_id, quantity from seed_stock order by no;
insert into safety_stock (item_id, quantity) select item_id, safety from seed_stock;
insert into stock_movement (type, item_id, lot_number, quantity, occurred_at, actor, reason, partner_name)
select 'receive', item_id, 'LOT-' || (2600 + no), quantity, (current_date - (6 - no)::integer) + time '10:00', '관리자', '초기 입고', null
from seed_stock order by no;
