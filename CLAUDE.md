# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 명령어

Bun과 Node.js 22.22 이상이 필요하다.

```bash
bun install                  # postinstall의 msw init이 public/에 목 워커를 만든다
bun run dev                  # 개발 서버 (목 서버 포함, http://localhost:5173)
bun run build                # 타입 검사 + 빌드
bunx tsc -p tsconfig.json    # 타입 검사만
bun run preview              # 빌드 결과 확인 (목 서버가 없어 백엔드 필요)
bun run lint                 # ESLint (Prettier 서식 검사 포함)
bun run format               # Prettier로 서식 정리
```

화면 테스트는 Vitest(`bun run test`), 서버 테스트는 JUnit(`cd server && ./gradlew test`)이다. Vitest는 화면 없이 도는 순수 함수만 다룬다. 화면 흐름은 Playwright(`bun run test:e2e`, `e2e/`)가 목 서버로 확인한다. 화면 변경은 타입 검사, 린트, 빌드, 개발 서버 확인도 함께 한다.

시험 계정(비밀번호는 모두 `Admin1234!`):

| 역할 | 실제 서버(`bootTestRun`) | 목 서버 |
|---|---|---|
| 관리자 | `ADMIN` | `ADMIN` |
| 팀장 | `manager01` | `MANAGER` |
| 직원 | `staff01` | `STAFF` |

## 프로젝트 배경

- 별도 저장소의 생성기(`emp-creator`)가 만든 React(Vite) + TypeScript 관리자 프로그램이며, 지원용 포트폴리오의 데모다.
- `emp-creator.lock.json`은 생성 파일별 해시를 기록한다. 지우지 않는다. 다시 생성할 때 직접 고친 파일은 해시가 달라지므로 손으로 합쳐야 한다. `emp-creator-selection.json`은 선택한 모듈과 옵션이다.
- `docs/portfolio-plan.md`는 기획 문서다. 거기 적힌 i18next, Zustand는 현재 코드에 없다.
- `docs/intern-experience.md`의 인턴 프로젝트 코드는 AGPL-3.0이므로 복사하지 않고 새로 작성한다.

## 아키텍처

### 기능 모듈과 앱 연결의 분리

