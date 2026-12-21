import stage from "../content/ruta/etapa-1.json";
import { test, expect, type Page } from "@playwright/test";
import course from "../content/course.json";

test.beforeEach(async ({ context }) => {
  await context.route("**/*", (route) => {
    if (new URL(route.request().url()).hostname !== "127.0.0.1")
      throw Error("Solicitud externa al estudiar: " + route.request().url());
    return route.continue();
  });
});
const overflow = async (page: Page) =>
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
for (const mobile of [false, true]) {
  test(
    mobile ? "Recorrido móvil" : "Recorrido de escritorio",
    async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.setViewportSize(
        mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      );
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        "Inteligencia artificial",
      );
      await overflow(page);
      if (mobile)
        await page.getByRole("button", { name: "Abrir menú" }).click();
      await page
        .getByRole("navigation")
        .getByRole("link", { name: "Biblioteca" })
        .click();
      await expect(page.locator(".moduleCard")).toHaveCount(10);
      await overflow(page);
      await page.locator(".moduleCard").first().click();
      await expect(page.locator(".lessonList>a")).toHaveCount(6);
      await page.locator(".lessonList>a").first().click();
      await expect(page.locator("#objetivo")).toContainText(
        "Distinguir los cuatro conceptos",
      );
      await overflow(page);
      await expect(page.locator("#practica")).toHaveCount(0);
      await page.getByRole("button", { name: "Marcar como leído" }).click();
      await page.reload();
      await expect(
        page.getByRole("button", { name: "Marcado como leído" }),
      ).toBeVisible();
      await page
        .getByRole("link", { name: "Mi progreso", exact: true })
        .first()
        .click();
      await expect(page.locator(".stats>div").first()).toContainText("1");
      await page.goto("/modulo/0#repaso");
      await page.getByRole("link", { name: "Repasar términos" }).click();
      await expect(page.getByRole("combobox")).toHaveValue("0");
      await page.getByRole("searchbox").fill("tokenización");
      await expect(page.locator(".glossaryGrid article")).toHaveCount(1);
      await page.locator(".glossaryGrid a").first().click();
      await expect(page).toHaveURL(/leccion\/0.2$/);
      await page.goto("/glosario");
      await page.getByRole("searchbox").fill("zzzqqq");
      await expect(page.getByText(/No se encontraron términos/)).toBeVisible();
      await page.goto("/proyecto");
      await expect(page).toHaveURL(/\/ruta\?vista=herramienta/);
      await overflow(page);
      expect(errors).toEqual([]);
    },
  );
}

for (const m of course) {
  test("Biblioteca solo información del módulo " + m.id, async ({ page }) => {
    if (m.id % 2 === 1) await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/modulo/" + m.id);
    await expect(page.locator("#evaluacion")).toHaveCount(0);
    await expect(page.getByText(/min de práctica/)).toHaveCount(0);
    for (const t of m.lessons) {
      const response = await page.goto("/leccion/" + t.id);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveText(t.title);
      await expect(page.locator("#objetivo")).toContainText(t.objective);
      await expect(page.locator("#practica")).toHaveCount(0);
      const related = stage.units.flatMap(unit => unit.tasks)
        .filter(task => task.sourceLesson.split(/,\s*/).includes(t.id));
      const links = page.getByRole("navigation", { name: "Práctica relacionada" }).getByRole("link");
      expect(await links.evaluateAll(items => items.map(link => link.getAttribute("href"))))
        .toEqual(related.length ? related.map(task => "/ruta?t=" + task.id) : ["/ruta"]);
      await overflow(page);
    }
  });
}
test("Proyecto antiguo redirige a la herramienta de la ruta", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/proyecto");
  await expect(page).toHaveURL(/\/ruta\?vista=herramienta/);
  await expect(page.getByRole("heading", { name: /Pieza 1/ })).toBeVisible();
});
test("Datos dañados y revisión de versión", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("trama:aula:1:1.1", "{");
    localStorage.setItem(
      "trama:aula:1:0.2",
      JSON.stringify({
        revision: 0,
        seen: true,
        done: true,
        fields: ["Borrador previo"],
        picks: [],
        order: [],
        ratings: [0],
        checks: [],
      }),
    );
  });
  await page.goto("/leccion/0.2");
  await expect(page.getByRole("status")).toContainText("dañada");
  await expect(page.locator("#practica")).toHaveCount(0);
  expect(
    await page.evaluate(() =>
      Object.keys(localStorage).some((k) => k.startsWith("trama:respaldo:")),
    ),
  ).toBe(true);
});

test("Datos anteriores se conservan fuera de la biblioteca", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "trama:avance:2",
      JSON.stringify({
        entries: {
          "0.2": {
            revision: 1,
            seen: true,
            read: true,
            done: true,
            fields: ["Respuesta anterior"],
            picks: [],
            order: [],
            ratings: [],
            checks: [],
          },
        },
        exams: { 0: "aprobado" },
      }),
    );
  });
  await page.goto("/leccion/0.2");
  await expect(page.locator("#practica")).toHaveCount(0);
  await page.goto("/progreso");
  await expect(page.getByText(/Respuestas anteriores guardadas/)).toBeVisible();
  await expect(page.getByText(/evaluaciones aprobadas \(1\)/)).toBeVisible();
});
test("Navegación con teclado", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByText("Saltar al contenido")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#principal")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Empezar la ruta con Nudo" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/ruta$/);
});

test("Mapa antiguo redirige a Biblioteca", async ({ page }) => {
  await page.goto("/mapa");
  await expect(page).toHaveURL(/\/biblioteca$/);
  await expect(page.getByRole("heading", { name: "Biblioteca" })).toBeVisible();
});
