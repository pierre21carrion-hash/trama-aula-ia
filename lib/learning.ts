import { z } from "zod";
import { phases } from "@/content/project";
import { practices } from "@/content/practices";
import questions from "@/content/exams.json";

export const entrySchema = z
  .object({
    revision: z.number().int(),
    seen: z.boolean(),
    done: z.boolean(),
    fields: z.array(z.string().max(12000)).max(32),
    picks: z.array(z.number().int()).max(24),
    order: z.array(z.number().int()).max(12),
    ratings: z.array(z.number().int().min(-1).max(2)).max(16),
    checks: z.array(z.boolean()).max(16),
  })
  .strict();
export type Entry = z.infer<typeof entrySchema>;
export const fresh = (): Entry => ({
  revision: 1,
  seen: false,
  done: false,
  fields: [],
  picks: [],
  order: [],
  ratings: [],
  checks: [],
});
export const validId = (id: string) =>
  Object.hasOwn(practices, id) || phases.some((_, i) => id === "fase-" + i);
export const entriesSchema = z.record(z.string().refine(validId), entrySchema);
const examsSchema = z.record(
  z.string().regex(/^[0-9]$/),
  z.enum(["aprobado", "segundo", "repetir"]),
);
export const snapshotSchema = z
  .object({ entries: entriesSchema, exams: examsSchema })
  .strict()
  .refine(
    (s) => Object.keys(s.exams).every((k) => unlocked(+k, s.exams)),
    "Secuencia de evaluaciones inválida",
  );
export type Snapshot = z.infer<typeof snapshotSchema>;
export const blank = (): Snapshot => ({ entries: {}, exams: {} });
export const backupSchema = z
  .object({
    curso: z.literal("trama"),
    version: z.literal(1),
    avance: snapshotSchema,
  })
  .strict();
export const unlocked = (m: number, exams: Record<string, string>): boolean =>
  m === 0 || exams[m - 1] === "aprobado";
export const phaseReady = (e: Entry | undefined, i: number) =>
  !!e &&
  phases[i].fields.every((_, j) => !!e.fields[j]?.trim()) &&
  phases[i].checks.every((_, j) => e.checks[j]);
export const isDone = (id: string, entries: Record<string, Entry>) =>
  !!entries[id]?.done &&
  (id !== "9.1" || phases.every((_, i) => phaseReady(entries["fase-" + i], i)));
export const moduleIds = (m: number) =>
  Object.keys(practices).filter((id) => id.startsWith(m + "."));
export function grade(s: Snapshot, m: number, answers: number[]) {
  const qs = questions[m];
  if (
    !qs ||
    answers.length !== qs.length ||
    !answers.every(
      (a, i) => Number.isInteger(a) && a >= 0 && a < qs[i].options.length,
    )
  )
    throw Error("Responde las cinco preguntas.");
  if (!unlocked(m, s.exams) || s.exams[m] === "aprobado")
    throw Error("Evaluación no disponible.");
  if (!moduleIds(m).every((id) => isDone(id, s.entries)))
    throw Error("Revisa todas las prácticas del módulo.");
  const score = qs.filter((q, i) => q.answer === answers[i]).length;
  const status =
    score >= 4 ? "aprobado" : s.exams[m] === "segundo" ? "repetir" : "segundo";
  const next: Snapshot = {
    entries: { ...s.entries },
    exams: { ...s.exams, [m]: status },
  };
  if (status === "repetir") {
    for (const id of moduleIds(m))
      next.entries[id] = {
        ...next.entries[id],
        seen: false,
        done: false,
        ratings: [],
      };
    if (m === 9)
      phases.forEach((_, i) => {
        const id = "fase-" + i;
        if (next.entries[id])
          next.entries[id] = { ...next.entries[id], checks: [] };
      });
  }
  return { state: next, score };
}