- `src/pages/<화면이름>/index.tsx`: 화면(페이지) 컴포넌트. 폴더 이름은 PascalCase다. 공용 페이지 헤더는 `pages/Header`에 있다.
- `src/hooks/useXxx.ts`: 커스텀 hook. 하위 폴더 없이 두며 파일 이름은 camelCase다.
- `src/services/xxx-api.ts`: 서버 요청과 응답 검증(zod). `src/contexts/XxxContext/context.ts`: 모듈에 client와 경로를 주입하는 Context. 둘 다 하위 폴더 없이 둔다. 공통 통신 코드는 `src/api/`에 있다.
- `src/layouts/<이름>/index.tsx`: 화면 틀.
- `src/configs/`: 설정과 상수. `query-keys.ts`는 TanStack Query 키로, hook끼리 서로 import하지 않도록 한곳에 둔다. `<모듈>-config.ts`는 모듈별 서버 경로, 화면 주소, 한도 값이다. 그 밖에 `search-param-keys.ts`(URL 검색 문자열 이름), `storage-keys.ts`(저장소 키), `limits.ts`(시간과 개수 한도), `chart-config.ts`, `routes.ts`, `menu-sections.ts`를 둔다. 화면 문구와 도메인 목록 상수(상태, 필드 목록)는 두지 않는다.
- `src/types/xxx-types.ts`: 모듈이 함께 쓰는 타입 파일. 응답 검증용 zod 스키마와 거기서 뽑은 타입, 관련 상수가 같이 있다. 하위 폴더 없이 두고 이름은 `<모듈>-types.ts`다. Context의 타입은 `contexts/XxxContext/types.ts`에 둔다. `context.ts`에는 Context를 읽는 `useXxxConnection` hook이 함께 있다.
- `src/locales/xxx-text.ts`, `xxx-text-keys.ts`: 모듈의 화면 문구(한국어 값과 키 타입). 하위 폴더 없이 둔다. `xxx-text.ts`에는 문구를 읽는 `useXxxText` hook이 함께 있다. `components/<이름>/`의 문구는 그 컴포넌트 폴더에 둔다.
- `src/utils/xxx.ts`: 화면과 무관한 순수 함수(날짜 키, 사업자번호, 숫자 추출, 반응형 기준, 도메인 입력 검증·요청 본문 변환 등). `services`, `hooks`, `types`가 쓰는 로직은 `components/`에 두지 않고 여기에 둔다. 하위 폴더 없이 두고 파일 이름은 kebab-case다.
- `src/components/<이름>/`: 화면을 구성하는 컴포넌트. 폴더 이름은 PascalCase이고, 그 컴포넌트만 쓰는 보조 함수는 같은 폴더에 둔다. 폴더마다 `index.ts`가 있고(`AddressSearchButton`, `FormField`, `TableHead`, `DashboardCards`는 구현이 `index.tsx`에 있다), 화면과 hook은 파일이 아니라 `components/<이름>`에서 꺼내 쓴다. `components/` 안의 다른 폴더 파일은 순환을 피하려고 파일 경로로 가져온다. 공용 묶음(`Badge`, `Common`, `Feedback`, `Form`, `List`, `Tree`, `Charts`, `Excel`, `DateRange`, `Region`, `Bulk`, `Search`, `GlobalSearch`, `ErrorPages`, `Auth` 등)과 도메인 묶음(`Employee`, `Item`, `Partner`, `Inventory`, `Payroll` 등 업무별 폼·표·액션)이 있다. 컴포넌트가 아닌 순수 함수는 `utils`, 상수는 `configs`, 타입은 `types`, 문구는 `locales`에 둔다.
- `src/styles/`: 전역 스타일. `main.css`가 진입점이며 `theme`(`--emp-*` 토큰) → `base`(요소 기본) → `ui`(`layout`, `components`) 레이어 순서로 불러온다. 한 화면에서만 쓰는 스타일은 `pages/<화면>/style.module.css`(CSS Module)에 둔다.
- 의존은 `app → features → pages → components → hooks → services → types, utils, configs` 방향으로만 흐른다. 오른쪽이 왼쪽을 import하지 않는다. 기능 등록 목록(`APP_FEATURES`)은 `app`과 `features`만 읽고, hook은 읽지 않는다. 권한 없이 여는 경로는 `configs/open-paths.ts`에 둔다.
- `src/api/`, `src/auth/`: 통신과 인증 기반 코드(HTTP 클라이언트, 토큰, 권한 판단). `@security` 파일이 여기 있다. 컴포넌트는 `components/`를 가져다 쓰고 `src/features/`, `src/app/`은 import하지 않는다.
- `src/features/`: 화면과 컴포넌트를 앱에 연결한다. `<기능>.tsx`는 `AppFeature`(`features/feature-types.ts`)를 정의하고, `<기능>-routes.tsx`는 권한을 주입한 화면(Route 컴포넌트)을 만든다. 모듈에 API 클라이언트를 넣는 Provider는 `contexts/XxxContext/provider.tsx`에서 `createClientProvider`로 만든다. 권한 기능의 가드와 별칭은 `features/permission/`에 모아 둔다. 로그인 사용자 메뉴, 알림·확인 창 같은 화면 부품은 `components/`에 있고 `features/`는 연결 선언만 한다.
- `src/features/index.ts`의 `APP_FEATURES`가 등록 목록이다. `src/app/`은 앱 틀(`app.tsx`, `app-shell.tsx`, 헤더, 메뉴)이며 여기서 라우트, 메뉴, 가드, Provider를 모은다. 순서가 의미를 가진다(선행 기능이 앞, 먼저 등록한 Provider가 바깥).

모듈은 API 클라이언트를 직접 import하지 않고 `contexts/XxxContext/context.ts`의 `XxxClientContext`로 `{ client, ...경로 }`를 받는다. 서버 경로는 이 값으로, 화면 주소는 `configs/<모듈>-config.ts`의 `*_ROUTE_PATTERNS`로 바꾼다.

