import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { practices } from "../content/practices";
import { phases } from "../content/project";
import course from "../content/course.json";

test.beforeEach(async ({ context }) => {
  // The existing lesson interaction tests use a returning learner with prior exams passed.
  await context.addInitScript(() => {
    if (!sessionStorage.getItem("trama-test-initialized")) {
      localStorage.setItem(
        "trama:avance:2",
        JSON.stringify({
          entries: {},
          exams: Object.fromEntries(
            Array.from({ length: 10 }, (_, i) => [i, "aprobado"]),
          ),
        }),
      );
      sessionStorage.setItem("trama-test-initialized", "1");
    }
  });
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
        .getByRole("link", { name: "Mapa del curso" })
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
      await page.getByLabel("Alarma programada a las siete").selectOption("3");
      await expect(page.getByRole("status")).toContainText(
        "Revisa tu elección",
      );
      await page.getByLabel("Alarma programada a las siete").selectOption("0");
      await page
        .locator("textarea")
        .first()
        .fill("La alarma utiliza una condición fija.");
      await page.reload();
      await expect(page.locator("textarea").first()).toHaveValue(
        "La alarma utiliza una condición fija.",
      );
      await page
        .getByRole("link", { name: "Mi progreso", exact: true })
        .first()
        .click();
      await expect(page.locator(".stats>div").first()).toContainText("1");
      await expect(
        page.getByText("La alarma utiliza una condición fija."),
      ).toBeVisible();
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
      await overflow(page);
      await page
        .getByRole("button", { name: "Síntesis y exportación" })
        .click();
      await expect(
        page.getByRole("button", { name: "Registrar revisión final" }),
      ).toBeDisabled();
      expect(errors).toEqual([]);
    },
  );
}

for (const m of course) {
  test("Prácticas del módulo " + m.id, async ({ page }) => {
    if (m.id % 2 === 1) await page.setViewportSize({ width: 390, height: 844 });
    for (const t of m.lessons) {
      const response = await page.goto("/leccion/" + t.id + "#practica");
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveText(t.title);
      await expect(page.locator("#objetivo")).toContainText(t.objective);
      if (t.id === "9.1") {
        await expect(
          page.getByRole("link", { name: "Abrir mi proyecto" }),
        ).toHaveAttribute("href", "/proyecto");
        continue;
      }
      const studio = practices[t.id],
        practice = page.locator("#practica");
      await practice
        .getByRole("button", { name: "Registrar mi revisión" })
        .click();
      await expect(
        practice.getByText(/Completa los campos del entregable/),
      ).toBeVisible();
      if (t.id === "2.1") {
        await practice.getByRole("checkbox").nth(0).check();
        await practice.getByRole("checkbox").nth(2).check();
      }
      for (const [i, q] of (studio.choices ?? []).entries())
        await page.locator("#pick" + i).selectOption(String(q.correct));
      if (studio.order) {
        for (let j = 1; j < studio.order.length; j++)
          await page
            .getByRole("button", {
              name: "Subir: " + studio.order[0],
              exact: true,
            })
            .click();
      }
      const fields = practice.locator("textarea");
      await expect(fields).toHaveCount(studio.fields.length);
      for (const [i, label] of studio.fields.entries())
        await fields.nth(i).fill("Prueba de persistencia · " + label);
      for (const select of await practice.locator("select[id^=rating]").all())
        await select.selectOption("1");
      await practice
        .getByRole("button", { name: "Registrar mi revisión" })
        .click();
      await expect(
        practice.getByRole("button", { name: "Práctica revisada" }),
      ).toBeVisible();
      await page.reload();
      await expect(fields.first()).toHaveValue(
        "Prueba de persistencia · " + studio.fields[0],
      );
      await expect(
        practice.getByRole("button", { name: "Práctica revisada" }),
      ).toBeVisible();
      await overflow(page);
    }
  });
}
test("Seis fases, correcciones y exportación portable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/proyecto");
  for (const [i, phase] of phases.entries()) {
    for (const [j, label] of phase.fields.entries())
      await page
        .locator(".phasePanel textarea")
        .nth(j)
        .fill("Evidencia ficticia para " + label);
    for (const box of await page
      .locator(".phasePanel input[type=checkbox]")
      .all())
      await box.check();
    await page
      .getByRole("button", {
        name: i === 5 ? "Ver la síntesis" : "Siguiente fase",
      })
      .click();
  }
  await page.getByRole("button", { name: "Registrar revisión final" }).click();
  await expect(
    page.getByRole("button", { name: "Revisión registrada" }),
  ).toBeDisabled();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exportar JSON" }).click();
  const path = await (await download).path();
  const exported = JSON.parse(await readFile(path!, "utf8"));
  expect(exported.fases).toHaveLength(6);
  expect(exported.estado).toBe("Revisión personal registrada");
  expect(exported.fases[3].entregables).toHaveLength(6);
  await page.reload();
  await expect(page.locator("textarea").first()).toHaveValue(
    /Evidencia ficticia/,
  );
  await page.locator("textarea").first().fill("Cambió el usuario previsto");
  await page.getByRole("button", { name: "Síntesis y exportación" }).click();
  await expect(
    page.getByRole("button", { name: "Registrar revisión final" }),
  ).toBeDisabled();
  await expect(page.getByText("Cambió el usuario previsto")).toBeVisible();
  await page.goto("/progreso");
  await expect(page.locator(".stats>div").nth(1)).toHaveText(
    "0Prácticas revisadas",
  );
});
test("Datos dañados y revisión de versión", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.removeItem("trama:avance:2");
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
  await page.goto("/leccion/0.2#practica");
  await expect(page.getByRole("status")).toContainText("dañada");
  await expect(page.locator("textarea").first()).toHaveValue("Borrador previo");
  await expect(page.locator("#rating0")).toHaveValue("-1");
  expect(
    await page.evaluate(() =>
      Object.keys(localStorage).some((k) => k.startsWith("trama:respaldo:")),
    ),
  ).toBe(true);
});

test("Comparar etiquetas y conservar la evidencia A/B", async ({ page }) => {
  await page.goto("/leccion/6.6#practica");
  await page.getByText("Comparador de cinco casos ficticios").click();
  await page.getByLabel("Caso 1, salida A").selectOption("0");
  await page.getByLabel("Caso 1, salida B").selectOption("1");
  await expect(
    page.getByText(/Regresión en «¿Dónde está mi paquete/),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Añadir comparación a mi respuesta" })
    .click();
  await page.reload();
  await expect(page.getByLabel("Tabla A/B, aciertos y fallos")).toHaveValue(
    /A: Entrega \| B: Pago/,
  );
});
test("Navegación con teclado", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByText("Saltar al contenido")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#principal")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Empezar el curso" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/leccion\/0.1$/);
});

test("La sesión conserva los campos si el navegador bloquea el guardado", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException("Sin espacio", "QuotaExceededError");
    };
  });
  await page.goto("/leccion/0.2#practica");
  const fields = page.locator("textarea");
  await fields.nth(0).fill("Primera idea");
  await fields.nth(1).fill("Versión más precisa");
  await expect(fields.first()).toHaveValue("Primera idea");
  await expect(
    page.getByText(/No se pudo guardar el último cambio/),
  ).toBeVisible();
});
