# 백엔드 (Spring Boot)

인증, 부서, 직원 API를 제공한다. 나머지 기능은 화면의 목 서버가 담당한다. Java 25가 필요하다.

## 테스트

설치된 DB 없이 임시 PostgreSQL을 띄워 실행한다.

```bash
./gradlew test
./gradlew test --tests com.example.server.ApiTests.loginRefreshLogout   # 하나만
```

## 실행

1. PostgreSQL에 `emp_demo` 데이터베이스를 만든다. 테이블은 실행할 때 Flyway가 만든다.
2. 환경 변수를 설정하고 실행한다(PowerShell).

```powershell
$env:DB_PASSWORD = '<PostgreSQL 비밀번호>'
$env:APP_JWT_SECRET = '<32바이트 이상 임의 문자열>'
$env:APP_SEED_ADMIN_PASSWORD = '<첫 ADMIN 계정 비밀번호>'
.\gradlew.bat bootRun
```

주소는 `http://localhost:4000/api`다. `DB_URL`, `DB_USERNAME`(기본 `postgres`), `APP_COOKIE_SECURE`(HTTPS 배포 시 `true`)도 바꿀 수 있다.

## 범위

| 메서드 | 경로 |
|---|---|
| POST | `/auth/login`, `/auth/refresh`, `/auth/logout` |
| GET | `/auth/me`, `/positions` |
| GET, POST | `/departments`, `/employees` |
| PUT | `/departments/{id}`, `/employees/{id}` |
| GET | `/employees/{id}` |

- 역할 권한은 `src/main/resources/roles.json`에 있다. 화면의 `src/auth/default-roles.ts`에서 뽑은 값이므로 함께 바꾼다.
- 로그인 시도 횟수 제한은 아직 없다.
