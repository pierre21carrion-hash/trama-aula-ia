"use client";
import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Drum,
  Guitar,
  NotebookPen,
  Piano,
  Sprout,
  Utensils,
} from "lucide-react";
import {
  Board,
  Frame,
  Label,
  Note,
  Paper,
  Path,
  SelectScene,
  Sequence,
  Tile,
  washes,
  teal,
} from "./kit";
function Recipe() {
  const [lines, set] = useState(["", "", ""]);
  return (
    <>
      <Board height={127}>
        <Tile
          x={8}
          y={17}
          w={113}
          icon={Utensils}
          label="Foto del plato"
          fill={washes[2]}
        />
        <Paper
          x={139}
          y={10}
          w={191}
          title="Receta escrita"
          lines={lines.map(
            (s, i) =>
              (s.trim() ? "✓ " : "○ ") +
              ["Objetivo", "Pasos", "Comprobación"][i],
          )}
          fill={washes[1]}
        />
      </Board>
      {["Objetivo", "Pasos", "Comprobación"].map((n, i) => (
        <label className="visualField" key={n}>
          {n}
          <input
            value={lines[i]}
            maxLength={160}
            onChange={(e) =>
              set(lines.map((s, j) => (j === i ? e.target.value : s)))
            }
          />
        </label>
      ))}
      <Note>
        {lines.filter((s) => s.trim()).length} de 3 secciones de la receta
        documentadas.
      </Note>
    </>
  );
}
const scenes: Record<string, React.ReactNode> = {
  "9.1": (
    <Frame
      title="Los seis surcos del proyecto"
      kind="Animado"
      alt="Seis surcos de huerta se llenan de plantas al definir problema, usuario, prueba, flujo, evaluación y despliegue."
    >
      <Sequence steps={6}>
        {(s) => (
          <Board height={203}>
            {[
              "Problema",
              "Usuario",
              "Prueba",
              "Flujo",
              "Evaluación",
              "Despliegue",
            ].map((n, i) => (
              <g key={n}>
                <Label x={12} y={26 + i * 31} small>
                  {n}
                </Label>
                <rect
                  x="104"
                  y={18 + i * 31}
                  width="224"
                  height="9"
                  rx="5"
                  fill="#bc9878"
                />
                {i <= s &&
                  Array.from({ length: 6 }, (_, j) => (
                    <Sprout
                      key={j}
                      x={109 + j * 36}
                      y={5 + i * 31}
                      width={22}
                      height={22}
                      color={teal}
                    />
                  ))}
              </g>
            ))}
          </Board>
        )}
      </Sequence>
    </Frame>
  ),
  "9.2": (
    <Frame
      title="Del plato a la receta"
      alt="La imagen de un plato se compara con una receta que marca las secciones documentadas a medida que se escriben."
    >
      <Recipe />
    </Frame>
  ),
  "9.3": (
    <Frame
      title="Una orquesta de roles"
      alt="Piano, guitarra y percusión representan tres roles que definen el objetivo, construyen el flujo y evalúan el resultado."
    >
      <SelectScene
        labels={[
          "Producto · piano",
          "Ingeniería · guitarra",
          "Evaluación · percusión",
        ]}
      >
        {(i) => (
          <>
            <Board height={131}>
              {[Piano, Guitar, Drum].map((Icon, k) => (
                <Tile
                  key={k}
                  x={8 + k * 112}
                  y={17}
                  w={101}
                  icon={Icon}
                  label={["Producto", "Ingeniería", "Evaluación"][k]}
                  fill={k === i ? washes[2] : washes[0]}
                />
              ))}
              <Path d="M46 102q123 34 248 0" color={teal} />
            </Board>
            <Note>
              {
                [
                  "Producto define para quién se interpreta la pieza y qué resultado importa.",
                  "Ingeniería conecta las partes y construye el flujo que ejecuta la tarea.",
                  "Evaluación escucha el conjunto, mide el resultado y devuelve observaciones.",
                ][i]
              }
            </Note>
          </>
        )}
      </SelectScene>
    </Frame>
  ),
  "9.4": (
    <Frame
      title="De una brecha a una lectura"
      alt="Una brecha de aprendizaje se conecta con una lección concreta sobre contexto, regresiones o permisos."
    >
      <SelectScene
        labels={["Falta contexto", "Una versión empeora", "Sobran permisos"]}
      >
        {(i) => (
          <>
            <Board height={113}>
              <Tile x={8} y={16} w={112} icon={NotebookPen} label="Brecha" />
              <Path d="M128 50h64l-7 -5m7 5l-7 5" />
              <Tile
                x={200}
                y={16}
                w={130}
                icon={BookOpen}
                label={["2.3 · RAG", "6.6 · Regresiones", "8.3 · Permisos"][i]}
                fill={washes[1]}
              />
            </Board>
            <Note>
              <Link
                href={"/leccion/" + ["2.3", "6.6", "8.3"][i] + "#explicacion"}
              >
                {
                  [
                    "Leer sobre recuperación de contexto",
                    "Leer sobre regresiones",
                    "Leer sobre mínimo privilegio",
                  ][i]
                }{" "}
                →
              </Link>
            </Note>
          </>
        )}
      </SelectScene>
    </Frame>
  ),
};
export default function Module9({ id }: { id: string }) {
  return scenes[id];
}
