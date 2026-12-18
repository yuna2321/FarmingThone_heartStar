import { portrait } from "../data/friends";
import { worlds } from "../data/worlds";
export default function SceneMap({
  world,
  friend,
  choose,
}: {
  world: number;
  friend: number;
  choose: (i: number) => void;
}) {
  return (
    <div className="starmap">
      <svg viewBox="0 0 920 440" preserveAspectRatio="none" aria-hidden>
        <g fill="none" stroke="#dedaff">
          <ellipse
            cx="460"
            cy="220"
            rx="424"
            ry="158"
            strokeDasharray="4 9"
            strokeWidth="2"
          />
          <ellipse cx="460" cy="220" rx="380" ry="199" opacity=".38" />
          <path
            d="M150 106L460 220L770 106M150 334L460 220L770 334"
            strokeWidth="3"
            strokeDasharray="2 10"
            strokeLinecap="round"
          />
        </g>
        {[
          [66, 160],
          [272, 50],
          [632, 42],
          [820, 294],
          [368, 408],
          [214, 344],
          [743, 95],
        ].map(([x, y]) => (
          <path
            key={x}
            transform={"translate(" + x + " " + y + ")"}
            fill="#fff1a2"
            d="M0 -11 Q1 -1 9 0 Q1 1 0 11 Q-1 1 -9 0 Q-1 -1 0 -11"
          />
        ))}
      </svg>
      <div className="globe">
        <img src={portrait(friend)} alt="" />
      </div>
      <div className="options">
        {worlds[world].cards.map(([scene], i) => (
          <button key={scene} onClick={() => choose(i)}>
            <i aria-hidden>{["✦", "☾", "✧", "☀"][i]}</i>
            {scene}
          </button>
        ))}
      </div>
    </div>
  );
}
