# Vercel + Render + Neon 배포

화면은 Vercel, 서버는 Render(Docker), DB는 Neon(PostgreSQL)에 둔다. Vercel이 `/api` 요청을 Render로 전달하므로 브라우저에는 주소가 하나로 보인다. 로그인 갱신 쿠키가 `SameSite=Strict`이고 CORS를 열지 않았으므로 화면이 Render 주소를 직접 부르면 안 된다.

## 1. Neon: DB 만들기

프로젝트를 만들고 접속 정보를 확인한다. 지역은 Render 서버와 가까운 곳으로 고른다.

## 2. Render: 서버 만들기

GitHub 저장소를 연결해 Web Service를 만든다.

| 항목 | 값 |
|---|---|
| Language | Docker |
| Dockerfile Path | `deploy/server.Dockerfile` |
| Docker Build Context Directory | `server` |
| Health Check Path | `/api/actuator/health` |

환경 변수는 Render 화면에 직접 입력한다. 비밀 값은 저장소에 적지 않는다.

| 이름 | 값 |
|---|---|
| `DB_URL` | `jdbc:postgresql://<Neon 호스트>/<DB 이름>?sslmode=require` |
| `DB_USERNAME`, `DB_PASSWORD` | Neon 접속 계정 |
| `APP_JWT_SECRET` | 32바이트 이상의 무작위 값 |
| `APP_SEED_ADMIN_PASSWORD` | ADMIN 계정 비밀번호 |
| `APP_DEMO_PASSWORD` | 체험 계정 비밀번호(화면에 공개된다) |
| `APP_SEED_SAMPLE_DATA` | `true` |
| `APP_COOKIE_SECURE` | `true` |
| `APP_FORWARD_HEADERS` | `native` |
| `TZ` | `Asia/Seoul` |
| `PORT` | `4000` |

## 3. vercel.json에 서버 주소 넣기

저장소 루트 `vercel.json`의 `RENDER_SERVICE_NAME`을 Render 서비스 이름으로 바꾸고 push한다.

## 4. Vercel: 화면 만들기

저장소를 가져온다(Framework Preset: Vite). 환경 변수 `VITE_DEMO_PASSWORD`에 `APP_DEMO_PASSWORD`와 같은 값을 넣는다. 빌드할 때 화면에 들어가므로 값을 바꾸면 다시 배포한다.

저장소를 GitHub 계정 연결 없이 주소로만 연결하면 push해도 다시 배포되지 않는다. Render 화면에서 직접 배포하거나 계정에 GitHub를 연결한다.

## 5. 확인

- `https://<Vercel 주소>/api/actuator/health`가 `{"status":"UP"}`이다.
- 체험 계정으로 로그인하고 새로고침해도 로그인이 유지된다.
- 직원 계정으로 결재를 요청하면 팀장 화면에 알림이 뜬다.

## 알아 둘 점

- Render 무료 서버는 요청이 없으면 잠들고, 첫 접속은 깨어나는 동안 느리다.
- Render 무료 서버의 로컬 파일은 다시 배포하면 사라진다. 임시 비밀번호를 남기는 `outbox`도 해당한다.
- 데이터를 처음 상태로 되돌리려면 Neon DB를 새로 만들고 서버를 다시 시작한다.
