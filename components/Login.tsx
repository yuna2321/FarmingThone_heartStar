"use client";

import { useActionState } from "react";
import { login } from "../app/session";
import { Mascot } from "./Art";
import Sky from "./Sky";

export default function Login() {
  const [message, submit, busy] = useActionState(login, "");
  return (
    <>
      <Sky />
      <main className="panel login">
        <Mascot />
        <h1>마음별 키우기</h1>
        <form action={submit}>
          <label>
            아이디
            <input
              required
              name="username"
              autoComplete="username"
              maxLength={64}
              autoCapitalize="none"
              spellCheck={false}
            />
          </label>
          <label>
            비밀번호
            <input
              required
              name="password"
              type="password"
              autoComplete="current-password"
              maxLength={128}
            />
          </label>
          {message && <div role="alert">{message}</div>}
          <button className="gold" disabled={busy}>
            {busy ? "확인 중…" : "로그인"}
          </button>
        </form>
      </main>
    </>
  );
}

