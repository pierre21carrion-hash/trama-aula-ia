"use client";
import { useState } from "react";
import {
  BadgeCheck,
  Calculator,
  ClipboardCheck,
  ClipboardList,
  FileClock,
  FileWarning,
  GitBranch,
  LockKeyhole,
  NotebookPen,
  Package,
  Sheet,
  Truck,
  UserRound,
  Warehouse,
  Wrench,
} from "lucide-react";
import {
  Board,
  Frame,
  Label,
  Note,
  Path,
  Choices,
  SelectScene,
  Sequence,
  Slider,
  Checklist,
  Film,
  Tile,
  blue,
  red,
  teal,
  washes,
} from "./kit";
function Jobs() {
  const [job, choose] = useState(0),
    [assigned, assign] = useState([-1, -1, -1]);
  const names = ["Lavar", "Pesar", "Conservar"],
    tasks = ["Quitar tierra", "Medir masa", "Mantener frío"];
  return (
    <>
      <Board height={155}>
        {[UserRound, BadgeCheck, Wrench].map((Icon, i) => (
          <Tile
            key={i}
            x={7 + i * 112}
            y={14}
            w={101}
            icon={Icon}
            label={["Usuario", "Aprobador", "Mantenedor"][i]}
            fill={washes[i]}
          />
        ))}
        <Label x={16} y={112} small>
          Quien prepara · quien valida · quien da soporte
        </Label>
        <Label x={16} y={137} small>
          {assigned.filter((v, i) => v === i).length} de 3 tareas bien asignadas
        </Label>
      </Board>
      <Choices labels={names} value={job} onChange={choose} />
      <label className="visualField">
        Tarea para «{names[job]}»
        <select
          value={assigned[job]}
          onChange={(e) =>
            assign(
              assigned.map((v, i) => (i === job ? Number(e.target.value) : v)),
            )
          }
        >
          <option value={-1}>Elige la tarea</option>
          {tasks.map((t, i) => (
            <option key={t} value={i}>
              {t}
            </option>
          ))}
        </select>
      </label>
      <Note>
        {assigned[job] < 0
          ? "Asigna una necesidad concreta a la tarjeta."
          : assigned[job] === job
            ? "La tarea expresa la necesidad del usuario."
            : "Esta tarea corresponde mejor a otra tarjeta."}
      </Note>
    </>
  );
}
function Load() {
  const [pct, set] = useState(20);
  return (
    <>
      <Board height={153}>
        <Path d="M37 16v107h267" />
        <path d="M38 122l248 -96" stroke={blue} strokeWidth="3" />
        <path d="M37 64h254" stroke={red} strokeDasharray="5 3" />
        <Label x={130} y={58} small>
          Capacidad: 60 solicitudes/min
        </Label>
        <circle
          cx={38 + pct * 2.48}
          cy={122 - pct * 0.96}
          r="7"
          fill={pct > 60 ? red : teal}
        />
        <Label x={170} y={145} small>
          Porcentaje de usuarios →
        </Label>
      </Board>
      <Slider
        label="Porcentaje habilitado"
        min={1}
        max={100}
        value={pct}
        onChange={set}
      />
      <Note>
        Ejemplo: {pct} de 100 solicitudes por minuto.{" "}
        {pct > 60
          ? "La carga supera la capacidad."
          : "La capacidad cubre este despliegue."}
      </Note>
    </>
  );
}
const scenes: Record<string, React.ReactNode> = {
  "7.1": (
    <Frame
      title="Quién necesita qué"
      alt="Tres personas representan uso, aprobación y mantenimiento. Las tarjetas lavar, pesar y conservar se asignan a necesidades concretas."
    >
      <Jobs />
    </Frame>
  ),
  "7.2": (
    <Frame
      title="El árbol de la solución más sencilla"
      alt="Un árbol conecta el tipo de problema con una persona, una hoja de cálculo, una calculadora o un modelo de IA."
    >
      <SelectScene
        labels={[
          "Decisión delicada",
          "Registros repetidos",
          "Cálculo exacto",
          "Texto variable",
        ]}
      >
        {(i) => (
          <>
            <Board height={141}>
              <Label x={170} y={24} center>
                ¿Qué exige la tarea?
              </Label>
              <Path d="M170 31v18H44v16 M170 49H126v16 M170 49h41v16 M170 49h125v16" />
              {[UserRound, Sheet, Calculator, GitBranch].map((Icon, k) => (
                <Tile
                  key={k}
                  x={5 + k * 84}
                  y={66}
                  w={78}
                  h={62}
                  icon={Icon}
                  label={["Persona", "Hoja", "Calculadora", "IA"][k]}
                  fill={i === k ? washes[1] : "#efeee8"}
                />
              ))}
            </Board>
            <Note>
              {
                [
                  "Deriva a una persona con responsabilidad sobre el caso.",
                  "Una hoja organiza los datos y sus reglas.",
                  "Usa una fórmula para una operación exacta.",
                  "Un modelo puede clasificar texto variable; verifica el resultado.",
                ][i]
              }
            </Note>
          </>
        )}
      </SelectScene>
    </Frame>
  ),
  "7.3": (
    <Frame
      title="El recorrido de un pedido"
      kind="Animado"
      alt="Un paquete avanza desde la tienda al almacén y de allí al reparto."
    >
      <Sequence steps={3}>
        {(s) => (
          <Board height={139}>
            <Path d="M53 93h235" />
            {[ClipboardList, Warehouse, Truck].map((Icon, i) => (
              <Tile
                key={i}
                x={7 + i * 113}
                y={17}
                w={100}
                icon={Icon}
                label={["Tienda", "Almacén", "Reparto"][i]}
                fill={i === s ? washes[2] : washes[0]}
              />
            ))}
            <Package
              x={44 + s * 113}
              y={101}
              width={27}
              height={27}
              color={blue}
            />
          </Board>
        )}
      </Sequence>
    </Frame>
  ),
  "7.4": (
    <Film
      title="Dos vueltas al prototipo"
      alt="La primera versión falla con una fecha ausente; la segunda añade una pregunta y supera el mismo caso."
      items={[
        [
          "v1 · Prototipo",
          "Formulario de pedido con fecha libre.",
          NotebookPen,
        ],
        ["Prueba", "Una fecha vacía deja el pedido incompleto.", FileWarning],
        ["v2 · Ajuste", "Preguntar por la fecha antes de confirmar.", Wrench],
        [
          "Nueva prueba",
          "El mismo caso ahora obtiene una fecha.",
          ClipboardCheck,
        ],
      ]}
    />
  ),
  "7.5": (
    <Frame
      title="Inventario para una entrega"
      alt="Los campos dirección, contacto y fecha de nacimiento pueden marcarse como necesarios o prescindibles."
    >
      <Checklist
        labels={["Dirección", "Contacto de entrega", "Fecha de nacimiento"]}
      >
        {(p) => (
          <>
            <Board height={138}>
              {["Dirección", "Contacto", "Nacimiento"].map((t, i) => (
                <g key={t}>
                  <Label x={13} y={29 + i * 42}>
                    {t}
                  </Label>
                  <rect
                    x="137"
                    y={10 + i * 42}
                    width="189"
                    height="30"
                    rx="5"
                    fill={p.includes(i) ? washes[1] : "#eae9df"}
                  />
                  <Label x={149} y={31 + i * 42} small>
                    {p.includes(i) ? "Necesario" : "No necesario"}
                  </Label>
                </g>
              ))}
            </Board>
            <Note>
              Selecciona solo los datos que usarás para entregar el pedido.
              {p.includes(2)
                ? " La fecha de nacimiento no ayuda a realizar la entrega."
                : ""}
            </Note>
          </>
        )}
      </Checklist>
    </Frame>
  ),
  "7.6": (
    <Frame
      title="Cuántos usuarios reciben la versión"
      alt="Un gráfico compara la carga creciente con una línea de capacidad y marca el porcentaje elegido de usuarios."
    >
      <Load />
    </Frame>
  ),
  "7.7": (
    <Frame
      title="Seguir la traza"
      alt="Tres paradas muestran una solicitud recibida y clasificada cuya entrega se detuvo en la última parada."
    >
      <SelectScene labels={["Recibida", "Clasificada", "Entrega"]}>
        {(i) => (
          <>
            <Board height={110}>
              <Path d="M45 42h244" />
              {["Recibida", "Clasificada", "Entrega"].map((n, k) => (
                <g key={n}>
                  <circle
                    cx={49 + 119 * k}
                    cy="42"
                    r={k === i ? 16 : 11}
                    fill={k === 2 ? red : teal}
                  />
                  <Label x={49 + 119 * k} y={46} center small color="white">
                    {k === 2 ? "×" : "✓"}
                  </Label>
                  <Label x={49 + 119 * k} y={84} center small>
                    {n}
                  </Label>
                </g>
              ))}
            </Board>
            <Note>
              {
                [
                  "10:01:00 · La aplicación recibió el pedido.",
                  "10:01:01 · Categoría asignada: entrega.",
                  "10:01:03 · Se detuvo aquí: el destino no respondió.",
                ][i]
              }
            </Note>
          </>
        )}
      </SelectScene>
    </Frame>
  ),
  "7.8": (
    <Film
      title="El entorno también cambia"
      alt="El mismo prompt atraviesa tres fechas en las que cambian una fuente, un permiso y la tasa de errores."
      items={[
        ["Lunes · Fuente", "Se actualiza el catálogo externo.", FileClock],
        ["Miércoles · Permiso", "Caduca el permiso de lectura.", LockKeyhole],
        [
          "Viernes · Errores",
          "Aumentan los fallos con el mismo prompt.",
          FileWarning,
        ],
      ]}
    />
  ),
};
export default function Module7({ id }: { id: string }) {
  return scenes[id];
}
