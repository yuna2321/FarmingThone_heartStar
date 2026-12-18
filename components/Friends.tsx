import Journey from "./Journey";
import { useState, useRef, useEffect } from "react";
import { friends, portrait } from "../data/friends";
import { colors } from "../data/colors";
import { useGame } from "../state/game";
import { Rocket } from "./Art";
export default function Friends() {
  const { friend: f, color, step, choose } = useGame(),
    [hover, set] = useState<number | null>(null),
    start = useRef(0),
    swiped = useRef(false);
  const [, , hex] = colors[color],
    speaker = friends[hover ?? f];
  function pick(i: number) {
    set(null);
    choose({ friend: (i + 5) % 5 });
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (step !== "friend" || document.querySelector("dialog[open]")) return;
      if (e.key === "ArrowLeft") pick(f - 1);
      if (e.key === "ArrowRight") pick(f + 1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [f, step]);
  if (step === "ready") return <Journey />;
  return (
    <main className={"friends " + step} inert={step === "flight"}>
      <button
        className="back"
        aria-label="이전"
        onClick={() => useGame.setState({ step: "color" })}
      >
        ←
      </button>
      <div className="progress">
        <i style={{ background: hex }} /> ━ ★　2 / 2
      </div>
      <h1>
        <em>✦</em> 누구랑 같이 갈까? <em>✦</em>
      </h1>
      <section
        onTouchStart={(e) => {
          start.current = e.touches[0].clientX;
          swiped.current = false;
        }}
        onTouchEnd={(e) => {
          let dx = e.changedTouches[0].clientX - start.current;
          if (Math.abs(dx) > 36) {
            swiped.current = true;
            pick(f - Math.sign(dx));
          }
        }}
        onMouseLeave={() => set(null)}
      >
        {friends.map(({ id, name: n, description, activity }, i) => {
          const d = ((i - f + 7) % 5) - 2;
          return (
            <button
              key={id}
              className="doll"
              aria-label={n}
              aria-description={
                description + " 연계 활동은 " + activity + "예요."
              }
              title={description + " · " + activity}
              inert={Math.abs(d) > 1}
              style={{
                transform:
                  "translateX(" + d * 94 + "%) scale(" + (d ? 0.8 : 1) + ")",
                opacity: d === 0 ? 1 : Math.abs(d) === 1 ? 0.85 : 0,
                zIndex: d === 0 ? 2 : 1,
              }}
              aria-pressed={!d}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") set(i);
              }}
              onPointerLeave={() => set(null)}
              onClick={(e) => {
                if (!swiped.current || !e.detail) pick(i);
                swiped.current = false;
              }}
              onPointerDown={() => (swiped.current = false)}
            >
              <div className="base">
                <svg viewBox="0 0 200 40">
                  <ellipse
                    cx="100"
                    cy="19"
                    rx="86"
                    ry="15"
                    fill="none"
                    stroke="white"
                    strokeWidth="2"
                  />
                </svg>
              </div>
              <img draggable={false} className={id} src={portrait(i)} alt="" />
              {!d && id === "gureum" && (
                <span aria-hidden="true" className="raindrops">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              )}{" "}
              {!d && id === "bodeul" && (
                <span aria-hidden="true" className="quilt" />
              )}
              {!d && (
                <>
                  <strong>▼</strong>
                  <label>{n}</label>
                </>
              )}
            </button>
          );
        })}
        {[-1, 1].map((d) => (
          <button
            key={d}
            className="arrow"
            style={d < 0 ? { left: 0 } : { right: 0 }}
            aria-label={d < 0 ? "이전 친구" : "다음 친구"}
            onClick={() => pick(f + d)}
          >
            {d < 0 ? "‹" : "›"}
          </button>
        ))}
      </section>
      <div className="faces">
        {friends.map(({ id, name: n }, i) => (
          <button
            aria-label={n + " 선택"}
            key={id}
            aria-pressed={f === i}
            onClick={() => pick(i)}
            onMouseLeave={() => set(null)}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") set(i);
            }}
          >
            <img draggable={false} src={portrait(i)} alt="" />
          </button>
        ))}
      </div>
      <footer>
        <div className="speech" aria-live="polite">
          <Rocket color={hex} />
          <b>{speaker.name}</b>
          {speaker.line}
        </div>
        <button
          className="gold"
          onClick={() => {
            choose({ friend: f });
            useGame.setState({ step: "flight" });
            setTimeout(() => useGame.setState({ step: "ready" }), 1550);
          }}
        >
          함께 출발!
        </button>
      </footer>
    </main>
  );
}
