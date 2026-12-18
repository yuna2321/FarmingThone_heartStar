import { changeCards, getScenario } from "./scenarios";

export function feelingCards(world: number, card: number) {
  const scenario = getScenario(world, card);
  return {
    title: "이 상황에서 어떤 마음과 가장 가까워?",
    before: [...scenario.reactions],
    after: [...changeCards],
  };
}

export const suggestion = () => "";
