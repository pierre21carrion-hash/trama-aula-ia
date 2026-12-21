import { test, expect } from "@playwright/test";
import stage from "../content/ruta/etapa-1.json";
import { correctFills, parseBank, emptyRutaState, parseRutaState, type RutaActivity } from "../lib/ruta";

test("El estado importado exige registros válidos y claves del curso", () => {
  for (const change of [
    { results: { otro: { status: "correct" } } },
    { toolPieces: { U1: { fields: null, checks: [] } } },
    { resume: { taskId: "T2.1", activityId: "T1.1-A01" } },
    { onboarded: "false" }, { extra: true },
  ]) expect(parseRutaState(JSON.stringify({ ...emptyRutaState, ...change }))).toBeNull();
  expect(parseRutaState("")).toBeNull();
  expect(parseRutaState(null)).toEqual(emptyRutaState);
});

test("Una lección enlaza cada tarea que declara esa fuente", async ({ page }) => {
  await page.goto("/leccion/8.4");
  for (const id of ["T5.1", "T5.2"]) {
    await expect(page.locator('a[href="/ruta?t=' + id + '"]')).toHaveCount(1);
  }
});

test("Una copia inválida da aviso y conserva los datos", async ({ page }) => {
  await page.goto("/ruta?vista=progreso");
  await page.locator('input[type=file]').setInputFiles({
    name: "copia.json", mimeType: "application/json", buffer: Buffer.from("{}"),
  });
  await expect(page.getByRole("status").filter({ hasText: /copia incompatible/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /0 de 250/ })).toBeVisible();
});

test("Volver al camino conserva la entrada de un estudiante nuevo", async ({ page }) => {
  await page.goto("/ruta?vista=progreso");
  await page.getByRole("button", { name: "Volver al camino" }).click();
  await expect(page.getByRole("heading", { name: "Aprende IA haciendo." })).toBeVisible();
});

