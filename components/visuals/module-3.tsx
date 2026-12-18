"use client";
import { useState } from "react";
import {
  AppWindow,
  BookOpen,
  CalendarDays,
  CheckCheck,
  CircleHelp,
  ClipboardList,
  Database,
  FileWarning,
  MessageCircle,
  Plug,
  Search,
  Server,
  Unplug,
} from "lucide-react";
import {
  Board,
  Choices,
  Checklist,
  Film,
  Frame,
  Label,
  Note,
  Paper,
  Path,
  SelectScene,
  Slider,
  Tile,
  ink,
  washes,
} from "./kit";
function Shelf() {
  const [task, setTask] = useState(0);
  return (
    <>
      <Choices
        labels={["Consultar horario", "Reservar una sala"]}
        value={task}
        onChange={setTask}
      />
      <Checklist key={task} labels={["Buscar horario", "Calendario", "Editor"]}>
        {(p) => (
          <>
            <Board height={120}>
              {[Search, CalendarDays, BookOpen].map((Icon, i) => (
                <Tile
                  key={i}
                  x={9 + i * 110}
                  y={19}
                  w={101}
                  icon={Icon}
                  label={["Consulta", "Agenda", "Edición"][i]}
                  fill={p.includes(i) ? washes[1] : "#ecece3"}
                />
              ))}
              <Path d="M7 99h326" />
            </Board>
            <Note>
              {!p.length
                ? "Elige el conjunto mínimo para la tarea."
                : p.length === 1 && p[0] === task
                  ? "La tarea queda cubierta con una herramienta."
                  : "Revisa qué herramienta consulta un dato y cuál registra una reserva."}
            </Note>
          </>
        )}
      </Checklist>
    </>
  );
}
function Utensils() {
  const [n, set] = useState(5);
  return (
    <>
      <Board height={165}>
        <rect x="9" y="14" width="322" height="123" rx="14" fill="#ecdec3" />
        {Array.from({ length: n }, (_, i) => (
          <path
            key={i}
            d="M0 0v4q2 3 4 0V0 M2 0v12"
            transform={`translate(${20 + (i % 20) * 15.7} ${25 + Math.floor(i / 20) * 22})`}
            stroke={ink}
            fill="none"
            strokeWidth="1.4"
          />
        ))}
        <Label x={18} y={156} small>
          {n} opciones sobre la mesa
        </Label>
      </Board>
      <Slider
        label="Utensilios disponibles"
        min={5}
        max={100}
        value={n}
        onChange={set}
      />
      <Note>
        Elegir requiere distinguir entre {n} opciones para la misma tarea.
      </Note>
    </>
  );
}
const scenes: Record<string, React.ReactNode> = {
  "3.1": (
    <Film
      title="La recepción consulta el inventario"
      alt="La recepcionista pregunta, el modelo solicita inventario, la aplicación ejecuta la consulta y devuelve el resultado de doce cuadernos azules."
      items={[
        ["Recepción", "¿Cuántos cuadernos azules quedan?", CircleHelp],
        [
          "Solicitud del modelo",
          "Pedir existencias del cuaderno azul.",
          ClipboardList,
        ],
        [
          "Ejecución de la aplicación",
          "Consultar la ficha del almacén.",
          Database,
        ],
        ["Resultado", "La ficha devuelve 12 unidades.", CheckCheck],
        ["Respuesta", "Quedan 12 cuadernos azules.", MessageCircle],
      ]}
    />
  ),
  "3.2": (
    <Frame
      title="Pedir una reserva"
      kind="Imagen"
      alt="Una petición abierta se compara con un formulario que separa fecha, hora y asistentes."
    >
      <Board height={151}>
        <Paper
          x={8}
          y={15}
          title="Pregunta abierta"
          lines={["¿Qué necesitas?", "Una reunión."]}
        />
        <Paper
          x={172}
          y={15}
          w={160}
          title="Reserva"
          lines={[
            "Fecha   │  12 de junio",
            "Hora     │  10:00",
            "Personas   │  4",
          ]}
          fill={washes[1]}
        />
      </Board>
    </Frame>
  ),
  "3.3": (
    <Frame
      title="El estante de herramientas"
      alt="Tres herramientas en un estante se pueden seleccionar según la tarea de consultar o reservar."
    >
      <Shelf />
    </Frame>
  ),
  "3.4": (
    <Frame
      title="Cinco o cien utensilios"
      alt="Un deslizador llena una mesa con entre cinco y cien tenedores para representar el número de opciones."
    >
      <Utensils />
    </Frame>
  ),
  "3.5": (
    <Frame
      title="Tres rutas ante un error"
      alt="Un árbol dirige un error de validación a corregir los datos, una ausencia a revisar la referencia y un fallo temporal a reintentar."
    >
      <SelectScene labels={["Validación", "No encontrado", "Falla temporal"]}>
        {(i) => (
          <>
            <Board height={146}>
              <Label x={170} y={19} center>
                ¿Qué ocurrió?
              </Label>
              <Path d="M170 25v16H58v15 M170 41v15 M170 41h112v15" />
              {[FileWarning, Search, Unplug].map((Icon, k) => (
                <Tile
                  key={k}
                  x={7 + 111 * k}
                  y={58}
                  w={104}
                  icon={Icon}
                  label={["Corregir", "Comprobar", "Reintentar"][k]}
                  fill={k === i ? washes[2] : "#efeee7"}
                />
              ))}
            </Board>
            <Note>
              {
                [
                  "Falta la fecha. Completa el campo y vuelve a validar.",
                  "La ficha no existe. Confirma el identificador.",
                  "El servicio no responde. Espera antes de reintentar.",
                ][i]
              }
            </Note>
          </>
        )}
      </SelectScene>
    </Frame>
  ),
  "3.6": (
    <Frame
      title="Las conexiones de MCP"
      alt="Tres enchufes conectan la aplicación host, el cliente y el servidor MCP."
    >
      <SelectScene labels={["Host", "Cliente", "Servidor"]}>
        {(i, select) => (
          <>
            <Board height={112}>
              <Path d="M55 52h232" />
              {[AppWindow, Plug, Server].map((Icon, k) => (
                <g
                  key={k}
                  onClick={() => select(k)}
                  style={{ cursor: "pointer" }}
                >
                  <Tile
                    x={6 + k * 116}
                    y={12}
                    w={93}
                    icon={Icon}
                    label={["Host", "Cliente", "Servidor"][k]}
                    fill={k === i ? washes[1] : washes[0]}
                  />
                </g>
              ))}
            </Board>
            <Note>
              {
                [
                  "El host contiene la aplicación y controla los permisos.",
                  "El cliente mantiene la conexión y transmite las solicitudes.",
                  "El servidor ofrece herramientas o recursos mediante MCP.",
                ][i]
              }
            </Note>
          </>
        )}
      </SelectScene>
    </Frame>
  ),
};
export default function Module3({ id }: { id: string }) {
  return scenes[id];
}
