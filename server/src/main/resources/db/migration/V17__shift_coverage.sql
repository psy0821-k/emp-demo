-- 로그인 계정과 직원을 잇는다. 부서를 알아야 근무 인원을 셀 수 있다
alter table account add column employee_id bigint unique references employee (id);

-- 근무조별 최소 인원. 0이면 확인하지 않는다
alter table attendance_setting add column min_day integer not null default 0;
alter table attendance_setting add column min_evening integer not null default 0;
alter table attendance_setting add column min_night integer not null default 0;
