# 관리자 프로그램

## 처음 실행

[Bun](https://bun.sh)과 Node.js 22.22 이상이 필요하다.

```bash
bun install
bun run dev
```

터미널에 나오는 주소(보통 `http://localhost:5173`)를 연다. 개발 서버에서는 가짜 서버(목)가 응답하므로 백엔드 없이 화면을 써 볼 수 있다.

로그인 기능을 넣었다면 로그인 화면에 안내된 시험 계정으로 들어간다. 비밀번호는 모두 `Admin1234!`다. 아이디는 대소문자를 구분하며, 권한 기능을 넣은 구성에서는 보통 `ADMIN`이다. 이 계정은 가짜 서버에만 있다.

| 명령어 | 설명 |
|---|---|
| `bun run dev` | 개발 서버 |
| `bun run build` | 타입 검사와 빌드 |
| `bun run preview` | 빌드 결과 확인 (가짜 서버 없이 실행되므로 백엔드가 필요하다) |

## 실제 서버 연결

1. 서버가 제공해야 하는 API를 `INTEGRATION.md`에서 확인해 만든다.
2. 이 폴더에 `.env.local` 파일을 만든다. 이 파일은 커밋되지 않는다.

   ```
   VITE_ENABLE_MOCK=false
   VITE_API_BASE_URL=/api
   ```

3. 백엔드가 다른 포트에서 실행되면 `vite.config.ts`의 `defineConfig` 설정에 프록시를 더한다. 아래는 4000번 포트일 때다. `server` 항목이 이미 있으면 그 안의 `proxy`에 한 줄을 더한다.

   ```ts
   server: { proxy: { '/api': 'http://localhost:4000' } },
   ```

4. `bun run dev`를 다시 실행한다.

권한은 화면에서 메뉴와 버튼을 숨길 뿐이다. 서버가 요청마다 로그인과 권한을 확인해야 한다.

## 배포

1. `bun run build`를 실행하면 `dist/` 폴더가 만들어진다.
2. `dist/`를 정적 호스팅에 올린다.
3. 화면 주소로 바로 들어와도 열리도록, 없는 경로는 `index.html`을 돌려주게 설정한다.
4. 백엔드 주소가 다르면 빌드하기 전에 `VITE_API_BASE_URL`에 그 주소(`https://...`)를 넣고, 서버에서 CORS를 허용한다.

## 자주 겪는 문제

| 증상 | 확인할 것 |
|---|---|
| 실제 서버를 연결했는데 예시 데이터가 보인다 | `.env.local`에 `VITE_ENABLE_MOCK=false`를 넣고 개발 서버를 다시 실행했는지 |
| 요청이 404다 | `VITE_API_BASE_URL`과 프록시 경로, 서버의 경로 앞부분(`/api`)이 같은지 |
| 로그인 뒤 메뉴가 비어 있다 | 서버의 로그인 응답에 `permissions`가 있는지 |
| 새로고침하면 로그아웃된다 | 서버가 로그인 쿠키를 내려 주는지 |

## 구조

- `src/app/`: 관리자 틀(라우트, 사이드바, 헤더)
- `src/features/`: 기능별 연결과 등록 목록(`index.ts`)
- `src/app/styles.css`: 색과 간격 변수(`--emp-*`)와 기본 스타일
- `src/mocks/`: 개발용 가짜 서버. 배포 빌드에는 들어가지 않는다
- `.env`: API 기본 주소. 비밀 값은 넣지 않는다
- `INTEGRATION.md`: 서버가 할 일과 기능별 안내
