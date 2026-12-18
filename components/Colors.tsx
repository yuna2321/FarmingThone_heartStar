import { colors } from "../data/colors";
import { useGame } from "../state/game";
import { Mascot } from "./Art";
import { useState } from "react";
export default function Colors() {
  const { color, choose } = useGame();
  const [busy, set] = useState(false);
  return (
    <main className="panel">
      <Mascot />
      <h1>어떤 색이 좋아?</h1>
      <div className="balls">
        {colors.map(([name, , hex], i) => (
          <button
            key={name}
            aria-pressed={color === i}
            className={busy && color === i ? "burst" : ""}
            style={{ color: hex }}
            onClick={() => {
              if (busy) return;
              choose({ color: i });
              set(true);
              setTimeout(() => {
                if (useGame.getState().step === "color")
                  useGame.setState({ step: "friend" });
              }, 480);
            }}
          >
            <i />
            <span>{name}</span>
          </button>
        ))}
      </div>
    </main>
  );
}
