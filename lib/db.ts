// 📄 lib/db.ts
import "server-only"; // 🦄 이 파일은 서버에서만 → 클라이언트 컴포넌트에서 import하면 에러로 막아 줌 (DB 비밀번호 보호)
import { Pool } from "pg"; // 🦄 pg = PostgreSQL 접속 도구, Pool = 연결 묶음(재사용)
import { readFileSync } from "node:fs"; // 🦄 fs = file system(파일 시스템), readFileSync = 파일을 바로 읽기

const connectionString = process.env.DATABASE_URL; // 🦄 .env.local의 DB 주소
const caPath = process.env.DATABASE_SSL_CERT_PATH; // 🦄 SSL 인증서 파일 경로

/** Pool은 DB 연결을 재사용할 수 있는 객체 */
export const pool = new Pool({
  connectionString, // 🦄 connectionString: connectionString 줄임
  ssl: { rejectUnauthorized: true, ca: readFileSync(caPath!, "utf-8") }, // 🦄 SSL(보안 연결), ca = 인증서, ! = "값 있음 확실해"
  max: 5, // 🦄 연결 최대 5개까지
  connectionTimeoutMillis: 10000, // 🦄 10초(10000ms) 안에 연결 안 되면 포기
});

pool.on("error", (error) => console.error("DB pool 오류", error.message)); // 🦄 16번 줄: 연결 문제 생기면 터미널에 출력
