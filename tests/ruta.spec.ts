import { test, expect } from "@playwright/test";
import ruta from "../content/ruta/etapa-1.json";

test("El contenido de la ruta conserva las 250 actividades", async () => {
  expect(ruta.units).toHaveLength(5);
  expect(ruta.units.flatMap((unit) => unit.tasks)).toHaveLength(25);
  expect(
    ruta.units.flatMap((unit) =>
      unit.tasks.flatMap((task) => task.activities),
    ),
  ).toHaveLength(250);
});

test("Ruta: entrada, primera victoria, error, pista, mapa y persistencia", async ({ page }) => {
  await page.goto("/ruta");
  await expect(page.getByRole("heading", { name: /Aprende IA haciendo/ })).toBeVisible();
  await page.getByRole("button", { name: /Empezar en menos de dos minutos/ }).click();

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
  await page.getByRole("button", { name: /Guardar mi avance/ }).click();

  await expect(page.getByRole("heading", { name: "Tu camino" })).toBeVisible();
  await expect(page.getByText(/1 de 50 actividades/)).toBeVisible();
  await page.getByRole("button", { name: /T1\.1 Qué es la IA/ }).click();

  await expect(page.getByText(/Clasificar: una decisión/)).toBeVisible();
  await page.getByRole("button", { name: /Necesito una pista/ }).click();
  await expect(page.getByText(/requiere conciencia/)).toBeVisible();

  const place = async (card: RegExp, zone: string) => {
    await page.getByRole("button", { name: card }).click();
    await page.getByRole("button", { name: zone, exact: true }).click();
  };
  await place(/reconoce patrones/, "Sí es");
  await place(/redacta un borrador/, "Sí es");
  await place(/sabe por experiencia/, "No es");
  await place(/asume responsabilidad legal/, "No es");
  await page.getByRole("button", { name: "Seguro", exact: true }).click();
  await page.getByRole("button", { name: "Comprobar", exact: true }).click();
  await expect(page.getByText(/Bien! Esa decisión/)).toBeVisible();
  await page.getByRole("button", { name: /Siguiente actividad/ }).click();
  await expect(page.getByText(/Emparejar: una decisión/)).toBeVisible();

  await page.reload();
  await expect(page.getByText(/Emparejar: una decisión/)).toBeVisible();
  await page.getByRole("button", { name: "Salir al mapa" }).click();
  await expect(page.getByText(/2 de 50 actividades/)).toBeVisible();

  await page.getByRole("button", { name: /Mi herramienta/ }).first().click();
  await page.getByRole("button", { name: "Respuestas a clientes" }).click();
  await page.getByLabel(/Qué tarea exacta/).fill("Preparar borradores para dudas repetidas");
  await page.getByLabel(/Qué tipo de IA/).fill("Texto");
  await page.getByLabel(/Qué chat y plan/).fill("Plan gratuito para probar");
  await page.getByLabel(/Qué parte no hará/).fill("Enviar respuestas sin mi revisión");
  await page.getByRole("button", { name: /Guardar mi herramienta/ }).click();
  await expect(page.getByText(/Guardada en este navegador/)).toBeVisible();
});

test("Ruta en teléfono sin desbordamiento horizontal", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/ruta");
  await expect(page.getByRole("heading", { name: /Aprende IA haciendo/ })).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBe(true);
  await page.goto("/biblioteca");
  await expect(page.locator("h1")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBe(true);
});
