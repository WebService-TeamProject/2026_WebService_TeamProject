# 게시글 API 실행

IntelliJ 실행 설정이나 터미널에 `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`를 지정한다. 해당 MariaDB 스키마에 `db/create-posts.sql`, `db/add-post-authors.sql`을 차례대로 적용한다. 작성자가 없는 기존 게시글은 공개 조회할 수 있으며 수정·삭제 권한은 부여되지 않는다.

Swagger에서 쓸 테스트 계정은 `maeum_users`에 등록한다. `htpasswd -nBC 12 test@example.com`으로 테스트 비밀번호의 BCrypt 해시를 만든 뒤 출력에서 이메일과 콜론을 제외한 해시만 저장한다.

```sql
INSERT INTO maeum_users (email, password_hash)
VALUES ('test@example.com', '<BCrypt 해시>');
```

`./gradlew bootRun`으로 실행하고 `http://localhost:8080/swagger-ui/index.html`에 접속한다. 목록·상세 조회는 바로 실행할 수 있다. 작성·수정·삭제는 **Authorize**에서 테스트 계정 이메일과 비밀번호를 입력한 뒤 실행한다. 작성·수정 요청에는 `category`, `title`, `body`를 넣는다. 카테고리는 `진로`, `학업`, `관계`, `일상` 중 하나를 사용한다.

배포 환경에서는 HTTP Basic 자격 증명 전송에 HTTPS를 사용한다.

## Google 회원가입·로그인

이 버전의 백엔드를 실행하기 전에 `db/add-post-authors.sql`을 적용한 MariaDB에 [Google 계정 스키마 SQL](db/add-google-accounts.sql)을 실행한다. 기존 계정 데이터는 유지된다.

Google Cloud의 웹 애플리케이션 OAuth 클라이언트에서 **승인된 리디렉션 URI**에 사용할 주소를 추가한다.

| 환경 | 등록할 주소 |
| --- | --- |
| 로컬 | `http://localhost:4178/login/oauth2/code/google` |
| 운영 | `https://2026webserviceteamproject-frontend.vercel.app/login/oauth2/code/google` |

로컬에서는 `http://localhost:4178`로 접속한다. 프런트에 접속한 주소와 콜백의 호스트 및 포트가 일치해야 같은 세션 쿠키를 쓸 수 있다. OAuth 요청을 서버가 처리하므로 Google Cloud의 **승인된 JavaScript 원본**은 이 흐름에 필요하지 않다.

로컬에서는 백엔드가 `.env`를 Spring properties 파일로 읽으므로 아래 형식으로 설정한다. 클라이언트 보안 비밀번호는 백엔드에만 저장한다.

```dotenv
spring.security.oauth2.client.registration.google.client-id=발급받은_클라이언트_ID
spring.security.oauth2.client.registration.google.client-secret=발급받은_클라이언트_보안_비밀번호
spring.security.oauth2.client.registration.google.redirect-uri=http://localhost:4178/login/oauth2/code/google
spring.security.oauth2.client.registration.google.scope=openid,email
```

운영에서는 Render 백엔드에 `SPRING_SECURITY_OAUTH2_CLIENT_REGISTRATION_GOOGLE_CLIENTID`, `SPRING_SECURITY_OAUTH2_CLIENT_REGISTRATION_GOOGLE_CLIENTSECRET`, `SPRING_SECURITY_OAUTH2_CLIENT_REGISTRATION_GOOGLE_REDIRECTURI`, `SPRING_SECURITY_OAUTH2_CLIENT_REGISTRATION_GOOGLE_SCOPE`를 환경변수로 등록한다. 콜백은 위 운영 주소를 사용한다.

설정 후 앱을 다시 실행한다. 처음 Google로 로그인하면 계정이 생성되고, 다음 로그인부터 기존 계정에 접속한다. 같은 이메일을 사용하는 기존 계정이 있다면 기존 이메일과 비밀번호로 로그인한다. Google 계정과 기존 계정의 연결은 별도 기능이다.

## 상담 API

로컬에서는 이 디렉터리의 `.env`를 읽습니다. 배포 환경에서는 같은 이름의 환경 변수를 백엔드에 등록합니다.

- **Groq**는 `GROQ_API_KEY` 또는 기존 변수 `GROP_API`를 사용합니다. 기본 모델은 `openai/gpt-oss-20b`이며 `GROQ_MODEL`로 변경할 수 있습니다.
- **Gemini**는 `GEMINI_API`를 사용합니다. 기본 모델은 `gemini-3.1-flash-lite`이며 `GEMINI_MODEL`로 변경할 수 있습니다.

키를 하나만 설정해도 상담을 사용할 수 있습니다. 두 키를 설정하면 Groq를 먼저 호출하고, 호출 실패 또는 빈 응답에는 Gemini를 한 번 호출합니다.

`GET /api/chat`은 CSRF 쿠키를 발급합니다. `POST /api/chat`은 계정 인증과 CSRF 헤더를 요구합니다. 답변 요청에는 최근 메시지와 선택한 게시글 내용이 포함됩니다. 상담 기록은 브라우저에 저장됩니다.
