import "@fontsource/jua";
import "./game.css";
import "./motion.css";

export const metadata = {
  title: "마음별 키우기 | 별그대",
  description: "아이의 언어를 어른의 이해로, 어른의 이해를 아이의 돌봄으로.",
};

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}

