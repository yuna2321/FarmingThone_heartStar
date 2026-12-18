import { gesturePrompt, getScenario } from "./scenarios";

export type Method = "draw" | "act";
export const methodNames = {
  draw: "그림으로",
  act: "말이나 몸짓으로",
} as const;

export function promptFor(
  world: number,
  card: number,
  method: Method,
  reaction = 0,
) {
  const scenario = getScenario(world, card);
  const selected = scenario.reactions[reaction] ?? scenario.reactions.at(-1)!;
  return {
    task: method === "draw" ? scenario.draw : gesturePrompt(selected),
    result:
      method === "draw"
        ? "그림으로 마음을 표현했어."
        : "말이나 몸짓으로 마음을 표현했어.",
  };
}
