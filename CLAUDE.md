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
```

테스트 러너와 린터는 설정되어 있지 않다. 변경 검증은 타입 검사, 빌드, 개발 서버 화면 확인으로 한다. 시험 계정은 `README.md`에 있다.

## 프로젝트 배경

- 별도 저장소의 생성기(`emp-creator`)가 만든 React(Vite) + TypeScript 관리자 프로그램이며, 지원용 포트폴리오의 데모다.
- `emp-creator.lock.json`은 생성 파일별 해시를 기록한다. 지우지 않는다. 다시 생성할 때 직접 고친 파일은 해시가 달라지므로 손으로 합쳐야 한다. `emp-creator-selection.json`은 선택한 모듈과 옵션이다.
- `docs/portfolio-plan.md`는 기획 문서다. 거기 적힌 i18next, Zustand는 현재 코드에 없다.
- `docs/intern-experience.md`의 인턴 프로젝트 코드는 AGPL-3.0이므로 복사하지 않고 새로 작성한다.

## 아키텍처

### 기능 모듈과 앱 연결의 분리

- `src/<모듈>/`: 화면, 훅, API, 스키마, 문구. `src/app/`을 import하지 않는다. 다른 모듈은 `api`, `form`, `list`, `list-query`, `tree`, `excel` 같은 공용 모듈을 가져다 쓴다.
- `src/app/features/`: 모듈을 앱에 연결한다. `<기능>.tsx`는 `AppFeature`(`app/app-feature.ts`)를 정의하고, `<기능>-views.tsx`는 Provider와 권한을 주입한 화면을 만든다.
- `src/app/features.ts`의 `APP_FEATURES`가 등록 목록이다. `app/app.tsx`가 여기서 라우트, 메뉴, 가드, Provider를 모은다. 순서가 의미를 가진다(선행 기능이 앞, 먼저 등록한 Provider가 바깥).

모듈은 API 클라이언트를 직접 import하지 않고 `XxxClientContext`로 `{ client, ...경로 }`를 받는다. 서버 경로는 이 값으로, 화면 주소는 모듈 config의 `*_ROUTE_PATTERNS`로 바꾼다.

모듈 안의 흐름은 `xxx-api.ts`(응답을 zod로 검증) → `use-xxx.ts`(TanStack Query) → 페이지 컴포넌트다. 화면 문구는 JSX에 직접 쓰지 않고 `xxx-text-keys.ts`(타입)와 `xxx-text.ts`(한국어 값)에 둔다. 목록의 검색·필터·페이지·정렬 상태는 URL에 둔다(`list-query`, `list-sort`).

### 권한

- 권한 페이지는 `src/auth/permission-pages.ts`에 등록한다. 등록한 경로는 조회 권한을 검사하며, 등록하지 않은 하위 경로는 기능의 `pageAliases`가 있어야 열린다(없으면 차단). 동적 경로와 겹치면 별칭 선언 순서가 우선순위다.
- 권한 페이지인데 실제 화면을 가진 기능이 없으면 자리 표시 화면이 뜬다.
- 버튼 노출은 `app/features/use-can-edit.ts`로 정해 화면에 prop으로 넘긴다. 화면의 권한 검사는 편의일 뿐이고 서버가 최종 검증한다.

### 인증과 HTTP 클라이언트

클라이언트가 두 개다. `api/http-client-instance.ts`의 `httpClient`는 기본 주소만 가지며 기능 화면들이 이것을 쓴다. `auth/auth-instance.ts`의 `authSession.client`는 액세스 토큰(`Authorization`)과 갱신을 처리한다. 따라서 현재 기능 요청에는 토큰이 붙지 않는다. 목 서버에서는 동작하지만 JWT로 보호한 실제 서버를 연결하려면 이 연결을 바꿔야 한다.

`@security` 표시가 있는 파일(`api/safe-id.ts`, `auth/secure-url.ts`, `auth/token-store.ts`, `auth/return-path.ts`, `list-sort/sort-params.ts`)이 보안 규칙의 단일 지점이다. 액세스 토큰은 메모리에만 둔다.

### 목 서버

- `src/mocks/`의 MSW 핸들러가 개발 모드의 백엔드다. 새 API는 `*-handlers.ts`(요청 처리), `*-logic.ts`(규칙), `*-store.ts`(상태)로 나눠 작성하고 `mocks/handlers.ts`에 등록한다.
- 감사 로그는 `mocks/audit-observer.ts`가 목 응답을 지켜보며 남기므로 핸들러마다 코드를 넣지 않는다.
- 배포 빌드에는 목 서버가 들어가지 않는다(`main.tsx`의 DEV 분기, `vite.config.ts`의 `removeMockWorker`).
- 실제 서버를 연결할 때는 `.env.local`에 `VITE_ENABLE_MOCK=false`, `VITE_API_BASE_URL`을 둔다. 서버가 제공해야 할 API 계약은 `INTEGRATION.md`에 있다.

## 백엔드 (`server/`)

Spring Boot(Java 25, Gradle, PostgreSQL, Flyway)이며 인증, 부서, 직원만 구현했다. 실행 방법과 환경 변수는 `server/README.md`에 있다. 화면은 아직 이 서버에 연결하지 않았다.

```bash
cd server && ./gradlew test   # 임시 PostgreSQL로 실행
```

- API 계약의 기준은 `src/mocks/`의 핸들러와 화면의 zod 스키마다. 검증 규칙과 오류 문구를 목 서버와 맞춘다.
- 오류 응답은 `{ message, fieldErrors? }`다(`common/ApiException`).
- 권한은 컨트롤러에서 `Access.require`로 검사한다. 역할 정의 `roles.json`은 `src/auth/default-roles.ts`에서 뽑은 것이다.
