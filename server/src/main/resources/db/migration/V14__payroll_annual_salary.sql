-- 임금을 연봉으로 정한다. 월 금액(amount)은 연봉 ÷ 12다
alter table payroll_wage add column annual_salary bigint;
update payroll_wage set annual_salary = amount * 12;
alter table payroll_wage alter column annual_salary set not null;

-- 이미 마감한 달에는 새 항목이 없다. 연봉은 확정한 월 금액의 12배로, 지급일은 그 달 25일로 채운다
update payroll_closed set pay_lines = (
    select jsonb_agg(item.line || jsonb_build_object(
                   'annualSalary', ((item.line ->> 'base')::bigint + (item.line ->> 'fixedOvertimePay')::bigint) * 12,
                   'department', '', 'position', '', 'joinedAt', '', 'payDate', pay_month || '-25')
               order by item.seq)::text
    from jsonb_array_elements(pay_lines::jsonb) with ordinality as item (line, seq));
