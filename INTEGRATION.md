# 연결 안내

새 프로젝트를 실행하는 방법과 서버가 할 일을 설명한다.

생성기 버전: `0.1.0+91917a7-dirty`

## 포함된 모듈

- `base`: 프로젝트 뼈대
- `api`: API 요청
- `form-rhf`: React Hook Form
- `auth`: 인증
- `permission`: 권한
- `admin-shell`: 관리자 화면 틀
- `feedback`: 알림, 확인
- `tree-view`: 트리
- `department`: 조직
- `list-pagination`: 페이지네이션
- `search-filter`: 검색, 필터링
- `employee`: 직원
- `appointment`: 인사 발령
- `certificate`: 증명서 발급
- `approval`: 결재
- `attendance`: 근태
- `payroll`: 급여
- `expense`: 경비와 예산
- `partner`: 거래처
- `item`: 품목
- `inventory`: 재고
- `supply`: 부서별 공급
- `asset`: 장비·자산
- `maintenance`: 유지보수
- `document`: 문서함
- `global-search`: 통합검색
- `admin-account`: 관리자 계정
- `excel`: 엑셀
- `audit-log`: 감사 로그
- `training`: 교육
- `contract`: 계약 관리
- `board`: 게시판
- `home-cards`: 대시보드
- `responsive`: 반응형
- `summary-card`: 요약 카드
- `chart`: 차트
- `date-range`: 기간 선택
- `error-pages`: 오류 화면
- `bulk-action`: 일괄 작업
- `region`: 지역 선택

## 필요 환경

- 프레임워크 타깃: react-vite
- React 19.2.7 이상, Node 22.22 이상 (React Router 8의 요구)
- TypeScript 5.5 이상
- 라우터는 필요 없다(라우터 링크는 renderLink로 연결)
- API 클라이언트(api 모듈)를 DepartmentClientContext.Provider로 넘겨야 한다
- TanStack Query의 QueryClientProvider 안에서 써야 한다
- React Router 8의 BrowserRouter 또는 createBrowserRouter
- API 클라이언트(api 모듈)를 EmployeeClientContext.Provider로 넘겨야 한다
- TanStack Query의 QueryClientProvider와 React Router 안에서 써야 한다
- API 클라이언트(api 모듈)를 AppointmentClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 CertificateClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 ApprovalClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 AttendanceClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 PayrollClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 ExpenseClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 PartnerClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 ItemClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 InventoryClientContext.Provider로 넘겨야 한다
- 입고 등록은 품목 모듈과 같은 서버의 GET /items를 쓴다
- API 클라이언트(api 모듈)를 SupplyClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 AssetClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 MaintenanceClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 DocumentClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 SearchClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 AdminAccountClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 AuditLogClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 TrainingClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 ContractClientContext.Provider로 넘겨야 한다
- API 클라이언트(api 모듈)를 BoardClientContext.Provider로 넘겨야 한다
- Recharts 방식(engine-recharts)은 Recharts 3 (React 16.8 이상)

## 설치할 의존성

- `@hookform/resolvers@^7.0.10`
- `@tanstack/react-query@^5.108.4`
- `fflate@^0.8.3`
- `react@^19.3.1`
- `react-dom@^19.3.1`
- `react-hook-form@^7.92.0`
- `react-router@^8.5.3`
- `zod@^4.6.7`

## 환경 변수

아래 파일은 환경 변수를 Vite 방식(`import.meta.env`)으로 읽는다. Vite가 아닌 번들러를 쓰면 이 파일들의 읽는 줄만 그 번들러의 방식(예: `process.env`)으로 바꾼다.

- `src/main.tsx`
- `src/db/mocks/mock-config.ts`
- `src/api/http-client-instance.ts`
- `src/auth/auth-instance.ts`
- `src/app/features/login-page.tsx`

## 보안 교체 지점

아래 파일이 보안 규칙을 담는다. 다른 파일은 이 파일의 함수를 불러 쓰므로, 규칙을 바꾸거나 취약점 공지에 맞춰 고칠 때는 이 파일만 바꾸면 된다. 파일 첫 줄에 `@security` 표시가 있어 프로젝트에서 `@security`로 검색하면 모두 찾을 수 있다.

