"use client";
import { useState } from "react";
import {
  CheckCheck,
  ClipboardList,
  FilePenLine,
  FolderOpen,
  Mail,
  Theater,
} from "lucide-react";
import {
  Board,
  Frame,
  Label,
  Meter,
  Paper,
  Note,
  SelectScene,
  Checklist,
  Film,
  Tile,
  Path,
  teal,
  red,
  washes,
} from "./kit";
function Folders() {
  const names = ["Instrucciones", "Contexto", "Datos"],
    cards = ["Resume en dos líneas", "Para la reunión", "Ventas: 24 unidades"];
  const [active, pick] = useState(0),
    [sorted, set] = useState<number[]>([]),
    [feedback, msg] = useState("Elige una tarjeta y su carpeta, o arrástrala.");
  function drop(target: number, source = active) {
    if (source !== target) {
      msg(
        "Revisa el contenido: ¿pide una acción, explica la situación o aporta un valor?",
      );
      return;
    }
    const next = [...new Set([...sorted, source])];
    set(next);
    pick(cards.findIndex((_, i) => !next.includes(i)));
    msg(
      next.length === 3
        ? "Las tres piezas están archivadas."
        : cards[source] + " → " + names[target],
    );
  }
  return (
    <>
      <Board height={107}>
        {names.map((n, i) => (
          <g
            key={n}
            style={{ cursor: "pointer" }}
            onClick={() => {
              if (active >= 0) drop(i);
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              drop(i, Number(e.dataTransfer.getData("text/plain")));
            }}
          >
            <Tile
              x={7 + i * 111}
              y={15}
              w={104}
              label={n}
              icon={FolderOpen}
              fill={sorted.includes(i) ? washes[1] : washes[i + 2]}
            />
          </g>
        ))}
      </Board>
      <div className="visualChoices">
        {cards.map((s, i) => (
          <button
            key={s}
            disabled={sorted.includes(i)}
            draggable
            aria-pressed={i === active}
            onClick={() => pick(i)}
            onDragStart={(e) => {
              pick(i);
              e.dataTransfer.setData("text/plain", String(i));
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="visualChoices">
        {names.map((n, i) => (
          <button
            key={n}
            disabled={active < 0}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              drop(i, Number(e.dataTransfer.getData("text/plain")));
            }}
            onClick={() => drop(i)}
          >
            Carpeta: {n}
          </button>
        ))}
      </div>
      <Note>{feedback}</Note>
    </>
  );
}
const scenes: Record<string, React.ReactNode> = {
  "1.1": (
    <Frame
      title="Una compra bien definida"
      alt="Un medidor sube al añadir producto, cantidad y presupuesto al encargo de comprar pan."
    >
      <Checklist labels={["Producto", "Cantidad", "Presupuesto"]}>
        {(p) => (
          <>
            <Board height={105}>
              <Label x={16} y={27}>
                Trae algo bueno
              </Label>
              <Label x={16} y={56} small>
                Datos concretos: {p.length} de 3
              </Label>
              <Meter y={72} fraction={p.length / 3} />
            </Board>
            <Note>
              {[
                "Trae",
                p.includes(0) ? "pan" : "algo bueno",
                p.includes(1) ? "para cuatro personas" : "",
                p.includes(2) ? "con un presupuesto de 5 dólares" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              .
            </Note>
          </>
        )}
      </Checklist>
    </Frame>
  ),
  "1.2": (
    <Frame
      title="La carpeta del encargo"
      alt="Tres carpetas de color separan la acción, el contexto de la reunión y las cifras de ventas."
    >
      <Folders />
    </Frame>
  ),
  "1.3": (
    <Frame
      title="Clasificar una misma carta"
      alt="Una carta pide cambiar de talla. Con cero, uno o tres ejemplos cambia la precisión de la categoría."
    >
      <SelectScene labels={["0 ejemplos", "1 ejemplo", "3 ejemplos"]}>
        {(i) => (
          <>
            <Board height={125}>
              <Tile x={11} y={23} icon={Mail} label="Misma carta" />
              <Path d="M109 57h35l-6 -5m6 5l-6 5" />
              <Paper
                x={153}
                y={18}
                w={173}
                title={["Consulta", "Posventa", "Cambio de talla"][i]}
                lines={["¿Puedo cambiar la talla?"]}
                fill={washes[1]}
              />
            </Board>
            <Note>
              {
                [
                  "Sin ejemplos, la categoría puede ser muy amplia.",
                  "Un ejemplo: devolución → posventa.",
                  "Tres ejemplos distinguen cambio de talla, reembolso y seguimiento.",
                ][i]
              }
            </Note>
          </>
        )}
      </SelectScene>
    </Frame>
  ),
  "1.4": (
    <Frame
      title="Tres papeles en el escenario"
      alt="Un escenario cambia de personaje mientras el reglamento de responder en una frase permanece fijo."
    >
      <SelectScene labels={["Docente", "Bibliotecaria", "Editora"]}>
        {(i) => (
          <>
            <Board height={115}>
              <Tile
                x={10}
                y={16}
                icon={Theater}
                label={["Docente", "Bibliotecaria", "Editora"][i]}
              />
              <Paper
                x={122}
                y={12}
                w={204}
                title="Reglamento"
                lines={[
                  "Responder en una frase.",
                  "Pregunta: ¿qué es un índice?",
                ]}
              />
            </Board>
            <Note>
              {
                [
                  "Es una lista organizada que ayuda a encontrar información.",
                  "Consulta el índice para localizar el tema y la página.",
                  "El índice debe usar títulos claros y coherentes.",
                ][i]
              }
            </Note>
          </>
        )}
      </SelectScene>
    </Frame>
  ),
  "1.5": (
    <Frame
      title="Un dato, tres formatos"
      alt="La ficha fija producto y cantidad; la salida alterna entre párrafo, lista y tabla."
    >
      <SelectScene labels={["Párrafo", "Lista", "Tabla"]}>
        {(i) => (
          <Board height={132}>
            <Paper
              x={8}
              y={14}
              w={142}
              title="Formulario"
              lines={["Producto: pan", "Cantidad: 4"]}
            />
            <Paper
              x={159}
              y={14}
              w={173}
              title={["Texto libre", "Lista", "Tabla"][i]}
              lines={
                [
                  ["Se piden cuatro panes."],
                  ["• Producto: pan", "• Cantidad: 4"],
                  ["Producto   │   Cantidad", "Pan           │   4"],
                ][i]
              }
              fill={washes[1]}
            />
            {i === 2 && <Path d="M166 65h154" />}
          </Board>
        )}
      </SelectScene>
    </Frame>
  ),
  "1.6": (
    <Frame
      title="Revisar la cuenta"
      alt="Un recibo permite verificar dos consumos y detectar que el total impreso de diez debería ser nueve."
    >
      <Checklist labels={["Revisar platos", "Revisar bebida", "Revisar total"]}>
        {(p) => (
          <Board height={157}>
            <Paper
              x={28}
              y={13}
              w={282}
              title="Mesa 4 · Recibo"
              lines={[
                "Dos platos × 3 = 6",
                "Una bebida × 3 = 3",
                "Total impreso = 10",
              ]}
              fill="#faf2da"
            />
            {[0, 1, 2].map((i) => (
              <Label
                key={i}
                x={220}
                y={58 + i * 20}
                small
                color={i === 2 ? red : teal}
              >
                {p.includes(i)
                  ? i === 2
                    ? "Error: es 9"
                    : "✓ Correcto"
                  : "Por revisar"}
              </Label>
            ))}
          </Board>
        )}
      </Checklist>
    </Frame>
  ),
  "1.7": (
    <Film
      title="El pedido pasa por tres estaciones"
      alt="Una línea de montaje extrae doce cajas, verifica la cifra original de dos y redacta el pedido corregido."
      items={[
        ["Extraer", "Borrador: 12 cajas.", ClipboardList],
        [
          "Verificar",
          "El pedido original dice 2. Se corrige la cifra.",
          CheckCheck,
        ],
        ["Redactar", "Pedido confirmado: 2 cajas.", FilePenLine],
      ]}
    />
  ),
};
export default function Module1({ id }: { id: string }) {
  return scenes[id];
}
