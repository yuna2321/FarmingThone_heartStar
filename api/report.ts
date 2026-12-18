import { type RecordInput, worlds, words, wishes } from "../data/worlds";
import { changeCards, getScenario } from "../data/scenarios";
import { colors } from "../data/colors";
import { friends } from "../data/friends";

export type Entry = RecordInput & {
  after: number | null;
  time: number;
  drawing?: string;
};

const key = "star:latest:v1";

export function saveReport(entry: Entry) {
  try {
    localStorage.setItem(key, JSON.stringify(entry));
    return true;
  } catch {
    return false;
  }
}

export function readReport(): Entry | null {
  const record = JSON.parse(localStorage.getItem(key) || "null") as Entry | null;
  if (!record) return null;
  const reactionLimit =
    record.version === 3
      ? getScenario(record.world, record.card).reactions.length
      : words.length;
  const afterLimit = record.version === 3 ? changeCards.length : words.length + 1;
  const limits = [
    worlds.length,
    4,
    reactionLimit,
    wishes.length,
    colors.length,
    friends.length,
    afterLimit,
  ];
  const values = [
    record.world,
    record.card,
    record.word,
    record.wish,
    record.color,
    record.friend,
    record.after ?? 0,
  ];
  const invalidDrawing =
    record.drawing !== undefined &&
    (!record.drawing.startsWith("data:image/jpeg;base64,") || record.drawing.length > 1_500_000);
  if (
    !values.every((value, index) => Number.isInteger(value) && value >= 0 && value < limits[index]) ||
    (record.method !== undefined && record.method !== "draw" && record.method !== "act") ||
    record.after === undefined ||
    !Number.isFinite(record.time) ||
    invalidDrawing
  ) {
    throw Error("invalid report");
  }
  return record;
}

export function clearReport() {
  localStorage.removeItem(key);
}