- `src/auth/secure-url.ts`: 인증 요청의 HTTPS 강제
- `src/auth/token-store.ts`: 액세스 토큰 보관 위치(메모리)
- `src/auth/return-path.ts`: 로그인 후 복귀 경로(외부 주소로 이동하는 것 차단)
- `src/utils/sort-params.ts`: 주소의 정렬 값은 허용한 열 이름만 받는다

취약점 공지가 나오면:

1. `npm audit`(또는 `pnpm audit`, `bun audit`)로 영향받는 패키지를 확인하고 그 패키지만 고친 버전으로 올린다.
2. 생성 코드는 브라우저에서 도는 화면 코드다. React Server Components와 서버 함수를 쓰지 않으므로, 서버에서 실행되는 React 기능의 취약점은 생성 코드에 직접 해당하지 않는다. 프로젝트가 서버 렌더링 프레임워크(Next.js 등)를 쓰면 그 프레임워크의 공지를 따른다.
3. 화면의 검사는 서버 검사를 대신하지 않는다. 서버(PHP, Node, Java 등)는 입력 검증, 권한 확인, HTML 정화, 업로드 파일 검사를 따로 해야 한다.

## 백엔드에 필요한 것

- REST 엔드포인트와 메서드별 응답 형식 합의(계약은 타입과 응답 예시)
- 오류 응답은 기본으로 message와 선택적 fieldErrors를 가진 형태를 가정한다. 형식이 다르면 변환 함수를 고친다
- 서버도 같은 규칙으로 검증(프론트 검증은 차단 수단이 아님)
- 검증 실패 응답에 필드별 오류(fieldErrors)를 포함
- 비밀번호 정책(복잡도, 로그인 시도 제한)은 서버에서 검증
- 액세스 토큰 발급
- httpOnly 쿠키로 리프레시 토큰 발급
- 갱신 엔드포인트 제공
- 매 요청 검증
- CORS 허용(credentials)과 쿠키 SameSite, Secure 설정(프론트와 백엔드 도메인이 다를 때)
- 평평한 목록(id, parentId, 순서) 응답
- GET, POST /departments, PUT /departments/{id}: 부서 목록(id, parentId, name, active, memberCount?, leader?, 목록 순서가 화면 순서), 쓰기 권한과 이름 검증은 서버가 최종 판단
- 페이지 번호와 페이지당 개수를 받아 해당 항목과 전체 개수를 응답
- 검색어(q)와 일치 조건(match: contains, exact)을 쿼리 파라미터로 받아 처리
- GET, POST /employees, GET, PUT /employees/{id}: 사번은 서버가 부여하고 쓰기 권한, 필수 항목, 형식은 서버가 최종 검증
- 목록은 처음에 재직자(status=active)만 보이며 재직, 퇴사, 전체를 바꿔 볼 수 있다
- GET /employees?q: 이름, 사번, 이메일에서 검색
- 발령일에 직원의 부서, 직급을 바꾸고 이전 값을 이력으로 남긴다
- 발급 번호를 정하고, 본인 것만 발급하도록 확인한다
- POST /approvals: 신청자는 로그인 정보로 정하고, 결재자와 양식 항목은 서버가 다시 검증한다
- 결재 차례, 회수 조건, 열람 범위는 서버가 최종 판단한다
- 출퇴근 시각은 서버 시각을 기준으로 기록
- 최종 승인된 휴가만 연차에서 뺀다
- 공제 요율은 서버가 관리하고 계산한다
- 근태가 있으면 초과 시간을 반영해 계산한다
- 마감 뒤에는 수정을 막는다
- 본인 명세서만 조회하도록 서버에서 확인
- 마감한 급여로만 전표를 만든다
- 지급은 한 번만 되며 담당자 권한을 확인한다
- 사용액은 최종 승인된 지출만 센다
- GET, POST /partners, GET, PUT /partners/{id}, PUT /partners/{id}/active({ active }): 거래처 코드는 서버가 부여하고 쓰기 권한, 필수 항목, 매입처와 매출처 중 하나는 참인지는 서버가 최종 검증
- 사업자등록번호는 숫자 10자리(해외 거래처는 비워 둠)이며 형식과 중복 검사는 서버가 다시 한다. 폐지한 거래처의 수정은 서버가 거부(409)
- GET /partners?q&type(supplier, customer): 상호, 거래처 코드, 사업자등록번호에서 검색
- GET, POST /items, GET, PUT /items/{id}, PUT /items/{id}/active({ active }): 품목 코드는 서버가 부여하고 쓰기 권한, 필수 항목, 단가 범위는 서버가 최종 검증
- 분류 선택지 GET /item-categories, 단위 선택지 GET /units. 폐지된 분류, 단위의 선택과 폐지한 품목의 수정은 서버가 거부
- GET /items?q&type(goods, product, material, supply): 품목명, 품목 코드, 규격에서 검색
- GET, POST /item-categories, PUT /item-categories/{id}, PUT /{id}/move({ parentId, index }), PUT /{id}/active: 순환 이동, 폐지한 분류 아래 이동, 사용 중인 품목이 있는 분류의 폐지는 서버가 거부
- GET, POST /units, PUT /units/{id}/active: 사용 중인 품목이 있는 단위의 폐지는 서버가 거부
- GET, POST /warehouses, PUT /warehouses/{id}/active, POST /warehouses/{id}/locations: 창고 코드 중복과 쓰기 권한은 서버가 최종 검증
- GET /stocks?item&lot&warehouse&expiring&shortage&sort&dir&page&size: 한 줄은 품목 × 제조번호 × 창고·위치. 재고 수량은 입출고 기록으로 서버가 계산한다
- POST /stock-movements({ type: "receive", ... }): 수량 범위, 폐지한 품목·창고 거부, 이력 기록과 재고 반영의 트랜잭션은 서버가 최종 처리
- GET /stock-movements?page&size: 이력은 지우거나 고치는 API가 없다
- GET, POST /purchase-orders, POST /purchase-orders/{id}/cancel: 입고 요청의 orderId로 받은 수량을 서버가 갱신하고, 남은 수량을 넘는 입고를 거부한다
- GET /reorder-suggestions: 만료 재고와 미입고 발주를 반영한 제안 수량을 서버가 계산한다. 승인은 POST /purchase-orders
- POST /stock-movements({ type: "release", ... }): 가용 수량을 넘는 출고와 음수 재고는 서버가 거부한다
- POST /stock-movements({ type: "transfer", ... }): 출발지 차감과 도착지 증가를 한 트랜잭션으로 처리한다
- POST /stock-movements({ type: "adjust", ... }): 조정 사유와 작업자를 기록하고, 그 사이 수량이 바뀌었으면 거절한다
- PUT /safety-stocks/{itemId}({ safetyStock }): 쓰기 권한은 서버가 검증한다
- 요청자를 로그인한 사용자로 기록한다
- 재고 차감을 한 트랜잭션으로 처리한다
- 지급한 수량을 부서와 품목별로 집계한다
- 관리 번호를 겹치지 않게 정하고 폐기한 자산의 수정을 막는다
- 위치가 바뀌면 이동 기록을 남긴다
- 실사는 한 번에 하나만 진행하고 마감한 실사는 막는다
- 접수하면 장비를 고장 상태로 바꾼다
- 지시한 접수만 완료하고 장비 상태를 되돌린다
- 점검 완료일에서 주기만큼 뒤를 다음 점검일로 정한다
- 파일 형식과 크기를 서버가 다시 검증한다
- 새 파일을 올려도 이전 버전을 지우지 않는다
- 검색 결과를 로그인한 사용자의 권한으로 거른다
- 근무 인원 확인: GET /approvals/{id}는 휴가를 결재할 차례인 사람에게만 `coverage: { linked, shortages: [{ date, shift, remaining, minimum }] }`를 함께 준다. 부족한 근무가 있으면 POST /approvals/{id}/decision의 승인에도 사유가 필요하다(400 fieldErrors.reason). 근태 설정에는 `minimumStaff: { day, evening, night }`(0~100, 0은 확인 안 함)가 있다
- GET /admin-accounts/employees: 계정에 연결할 재직자 `[{ id, name, departmentName }]`. 계정의 `employeeId`(빈 글자는 연결 없음)는 직원 한 명당 계정 하나만 연결한다(409 fieldErrors.employeeId)
- GET /admin-accounts/roles, GET, POST /admin-accounts, PATCH /admin-accounts/{id}: 관리 권한, 입력 검증, 아이디 중복(409 fieldErrors.loginId), 마지막 관리자의 강등 거부, 임시 비밀번호 발급과 전달을 서버가 최종으로 책임진다
- POST /admin-accounts/{id}/lock, /unlock: 본인과 마지막 관리자의 잠금 거부, 잠금 때 세션 정리, 로그인 실패 횟수 제한과 잠금 상태 관리
- POST /admin-accounts/{id}/reset-password: 임시 비밀번호 발급 또는 재설정 메일, 첫 로그인 때 변경 강제, 기존 세션 정리
- GET /admin-accounts/{id}/login-history: 로그인 시도 기록 저장과 조회(최신순, 관리 권한 확인)
- 내려받는 자료의 조회 권한을 서버가 확인한다
- 등록 요청마다 서버가 권한과 값을 검증한다
- 서버도 같은 규칙으로 검증한다
- 로그인 사용자 식별과 작업 기록은 서버가 담당
- 정원을 넘는 신청과 승인을 막는다
- 같은 직원의 중복 신청을 막고 교육일 전의 수료 처리를 거절한다
- 재직 중인 직원만 센다
- 종료일이 시작일보다 이른 계약을 막고 첨부는 권한이 있는 사람에게만 내려 준다
- 갱신하면 이전 기간을 이력에 남긴다
- 수정은 작성자만, 삭제는 작성자와 관리자만 한다
- 댓글 삭제는 작성자와 관리자만 한다
- 건수는 로그인한 사용자의 권한으로 걸러 서버가 센다
- 카드에 보일 값 응답(예: { "value": 1234, "previous": 1100, "series": [1, 2, 3] })
- 기간별, 항목별로 집계한 값을 내려 주는 API(화면에 그릴 만큼만 집계하고 권한이 있는 데이터만 집계한다)
- 시작일과 종료일을 YYYY-MM-DD로 받고, 시간대 해석과 최대 기간은 서버도 검증
- 점검 중임을 알려 주는 방법(설정 값, 503 응답 등)은 직접 정한다
- 여러 건을 한 번에 처리하는 API와 건별 성공, 실패 결과(권한과 대상 존재 여부를 건별로 확인)
- GET /dashboard/hr: 인사 현황 집계(재직 인원, 올해·작년 입사와 퇴사, 사용 중인 부서 수, 부서별 재직 인원, 연도별 입사·퇴사 추이). 홈 대시보드가 쓴다. 서버가 조회 권한을 검사하고 아래 형태로 답한다(화면의 권한 가드는 편의일 뿐이다)
- 응답 예: { asOf, period: { current: "올해", previous: "작년" }, headcount, joined: { current, previous }, left: { current, previous }, activeDepartments?, headcountByDepartment?: [{ name, count }], trend: { labels, joined: [], left: [] } }. joined는 입사와 재입사를 합친 수이고 월별로 보이려면 period와 trend.labels만 바꾼다. 계약과 다르면 화면은 0으로 바꾸지 않고 오류를 보인다

