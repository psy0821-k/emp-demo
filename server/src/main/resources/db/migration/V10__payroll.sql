-- 요율(%). care는 건강보험료의, localTax는 소득세의 비율이다. 예시 값이므로 실제로 쓰기 전에 확인한다
create table payroll_rate (
    rate_key varchar(30)      primary key,
    rate     double precision not null
);
insert into payroll_rate values ('pension', 4.75), ('health', 3.595), ('care', 13.14), ('employment', 0.9),
    ('incomeTax', 3), ('localTax', 10), ('companyEmployment', 1.15), ('accident', 1.47);
create table payroll_wage (
    account_id     bigint           primary key references account (id),
    wage_type      varchar(10)      not null check (wage_type in ('standard', 'inclusive')),
    amount         bigint           not null,
    included_hours double precision not null,
    allowance      bigint           not null
);
-- 담당자가 고친 값. 없는 값은 자동으로 계산한다
create table payroll_edit (
    pay_month      varchar(7) not null,
    account_id     bigint     not null references account (id),
    overtime_hours double precision,
    deductions     text       not null,
    primary key (pay_month, account_id)
);
-- 마감한 달의 확정 금액
create table payroll_closed (
    pay_month varchar(7) primary key,
    pay_lines text       not null
);
