# 마음, 쉼

고민을 익명으로 나누는 웹서비스입니다. 게시글은 학교 MariaDB에 저장됩니다.

**운영 사이트** [마음, 쉼 바로가기](https://2026webserviceteamproject-frontend.vercel.app)

## 설치

JDK 17과 Node.js 20 이상이 필요합니다. 프로젝트를 클론한 뒤 루트에서 실행합니다.

```sh
npm --prefix frontend ci
```

## 실행

1. 팀에서 처음 DB를 준비할 때 [게시글 테이블 SQL](backend/backend/db/create-posts.sql)과 [작성자 테이블 SQL](backend/backend/db/add-post-authors.sql)을 순서대로 실행합니다.
2. `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`를 실행 환경에 설정합니다. 상담을 사용하려면 [Groq·Gemini 설정](backend/backend/README.md#상담-api)에 따라 API 키를 지정합니다. 그런 다음 백엔드를 실행합니다.

   ```sh
   cd backend/backend
   SERVER_PORT=8083 ./gradlew bootRun
   ```

3. 새 터미널에서 프로젝트 루트로 이동해 프론트를 실행합니다.

   ```sh
   npm --prefix frontend run build
   npm --prefix frontend run dev
   ```

[Google 회원가입·로그인 설정](backend/backend/README.md#google-회원가입로그인)에서 로컬과 운영 콜백 주소를 확인할 수 있습니다.
