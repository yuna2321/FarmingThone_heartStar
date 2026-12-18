import { type Method, promptFor } from "./actions";
import { changeCards, getScenario, scenarioWorlds } from "./scenarios";

export const words = [
  "기뻐",
  "설레",
  "걱정돼",
  "화가 나",
  "슬퍼",
  "외로워",
  "잘 모르겠어",
];

export const wishes = [
  "내 얘기를 들어 줘",
  "같이 해 보고 싶어",
  "혼자 천천히 해 볼래",
];

export const worlds = scenarioWorlds.map((world) => ({
  ...world,
  cards: world.scenarios.map((item) => [item.title, item.draw] as const),
}));

export type RecordInput = {
  version?: 2 | 3;
  method?: Method;
  world: number;
  card: number;
  word: number;
  wish: number;
  color: number;
  friend: number;
};

export const modes = [
  "믿을 만한 어른에게 먼저 ‘들어 줄래?’ 하고 물어봐.",
  "함께할 사람을 초대해 봐.",
  "혼자 편한 속도로 해 봐.",
];

export function activity(r: RecordInput) {
  const planet = worlds[r.world];
  const scenario = getScenario(r.world, r.card);
  const feeling = r.version === 3 ? scenario.reactions[r.word] : words[r.word];
  return {
    planet,
    scene: scenario.title,
    task: r.method
      ? promptFor(r.world, r.card, r.method, r.word).task
      : scenario.draw,
    feeling,
    tip: r.version === 3 ? "" : "지금 마음을 천천히 살펴봐도 좋아.",
    statement: `${scenario.title} ${feeling}`,
    service: planet.service,
    afterText: (after: number | null) =>
      after === null ? "활동 후 기록 없음" : changeCards[after],
  };
}
