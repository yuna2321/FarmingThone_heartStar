"use client";
import { useEffect, useRef } from "react";
import { restore } from "../api/journey";
import { useGame } from "../state/game";
import Home from "../components/Home";
import Reports from "../components/Reports";
import "./roles.css";
import Sky from "../components/Sky";
import Colors from "../components/Colors";
import Friends from "../components/Friends";
import "./sky.css";
export default function Page() {
  const { step, sound } = useGame(),
    dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => useGame.setState(restore()), []);
  const first = step === "color";
  return (
    <>
      <Sky />
      {step === "home" ? (
        <Home />
      ) : step === "parent" || step === "admin" ? (
        <Reports admin={step === "admin"} />
      ) : first ? (
        <>
          <button
            className="back"
            aria-label="첫 화면"
            onClick={() => useGame.setState({ step: "home" })}
          >
            ←
          </button>
          <Colors />
        </>
      ) : (
        <Friends />
      )}
      {(first || step === "friend") && (
        <>
          <div className="tools">
            {!first && (
              <button
                aria-label="효과음"
                aria-pressed={sound}
                onClick={() => useGame.setState({ sound: !sound })}
              >
                {sound ? "♫" : "×"}
              </button>
            )}
            <button
              aria-label="도움말"
              onClick={() => dialog.current?.showModal()}
            >
              ♥
            </button>
          </div>
          <dialog ref={dialog}>
            <h2>♥ 도움말</h2>
            {first
              ? "마음에 드는 구슬을 눌러 봐. 그 색으로 우주선을 칠해 줄게!"
              : "옆으로 밀거나 화살표로 친구를 골라 봐. 가운데 친구와 함께 출발할 수 있어!"}
            <form method="dialog">
              <button className="gold">알겠어!</button>
            </form>
          </dialog>
        </>
      )}
    </>
  );
}