test("Completar conserva opciones literales y rechaza fragmentos", async ({ page }) => {
  const results = Object.fromEntries(Array.from({ length: 9 }, (_, index) => [
    "T1.5-A0" + (index + 1),
    { status: "correct", attempts: 1, hintUsed: false, updatedAt: new Date().toISOString() },
  ]));
  await page.addInitScript(state => localStorage.setItem("trama-ruta-v1", JSON.stringify(state)),
    { ...emptyRutaState, onboarded: true, results });
  await page.goto("/ruta?a=T1.5-A03");
  for (const word of ["gratuito", "$20/mes", "Teams/Business"])
    await page.getByRole("button", { name: word, exact: true }).click();
  await page.getByRole("button", { name: "Comprobar", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Bien.");
  await page.goto("/ruta?a=T1.5-A10");
  await page.getByLabel("Hueco 1").fill("e");
  await page.getByRole("button", { name: "Comprobar", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Casi.");
});

test("Copiar ficha comunica un permiso denegado", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
  await page.goto("/ruta?vista=herramienta");
  await page.getByRole("button", { name: "Copiar ficha" }).click();
  await expect(page.getByRole("status")).toContainText("No se pudo copiar");
});

test("El diálogo de tarea recibe el foco y lo devuelve", async ({ page }) => {
  await page.addInitScript(state => localStorage.setItem("trama-ruta-v1", JSON.stringify(state)),
    { ...emptyRutaState, onboarded: true });
  await page.goto("/ruta");
  const task = page.getByRole("button", { name: /^T1\.1 / });
  await task.click();
  expect(await page.getByRole("dialog").evaluate(el => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(task).toBeFocused();
});

test("Dos cuentas y el invitado mantienen copias independientes", async () => {
  const { rutaStorageKey, reconcileRuta } = await import("../lib/ruta-sync");
  const keys = [null, "uno", "dos"].map(owner => rutaStorageKey("trama-ruta-v1", owner));
  expect(new Set(keys).size).toBe(3);
  expect(keys[0]).toBe("trama-ruta-v1");
  const local = { ...emptyRutaState, onboarded: true };
  const remote = { ...local, practiceDays: ["2026-12-21"] };
  expect(reconcileRuta(local, remote)).toBe("conflict");
  expect(reconcileRuta(emptyRutaState, remote)).toBe("download");
  expect(reconcileRuta(remote, remote)).toBe("equal");
});

test("Un enlace adelantado abre la primera pendiente sin acreditar avance", async ({ page }) => {
  await page.addInitScript(state => localStorage.setItem("trama-ruta-v1", JSON.stringify(state)),
    { ...emptyRutaState, onboarded: true });
  await page.goto("/ruta?a=T5.1-A10");
  await expect(page.getByRole("region", { name: /^T5.1-A01 / })).toBeVisible();
  await page.getByRole("button", { name: "Salir al mapa" }).click();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Tu camino completo" })).toBeVisible();
  await expect(page.getByText("0 de 250 actividades · Por empezar")).toBeVisible();
});

test("Los indicadores de avance comunican su valor", async ({ page }) => {
  await page.addInitScript(state => localStorage.setItem("trama-ruta-v1", JSON.stringify(state)),
    { ...emptyRutaState, onboarded: true });
  for (const [url, value] of [["/ruta","0"], ["/ruta?a=T1.1-A01","1"], ["/ruta?quiz=U1","1"]]) {
    await page.goto(url);
    await expect(page.getByRole("progressbar").first()).toHaveAttribute("aria-valuenow", value);
  }
});

test("Sin conexión se guarda una pieza desde la pantalla abierta", async ({ page, context }) => {
  await page.goto("/ruta?vista=herramienta&pieza=U2");
  const fields = page.locator(".ruta-tool textarea");
  await expect(fields.first()).toBeVisible();
  await context.setOffline(true);
  for (const field of await fields.all()) await field.fill("Ejemplo local de prueba");
  await page.getByRole("button", { name: /Guardar pieza 2/ }).click();
  await expect(page.getByRole("status")).toContainText("Pieza guardada");
  await context.setOffline(false);
  await page.reload();
  await expect(fields.first()).toHaveValue("Ejemplo local de prueba");
});

test("Una escritura concurrente conserva la copia previa y el borrador", async ({ page }) => {
  await page.goto("/ruta?vista=herramienta&pieza=U2");
  const fields = page.locator(".ruta-tool textarea");
  await expect(fields.first()).toBeVisible();
  for (const field of await fields.all()) await field.fill("Borrador de la segunda pestaña");
  await page.evaluate(() => {
    const disk = JSON.parse(localStorage.getItem("trama-ruta-v1")!);
    disk.practiceDays = ["2026-12-21"];
    localStorage.setItem("trama-ruta-v1", JSON.stringify(disk));
  });
  await page.getByRole("button", { name: /Guardar pieza 2/ }).click();
  await expect(page.getByText(/Otra pestaña guardó cambios/)).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("trama-ruta-v1")!).practiceDays))
    .toEqual(["2026-12-21"]);
  await expect(fields.first()).toHaveValue("Borrador de la segunda pestaña");
});

test("Una respuesta pendiente de prueba corta se puede repasar desde Mi avance", async ({ page }) => {
  await page.addInitScript(state => {
    if (!localStorage.getItem("trama-ruta-v1")) localStorage.setItem("trama-ruta-v1", JSON.stringify(state));
  }, { ...emptyRutaState, onboarded: true, quizResults: {
    "U5-Q03": { status: "review", updatedAt: new Date().toISOString() },
  } });
  await page.goto("/ruta?vista=progreso");
  await page.getByRole("button", { name: /Repasar prueba corta de la Unidad 5/ }).click();
  await expect(page.getByText("1/1", { exact: true })).toBeVisible();
  await page.getByLabel("Tu respuesta").fill("Mi respuesta de repaso");
  await page.getByRole("button", { name: "Contrastar" }).click();
  await page.getByRole("button", { name: "La tenía" }).click();
  await expect.poll(() => page.evaluate(() =>
    JSON.parse(localStorage.getItem("trama-ruta-v1")!).quizResults["U5-Q03"].status)).toBe("correct");
});

test("Cada banco de palabras tiene exactamente una combinación aceptada", () => {
  const activities = stage.units.flatMap(unit => unit.tasks.flatMap(task => task.activities)) as unknown as RutaActivity[];
  let checked = 0;
  for (const activity of activities) {
    const bank = parseBank(activity.prompt);
    if (activity.family !== "Completar" || !bank.length) continue;
    const blanks = activity.prompt.match(/_{3,}/g)!.length;
    const accepted: string[][] = [];
    function visit(words: string[]) {
      if (words.length === blanks) {
        if (correctFills(activity, words)) accepted.push(words);
        return;
      }
      for (const word of bank) if (!words.includes(word)) visit([...words, word]);
    }
    visit([]);
    expect(accepted, activity.id).toHaveLength(1);
    checked++;
  }
  expect(checked).toBe(25);
});
