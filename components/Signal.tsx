import { useEffect, useRef, useState } from "react";
type Signal = { time: number; feeling: string; seen: string[] };
const key = "star:help:v1";
function load(): Signal | null {
  const item = JSON.parse(localStorage.getItem(key) || "null");
  return item &&
    typeof item.feeling === "string" &&
    Number.isFinite(item.time) &&
    Array.isArray(item.seen)
    ? item
    : null;
}
export function BlackHole() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [message, set] = useState("");
  function send(feeling: string) {
    try {
      const prev = load();
      localStorage.setItem(
        key,
        JSON.stringify({
          time: Date.now(),
          feeling: feeling || (!prev?.seen.length ? prev?.feeling : "") || "",
          seen: [],
        }),
      );
      set(
        feeling
          ? "네 마음을 리포트에 남겼어."
          : "도움이 필요하다는 표시를 남겼어.",
      );
    } catch {
      set("표시를 저장하지 못했어. 지금 가까운 어른에게 이 화면을 보여 줘.");
    }
  }
  return (
    <div className="hole">
      <button
        onClick={() => {
          send("");
          dialog.current?.showModal();
        }}
      >
        <i />
        블랙홀 · 마음이 너무 힘들어
      </button>
      <small>누르면 이 기기의 보호자와 관리자 리포트에 도움 표시가 남아.</small>
      <dialog ref={dialog} aria-label="내 마음 전하기">
        <h2>말해 줘서 고마워</h2>
        <p>지금 어떤 도움이 필요해?</p>
        {[
          "너무 슬퍼",
          "혼자 있는 게 힘들어",
          "내 얘기를 들어 줘",
          "지금 곁에 있어 줘",
          "말로 하기 어려워",
        ].map((t) => (
          <button key={t} onClick={() => send(t)}>
            {t}
          </button>
        ))}
        <p role="status">{message}</p>
        <p>
          어른이 바로 못 볼 수도 있어. 지금 힘들거나 안전하지 않다면 가까운 믿을
          만한 어른에게 이 화면을 보여 줘.
        </p>
        <form method="dialog">
          <button className="gold">행성으로 돌아가기</button>
        </form>
      </dialog>
    </div>
  );
}
export function Warning({ admin }: { admin: boolean }) {
  const role = admin ? "admin" : "parent";
  const [signal, set] = useState<Signal | null>(null),
    [error, fail] = useState(false);
  useEffect(() => {
    function refresh() {
      try {
        set(load());
      } catch {
        fail(true);
      }
    }
    refresh();
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);
  if (error) return <p>도움 표시를 확인할 수 없습니다.</p>;
  if (!signal || signal.seen.includes(role)) return null;
  return (
    <aside className="warning" role="alert">
      <h2>도움 요청 · 지금 아이의 안전을 확인해 주세요</h2>
      <p>
        {new Date(signal.time).toLocaleString("ko-KR")}에 이 브라우저에서
        블랙홀을 눌렀습니다.
      </p>
      {signal.feeling && <strong>“{signal.feeling}”</strong>}
      <p>
        아이 곁에서 “말해 줘서 고마워. 지금 안전하니?”라고 물어보고 차분히 들어
        주세요. 급한 위험이 있다면 혼자 두지 말고 즉시 긴급 도움을 요청하세요.
      </p>
      <small>최근 활동 카드와 별개의 신호이며 심리 진단이 아닙니다.</small>
      <button
        onClick={() => {
          try {
            const now = load();
            if (now?.time === signal.time) {
              now.seen.push(role);
              localStorage.setItem(key, JSON.stringify(now));
            }
            set(now);
          } catch {
            fail(true);
          }
        }}
      >
        이 리포트에서 확인 완료
      </button>
    </aside>
  );
}
