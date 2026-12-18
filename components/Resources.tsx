import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { directory, register, type Facility } from "../api/places";
import "leaflet/dist/leaflet.css";
import "./station.css";
const MapView = dynamic(() => import("./PinMap"), {
  ssr: false,
  loading: () => <p>지도를 펼치는 중…</p>,
});
const groups: Record<string, [string, RegExp]> = {
  상담: ["정신건강복지센터", /아동|청소년|정서/],
  가족: ["지역아동센터", /가족|부모|가정/],
  창작: ["지역아동센터", /미술|예술|문화|창작/],
  놀이: ["지역아동센터", /놀이|체육|활동/],
  돌봄: ["지역아동센터", /돌봄|방과후/],
  또래: ["지역아동센터", /또래|관계|사회성/],
};
function options(values: string[]) {
  return Array.from(new Set(values))
    .sort((a, b) => a.localeCompare(b, "ko"))
    .map((x) => <option key={x}>{x}</option>);
}
export default function Resources({
  service = "",
  admin = false,
  child = false,
}: {
  service?: string;
  admin?: boolean;
  child?: boolean;
}) {
  const [all, set] = useState<Facility[]>([]),
    [region, R] = useState(""),
    [area, A] = useState(""),
    [query, Q] = useState(""),
    [kind, K] = useState(""),
    [page, P] = useState(0),
    [tab, T] = useState(service ? "추천" : "전체"),
    [active, select] = useState(""),
    [msg, M] = useState(""),
    [busy, B] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    directory()
      .then(set)
      .catch(() => M("시설을 불러오지 못했습니다. 다시 로그인해 주세요."));
  }, []);
  const add = admin && tab === "등록";
  const regional = useMemo(
    () => all.filter((p) => !region || p.region === region),
    [all, region],
  );
  const goal = groups[service];
  const filtered = useMemo(() => {
    const base = regional.filter(
      (p) =>
        (!area || p.area === area) &&
        (!kind || p.type === kind) &&
        [p.name, p.address, p.info, p.type].join(" ").includes(query.trim()),
    );
    if (!goal || tab !== "추천") return base;
    const score = (p: Facility) =>
      Number(p.type === goal[0]) * 2 + Number(goal[1].test(p.info));
    return base
      .filter(
        (p) =>
          p.type === goal[0] ||
          (!/중독|자살/.test(p.type) && goal[1].test(p.info)),
      )
      .sort((a, b) => score(b) - score(a));
  }, [regional, area, kind, query, goal, tab]);
  const listed = useMemo(
    () => filtered.slice(page * 5, page * 5 + 5),
    [filtered, page],
  );
  const focus = listed.find((p) => p.id === active) || listed[0];
  function reset() {
    P(0);
    select("");
  }
  function switchTab(t: string) {
    T(t);
    reset();
    K("");
    Q("");
    M("");
  }
  const locate = useCallback((lat: number, lng: number) => {
    const f = form.current;
    if (f) {
      f.lat.value = lat.toFixed(7);
      f.lng.value = lng.toFixed(7);
    }
  }, []);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    B(true);
    try {
      const res = await register(new FormData(e.currentTarget));
      if (res.facility) {
        const p = res.facility;
        set((old) => [p, ...old]);
        switchTab("전체");
        R(p.region);
        A(p.area);
        Q(p.name);
        select(p.id);
        M(p.name + " 등록 완료");
      } else M(res.error || "저장 실패");
    } catch {
      M("저장하지 못했습니다. 로그인 상태를 확인하세요.");
    } finally {
      B(false);
    }
  }
  return (
    <div className="station">
      <h2>{child ? "추천 복지시설" : "우주정거장 · 복지기관"}</h2>
      <div className="stationTabs">
        {[...(service ? ["추천"] : []), "전체", ...(admin ? ["등록"] : [])].map(
          (t) => (
            <button
              key={t}
              aria-pressed={tab === t}
              onClick={() => switchTab(t)}
            >
              {t === "등록"
                ? "시설 추가"
                : t === "전체"
                  ? "전체 시설"
                  : "맞춤 추천"}
            </button>
          ),
        )}
      </div>
      {msg && <p role="status">{msg}</p>}
      {tab === "추천" && goal && (
        <p>
          ‘{service}’ 활동과 관련된 {goal[0]} 또는 관련 서비스를 찾았어요.{" "}
          {child
            ? "가까운 곳을 어른과 함께 골라 봐."
            : "기관에 대상 연령과 프로그램을 문의하세요."}
        </p>
      )}
      <div className="filters">
        <select
          aria-label="시도"
          value={region}
          onChange={(e) => {
            R(e.target.value);
            A("");
            reset();
          }}
        >
          <option value="">전국</option>
          {options(all.map((p) => p.region))}
        </select>
        <select
          aria-label="시군구"
          value={area}
          onChange={(e) => {
            A(e.target.value);
            reset();
          }}
        >
          <option value="">시·군·구 전체</option>
          {options(regional.map((p) => p.area))}
        </select>
        {tab === "전체" && (
          <select
            aria-label="시설 유형"
            value={kind}
            onChange={(e) => {
              K(e.target.value);
              reset();
            }}
          >
            <option value="">모든 유형</option>
            {options(all.map((p) => p.type))}
          </select>
        )}
        <input
          type="search"
          aria-label="시설 찾기"
          placeholder="시설명 또는 주소"
          value={query}
          onChange={(e) => {
            Q(e.target.value);
            reset();
          }}
        />
      </div>
      {add && (
        <p>
          지도에서 위치를 누르면 아래 위도와 경도가 채워집니다. 주소와 위치가
          일치하는지 확인하세요.
        </p>
      )}
      <MapView
        places={listed}
        active={active}
        select={select}
        locate={add ? locate : undefined}
      />
      {add ? (
        <form className="newPlace" ref={form} onSubmit={submit}>
          {[
            ["name", "시설명"],
            ["type", "시설 유형"],
            ["region", "시·도"],
            ["area", "시·군·구"],
            ["address", "주소"],
            ["lat", "위도"],
            ["lng", "경도"],
            ["phone", "전화번호"],
            ["info", "제공 서비스"],
          ].map(([n, l], i) => (
            <label key={n}>
              {l}
              {i < 7 ? " *" : ""}
              <input
                name={n}
                list={["region", "area", "type"].includes(n) ? n : undefined}
                required={i < 7}
                maxLength={200}
                type={n === "lat" || n === "lng" ? "number" : "text"}
                step="any"
                defaultValue={
                  n === "region" ? region : n === "area" ? area : ""
                }
              />
            </label>
          ))}
          <datalist id="type">{options(all.map((p) => p.type))}</datalist>
          <datalist id="region">{options(all.map((p) => p.region))}</datalist>
          <datalist id="area">{options(regional.map((p) => p.area))}</datalist>
          <button disabled={busy} className="gold">
            시설 저장
          </button>
        </form>
      ) : (
        <>
          {focus ? (
            <>
              <div className="placeInfo" aria-live="polite">
                <strong>{focus.name}</strong> · {focus.type}
                <br />
                {focus.address}
                <br />
                {focus.phone && <span>{focus.phone} · </span>}
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={
                    "https://www.openstreetmap.org/?mlat=" +
                    focus.lat +
                    "&mlon=" +
                    focus.lng +
                    "#map=17/" +
                    focus.lat +
                    "/" +
                    focus.lng
                  }
                >
                  큰 지도 ↗
                </a>
                {!child && (
                  <>
                    <p>{focus.info}</p>
                    <small>
                      {focus.source} {focus.date}
                    </small>
                  </>
                )}
              </div>
              <div className="pinList">
                {listed.map((p, i) => (
                  <button
                    key={p.id}
                    aria-pressed={p.id === focus.id}
                    onClick={() => select(p.id)}
                  >
                    {i + 1}. {p.name} · {p.area}
                  </button>
                ))}
              </div>
              <div className="pager">
                <button disabled={!page} onClick={() => P(page - 1)}>
                  이전
                </button>
                {page + 1} / {Math.ceil(filtered.length / 5)} ·{" "}
                {filtered.length}곳
                <button
                  disabled={(page + 1) * 5 >= filtered.length}
                  onClick={() => P(page + 1)}
                >
                  다음
                </button>
              </div>
            </>
          ) : (
            <p>
              {all.length
                ? "일치하는 시설이 없어요. 전체 시설이나 다른 지역을 선택해 주세요."
                : "시설을 확인하고 있어요."}
            </p>
          )}
          <small>
            마음별 지도핀 주소보완 CSV · 관리자 추가 자료
            <br />
            지도에는 현재 목록의 시설을 최대 5곳까지 표시합니다.
          </small>
        </>
      )}
    </div>
  );
}

