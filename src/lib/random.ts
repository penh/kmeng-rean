export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export const sample = <T>(items: readonly T[], n: number): T[] => shuffle(items).slice(0, n);

export const pickOne = <T>(items: readonly T[]): T => {
  if (items.length === 0) throw new Error("pickOne: empty list");
  return items[Math.floor(Math.random() * items.length)]!;
};

/** `n` items drawn round-robin from shuffled copies of `items`, never the same item twice in a row. */
export function cycleTo<T>(items: readonly T[], n: number): T[] {
  if (items.length === 0) return [];
  const out: T[] = [];
  while (out.length < n) {
    const round = shuffle(items);
    if (round.length > 1 && round[0] === out.at(-1)) round.push(round.shift()!);
    out.push(...round);
  }
  return out.slice(0, n);
}
