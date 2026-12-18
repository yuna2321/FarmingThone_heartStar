import { logout } from "../app/session";
import { portrait } from "../data/friends";
import { useGame } from "../state/game";
export default function Home() {
  return (
    <>
      <form className="exit" action={logout}>
        <button>로그아웃</button>
      </form>
      <main className="landing">
        <div className="crew">
          {[4, 1, 0, 3, 2].map((i) => (
            <img key={i} src={portrait(i)} alt="" />
          ))}
        </div>
        <h1>마음별 키우기</h1>
        <p>누구와 함께할까요?</p>
        <div className="roles">
          {(["color", "parent", "admin"] as const).map((step, i) => (
            <button
              key={step}
              className="gold"
              onClick={() => useGame.setState({ step })}
            >
              {["어린이", "보호자", "관리자"][i]}
            </button>
          ))}
        </div>
      </main>
    </>
  );
}
