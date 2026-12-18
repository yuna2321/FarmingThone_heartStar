import { useEffect, useState } from "react";
import { methodNames } from "../data/actions";
import { clearReport, readReport, type Entry } from "../api/report";
import { activity, worlds } from "../data/worlds";
import { changeCards } from "../data/scenarios";
import { colors } from "../data/colors";
import { friends } from "../data/friends";
import { useGame } from "../state/game";
import Resources from "./Resources";
import { Warning } from "./Signal";

const familyActivities = [
  [
    "함께 만드는 휴식 신호",
    "아이와 쉬고 싶을 때 사용할 손짓이나 카드를 하나 정해 보세요. 신호를 보냈을 때 방해하지 않는 짧은 시간을 함께 약속해 주세요.",
  ],
  [
    "10분 경청 시간",
    "휴대폰을 내려놓고 10분 동안 아이의 말을 끊지 않고 들어 주세요. 끝나면 해결책보다 ‘내가 들은 네 마음은 이거야’라고 되짚어 주세요.",
  ],
  [
    "관계 거리 지도",
    "아이와 편안한 사람, 도움이 필요한 사람, 잠시 거리를 두고 싶은 관계를 원으로 그려 보세요. 아이가 정한 거리를 존중해 주세요.",
  ],
  [
    "놀이 선택 회의",
    "각자 하고 싶은 놀이를 하나씩 제안하고 순서, 시간, 멈춤 신호를 함께 정해 보세요. 아이에게 거절하거나 바꿀 선택권도 주세요.",
  ],
  [
    "가능성 우주 엽서",
    "정답을 정하지 않고 미래의 나에게 엽서를 함께 만들어 보세요. 잘해야 하는 일보다 좋아하는 것과 궁금한 것을 적어 주세요.",
  ],
] as const;

const staffQuestions = [
  "수면, 일정, 감각 자극, 혼자 쉴 수 있는 시간과 공간이 실제 생활에서 충분한지 확인하세요.",
  "가족이 아이의 말을 듣는 방식, 선택권, 함께 보내는 시간과 반복되는 갈등 장면을 구체적으로 확인하세요.",
  "또래 관계의 빈도와 맥락, 힘의 차이, 반복성, 안전한 어른의 개입 필요 여부를 확인하세요.",
  "놀이 전환, 실패 대처, 또래와의 협상, 디지털 사용 뒤 일상 기능의 변화를 확인하세요.",
  "밤에 반복되는 생각, 도전을 피하게 되는 정도, 미래에 대한 압박과 지지 자원을 확인하세요.",
] as const;

