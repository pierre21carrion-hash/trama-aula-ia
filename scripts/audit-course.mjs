import { readFileSync } from "node:fs";
import { practices } from "../content/practices.ts";
export function audit(modules) {
  return modules.flatMap((m) =>
    m.lessons.map((t) => {
      const time = Number(t.practica?.[0]?.text?.match(/(\d+) minutos/)?.[1]);
      return {
        modulo: m.id,
        leccion: t.id,
        practica: Boolean(practices[t.id]?.brief && t.practica?.length),
        minutos: t.minutes,
        consigna: time,
      };
    }),
  );
}
const modules = JSON.parse(
  readFileSync(new URL("../content/course.json", import.meta.url)),
);
const rows = audit(modules);
const totals = modules.map((m) => ({
  module: m.id,
  title: m.title,
  minutes: rows
    .filter((r) => r.modulo === m.id)
    .reduce((s, r) => s + r.minutos, 0),
}));
const practicesCount = rows.filter((r) => r.practica).length,
  minutes = rows.reduce((s, r) => s + r.minutos, 0);
if (process.argv.includes("--json"))
  console.log(JSON.stringify({ rows, totals, practicesCount, minutes }));
else {
  console.table(rows);
  console.table(totals);
  console.log("Prácticas y minutos", practicesCount, minutes);
}
if (
  rows.some((r) => !r.practica || r.minutos !== r.consigna) ||
  rows.length !== 63
)
  process.exitCode = 1;
