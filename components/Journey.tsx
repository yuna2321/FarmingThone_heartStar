import { useEffect, useRef, useState } from "react";
import { methodNames, type Method } from "../data/actions";
import { feelingCards } from "../data/feelings";
import { activity, worlds } from "../data/worlds";
import { colors } from "../data/colors";
import { friends, portrait } from "../data/friends";
import { useGame } from "../state/game";
import { saveReport } from "../api/report";
import Sketch, { paperImage, type Paper } from "./Sketch";
import SceneMap from "./SceneMap";
import Resources from "./Resources";
import { BlackHole } from "./Signal";
import "./journey.css";
import "./activities.css";

export default function Journey() {
  const { color, friend } = useGame();
  const [page, go] = useState(0);
  const [world, setWorld] = useState(0);
  const [card, setCard] = useState(0);
  const [word, setWord] = useState(0);
  const [method, setMethod] = useState<Method>();
  const [after, setAfter] = useState<number | null>(null);
  const [failed, fail] = useState(false);
  const paper = useRef<Paper>({ lines: [] });
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => heading.current?.focus(), [page]);

  const feelings = feelingCards(world, card);
  const result = activity({
    version: 3,
    method,
    color,
    friend,
    world,
    card,
    word,
    wish: 0,
  });
  const { planet, scene, task, statement, service } = result;
  const name = friends[friend].name;
  const star = `${planet.title}별`;
  const colorName = colors[color][0];

  const titles = [
    "어느 별로 갈까?",
    `${star}에서 어떤 일이 있었어?`,
    feelings.title,
    "이게 네 마음과 가까워?",
    "어떻게 표현해 볼까?",
    method ? `${methodNames[method]} 표현해 봐` : "표현해 볼까?",
    "표현하고 나니 마음이 어떻게 변했어?",
    "나의 마음 카드",
    `${star} 하나를 채웠어!`,
  ];

  function pick(items: string[], choose: (index: number) => void) {
    return (
      <div className="options">
        {items.map((item, index) => (
          <button
            key={item}
            onClick={() => {
              choose(index);
              go(page + 1);
            }}
          >
            {item}
          </button>
        ))}
      </div>
    );
  }

  function previous() {
    if (page === 0) useGame.setState({ step: "friend" });
    else if (page === 5) {
      setMethod(undefined);
      go(4);
    } else if (page === 7) go(5);
    else if (page === 8) useGame.setState({ step: "home" });
    else go(page - 1);
  }

  function save() {
    const drawing = method === "draw" ? paperImage(paper.current) : undefined;
    if (
      saveReport({
        version: 3,
        method,
        color,
        friend,
        world,
        card,
        word,
        wish: 0,
        after,
        drawing,
        time: Date.now(),
      })
    ) {
      if (after === null) useGame.setState({ step: "home" });
      else go(8);
    } else fail(true);
  }

  return (
    <main
      className={`ready journey${page === 5 && method === "draw" ? " painting" : ""}`}
      style={{ "--tone": planet.tone } as React.CSSProperties}
    >
      <div className="trail">
        <button onClick={previous}>← 이전</button>
        <span style={{ color: colors[color][2] }}>★</span> {name}랑 여행
      </div>
      <h1 tabIndex={-1} ref={heading}>
        {titles[page]}
      </h1>

      {page === 0 && (
        <>
          <div className="orbit">
            {worlds.map(({ title, tone }, index) => (
              <button
                key={title}
                onClick={() => {
                  if (index !== world) paper.current = { lines: [] };
                  setWorld(index);
                  go(1);
                }}
              >
                <i style={{ color: tone }} />
                {title}별
              </button>
            ))}
          </div>
          <BlackHole />
        </>
      )}

      {page === 1 && (
        <SceneMap
          world={world}
          friend={friend}
          choose={(index) => {
            if (index !== card) paper.current = { lines: [] };
            setCard(index);
            go(2);
          }}
        />
      )}

      {page >= 2 && page <= 7 && (
        <article className={page === 2 || page === 6 ? "feelings" : ""}>
          {!(page === 5 && method === "draw") && (
            <img src={portrait(friend)} alt={name} />
          )}

          {page === 2 && (
            <>
              {<p>{scene}</p>}
              {pick(feelings.before, setWord)}
            </>
          )}

          {page === 3 && (
            <>
              <p>“{statement}”</p>
              <button
                className="gold"
                onClick={() => {
                  setAfter(null);
                  fail(false);
                  go(4);
                }}
              >
                응, 이 마음과 가까워
              </button>
              <button onClick={() => go(2)}>다시 고를래</button>
            </>
          )}

          {page === 4 && (
            <>
              <p>말하지 않아도 괜찮아. 편한 방법을 골라 봐.</p>
              <div className="ways">
                <button
                  onClick={() => {
                    setMethod("draw");
                    go(5);
                  }}
                >
                  그림으로
                </button>
                <button
                  onClick={() => {
                    setMethod("act");
                    go(5);
                  }}
                >
                  말이나 몸짓으로
                </button>
              </div>
            </>
          )}

          {page === 5 && method && (
            <>
              <div className="mission">
                <small>
                  {star} 미션 · {methodNames[method]}
                </small>
                <h3>{task}</h3>
                <p>불편하면 언제든 멈추거나 쉬어도 좋아.</p>
              </div>
              {method === "draw" && (
                <Sketch paper={paper.current} color={color} />
              )}
              <button className="gold" onClick={() => go(6)}>
                해 봤어!
              </button>
              <button
                onClick={() => {
                  setAfter(null);
                  go(7);
                }}
              >
                이번엔 쉴래
              </button>
            </>
          )}

          {page === 6 && pick(feelings.after, setAfter)}

          {page === 7 && (
            <>
              <small>
                {colorName} 별빛 · {name} · {star}
              </small>
              <h3>“{statement}”</h3>
              <div className="mission">
                <b>{method && methodNames[method]}</b>
                <p>{task}</p>
              </div>
              <p>{result.afterText(after)}</p>
              <p>
                카드를 남기면 이 기기의 보호자와 관리자가 볼 수 있어. 그림은
                관리자 리포트에만 보여.
              </p>
              {failed && (
                <p role="alert">
                  카드를 저장하지 못했어. 그림을 조금 줄이거나 다시 해 볼까?
                </p>
              )}
              <button className="gold" onClick={save}>
                {after === null
                  ? "카드 남기고 마치기"
                  : "카드 남기고 별 채우기"}
              </button>
              <button
                onClick={() =>
                  after === null ? useGame.setState({ step: "home" }) : go(8)
                }
              >
                남기지 않고 마치기
              </button>
            </>
          )}
        </article>
      )}

      {page === 8 && (
        <>
          <div className="won">★</div>
          <Resources service={service} child />
          <button
            className="gold"
            onClick={() => useGame.setState({ step: "home" })}
          >
            첫 화면으로
          </button>
        </>
      )}
    </main>
  );
}
