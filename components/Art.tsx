export function Mascot() {
  return (
    <div className="mascot">
      <span>✦</span>
      <span>✧</span>
      <span>✦</span>
      <svg viewBox="0 0 180 160">
        <defs>
          <radialGradient id="sun" cx=".42" cy=".32" r=".68">
            <stop stopColor="#fffca0" />
            <stop offset=".6" stopColor="#ffda42" />
            <stop offset="1" stopColor="#ff982e" />
          </radialGradient>
        </defs>
        <g fill="url(#sun)" stroke="#ffb242" strokeWidth="2">
          <path d="M68 40 Q90 -12 112 40 Q115 47 129 48 Q183 50 145 88 Q136 96 140 111 Q152 160 104 134 Q90 126 76 134 Q28 160 40 111 Q44 96 35 88 Q-3 50 51 48 Q65 47 68 40Z" />
          {[1, -1].map((k) => (
            <g key={k} transform={"translate(90 0) scale(" + k + " 1)"}>
              <ellipse cx="32" cy="135" rx="13" ry="17" />
              <ellipse
                cx="55"
                cy="101"
                rx="11"
                ry="17"
                transform="rotate(-32 55 101)"
              />
            </g>
          ))}
        </g>
        <path
          d="M77 37 Q85 20 94 25"
          stroke="#fffbd1"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
        {[69, 111].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="80" rx="5" ry="8" fill="#4d2c38" />
            <circle cx={x - 1} cy="77" r="1.7" fill="white" />
            <ellipse
              cx={x < 90 ? 57 : 123}
              cy="94"
              rx="10"
              ry="6"
              fill="#ff9182"
            />
          </g>
        ))}
        <path
          d="M81 91 Q90 95 99 91 Q90 114 81 91"
          fill="#ee7070"
          stroke="#562f38"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
export function Rocket({ color }: { color: string }) {
  return (
    <div className="rocket">
      <svg viewBox="0 0 100 128" fill={color}>
        <defs>
          <linearGradient id="shine">
            <stop stopColor="#311756" stopOpacity=".3" />
            <stop offset=".34" stopColor="white" stopOpacity=".38" />
            <stop offset=".6" stopColor="white" stopOpacity="0" />
            <stop offset="1" stopColor="#240942" stopOpacity=".4" />
          </linearGradient>
        </defs>
        <path fill="#ffae39" d="M35 90Q30 105 50 126Q70 105 65 90" />
        <path fill="#fffba1" d="M41 90L50 116L59 90" />
        <path d="M30 60Q4 65 6 108L40 87H60L94 108Q96 65 70 60" />
        <path id="hull" d="M50 2Q9 30 31 95H69Q91 30 50 2" />
        <path fill="#fffaf1" d="M27 34H73Q79 54 72 81H28Q21 54 27 34" />
        <use href="#hull" fill="url(#shine)" />
        <circle cx="50" cy="56" r="16" />
        <circle cx="50" cy="56" r="11" fill="#294676" />
        <circle cx="46" cy="52" r="4" fill="#acfaff" />
      </svg>
      <i>✦ ⋆ ✧ ✦</i>
    </div>
  );
}
