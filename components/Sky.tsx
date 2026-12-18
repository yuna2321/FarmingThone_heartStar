import { useEffect, useRef } from "react";
export default function Sky() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!,
      c = el.querySelector("canvas")!,
      g = c.getContext("2d")!;
    function paint() {
      const w = (c.width = innerWidth + 50),
        h = (c.height = innerHeight + 50);
      for (let i = 0; i < (w * h) / 1150; i++) {
        let x = Math.random() * w,
          y = Math.random() * h,
          r = Math.random() ** 4 * 1.65 + 0.35;
        g.fillStyle = "rgba(242,244,255," + (0.25 + Math.random() * 0.75) + ")";
        g.shadowColor = "#bbccff";
        g.shadowBlur = r * 3;
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.fill();
      }
    }
    function move(e: PointerEvent) {
      el.style.translate =
        (e.clientX / innerWidth - 0.5) * 17 +
        "px " +
        (e.clientY / innerHeight - 0.5) * 14 +
        "px";
    }
    paint();
    window.addEventListener("resize", paint);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("resize", paint);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return (
    <div className="sky" ref={ref} aria-hidden>
      <svg width="100%" height="100%">
        <filter id="dust">
          <feTurbulence baseFrequency=".006 .009" numOctaves="5" seed="14" />
          <feColorMatrix values="0 0 0 0 .64 0 0 0 0 .48 0 0 0 0 1 2 0 0 0 -.59" />
        </filter>
        <rect width="100%" height="100%" filter="url(#dust)" />
      </svg>
      <canvas />
      {Array.from({ length: 37 }, (_, i) => (
        <b
          key={i}
          style={{
            left: ((i * 37) % 97) + 2 + "%",
            top: ((i * i * 17) % 91) + 4 + "%",
            fontSize: 12 + (i % 5) * 5,
            animationDelay: -i * 0.43 + "s",
          }}
        >
          ✦
        </b>
      ))}
      <i />
      {[0, 1].map((k) => (
        <div key={k} className={"cloud c" + k}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((j) => (
            <u
              key={j}
              style={{ left: j * 11 + "%", bottom: (j % 3) * 8 - j * 7 + "%" }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
