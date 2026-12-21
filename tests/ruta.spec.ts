import { test, expect, type Page } from "@playwright/test";
import ruta from "../content/ruta/etapa-1.json";
import {
  activityKind,
  expectedClassification,
  expectedLetter,
  expectedOrder,
  expectedPairs,
  parseItems,
  parseLetterOptions,
  parseMatchOptions,
  parseRutaState,
  type RutaActivity,
} from "../lib/ruta";

const activities = ruta.units.flatMap((u) =>
  u.tasks.flatMap((t) => t.activities),
) as unknown as RutaActivity[];

async function seedOnboarded(page: Page, extra: Record<string, unknown> = {}) {
  await page.addInitScript((state) => {
    if (!window.localStorage.getItem("trama-ruta-v1"))
      window.localStorage.setItem("trama-ruta-v1", JSON.stringify(state));
  }, {
    version: 2,
    onboarded: true,
    profile: {
      area: "Ventas y atención al cliente",
      areaCode: "V",
      level: "Desde cero",
      goal: "Responder y atender mejor",
      minutes: "Diez minutos",
    },
    results: {},
    toolPieces: {},
    quizResults: {},
    practiceDays: [],
    ...extra,
  });
}

async function seedCompletedForReplay(page: Page) {
  const result = { status: "correct", attempts: 1, hintUsed: false, updatedAt: new Date().toISOString() };
  await seedOnboarded(page, { results: Object.fromEntries(activities.map(a => [a.id, result])) });
}

async function expectNoPageScroll(page: Page) {
  const metrics = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.innerHeight + 1);
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth + 1);
}

test("Contenido: 5 unidades, 25 tareas, 250 actividades renderizables", async () => {
  expect(ruta.units).toHaveLength(5);
  expect(ruta.units.flatMap((u) => u.tasks)).toHaveLength(25);
  expect(activities).toHaveLength(250);
  expect(ruta.units.every((u) => u.checkpoint && u.quiz?.items.length === 10)).toBe(true);
  const kinds = new Set(activities.map((a) => activityKind(a)));
  expect([...kinds].sort()).toEqual(
    ["choice", "classify", "complete", "detect", "match", "open", "order"].sort(),
  );
  const byId = new Map(activities.map((a) => [a.id, a]));
  expect(byId.get("T3.2-A01")?.hint).not.toContain("Solo queda");
  expect(byId.get("T4.4-A09")?.criterion).not.toContain("Elige B en todos");
  expect(activities.filter((a) => a.hint)).toHaveLength(125);
  expect(activities.every((a) => a.prompt && a.criterion && a.explanation)).toBe(true);
  const variants = activities.filter((a) => a.variants);
  expect(variants).toHaveLength(25);
  expect(variants.every((a) => ["V", "O", "N", "E", "G"].every((k) => a.variants?.[k]))).toBe(true);
  for (const activity of activities) {
    const kind = activityKind(activity);
    if (kind === "choice") {
      expect(parseLetterOptions(activity.prompt).map((o) => o.key), activity.id).toContain(expectedLetter(activity.criterion));
    }
    if (kind === "match") {
      const left = parseItems(activity.prompt.split(/Opciones:/i)[0]);
      const right = parseMatchOptions(activity.prompt).map((o) => o.key);
      const pairs = expectedPairs(activity.criterion);
      expect(left.every((item) => right.includes(pairs[item.key])), activity.id).toBe(true);
    }
    if (kind === "order") {
      const items = parseItems(activity.prompt).map((i) => i.key).sort();
      expect([...expectedOrder(activity.criterion)].sort(), activity.id).toEqual(items);
    }
    if (kind === "classify") {
      const items = parseItems(activity.prompt);
      const expected = expectedClassification(activity.criterion, items.map((i) => i.key));
      expect(Object.keys(expected).length, activity.id).toBeGreaterThan(0);
      expect(Object.keys(expected).every((key) => items.some((item) => item.key === key)), activity.id).toBe(true);
    }
  }
});