회계 원장

- GET /accounting/accounts: 계정과목 [{ code, name, type }] (고정 목록)
- GET /accounting/journals?month: 그달 전표 [{ id, date, description, source(manual, payroll, reversal), lines: [{ accountCode, accountName, detail, debit, credit }] }]
- POST /accounting/journals({ date, description, lines: [{ accountCode, debit, credit }] }): 2~20줄, 한 줄은 차변과 대변 중 한쪽만, 차변 합과 대변 합이 다르면 400
- GET /accounting/trial-balance?month: 그달 말까지의 { rows: [{ code, name, type, debit, credit, balance }], totalDebit, totalCredit }
- GET /accounting/accounts/{code}/ledger?month: { account, opening, lines: [{ journalId, date, description, debit, credit, balance }] }
- 급여를 마감하면 전표를 만들고, 마감을 취소하면 지우지 않고 반대 전표를 남긴다

## 실행 방법

고른 기능은 이미 연결되어 있다. 의존성은 package.json에 적혀 있다.

```
bun install
bun run dev
```

API 기본 주소는 .env의 VITE_API_BASE_URL에서 바꾼다.

## 다시 생성할 때

`emp-creator.lock.json`은 이번에 생성한 생성기 버전, 모듈, 옵션과 파일별 내용 해시를 기록한다. 지우지 말고 프로젝트에 함께 커밋한다.

- 기능을 더하거나 생성기를 새 버전으로 다시 생성할 때는 먼저 변경 사항을 커밋하고, 같은 선택으로 생성한다.
- 새 lock 파일과 이전 lock 파일을 비교하면 생성기가 바꾼 파일을 알 수 있다. 내가 고친 파일의 해시가 이전 lock과 다르면 그 파일은 직접 합친다.
- 생성 파일의 본문에는 버전 표시를 넣지 않는다. 직접 고친 코드와 `git diff`가 섞이지 않게 하기 위해서다.
