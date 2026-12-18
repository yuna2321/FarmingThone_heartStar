"use server";

import { env } from "cloudflare:workers";
import { authenticated } from "../app/session";
import places from "../data/facilities.json";

export type Facility = {
  id: string;
  name: string;
  type: string;
  region: string;
  area: string;
  address: string;
  phone: string;
  info: string;
  lat: number;
  lng: number;
  source: string;
  date: string;
};

async function extras(): Promise<Facility[]> {
  const result = await env.DB!.prepare(
    `SELECT id, name, type, region, area, address, phone, info, lat, lng, source, date
     FROM added_facilities ORDER BY rowid DESC`,
  ).all<Facility>();
  return result.results;
}

export async function directory(): Promise<Facility[]> {
  if (!(await authenticated())) throw Error("Login required");
  return [...(await extras()), ...(places as Facility[])];
}

export async function register(data: FormData) {
  if (!(await authenticated())) return { error: "다시 로그인해 주세요." };
  const field = (key: string) => String(data.get(key) ?? "").trim();
  const facility: Facility = {
    id: crypto.randomUUID(),
    name: field("name"),
    type: field("type"),
    region: field("region"),
    area: field("area"),
    address: field("address"),
    phone: field("phone"),
    info: field("info"),
    lat: Number(field("lat")),
    lng: Number(field("lng")),
    source: "관리자 등록",
    date: new Date().toISOString().slice(0, 10),
  };
  if (
    !facility.name ||
    !facility.address ||
    !facility.area ||
    !facility.region ||
    !facility.type ||
    !(facility.lat >= 33 && facility.lat <= 39) ||
    !(facility.lng >= 124 && facility.lng <= 132) ||
    Object.values(facility).some((value) => String(value).length > 500)
  )
    return { error: "필수 항목과 지도 좌표를 확인해 주세요." };

  const duplicate = await env.DB!.prepare(
    "SELECT id FROM added_facilities WHERE name = ? AND address = ? LIMIT 1",
  )
    .bind(facility.name, facility.address)
    .first();
  if (
    duplicate ||
    (places as Facility[]).some(
      (place) =>
        place.name === facility.name && place.address === facility.address,
    )
  )
    return { error: "같은 이름과 주소의 시설이 이미 있습니다." };

  try {
    await env.DB!.prepare(
      `INSERT INTO added_facilities
       (id, name, type, region, area, address, phone, info, lat, lng, source, date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        facility.id,
        facility.name,
        facility.type,
        facility.region,
        facility.area,
        facility.address,
        facility.phone,
        facility.info,
        facility.lat,
        facility.lng,
        facility.source,
        facility.date,
      )
      .run();
    return { facility };
  } catch {
    return { error: "시설을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
}