test("Estado v1 del prototipo migra a v2 sin perder la herramienta", async () => {
  const migrated = parseRutaState(
    JSON.stringify({
      version: 1,
      onboarded: true,
      results: {},
      tool: {
        type: "Respuestas a clientes",
        task: "Borradores",
        modality: "Texto",
        chat: "Gratuito",
        humanReview: "Enviar",
        updatedAt: "2026-12-20T00:00:00.000Z",
      },
      practiceDays: [],
    }),
  );
  expect(migrated?.version).toBe(2);
  expect(migrated?.toolPieces.U1.fields.type).toBe("Respuestas a clientes");
  expect(parseRutaState("{roto")).toBeNull();
});

test("Entrada, primera victoria, error, pista, acierto, mapa y persistencia", async ({ page }) => {
  await page.goto("/ruta");
  await expect(page.getByRole("heading", { name: /Aprende IA haciendo/ })).toBeVisible();
  await page.getByRole("button", { name: "Empezar", exact: true }).click();
  await page.getByRole("button", { name: /Ventas y atención al cliente/ }).click();
  await page.getByRole("button", { name: /Desde cero/ }).click();
  await page.getByRole("button", { name: /Responder y atender mejor/ }).click();
  await page.getByRole("button", { name: /Diez minutos/ }).click();

  await expect(page.getByText("Tu primera victoria")).toBeVisible();
  await page.getByRole("button", { name: /Un cerebro digital/ }).click();
  await page.getByRole("button", { name: "Comprobar", exact: true }).click();
  await expect(page.getByText(/Casi\. Ni magia/)).toBeVisible();
  await page.getByRole("button", { name: /Un programa que aprende patrones/ }).click();
  await page.getByRole("button", { name: "Comprobar", exact: true }).click();
  await expect(page.getByText(/Primera victoria\. Ya empezaste/)).toBeVisible();
  const saveButton = page.getByRole("button", { name: /Guardar mi avance/ });
  const saveBox = await saveButton.boundingBox();
  expect(saveBox?.height).toBeLessThanOrEqual(60);
  await expect(page.getByRole("heading", { name: /Qué definición de IA/ })).toBeVisible();
  await saveButton.click();

  await expect(page.getByRole("heading", { name: "Tu camino completo" })).toBeVisible();
  await expect(page.getByText(/1 de 250 actividades/)).toBeVisible();
  await expect(page.getByRole("heading", { name: ruta.units[4].title })).toBeAttached();
  await expect(page.getByRole("navigation", { name: "Ruta" }).getByText("Mi progreso")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Unidades de la Etapa 1" }).getByText("Unidad 5")).toBeVisible();
  await expect(page.getByText("Próximamente")).toHaveCount(0);
  await expect(page.locator(".ruta-path-connector")).toHaveCount(30);
  await expect(page.locator(".ruta-path-connector.is-current").first()).toBeAttached();
  await page.getByRole("button", { name: /T1\.1 Qué es la IA/ }).click();
  await expect(page.getByRole("dialog", { name: /T1\.1/ })).toBeVisible();
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Clasificar" })).toBeVisible();

  await page.getByRole("button", { name: "Pista", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Pista" })).toBeVisible();
  await expect(page.getByText(/requiere conciencia/)).toBeVisible();
  await page.getByRole("button", { name: /Entendido, sigo/ }).click();

  const place = async (card: RegExp, zone: string) => {
    await page.getByRole("button", { name: card }).click();
    await page.getByRole("button", { name: zone, exact: true }).click();
  };
  await place(/reconoce patrones/, "Sí es");
  await place(/redacta un borrador/, "Sí es");
  await place(/sabe por experiencia/, "No es");
  await place(/asume responsabilidad legal/, "No es");
    await page.getByRole("button", { name: "Comprobar", exact: true }).click();
  await expect(page.getByText(/Bien\. Esa decisión/)).toBeVisible();
  await page.getByRole("button", { name: "Seguir", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Emparejar" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Emparejar" })).toBeVisible();
  await page.getByRole("button", { name: "Salir al mapa" }).click();
  await expect(page.getByText(/2 de 250 actividades/)).toBeVisible();
});

test("Móvil: las 25 tareas de la Etapa 1 abren en pantalla fija", async ({ page }) => {
  await seedOnboarded(page);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const task of ruta.units.flatMap((u) => u.tasks)) {
    await page.goto(`/ruta?t=${task.id}`);
    await expect(
      page.getByRole("heading", { name: task.activities[0].family }),
    ).toBeVisible();
    await expectNoPageScroll(page);
    await expect(page.getByRole("button", { name: "Comprobar", exact: true })).toBeVisible();
  }
});

test("Móvil: cada familia de interacción y la actividad más larga, sin scroll", async ({ page }) => {
  await seedCompletedForReplay(page);
  await page.setViewportSize({ width: 360, height: 740 });
  const samples = [
    "T1.1-A01", // Clasificar
    "T1.1-A02", // Emparejar
    "T1.1-A03", // Detectar (abierta)
    "T1.1-A04", // Completar
    "T1.1-A05", // Comparar (elección)
    "T1.1-A09", // Caso
    "T1.1-A10", // Construir
    "T1.2-A01", // Ordenar
    "T1.2-A09", // Simular
    "T1.3-A05", // Reescribir
    "T2.1-A01",
    "T3.2-A01",
    "T4.4-A09",
    "T5.1-A02", // consigna más larga de la Etapa 1
  ];
  for (const id of samples) {
    await page.goto(`/ruta?a=${id}`);
    const activity = activities.find((a) => a.id === id)!;
    await expect(page.getByRole("heading", { name: activity.family })).toBeVisible();
    await expectNoPageScroll(page);
    await expect(page.getByRole("button", { name: "Comprobar", exact: true })).toBeVisible();
  }
  // Enlace directo a la última unidad también abre.
  await page.goto("/ruta?a=T5.5-A10");
  await expect(page.getByRole("heading", { name: activities.find((a) => a.id === "T5.5-A10")!.family })).toBeVisible();
  await expectNoPageScroll(page);
});

test("Error sin castigo: explicación, reintento y repaso espaciado", async ({ page }) => {
  await seedOnboarded(page, {
    results: {
      "T1.1-A01": {
        status: "review",
        attempts: 1,
        hintUsed: false,
        dueAt: new Date(Date.now() - 1000).toISOString(),
        intervalDays: 1,
        updatedAt: new Date().toISOString(),
      },
    },
  });
  await page.goto("/ruta?vista=mapa");
  await expect(page.getByText(/Repaso breve/)).toBeVisible();
  await page.getByRole("button", { name: /Repaso breve/ }).click();
  await expect(page.getByRole("heading", { name: "Repaso" })).toBeVisible();
  await page.getByRole("button", { name: "Salir al mapa" }).click();
  await expect(page.getByRole("heading", { name: "Tu camino completo" })).toBeVisible();
});

test("Herramienta: las cinco piezas se pueden guardar", async ({ page }) => {
  await seedOnboarded(page);
  await page.goto("/ruta?vista=herramienta");
  await expect(page.getByRole("heading", { name: /Pieza 1/ })).toBeVisible();
  await page.getByRole("button", { name: "Respuestas a clientes" }).click();
  const fields = page.locator(".ruta-tool textarea");
  await expect(fields).toHaveCount(4);
  for (let i = 0; i < 4; i++) {
    await fields.nth(i).fill(`Respuesta de prueba ${i + 1} para mi herramienta`);
  }
  await page.getByRole("button", { name: /Guardar pieza 1/ }).click();
  await expect(page.getByText(/Pieza guardada/)).toBeVisible();
  await page.getByRole("button", { name: /Pieza 5:/ }).click();
  await expect(page.getByRole("heading", { name: /Pieza 5/ })).toBeVisible();
  const lastFields = page.locator(".ruta-tool textarea");
  for (let i = 0; i < await lastFields.count(); i++) await lastFields.nth(i).fill(`Límite de prueba ${i + 1}`);
  await page.getByRole("button", { name: /Guardar pieza 5/ }).click();
  await expect(page.getByText(/Pieza guardada/)).toBeVisible();
  await page.reload();
  await page.goto("/ruta?vista=herramienta");
  await expect(page.getByText(/pieza 1 de 5/)).toBeVisible();
  await expect(page.locator(".ruta-tool textarea").first()).toHaveValue(
    /Respuesta de prueba 1/,
  );
});

test("Prueba corta y progreso con copia de avance", async ({ page }) => {
  await seedOnboarded(page);
  await page.goto("/ruta?quiz=U5");
  await expect(page.getByRole("heading", { name: "Recupera de memoria" })).toBeVisible();
  await page.getByLabel(/Tu respuesta/).fill("Respuesta de prueba para contrastar");
  await page.getByRole("button", { name: "Contrastar" }).click();
  await expect(page.getByText(/Respuesta de la fuente/)).toBeVisible();
  await page.getByRole("button", { name: "La tenía" }).click();
  await expect(page.getByText(/2\/10/)).toBeVisible();
  await page.getByRole("button", { name: "Salir al mapa" }).click();
  await page.getByRole("button", { name: /Mi progreso/ }).click();
  await expect(page.getByText(/0 de 250/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Descargar copia/ })).toBeVisible();
});

