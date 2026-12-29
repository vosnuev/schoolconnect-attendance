// 사용법: npm run admin:hash  (입력한 비밀번호는 화면에 표시되지 않습니다)
import { createInterface } from "node:readline";
import { hashPassword } from "../server/auth.js";

if (process.stdin.isTTY) process.stderr.write("새 관리자 비밀번호: ");
const rl = createInterface({ input: process.stdin, terminal: process.stdin.isTTY, output: undefined });
rl.once("line", (password) => {
  rl.close();
  if (password.length < 12) {
    console.error("\n비밀번호는 12자 이상이어야 합니다.");
    process.exit(1);
  }
  console.log(`\n${hashPassword(password)}`);
});
