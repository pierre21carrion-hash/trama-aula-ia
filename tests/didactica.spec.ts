import { test, expect } from "@playwright/test";
import { practiceHints } from "../content/practice-hints";
import course from "../content/course.json";

test("El material de apoyo corresponde a las lecciones del curso", () => {
  const ids = course.flatMap((module) =>
    module.lessons.map((lesson) => lesson.id),
  );
  expect(Object.keys(practiceHints).sort()).toEqual(ids.sort());
});

const visualTypes = [
  "iiiiii",
  "iiiiiia",
  "isaiai",
  "asiiii",
  "siaiia",
  "asiaasi",
  "siisaia",
  "iiaaiiia",
  "asiais",
  "aiii",
];
const kinds = { i: "Interactivo", a: "Animado", s: "Imagen" } as const;

for (const module of course) {
  test(
    "Visuales del módulo " + module.id + " en móvil y escritorio",
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      expect(visualTypes[module.id]).toHaveLength(module.lessons.length);
      for (const [index, lesson] of module.lessons.entries()) {
        await page.setViewportSize({ width: 375, height: 812 });
        await page.goto("/leccion/" + lesson.id);
        const figure = page.getByRole("figure");
        await expect(figure).toHaveCount(1);
        await expect(page.locator("h1 + figure.lessonVisual")).toBeVisible();
        const kind = kinds[visualTypes[module.id][index] as keyof typeof kinds];
        await expect(figure).toHaveAttribute("data-kind", kind);
        await expect(figure.getByRole("img")).toHaveAccessibleName(/.{15,}/);
        await expect(figure.getByRole("heading")).toHaveText(/.+/);
        await expect(
          page.getByRole("button", { name: "Marcar como leído" }),
        ).toBeEnabled();
        for (const width of [375, 1280]) {
          await page.setViewportSize({ width, height: 812 });
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
          ).toBeLessThanOrEqual(width);
          const box = await figure.getByRole("img").boundingBox();
          expect(box!.width).toBeGreaterThan(200);
        }
        if (kind === "Interactivo") {
          const before = await figure.innerHTML();
          const button = figure
            .locator('button:enabled:not([aria-pressed="true"])')
            .first();
          const input = figure.locator('input:not([type="range"])').first();
          if (await button.count()) {
            await button.focus();
            await page.keyboard.press("Enter");
          } else if (await input.count()) {
            await input.fill("Ejemplo local");
          } else {
            await figure.getByRole("slider").first().focus();
            await page.keyboard.press("End");
          }
          await expect.poll(() => figure.innerHTML()).not.toBe(before);
          await expect(
            page.getByRole("button", { name: "Marcar como leído" }),
          ).toHaveAttribute("aria-pressed", "false");
        } else {
          await expect(figure.locator("button, input, select")).toHaveCount(0);
          if (kind === "Animado") {
            expect(
              Number(
                await figure.locator("[data-frame]").getAttribute("data-frame"),
              ),
            ).toBeGreaterThan(0);
          }
        }
      }
      expect(errors).toEqual([]);
    },
  );
}

test("La secuencia avanza sola y el tokenizador responde al escribir", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  // Capture the first transition even if a busy browser reaches frame one before the assertion.
  await page.addInitScript(() => {
    new MutationObserver(records => {
      for (const record of records) {
        const element = record.target;
        if (element instanceof HTMLElement && record.oldValue === "0")
          element.dataset.startedAtZero = "true";
      }
    }).observe(document, { attributes: true, attributeFilter: ["data-frame"], attributeOldValue: true, subtree: true });
  });
  await page.goto("/leccion/1.7");
  const timeline = page.locator("figure [data-frame]");
  await timeline.scrollIntoViewIfNeeded();
  await expect(timeline).toHaveAttribute("data-frame", "2", { timeout: 15000 });
  await expect(timeline).toHaveAttribute("data-started-at-zero", "true");
  await page.goto("/leccion/0.2");
  await page.getByLabel("Frase para tokenizar").fill("Hola ☕");
  const tokens = page.locator(".visualTokens");
  expect(
    (await tokens.innerText()).replace(/\s/g, "").replaceAll("␣", " "),
  ).toBe("Hola ☕");
});

test("La lección ya no incrusta práctica; enlaza a la ruta", async ({ page }) => {
  await page.goto("/leccion/0.2");
  await expect(page.locator("#practica")).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: /Practicar esto en la ruta/ }),
  ).toHaveAttribute("href", "/ruta?t=T1.2");
});
test("Arrastrar una tarjeta y tocar el SVG conserva el cuaderno", async ({
  page,
}) => {
  await page.goto("/leccion/1.2");
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("trama:avance:2") ?? "{}").entries?.[
            "1.2"
          ]?.seen,
      ),
    )
    .toBe(true);
  const before = await page.evaluate(() =>
    localStorage.getItem("trama:avance:2"),
  );
  const figure = page.locator("figure.lessonVisual");
  await figure
    .getByRole("button", { name: "Para la reunión", exact: true })
    .dragTo(figure.locator("svg text").filter({ hasText: "Contexto" }));
  await expect(figure).toContainText("Para la reunión → Contexto");
  expect(
    await page.evaluate(() => localStorage.getItem("trama:avance:2")),
  ).toBe(before);
  await page.goto("/leccion/4.2");
  await figure
    .locator("svg text")
    .filter({ hasText: "assets/plantilla.md" })
    .click();
  await expect(
    figure.getByRole("button", { name: "Plantilla" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goto("/leccion/3.6");
  await figure.locator("svg text").filter({ hasText: "Servidor" }).click();
  await expect(
    figure.getByRole("button", { name: "Servidor" }),
  ).toHaveAttribute("aria-pressed", "true");
});
