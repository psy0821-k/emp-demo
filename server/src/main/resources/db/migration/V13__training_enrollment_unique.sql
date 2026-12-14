-- 한 직원은 한 과정에 반려가 아닌 신청을 하나만 둔다
create unique index training_enrollment_active on training_enrollment (course_id, employee_id)
    where status <> 'rejected';
