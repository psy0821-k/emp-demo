-- 예시 조직을 병원 조직으로 바꾼다. 이름을 직접 고친 부서는 그대로 둔다
update department d set name = v.new_name
from (values
    (4, '개발본부', '간호부'), (5, '플랫폼팀', '내과병동'), (6, '서비스팀', '외과병동'),
    (7, '영업본부', '진료지원부'), (8, '국내영업팀', '원무팀'), (9, '마케팅팀', '홍보팀')
) as v(id, old_name, new_name)
where d.id = v.id and d.name = v.old_name;
