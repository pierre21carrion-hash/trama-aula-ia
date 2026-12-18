import { z } from "zod";
import source from "@/content/course.json";
import { practices } from "@/content/practices";

const text = z.string().min(1);
const block = z.union([
  z.object({
    text,
    bullet: z.boolean().optional(),
    url: z.url({ protocol: /^https$/ }).optional(),
  }),
  z.object({ rows: z.array(z.array(z.string()).min(1)).min(1) }),
]);
const blocks = z.array(block).min(1);
const lesson = z.object({
  id: z.string().regex(/^\d\.\d$/),
  title: text,
  objective: text,
  terms: z.array(text),
  minutes: z.number().positive(),
  explicacion: blocks,
  errores: blocks,
  ejemplo: blocks,
  practica: blocks,
  rubrica: blocks,
  solucion: blocks,
  preguntas: blocks,
  fuentes: blocks,
});
const moduleSchema = z.object({
  id: z.number().int(),
  doc: text,
  title: text,
  intro: z.array(text).min(1),
  lessons: z.array(lesson),
  glossary: z.array(
    z.object({ term: text, definition: text, topics: z.array(text) }),
  ),
  review: text,
});
export type Block = z.infer<typeof block>;
export type Lesson = z.infer<typeof lesson>;
export type Module = z.infer<typeof moduleSchema>;
export const course = z.array(moduleSchema).length(10).parse(source);
export const lessons = course.flatMap((m) => m.lessons);
const expected = [6, 7, 6, 6, 6, 7, 7, 8, 6, 4];
for (const [i, m] of course.entries()) {
  if (
    m.id !== i ||
    m.lessons.length !== expected[i] ||
    m.lessons.some((t, j) => t.id !== i + "." + (j + 1) || !practices[t.id])
  )
    throw Error("Inventario de temas inconsistente");
}
export const index = course.map((m) => ({
  id: m.id,
  title: m.title,
  description: m.intro[0],
  lessons: m.lessons.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.objective,
    keywords: t.terms,
    minutes: t.minutes,
  })),
}));
export type Summary = (typeof index)[number];
export type Topic = Summary["lessons"][number];
export const colors = [
  "#dce6fa",
  "#ffdfcc",
  "#dfebcb",
  "#e6def6",
  "#fae7bc",
  "#d7edeb",
  "#f5dce9",
  "#dbe9ef",
  "#e6ead7",
  "#f2e0d4",
];
export const duration = (min: number) =>
  [
    Math.floor(min / 60) ? Math.floor(min / 60) + " h" : "",
    min % 60 ? (min % 60) + " min" : "",
  ]
    .filter(Boolean)
    .join(" ");
