import { practices } from "@/content/practices";
import { sources } from "@/content/context";
import { lessons } from "./course";
import { isDone, type Snapshot } from "./learning";
// Los campos abiertos se autoevalúan. Aquí solo se comprueban entregables y criterios observables.
export function reviewed(id: string, entries: Snapshot["entries"]) {
  const e = entries[id],
    studio = practices[id],
    lesson = lessons.find((t) => t.id === id);
  if (!e?.seen || !e.done || !studio || !lesson) return false;
  if (id === "9.1") return isDone(id, entries);
  const rubric = lesson.rubrica.flatMap((b) =>
    "rows" in b ? b.rows.slice(1) : [],
  );
  return (
    studio.fields.every((_, i) => e.fields[i]?.trim()) &&
    rubric.every((_, i) => [0, 1, 2].includes(e.ratings[i])) &&
    (studio.choices ?? []).every((q, i) => q.correct === e.picks[i]) &&
    (!studio.order || studio.order.every((_, i) => e.order[i] === i)) &&
    (id !== "2.1" || sources.every((s, i) => s.relevant === !!e.checks[i]))
  );
}
