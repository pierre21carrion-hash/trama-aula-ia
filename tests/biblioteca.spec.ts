import { test, expect } from "@playwright/test";
import course from "../content/course.json";

test("La biblioteca permite buscar por título y término y combinar filtros", async ({
  page,
}) => {
  await page.goto("/biblioteca");
  const cards = page.locator(".moduleCard");
  const search = page.getByRole("searchbox");
  const filter = page.getByLabel("Filtrar por módulo");
  await expect(cards).toHaveCount(course.length);
  await expect(page.getByText("Sin leer", { exact: true })).toHaveCount(
    course.length,
  );
  await expect(page.getByText(/bloqueado|🔒/i)).toHaveCount(0);
  await expect(page.getByText(/min de práctica/)).toHaveCount(0);
  await expect(page.getByText(/Solo información/).first()).toBeVisible();
  await expect(
    page.getByRole("navigation").getByRole("link", { name: "Ruta" }),
  ).toBeVisible();
  await search.fill("TRAYECTORIAS PROFESIONALES");
  await expect(
    page.getByRole("link", { name: /9.3 · Trayectorias/ }),
  ).toBeVisible();
  await search.fill("brecha de aprendizaje");
  await expect(
    page.getByRole("link", { name: /9.4 · Recursos/ }),
  ).toBeVisible();
  await search.fill("CERTIFICACION");
  await expect(
    page.getByRole("link", { name: /9.4 · Recursos/ }),
  ).toBeVisible();
  await filter.selectOption("0");
  await expect(cards).toHaveCount(0);
  await expect(page.getByText(/No se encontraron módulos/)).toBeVisible();
  await page.getByRole("button", { name: "Ver toda la biblioteca" }).click();
  await filter.selectOption("9");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toHaveAttribute("href", "/modulo/9");
  await page.getByRole("button", { name: "Limpiar filtros" }).click();
  await expect(cards).toHaveCount(course.length);
});

test("Acceso directo y lectura independiente con un cuaderno nuevo en teléfono", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of [
    "/biblioteca",
    "/modulo/0",
    "/modulo/9",
    "/leccion/9.4",
  ]) {
    await page.goto(path);
    await page.reload();
    expect(new URL(page.url()).pathname).toBe(path);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("main")).not.toContainText(/bloqueado|🔒/i);
    if (path.startsWith("/modulo")) {
      const m = course.find((m) => path === "/modulo/" + m.id)!;
      await expect(page.locator(".lessonList > a")).toHaveCount(
        m.lessons.length,
      );
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.getByRole("button", { name: "Marcar como leído" }).click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Marcado como leído" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goto("/modulo/9");
  await expect(page.locator('a[href="/leccion/9.4"]').first()).toContainText(
    "Leído",
  );
  await page.goto("/progreso");
  await expect(page.locator(".stats > div").nth(1)).toContainText("1Lecciones leídas");
  await page.goto("/biblioteca");
  await expect(page.locator('a[href="/modulo/9"]')).toContainText("En lectura");
  await expect(page.locator(".moduleCard")).toHaveCount(course.length);
});
