"use client";
import { useState } from "react";
import {
  Bot,
  CalendarDays,
  ChefHat,
  ClipboardCheck,
  GitCommitHorizontal,
  Scale,
  Utensils,
} from "lucide-react";
import {
  Board,
  Frame,
  Film,
  Label,
  Note,
  Path,
  Checklist,
  SelectScene,
  Sequence,
  Tile,
  washes,
  blue,
  ink,
  teal,
  red,
} from "./kit";
function CaseGrid() {
  const labels = ["Normal", "Límite", "Datos faltantes"];
  const [values, set] = useState([0, 0, 0]);
  return (
    <>
      <Board height={157}>
        {labels.map((n, k) => (
          <g key={n}>
            <Label x={12} y={37 + k * 42} small>
              {n}
            </Label>
            {[0, 1, 2, 3].map((c) => (
              <rect
                key={c}
                x={116 + c * 49}
                y={18 + k * 42}
                width="39"
                height="29"
                rx="4"
                fill={values[k] > c ? washes[k] : "#f3f2eb"}
                stroke="#9caeb4"
              />
            ))}
          </g>
        ))}
      </Board>
      <div className="visualChoices">
        {labels.map((n, i) => (
          <button
            key={n}
            disabled={values[i] === 4}
            onClick={() => set(values.map((v, j) => (j === i ? v + 1 : v)))}
          >
            Añadir: {n}
          </button>
        ))}
      </div>
      <Note>
        {values.reduce((a, b) => a + b, 0)} casos registrados en este ejemplo.
      </Note>
    </>
  );
}
const scenes: Record<string, React.ReactNode> = {
  "6.1": (
    <Frame
      title="Una cucharada y muchas condiciones"
      kind="Imagen"
      alt="Una cucharada da una impresión. Un embudo reúne resultados de distintos lotes, temperaturas y porciones antes de evaluar."
    >
      <Board height={165}>
        <Utensils x={25} y={22} width={43} height={43} color={ink} />
        <Label x={15} y={91} small>
          Una impresión
        </Label>
        <Path d="M109 34h211l-76 73v30h-41v-30z" color={blue} />
        {["Lote", "Calor", "Porción"].map((n, i) => (
          <g key={n}>
            <circle cx={148 + i * 63} cy={31} r={16} fill={washes[i]} />
            <Label x={148 + i * 63} y={35} small center>
              {n}
            </Label>
          </g>
        ))}
        <Label x={223} y={157} small center>
          Resultado contrastado
        </Label>
      </Board>
    </Frame>
  ),
  "6.2": (
    <Frame
      title="Qué significa ordenar bien"
      alt="Una lista convierte la impresión «ordena muy bien» en dos criterios observables que pueden marcarse por separado."
    >
      <Checklist labels={["Colocar los libros", "Limpiar la mesa"]}>
        {(p) => (
          <Board height={132}>
            <Label x={14} y={24}>
              «Ordena muy bien»
            </Label>
            {["Libros en el estante", "Mesa limpia"].map((n, i) => (
              <g key={n}>
                <rect
                  x={14}
                  y={37 + i * 41}
                  width="309"
                  height="33"
                  rx="6"
                  fill={p.includes(i) ? washes[1] : "#f0eee4"}
                />
                <Label
                  x={25}
                  y={59 + i * 41}
                  color={p.includes(i) ? teal : ink}
                >
                  {p.includes(i) ? "✓ " : "○ "}
                  {n}
                </Label>
              </g>
            ))}
          </Board>
        )}
      </Checklist>
    </Frame>
  ),
  "6.3": (
    <Frame
      title="Llenar el conjunto de prueba"
      alt="Una cuadrícula de tres filas admite casos normales, de límite y con datos faltantes."
    >
      <CaseGrid />
    </Frame>
  ),
  "6.4": (
    <Frame
      title="Tres jueces en la cocina"
      kind="Imagen"
      alt="Una balanza mide los gramos, una persona juzga el sabor y un modelo compara la descripción con una rúbrica."
    >
      <Board height={146}>
        {[Scale, ChefHat, Bot].map((Icon, i) => (
          <g key={i}>
            <Tile
              x={6 + i * 112}
              y={19}
              w={103}
              label={["Balanza", "Jurado", "Juez modelo"][i]}
              icon={Icon}
              fill={washes[i]}
            />
            <Label x={57 + i * 112} y={120} center small>
              {["Peso en gramos", "Sabor y textura", "Rúbrica escrita"][i]}
            </Label>
          </g>
        ))}
      </Board>
    </Frame>
  ),
  "6.5": (
    <Film
      title="Cuándo volver a evaluar"
      alt="Una línea de tiempo señala una medición inicial, otra tras un cambio y controles semanales."
      items={[
        [
          "Antes del primer uso",
          "Registrar el resultado de referencia.",
          ClipboardCheck,
        ],
        [
          "Tras un cambio",
          "Comparar la nueva versión con la referencia.",
          GitCommitHorizontal,
        ],
        [
          "Cada semana",
          "Repetir los casos y revisar las diferencias.",
          CalendarDays,
        ],
      ]}
    />
  ),
  "6.6": (
    <Frame
      title="Un promedio puede ocultar pérdidas"
      alt="En una dispersión de puntuaciones antes y después, dos casos mejoran y uno cae bajo la diagonal de igualdad."
    >
      <SelectScene labels={["Entrega", "Cobro", "Devolución"]}>
        {(i) => (
          <>
            <Board height={183}>
              <Path d="M42 18v128h257" />
              <path d="M43 145L273 20" stroke="#899799" strokeDasharray="4 4" />
              <Label x={7} y={14} small>
                Después ↑
              </Label>
              <Label x={245} y={169} small>
                Antes →
              </Label>
              {[
                [4, 8],
                [6, 9],
                [8, 6],
              ].map(([a, b], k) => (
                <g key={k}>
                  <circle
                    cx={42 + a * 23}
                    cy={146 - b * 12.5}
                    r={i === k ? 9 : 6}
                    fill={b < a ? red : teal}
                  />
                  <Label x={55 + a * 23} y={148 - b * 12.5} small>
                    {k + 1}
                  </Label>
                </g>
              ))}
            </Board>
            <Note>
              Promedio de los tres casos: 6 → 7,7.{" "}
              {
                [
                  "1 · Entrega mejora de 4 a 8.",
                  "2 · Cobro mejora de 6 a 9.",
                  "3 · Devolución cae de 8 a 6; es una regresión.",
                ][i]
              }
            </Note>
          </>
        )}
      </SelectScene>
    </Frame>
  ),
  "6.7": (
    <Frame
      title="Lo que queda fuera de la cesta"
      kind="Animado"
      alt="Tres ejemplos favorables se comparan con ocho casos de una jornada. Filtrar solo los aciertos oculta tres fallos."
    >
      <Sequence steps={3}>
        {(s) => (
          <Board height={142}>
            <Label x={13} y={24}>
              {
                [
                  "Prueba rápida · tres aciertos",
                  "Jornada completa · ocho casos",
                  "Cesta filtrada · solo aciertos",
                ][s]
              }
            </Label>
            {Array.from({ length: s === 0 ? 3 : 8 }, (_, i) => {
              const fail = [3, 5, 7].includes(i) && s !== 0;
              return (
                <g key={i} opacity={s === 2 && fail ? 0.25 : 1}>
                  <rect
                    x={18 + (i % 4) * 79}
                    y={40 + Math.floor(i / 4) * 43}
                    width={65}
                    height="35"
                    rx="7"
                    fill={fail ? washes[4] : washes[1]}
                  />
                  <Label
                    x={50 + (i % 4) * 79}
                    y={63 + Math.floor(i / 4) * 43}
                    center
                  >
                    {fail ? "×" : "✓"} {i + 1}
                  </Label>
                </g>
              );
            })}
          </Board>
        )}
      </Sequence>
    </Frame>
  ),
};
export default function Module6({ id }: { id: string }) {
  return scenes[id];
}
