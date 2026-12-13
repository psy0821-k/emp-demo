insert into department (id, parent_id, name, active, sort_order) values
    (1, null, '경영지원본부', true, 0), (2, 1, '인사팀', true, 0), (3, 1, '재무팀', true, 1),
    (4, null, '개발본부', true, 1), (5, 4, '플랫폼팀', true, 0), (6, 4, '서비스팀', true, 1),
    (7, null, '영업본부', true, 2), (8, 7, '국내영업팀', true, 0), (9, 7, '마케팅팀', false, 1);
select setval(pg_get_serial_sequence('department', 'id'), 9);
insert into position (id, kind, name, sort_order) values
    (1, 'rank', '사원', 0), (2, 'rank', '대리', 1), (3, 'rank', '과장', 2), (4, 'rank', '차장', 3),
    (5, 'rank', '부장', 4), (6, 'duty', '팀장', 5), (7, 'duty', '본부장', 6);
select setval(pg_get_serial_sequence('position', 'id'), 7);