function Summary({ record, admin }: { record: Entry; admin: boolean }) {
  const result = activity(record);
  const friend = friends[record.friend];
  const after = result.afterText(record.after);
  const method = record.method
    ? methodNames[record.method]
    : "활동 방식 기록 없음";
  const changed =
    record.after === null
      ? "활동을 쉬어 전후 변화를 비교할 수 없습니다."
      : record.version === 3 && record.after === 4
        ? "아이는 활동 뒤 마음이 처음과 비슷하다고 답했습니다."
        : record.version === 3 && record.after === 5
          ? "아이는 활동 뒤 마음이 더 복잡해졌다고 답했습니다. 추가로 차분히 확인할 필요가 있습니다."
          : `아이는 활동 뒤 ‘${after}’라고 직접 선택했습니다.`;

  return (
    <>
      <article
        className="result"
        style={{ "--tone": result.planet.tone } as React.CSSProperties}
      >
        <small>
          {new Date(record.time).toLocaleString("ko-KR")} 저장 ·{" "}
          {colors[record.color][0]} 별빛 · {friend.name} · {result.planet.title}
          별
        </small>

        <div className="mission">
          <h2>{admin ? "활동 선택 경로" : "아이가 전한 마음"}</h2>
          <p>
            <b>상황</b>　{result.scene}
          </p>
          <p>
            <b>반응 카드</b>　{result.feeling}
          </p>
          <p>
            <b>표현 방법</b>　{method}
          </p>
          <p>
            <b>활동 후 변화</b>　{after}
          </p>
        </div>

        {admin ? (
          <>
            <h3>기록 기반 상세 분석</h3>
            <p>
              이번 활동에서는 <b>{result.planet.title}별</b>의 ‘{result.scene}’
              상황을 골랐고, ‘{result.feeling}’ 반응을 자신의 경험과 가장 가까운
              카드로 확인했습니다. {changed}
            </p>
            <p>
              선택한 마음친구는 <b>{friend.name}</b>입니다. 이 캐릭터의 대표
              설정은 {friend.emotion}이며 연계 활동은 ‘{friend.activity}’입니다.{" "}
              캐릭터 선택은 친숙함이나 취향일 수 있으므로 심리 상태의 근거로
              사용하지 않습니다.
            </p>
            <h3>정서환경에서 추가로 확인할 점</h3>
            <p>{worlds[record.world].environment}</p>
            <p>{staffQuestions[record.world]}</p>
            <p>
              같은 상황이 언제, 얼마나 자주 생기는지, 생활·수면·학습·관계에 어떤
              영향을 주는지, 아이가 바라는 도움과 실제 제공된 지원을 아이의 말로
              별도 기록하세요.
            </p>

            {record.method === "draw" && (
              <section className="drawingReport">
                <h3>아동의 활동 그림</h3>
                {record.drawing ? (
                  <img
                    src={record.drawing}
                    alt="아동이 마음 활동에서 그린 그림"
                  />
                ) : (
                  <p>그림 활동을 선택했지만 저장된 그림이 없습니다.</p>
                )}
                <p>
                  그림의 색, 크기, 위치만으로 감정이나 위험을 해석하지 마세요.
                  아이에게 그림 제목, 가장 중요한 부분, 그리고 그림 속에서
                  달라졌으면 하는 점을 직접 물어보세요.
                </p>
              </section>
            )}
          </>
        ) : (
          <>
            <h3>아이의 정서환경</h3>
            <p>{worlds[record.world].environment}</p>
            <p>{changed}</p>

            <h3>함께할 활동 · {familyActivities[record.world][0]}</h3>
            <p>{familyActivities[record.world][1]}</p>

            <h3>오늘의 대화 질문</h3>
            <ol>
              <li>
                ‘{result.scene}’라고 했지. 그중 어떤 순간이 가장 기억에 남아?
              </li>
              <li>
                ‘{result.feeling}’라는 마음이 들 때 내가 어떻게 해 주면 좋을까?
              </li>
              <li>활동 뒤에 고른 ‘{after}’는 어떤 점이 달라졌다는 뜻일까?</li>
            </ol>
          </>
        )}

        <small>
          한 번의 활동에서 아이가 직접 선택한 기록입니다. 진단, 위험도 판정,
          그림 투사검사 결과가 아닙니다. ‘잘 모르겠어’와 ‘말하지 않을래’도
          존중해 주세요.
        </small>
      </article>
    </>
  );
}

export default function Reports({ admin }: { admin: boolean }) {
  const [record, setRecord] = useState<Entry | null | undefined>(undefined);
  const [error, setError] = useState(false);
  const [station, showStation] = useState(false);

  useEffect(() => {
    try {
      setRecord(readReport());
    } catch {
      setError(true);
    }
  }, []);

  return (
    <main className="journey reports">
      <div className="trail">
        <button onClick={() => useGame.setState({ step: "home" })}>
          ← 첫 화면
        </button>
      </div>
      <h1>{admin ? "관리자 관찰 리포트" : "보호자 마음 리포트"}</h1>
      <Warning admin={admin} />
      <div className="stationTabs">
        <button aria-pressed={!station} onClick={() => showStation(false)}>
          마음 리포트
        </button>
        <button aria-pressed={station} onClick={() => showStation(true)}>
          우주정거장 · 복지기관
        </button>
      </div>

      {error && (
        <p role="alert">기기에서 활동 기록을 읽거나 수정할 수 없습니다.</p>
      )}

      {station ? (
        <Resources
          admin={admin}
          service={record ? activity(record).service : ""}
        />
      ) : record ? (
        <>
          <Summary record={record} admin={admin} />
          <div>
            <button onClick={() => window.print()}>인쇄 · PDF 저장</button>
            <button
              onClick={() => {
                if (
                  confirm(
                    "이 브라우저의 최신 마음 카드를 삭제할까요? 두 리포트에서 모두 사라집니다.",
                  )
                ) {
                  try {
                    clearReport();
                    setRecord(null);
                  } catch {
                    setError(true);
                  }
                }
              }}
            >
              기록 삭제
            </button>
          </div>
        </>
      ) : record === null && !error ? (
        <article>
          아직 이 브라우저에 남긴 마음 카드가 없습니다.
          <p>
            어린이 여행을 마치고 ‘카드 남기고 별 채우기’를 선택하면 최신 기록을
            볼 수 있습니다.
          </p>
        </article>
      ) : null}
    </main>
  );
}
