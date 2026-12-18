import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { colors } from "../data/colors";

type Point = [number, number];
type Stroke = { ink: string; width: number; points: Point[] };
export type Paper = { lines: Stroke[] };
const palette = [...colors, ["남색", "", "#332750"]] as const;

function segment(
  context: CanvasRenderingContext2D,
  stroke: Stroke,
  from: Point,
  to: Point,
  scale = 1,
) {
  context.strokeStyle = stroke.ink;
  context.fillStyle = stroke.ink;
  context.lineWidth = stroke.width * scale;
  context.lineCap = "round";
  context.beginPath();
  if (from[0] === to[0] && from[1] === to[1]) {
    context.arc(
      from[0] * scale,
      from[1] * scale,
      (stroke.width * scale) / 2,
      0,
      Math.PI * 2,
    );
    context.fill();
    return;
  }
  context.moveTo(from[0] * scale, from[1] * scale);
  context.lineTo(to[0] * scale, to[1] * scale);
  context.stroke();
}

export function paperImage(paper: Paper) {
  if (!paper.lines.length) return undefined;
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 400;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (const stroke of paper.lines) {
    stroke.points.forEach((point, index) =>
      segment(context, stroke, stroke.points[index - 1] ?? point, point, 2 / 3),
    );
  }
  return canvas.toDataURL("image/jpeg", 0.78);
}

export default function Sketch({
  paper,
  color,
}: {
  paper: Paper;
  color: number;
}) {
  const board = useRef<HTMLCanvasElement>(null);
  const active = useRef<number | null>(null);
  const [ink, select] = useState(color);
  const [size, resize] = useState(10);
  const [count, update] = useState(paper.lines.length);

  function repaint() {
    const context = board.current!.getContext("2d")!;
    context.fillStyle = "white";
    context.fillRect(0, 0, 1200, 600);
    for (const stroke of paper.lines) {
      stroke.points.forEach((point, index) =>
        segment(context, stroke, stroke.points[index - 1] ?? point, point),
      );
    }
    update(paper.lines.length);
  }

  useLayoutEffect(repaint, [paper]);

  function draw(event: PointerEvent<HTMLCanvasElement>) {
    if (active.current !== event.pointerId) return;
    const canvas = event.currentTarget;
    const bounds = canvas.getBoundingClientRect();
    const point: Point = [
      ((event.clientX - bounds.left) * canvas.width) / bounds.width,
      ((event.clientY - bounds.top) * canvas.height) / bounds.height,
    ];
    const stroke = paper.lines.at(-1)!;
    segment(
      canvas.getContext("2d")!,
      stroke,
      stroke.points.at(-1) ?? point,
      point,
    );
    stroke.points.push(point);
  }

  function end(event: PointerEvent<HTMLCanvasElement>) {
    if (active.current === event.pointerId) active.current = null;
  }

  return (
    <div className="studio">
      <div className="inks">
        {palette.map(([name, , hex], index) => (
          <button
            key={name}
            aria-label={name}
            aria-pressed={ink === index}
            style={{ background: hex }}
            onClick={() => select(index)}
          >
            {index === ink ? "✓" : ""}
          </button>
        ))}
      </div>
      <canvas
        ref={board}
        width="1200"
        height="600"
        aria-label="마음 그림판"
        onPointerDown={(event) => {
          if (active.current !== null || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          active.current = event.pointerId;
          paper.lines.push({
            ink: ink < 0 ? "white" : palette[ink][2],
            width: ink < 0 ? size * 3 : size,
            points: [],
          });
          draw(event);
          update(paper.lines.length);
        }}
        onPointerMove={draw}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
      />
      <div className="pencils">
        <label>
          굵기
          <input
            type="range"
            min={4}
            max={42}
            value={size}
            onChange={(event) => resize(+event.target.value)}
          />
        </label>
        <button
          aria-pressed={ink === -1}
          onClick={() => select(ink === -1 ? color : -1)}
        >
          지우개
        </button>
        <button
          disabled={!count}
          onClick={() => {
            active.current = null;
            paper.lines.pop();
            repaint();
          }}
        >
          한 번 취소
        </button>
        <button
          disabled={!count}
          onClick={() => {
            if (confirm("그림을 모두 지울까?")) {
              active.current = null;
              paper.lines = [];
              repaint();
            }
          }}
        >
          모두 지우기
        </button>
        <button
          disabled={!count}
          onClick={() => {
            const link = document.createElement("a");
            link.href = board.current!.toDataURL();
            link.download = "마음별-그림.png";
            link.click();
          }}
        >
          그림 저장
        </button>
      </div>
    </div>
  );
}
