/** Choose five unseen cards first, then revisit the least recently seen cards. */
export function selectLessonCardIds(
  cardIds: readonly string[],
  lastSeenAt: Readonly<Record<string, number>>,
  count = 5,
): string[] {
  const distinct = [...new Set(cardIds)];
  return distinct
    .map((id, index) => ({ id, index, seenAt: lastSeenAt[id] ?? -1 }))
    .sort((a, b) => a.seenAt - b.seenAt || a.index - b.index)
    .slice(0, count)
    .map(({ id }) => id);
}
