-- 소득세는 간이세액표로 계산하므로 정률 요율을 지운다
delete from payroll_rate where rate_key = 'incomeTax';
-- 식대(비과세)와 간이세액표의 가족 수
alter table payroll_wage add column meal_allowance bigint  not null default 0;
alter table payroll_wage add column dependents     integer not null default 1;
alter table payroll_wage add column children       integer not null default 0;

-- 이미 마감한 달에는 식대 항목이 없다
update payroll_closed set pay_lines = (
    select jsonb_agg(item.line || jsonb_build_object('mealAllowance', 0) order by item.seq)::text
    from jsonb_array_elements(pay_lines::jsonb) with ordinality as item (line, seq));