test("Biblioteca libre sigue abierta desde la ruta", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/ruta");
  await page.getByRole("link", { name: /Biblioteca libre/ }).first().click();
  await expect(page).toHaveURL(/\/biblioteca/);
  await expect(page.locator("h1")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBe(true);
});


test("Integración: portada con dos caminos, enlaces cruzados y progreso", async ({ page }) => {
  await seedOnboarded(page);
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Empezar la ruta con Nudo/ }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Explorar la biblioteca/ })).toBeVisible();
  await page.goto("/ruta");
  await expect(page.getByRole("link", { name: "Inicio", exact: true })).toBeVisible();
  await page.getByRole("button", { name: /T1\.1 Qué es la IA/ }).click();
  await expect(page.getByRole("link", { name: /Ver la lección de apoyo 0\.1/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: /T1\.1/ })).toBeHidden();
  await page.goto("/leccion/0.1");
  await expect(page.getByRole("link", { name: /Practicar esto en la ruta/ })).toBeVisible();
  await page.goto("/progreso");
  await expect(page.getByRole("link", { name: /Tu ruta.*Mi avance en la ruta/ })).toBeVisible();
  await page.goto("/sitemap.xml");
  await expect(page.locator("body")).toContainText("/ruta");
  await page.goto("/robots.txt");
  await expect(page.locator("body")).toContainText("Sitemap:");
});

test("Móvil: clasificar y emparejar sin scroll interno", async ({ page }) => {
  await seedCompletedForReplay(page);
  await page.setViewportSize({ width: 360, height: 740 });
  for (const id of ["T1.1-A01", "T1.1-A02"]) {
    await page.goto(`/ruta?a=${id}`);
    const metrics = await page.locator(".ruta-session-scroll").evaluate((el) => ({
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
    }));
    expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.clientHeight + 1);
  }
});

test("Móvil: las 250 actividades abren sin scroll de página", async ({ page }) => {
  await seedCompletedForReplay(page);
  await page.setViewportSize({ width: 360, height: 740 });
  for (const activity of activities) {
    await page.goto(`/ruta?a=${activity.id}`);
    await expect(page.getByRole("heading", { name: activity.family })).toBeVisible();
    await expectNoPageScroll(page);
    await expect(page.getByRole("button", { name: "Comprobar", exact: true })).toBeVisible();
  }
});
