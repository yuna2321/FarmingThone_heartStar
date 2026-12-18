export type Choice = { color: number; friend: number };
export function save(choice: Choice) {
  try {
    localStorage.setItem("star:v1", JSON.stringify(choice));
  } catch {}
}
export function restore(): Choice {
  try {
    const v = JSON.parse(localStorage.getItem("star:v1") || "null");
    if (
      Number.isInteger(v?.color) &&
      v.color >= 0 &&
      v.color < 7 &&
      Number.isInteger(v.friend) &&
      v.friend >= 0 &&
      v.friend < 5
    )
      return v;
  } catch {}
  return { color: -1, friend: 0 };
}