모듈 안의 흐름은 `services/xxx-api.ts`(응답을 zod로 검증) → `hooks/useXxx.ts`(TanStack Query) → 페이지 컴포넌트다. 화면 문구는 JSX에 직접 쓰지 않고 `locales/xxx-text-keys.ts`(타입)와 `locales/xxx-text.ts`(한국어 값)에 둔다. 목록의 검색·필터·페이지·정렬 상태는 URL에 둔다(`utils/conditions.ts`, `utils/sort-params.ts`).

### 권한

- 권한 페이지는 `src/configs/permission-pages.ts`에 등록한다. 등록한 경로는 조회 권한을 검사하며, 등록하지 않은 하위 경로는 기능의 `pageAliases`가 있어야 열린다(없으면 차단). 동적 경로와 겹치면 별칭 선언 순서가 우선순위다.
- 권한 코드는 파일 수를 줄이려고 함께 바뀌는 것끼리 모았다. 저장소·판단·Context는 `auth/permission-store.ts`, 가드는 `auth/permission-guard.tsx`, hook은 `hooks/usePermission.ts`, 앱 연결은 `features/permission/`에 둔다(`contexts/`와 hook 파일을 따로 두는 규칙의 예외).
- 권한 페이지인데 실제 화면을 가진 기능이 없으면 자리 표시 화면이 뜬다.
- 버튼 노출은 `hooks/usePermission.ts`의 `useCanEdit`로 정해 화면에 prop으로 넘긴다. 화면의 권한 검사는 편의일 뿐이고 서버가 최종 검증한다.

### 인증과 HTTP 클라이언트

`auth/auth-instance.ts`의 `authSession.client`가 액세스 토큰(`Authorization`)과 갱신을 처리한다. `api/http-client-instance.ts`의 `httpClient`는 이 클라이언트를 그대로 내보내며 기능 화면들이 쓴다.

`@security` 표시가 있는 파일(`api/safe-id.ts`, `auth/secure-url.ts`, `auth/token-store.ts`, `auth/return-path.ts`, `utils/sort-params.ts`)이 보안 규칙의 단일 지점이다. 액세스 토큰은 메모리에만 둔다.

### 목 서버

- `src/db/mocks/`의 MSW 핸들러가 개발 모드의 백엔드다. 새 API는 `*-handlers.ts`(요청 처리), `*-logic.ts`(규칙), `*-store.ts`(상태)로 나눠 작성하고 `db/mocks/handlers.ts`에 등록한다.
- 감사 로그는 `db/mocks/audit-observer.ts`가 목 응답을 지켜보며 남기므로 핸들러마다 코드를 넣지 않는다.
- 배포 빌드에는 목 서버가 들어가지 않는다(`main.tsx`의 DEV 분기, `vite.config.ts`의 `removeMockWorker`).
- 실제 서버를 연결할 때는 `.env.local`에 `VITE_ENABLE_MOCK=false`, `VITE_API_BASE_URL`을 둔다. 서버가 제공해야 할 API 계약은 `INTEGRATION.md`에 있다.

## 백엔드 (`server/`)

Spring Boot(Java 25, Gradle, PostgreSQL, Flyway)이며 화면이 호출하는 API를 모두 구현했다. 실행 방법과 환경 변수는 `server/README.md`에 있다. `.env.local`(저장소 루트)에 `VITE_ENABLE_SERVER=true`를 두면 `src/db/mocks/server-routes.ts`에 적힌 API는 실제 서버가 처리한다. 서버에 API를 추가하면 그 목록에도 적는다.

```bash
cd server && ./gradlew test          # 임시 PostgreSQL로 실행
cd server && ./gradlew bootTestRun   # 화면용 로컬 서버. 데이터는 server/data/postgres에 남는다
```

- API 계약의 기준은 `src/db/mocks/`의 핸들러와 화면의 zod 스키마다. 검증 규칙과 오류 문구를 목 서버와 맞춘다.
- 오류 응답은 `{ message, fieldErrors? }`다(`common/ApiException`).
- 권한은 컨트롤러에서 `Access.require`로 검사한다. 역할(`ADMIN`, `MANAGER`, `STAFF`)은 `roles.json`과 `src/db/mocks/default-roles.ts`에 같이 있으므로 함께 바꾼다.
- 본인 자료만 보여야 하는 API(급여명세서, 경비, 근태, 결재)는 서버가 로그인한 계정으로 거른다.
