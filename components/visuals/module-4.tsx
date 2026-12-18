"use client";
import { useState } from "react";
import { ClipboardCheck, FolderOpen, History, Wrench } from "lucide-react";
import {
  Frame,
  Board,
  SelectScene,
  Sequence,
  Checklist,
  Film,
  Paper,
  Label,
  Path,
  Note,
  teal,
  washes,
} from "./kit";
function Drawers() {
  const [q, set] = useState("facturas de luz");
  const words =
    q
      .toLocaleLowerCase("es")
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .match(/[a-z]+/g) ?? [];
  const hit = words.some((w) =>
    [
      "factura",
      "facturas",
      "recibo",
      "recibos",
      "servicios",
      "luz",
      "agua",
      "hogar",
    ].includes(w),
  );
  return (
    <>
      <label className="visualField">
        Describe qué quieres guardar
        <input
          value={q}
          onChange={(e) => set(e.target.value)}
          maxLength={100}
        />
      </label>
      <Board height={124}>
        <Paper
          x={8}
          y={15}
          w={152}
          title="Cajón A"
          lines={["Cosas importantes"]}
        />
        <Paper
          x={179}
          y={15}
          w={153}
          title="Cajón B"
          lines={["Facturas de servicios", "del hogar"]}
          fill={hit ? washes[1] : "#f0eee5"}
        />
      </Board>
      <Note>
        {hit
          ? "Coincidencia con el cajón B: el nombre indica documento y ámbito."
          : "Sin coincidencia con las palabras del cajón B. Prueba «recibos de agua»."}
      </Note>
    </>
  );
}
const scenes: Record<string, React.ReactNode> = {
  "4.1": (
    <Frame
      title="La receta reutilizable"
      kind="Imagen"
      alt="Dos pedidos repiten las instrucciones de cocina a la izquierda; a la derecha se invoca una tarjeta de receta una vez por pedido."
    >
      <Board height={150}>
        <Paper
          x={8}
          y={15}
          w={152}
          title="Sin receta"
          lines={[
            "Pedido 1: cortar, mezclar",
            "Pedido 2: cortar, mezclar",
            "Repetir la explicación",
          ]}
          fill={washes[2]}
        />
        <Paper
          x={176}
          y={15}
          w={156}
          title="Con skill"
          lines={[
            "Receta: cortar, mezclar",
            "Pedido → usar receta",
            "Un clic para aplicarla",
          ]}
          fill={washes[1]}
        />
      </Board>
    </Frame>
  ),
  "4.2": (
    <Frame
      title="Dentro de la carpeta"
      alt="Un árbol de archivos conecta SKILL.md, un ejemplo y una plantilla con su carpeta."
    >
      <SelectScene labels={["SKILL.md", "Ejemplo", "Plantilla"]}>
        {(i, select) => (
          <>
            <Board height={135}>
              <FolderOpen x={17} y={16} width={37} height={30} />
              <Path d="M37 48v70 M37 56h23 M37 86h23 M37 116h23" />
              {["SKILL.md", "examples/caso.md", "assets/plantilla.md"].map(
                (s, k) => (
                  <g
                    key={s}
                    onClick={() => select(k)}
                    style={{ cursor: "pointer" }}
                  >
                    <rect
                      x="62"
                      y={42 + k * 30}
                      width="239"
                      height="26"
                      rx="5"
                      fill={k === i ? washes[1] : "#f1f1eb"}
                    />
                    <Label x={75} y={60 + k * 30} small>
                      {s}
                    </Label>
                  </g>
                ),
              )}
            </Board>
            <Note>
              {
                [
                  "SKILL.md describe cuándo aplicar la skill y qué pasos seguir.",
                  "El ejemplo ilustra una ejecución concreta.",
                  "La plantilla proporciona la estructura de la entrega.",
                ][i]
              }
            </Note>
          </>
        )}
      </SelectScene>
    </Frame>
  ),
  "4.3": (
    <Frame
      title="Abrir solo el capítulo necesario"
      kind="Animado"
      alt="Un libro presenta primero el índice, señala el capítulo de facturas y abre sus instrucciones cuando se necesitan."
    >
      <Sequence steps={3}>
        {(s) => (
          <Board height={140}>
            <Paper
              x={8}
              y={13}
              w={156}
              title="Índice"
              lines={["1  Recibos", "2  Facturas", "3  Informes"]}
            />
            {s > 0 && (
              <rect
                x="13"
                y="66"
                width="135"
                height="17"
                fill="none"
                stroke={teal}
              />
            )}
            <Paper
              x={173}
              y={13}
              w={158}
              title={s < 2 ? "Capítulos" : "2 · Facturas"}
              lines={
                s < 2
                  ? ["Contenido en reserva"]
                  : [
                      "Extraer el importe",
                      "Comprobar la fecha",
                      "Registrar la factura",
                    ]
              }
              fill={s === 2 ? washes[1] : "#ecebe3"}
            />
          </Board>
        )}
      </Sequence>
    </Frame>
  ),
  "4.4": (
    <Frame
      title="Etiquetas que se encuentran"
      alt="Dos cajones contrastan una etiqueta vaga con una descripción específica que puede coincidir con el texto escrito."
    >
      <Drawers />
    </Frame>
  ),
  "4.5": (
    <Frame
      title="Elegir el cajón adecuado"
      alt="Una matriz de tres preguntas destaca uno de cuatro cajones: prompt, skill, herramienta o proyecto."
    >
      <Checklist
        labels={["¿Es puntual?", "¿Se repite?", "¿Actúa sobre un sistema?"]}
      >
        {(p) => {
          const i = p.includes(2)
            ? 2
            : p.includes(1)
              ? 1
              : p.includes(0)
                ? 0
                : 3;
          return (
            <>
              <Board height={153}>
                {["Prompt", "Skill", "Herramienta", "Proyecto"].map((n, k) => (
                  <g key={n}>
                    <rect
                      x={12 + (k % 2) * 163}
                      y={12 + Math.floor(k / 2) * 67}
                      width="153"
                      height="58"
                      rx="5"
                      fill={k === i ? washes[1] : "#efeee6"}
                      stroke="#8c9d9b"
                    />
                    <path
                      d={`M${73 + (k % 2) * 163} ${24 + Math.floor(k / 2) * 67}h28`}
                      stroke="#687575"
                      strokeWidth="3"
                    />
                    <Label
                      x={88 + (k % 2) * 163}
                      y={54 + Math.floor(k / 2) * 67}
                      center
                    >
                      {n}
                    </Label>
                  </g>
                ))}
              </Board>
              <Note>
                {
                  [
                    "Una petición puntual cabe en un prompt.",
                    "Una tarea repetible puede convertirse en skill.",
                    "Una acción externa necesita una herramienta con permiso.",
                    "Considera un proyecto cuando debas coordinar varios entregables.",
                  ][i]
                }
              </Note>
            </>
          );
        }}
      </Checklist>
    </Frame>
  ),
  "4.6": (
    <Film
      title="Una vuelta de mantenimiento"
      alt="La versión 1 falla una prueba; tras la corrección se documenta la versión 2 y se repite la prueba."
      items={[
        ["v1 · Probar", "La salida omite la fecha del recibo.", ClipboardCheck],
        ["Corregir", "Añadir el campo de fecha a la plantilla.", Wrench],
        [
          "v2 · Registrar",
          "Anotar el cambio y repetir el mismo caso.",
          History,
        ],
      ]}
    />
  ),
};
export default function Module4({ id }: { id: string }) {
  return scenes[id];
}
