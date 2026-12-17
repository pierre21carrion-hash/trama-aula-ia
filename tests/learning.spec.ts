import { test, expect } from "@playwright/test";
import {
  blank,
  fresh,
  grade,
  moduleIds,
  unlocked,
  backupSchema,
} from "../lib/learning";
import qs from "../content/exams.json";
import { execFileSync } from "node:child_process";
test("Tiempo y cobertura de prácticas", () => {
  const report = JSON.parse(
    execFileSync(process.execPath, ["scripts/audit-course.mjs", "--json"], {
      encoding: "utf8",
    }),
  );
  expect(report.rows).toHaveLength(63);
  expect(report.practicesCount).toBe(63);
  expect(report.minutes).toBe(1350);
  expect(
    report.totals.slice(0, 3).map((m: { minutes: number }) => m.minutes),
  ).toEqual([100, 120, 110]);
});
test("Dos intentos y nuevo ciclo con borradores y aprobados previos", () => {
  const s = blank();
  s.exams[0] = "aprobado";
  for (const id of moduleIds(1))
    s.entries[id] = {
      ...fresh(),
      seen: true,
      done: true,
      fields: ["borrador"],
    };
  const wrong = qs[1].map((q) => (q.answer + 1) % 3),
    correct = qs[1].map((q) => q.answer);
  const first = grade(s, 1, wrong).state;
  expect(first.exams[1]).toBe("segundo");
  expect(unlocked(2, first.exams)).toBe(false);
  const reset = grade(first, 1, wrong).state;
  expect(reset.exams).toEqual({ 0: "aprobado", 1: "repetir" });
  expect(
    moduleIds(1).every(
      (id) =>
        !reset.entries[id].seen &&
        !reset.entries[id].done &&
        reset.entries[id].fields[0] === "borrador",
    ),
  ).toBe(true);
  expect(() => grade(reset, 1, correct)).toThrow();
  for (const id of moduleIds(1)) reset.entries[id].done = true;
  expect(grade(reset, 1, wrong).state.exams[1]).toBe("segundo");
  expect(unlocked(2, grade(reset, 1, correct).state.exams)).toBe(true);
});
test("Restaurar copia portable y rechazar una copia dañada", async ({
  page,
}) => {
  await page.goto("/progreso");
  const data = {
    curso: "trama",
    version: 1,
    avance: {
      entries: { "0.1": { ...fresh(), seen: true, fields: ["Mi borrador"] } },
      exams: {},
    },
  };
  const file = (value: unknown) => ({
    name: "avance.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(value)),
  });
  const input = page.getByLabel("Importar copia de avance");
  await input.setInputFiles(file(data));
  await page.getByRole("button", { name: "Confirmar importación" }).click();
  await page.reload();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exportar avance JSON" }).click();
  const stream = await (await download).createReadStream();
  const chunks = [];
  for await (const c of stream!) chunks.push(c);
  expect(
    backupSchema.parse(JSON.parse(Buffer.concat(chunks).toString())),
  ).toEqual(data);
  await input.setInputFiles(
    file({ ...data, avance: { entries: { xxx: {} }, exams: {} } }),
  );
  await expect(page.getByText(/Archivo incompatible/)).toBeVisible();
  await expect(page.getByText("Mi borrador")).toBeVisible();
  await page.goto("/leccion/1.1");
  await expect(
    page.getByRole("heading", { name: "Módulo bloqueado" }),
  ).toBeVisible();
});

test("Aprobar la evaluación abre el siguiente módulo tras recargar", async ({
  page,
}) => {
  const s = blank();
  for (const id of moduleIds(0))
    s.entries[id] = { ...fresh(), seen: true, done: true };
  await page.goto("/");
  await page.evaluate(
    (state) => localStorage.setItem("trama:avance:2", JSON.stringify(state)),
    s,
  );
  await page.goto("/modulo/0#evaluacion");
  const exam = page.locator("#evaluacion");
  for (const [i, q] of qs[0].entries())
    await exam.locator("select").nth(i).selectOption(String(q.answer));
  await exam.getByRole("button", { name: "Enviar intento" }).click();
  await expect(exam.getByText("Evaluación aprobada.")).toBeVisible();
  await page.goto("/leccion/1.1");
  await expect(page.locator("#objetivo")).toBeVisible();
});
