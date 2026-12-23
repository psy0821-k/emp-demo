# demo: 병원 운영 관리 프로그램

병원의 직원·근태·급여·물품·결재를 한곳에서 다루는 관리자 프로그램이다. 화면(React)과 서버(Spring Boot)를 함께 담았다.

## 주요 기능

| 영역 | 기능 |
|---|---|
| 인사 | 부서, 직원, 직급, 인사 발령, 증명서, 교육 |
| 근태·급여 | 출퇴근, 근무표, 휴가, 급여 대장·명세서·전표, 경비 |
| 물품·거래 | 거래처, 품목, 재고(입고·출고·이동·실사), 발주, 부서 공급 |
| 장비·계약 | 자산, 설비보전, 계약 |
| 결재·소통 | 결재, **실시간 알림**, 문서함, 게시판 |
| 관리 | 계정, 역할 권한, 감사 로그, 번역 관리, 통합검색, 대시보드 |

한국어·영어와 다크 모드를 지원한다.

## 눈여겨볼 규칙

- **재고:** 유효기간이 빠른 것부터 지급하고, 만료된 재고는 출고·입고를 거절한다(폐기를 위한 이동은 허용).
- **휴가:** 기간이 겹치거나 잔여 연차가 부족하면 거절한다. 같은 날 반차는 두 번까지 된다.
- **교대 근무 인원:** 휴가를 결재할 때, 승인하면 같은 부서·근무조의 인원이 최소 인원보다 적어지는 날짜를 보여 준다. 막지는 않고 승인 사유를 남기게 한다. 간호 근무표의 최소 인원 규칙을 결재에 접목한 것이다.
- **급여:** 마감한 달의 금액은 이후 설정을 바꿔도 그대로다.
- **알림:** 결재 요청·승인·반려·회수를 SSE로 보낸다. `EventSource`는 인증 헤더를 보낼 수 없어 30초짜리 일회용 티켓으로 연결한다.
- **보안:** 액세스 토큰은 메모리에만 두고, 권한은 서버가 요청마다 확인한다. 로그인 5회 연속 실패는 15분 막는다.

## 기술

- 화면: React, TypeScript, Vite, TanStack Query, zod, MSW(개발용 목 서버), Vitest
- 서버: Java 25, Spring Boot, PostgreSQL, Flyway, JUnit
- 배포: Docker Compose(nginx, 서버, PostgreSQL), GitHub Actions

## 실행

Node.js 22.22 이상이 필요하다.

### 화면만 (목 서버)

```bash
npm ci
npm run dev
```

`http://localhost:5173`을 열고 `ADMIN`, `MANAGER`, `STAFF`로 로그인한다. 비밀번호는 모두 `Admin1234!`이며 목 서버에만 있는 계정이다. 실시간 알림은 실제 서버에서만 동작한다.

### 서버와 함께

[server/README.md](server/README.md)의 "화면과 함께 실행"을 따른다. 설치한 DB 없이 실행할 수 있고, Java 25가 필요하다.

### Docker Compose

1. `deploy/.env.example`을 `deploy/.env`로 복사해 값을 채운다.
2. 실행한다.

   ```bash
   docker compose -f deploy/docker-compose.yml up --build -d
   ```

3. `http://localhost:8080`을 연다.

외부에 공개하려면 앞에 HTTPS를 처리하는 프록시를 두고 `WEB_BIND`를 정한다.

## 체험 계정

`deploy/.env`에 `APP_DEMO_PASSWORD`를 넣으면 아래 계정을 만들고 로그인 화면에 안내한다.

| 아이디 | 역할 |
|---|---|
| `manager01` | 팀장 |
| `staff01` | 직원 |

- 여러 사람이 함께 쓰므로 비밀번호는 바꿀 수 없다.
- 시연 직원(`APP_SEED_SAMPLE_DATA=true`)이 있으면 두 계정을 같은 부서에 연결하고 주간 최소 인원을 2로 둔다. `staff01`로 평일 휴가를 신청하고 `manager01`로 결재하면 인원 경고가 보인다.
- 비밀번호는 화면에 공개된다. ADMIN 비밀번호와 다르게 정한다.
- 방문자가 바꾼 데이터는 남는다. 처음부터 다시 시작하려면 `docker compose -f deploy/docker-compose.yml down -v`로 DB를 지우고 다시 실행한다.

## 테스트

```bash
npm test                 # 화면 규칙 (Vitest)
cd server && ./gradlew test   # 서버 API와 업무 규칙 (설치한 DB 없이 임시 PostgreSQL)
```

초과 근무, 재고, 결재, 권한 같은 주요 규칙은 코드를 일부러 바꿨을 때 테스트가 실패하는지 확인했다. 테스트를 먼저 쓰는 방법은 [docs/tdd-guide.md](docs/tdd-guide.md)에 있다.

## 생성기로 만든 부분과 이후 작업

화면의 뼈대는 직접 만든 생성기(`emp-creator`)의 출력에서 시작했다(첫 커밋 `chore: 생성기 출력 초기 상태`). 이후의 커밋에서 Spring Boot 서버, 화면 디자인, 다국어·다크 모드, 업무 규칙 수정, 실시간 알림, 테스트, 배포 설정을 더했다.

## 알려진 제한

- 근무 인원은 승인된 휴가만 빼고 세며(대기 중인 신청은 제외), 반차도 빠진 것으로 본다. 최소 인원은 부서별이 아니라 근무조별 하나다.
- 실시간 알림은 서버 한 대를 전제로 한다. 알림 이력은 저장하지 않는다.
- 급여 명세서는 계정에 연결한 직원 정보를 아직 쓰지 않아 부서·직급·입사일이 비어 있다.
- 언어를 바꾸면 화면을 다시 그려, 작성 중이던 입력이 사라진다.

## 문서

- [INTEGRATION.md](INTEGRATION.md): 서버가 제공해야 하는 API 계약
- [server/README.md](server/README.md): 서버 실행과 환경 변수
- [deploy/vercel-render.md](deploy/vercel-render.md): Vercel, Render, Neon에 배포하는 순서
