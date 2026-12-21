import { test, expect } from "@playwright/test";
import { emptyRutaState, parseRutaState } from "../lib/ruta";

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
  await page.addInitScript(state => localStorage.setItem("trama-ruta-v1", JSON.stringify(state)),
    { ...emptyRutaState, onboarded: true });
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
