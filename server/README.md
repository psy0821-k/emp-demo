# 백엔드 (Spring Boot)

인증, 부서, 직원, 거래처, 품목, 재고, 발주, 관리자 계정, 감사 로그, 결재, 근태, 경비, 급여, 증명서, 교육, 인사 발령, 자산, 설비보전, 계약, 문서함, 게시판, 비품, 통합검색, 대시보드 API를 제공한다. 화면이 호출하는 API를 모두 구현했다. Java 25가 필요하다.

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

주소는 `http://localhost:4000/api`다. `DB_URL`, `DB_USERNAME`(기본 `postgres`), `APP_COOKIE_SECURE`(HTTPS 배포 시 `true`), `APP_FORWARD_HEADERS`(프록시 뒤에서는 `native`)도 바꿀 수 있다.

## Neon DB로 실행

저장소 루트의 `neon.ts`가 Neon 구성이다. 루트에서 `neon deploy`(또는 `neon env pull`)를 실행하면 `.env`에 `DATABASE_URL`(pooled)과 `DATABASE_URL_UNPOOLED`(직접 연결)가 저장된다. `neon` profile을 켜면 서버가 이 값을 읽어 앱은 pooled 연결, Flyway 마이그레이션은 직접 연결을 쓴다. `APP_JWT_SECRET`은 위와 같이 필요하고 `DB_URL`, `DB_PASSWORD`는 필요 없다.

```powershell
$env:APP_JWT_SECRET = '<32바이트 이상 임의 문자열>'
$env:APP_SEED_ADMIN_PASSWORD = '<첫 ADMIN 계정 비밀번호>'
.\gradlew.bat bootRun --args='--spring.profiles.active=neon'
```

## 화면과 함께 실행

설치된 DB 없이 내장 PostgreSQL로 서버를 띄운다. 데이터는 `data/postgres`에 남는다(`LOCAL_DB_DIR`로 변경). 처음부터 다시 시작하려면 서버를 끄고 이 폴더를 지운다. 팀장(`manager01`)과 직원(`staff01`) 시험 계정이 `APP_SEED_ADMIN_PASSWORD`와 같은 비밀번호로 만들어진다. 운영에서는 아래 "실행"처럼 설치한 PostgreSQL을 쓴다. 환경 변수는 위의 `APP_JWT_SECRET`, `APP_SEED_ADMIN_PASSWORD`를 설정하고, `DB_PASSWORD`에는 아무 값이나 넣는다.

```powershell
.\gradlew.bat bootTestRun
```

화면은 저장소 루트에서 `.env.local`에 `VITE_ENABLE_SERVER=true`를 넣고 `bun run dev`로 실행한다. 서버가 구현한 API는 서버가, 나머지는 목이 처리한다.

- 구현한 API 목록은 `src/db/mocks/server-routes.ts`에 있다. 서버에 API를 추가하면 여기에도 적는다.
- 목 없이 서버만 쓰려면 `.env.local`에 `VITE_ENABLE_MOCK=false`를 넣는다. `/api` 요청은 개발 서버가 `localhost:4000`으로 넘긴다.
- 직원 예시 데이터가 필요하면 서버를 실행할 때 `APP_SEED_SAMPLE_DATA=true`를 설정한다.

## 범위

| 메서드 | 경로 |
|---|---|
| POST | `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/password` |
| GET | `/auth/me`, `/positions` |
| GET, POST | `/departments`, `/employees` |
| PUT | `/departments/{id}`, `/employees/{id}` |
| GET | `/employees/{id}` |

- 거래처, 품목, 분류, 단위는 조회·등록·수정·사용 여부 변경을 제공한다(`/partners`, `/items`, `/item-categories`, `/units`).
- 창고, 현재고, 입출고, 안전재고, 발주 제안, 발주를 제공한다(`/warehouses`, `/stocks`, `/stock-movements`, `/safety-stocks`, `/reorder-suggestions`, `/purchase-orders`).
- 관리자 계정과 감사 로그를 제공한다(`/admin-accounts`, `/audit-logs`). 임시 비밀번호는 `outbox/<아이디>.txt`에 남으며(`APP_OUTBOX_DIR`로 변경), 전달한 뒤 지운다.
- 결재, 근태, 경비, 급여, 증명서, 교육을 제공한다(`/approvals`, `/attendance`, `/expenses`, `/payroll`, `/certificates`, `/trainings`).
- 인사 발령, 자산, 설비보전, 계약, 문서함, 게시판, 비품을 제공한다(`/appointments`, `/assets`, `/asset-audits`, `/maintenance`, `/contracts`, `/documents`, `/board`, `/supplies`). 첨부 파일은 DB에 저장한다.
- 통합검색(`/search`)과 대시보드(`/dashboard/cards`, `/dashboard/hr`)는 권한에 맞게 거른 결과를 돌려준다.
- 공휴일은 `APP_HOLIDAY_API_URL`(기본 Nager.Date)에서 받는다. `APP_HOLIDAY_API_KEY`에 [공공데이터포털 특일 정보 API](https://www.data.go.kr/data/15012690/openapi.do) 인증키를 넣으면 그 API를 대신 쓴다. `APP_HOLIDAY_API_URL`을 비우면 어느 쪽도 요청하지 않는다. 증명서의 회사 이름은 `APP_COMPANY_NAME`이다.
- 로그인에 5회 연속 실패하면 15분 동안 막는다.
- 본인 비밀번호 변경(`POST /auth/password`)은 8자 이상, 영문과 숫자를 함께 요구한다. 현재 비밀번호가 5회 연속 틀리면 로그인과 같이 15분 동안 막고, 변경하면 지금 로그인 외의 로그인을 끊는다. 감사 로그에는 경로만 남는다.
- 역할 권한은 `src/main/resources/roles.json`에 있다. 화면의 `src/db/mocks/default-roles.ts`에서 뽑은 값이므로 함께 바꾼다.
