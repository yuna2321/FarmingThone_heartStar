"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const name = "maeum_session";
const lifetime = 8 * 3600;
const encoder = new TextEncoder();

function safeEqual(left: string, right: string) {
  if (left.length !== right.length) return false;
  let different = 0;
  for (let index = 0; index < left.length; index++)
    different |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return different === 0;
}

async function signature(value: string) {
  const secret = process.env.MAEUM_KEY;
  if (!secret) return "";
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const bytes = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, encoder.encode(value)),
  );
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function authenticated() {
  const value = (await cookies()).get(name)?.value;
  if (!value || !process.env.MAEUM_KEY) return false;
  const [until, mac] = value.split(".");
  return (
    Number(until) > Date.now() &&
    /^[a-f0-9]{64}$/.test(mac) &&
    safeEqual(mac, await signature(until))
  );
}

export async function login(_: string, data: FormData) {
  const id = data.get("username");
  const password = data.get("password");
  const { MAEUM_PASSWORD, MAEUM_KEY } = process.env;
  if (!MAEUM_PASSWORD || !MAEUM_KEY)
    return "로그인 설정을 확인해 주세요.";
  if (
    typeof password !== "string" ||
    password.length > 128 ||
    !safeEqual(password, MAEUM_PASSWORD) ||
    id !== "farmsystems"
  )
    return "아이디와 비밀번호를 다시 확인해 주세요.";

  const until = String(Date.now() + lifetime * 1000);
  (await cookies()).set(name, until + "." + (await signature(until)), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: lifetime,
    secure: process.env.MAEUM_HTTPS !== "false",
  });
  redirect("/");
}

export async function logout() {
  (await cookies()).delete(name);
  redirect("/");
}

