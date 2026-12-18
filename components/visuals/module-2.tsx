"use client";
import { useState } from "react";
import {
  Backpack,
  BookOpen,
  FileSearch,
  Library,
  MessageCircle,
  NotebookPen,
} from "lucide-react";
import {
  Frame,
  Board,
  Note,
  Label,
  Meter,
  Paper,
  SelectScene,
  Film,
  ink,
  blue,
  red,
  washes,
} from "./kit";
function Pack() {
  const sizes = [2, 3, 4],
    names = ["Pedido", "Manual", "Historial"];
  const [docs, set] = useState<number[]>([]),
    [hint, say] = useState("Elige documentos hasta ocupar seis espacios.");
  const used = docs.reduce((sum, i) => sum + sizes[i], 0);
  return (
    <>
      <Board height={145}>
        <Backpack x={12} y={18} width={92} height={100} color={ink} />
        <Label x={126} y={42}>
          Mochila de contexto
        </Label>
        <Label x={126} y={70}>
          {used} de 6 espacios
        </Label>
        <Meter x={126} width={180} y={86} fraction={used / 6} />
        {docs.map((d, i) => (
          <rect
            key={d}
            x={37 + i * 10}
            y={84}
            width="8"
            height="21"
            fill={washes[d]}
            stroke={blue}
          />
        ))}
      </Board>
      <div className="visualChoices">
        {names.map((name, i) => (
          <button
            key={name}
            aria-pressed={docs.includes(i)}
            onClick={() => {
              if (docs.includes(i)) {
                set(docs.filter((d) => d !== i));
                say("Documento retirado.");
              } else if (used + sizes[i] <= 6) {
                set([...docs, i]);
                say(name + " añadido.");
              } else say("Ya no cabe. Retira otro documento.");
            }}
          >
            {name} · {sizes[i]}
          </button>
        ))}
      </div>
      <Note>{hint}</Note>
    </>
  );
}
const scenes: Record<string, React.ReactNode> = {
  "2.1": (
    <Frame
      title="Qué llevar en la mochila"
      alt="Una mochila con seis espacios y un medidor de ocupación para tres documentos de distinto tamaño."
    >
      <Pack />
    </Frame>
  ),
  "2.2": (
    <Frame
      title="Una dirección entre anuncios"
      kind="Imagen"
      alt="A la izquierda, la dirección Calle Sol 18 aparece entre publicidad; a la derecha queda aislada la misma dirección."
    >
      <Board height={160}>
        <Paper
          x={8}
          y={14}
          w={152}
          title="Tablón"
          lines={[
            "Gran liquidación",
            "Calle Sol 18",
            "Hoy: dos por uno",
            "Últimas plazas",
          ]}
          fill="#efe9da"
        />
        <rect x="13" y="63" width="140" height="18" fill={washes[2]} />
        <Label x={16} y={78} small>
          Calle Sol 18
        </Label>
        <Paper
          x={178}
          y={14}
          w={154}
          title="Dónde ir"
          lines={["Calle Sol 18"]}
          fill={washes[1]}
        />
      </Board>
    </Frame>
  ),
  "2.3": (
    <Film
      title="La respuesta vuelve con una cita"
      alt="En una biblioteca se formula una pregunta, se busca una ficha y se responde con el horario y su fuente."
      items={[
        ["Pregunta", "¿A qué hora cierra la biblioteca?", MessageCircle],
        ["Buscar", "Consultar el catálogo de horarios.", Library],
        [
          "Recuperar",
          "Ficha H-2: de lunes a viernes, hasta las 18 h.",
          FileSearch,
        ],
        ["Responder", "Cierra a las 18 h entre semana [H-2].", BookOpen],
      ]}
    />
  ),
  "2.4": (
    <Frame
      title="Al cerrar la cocina"
      alt="La libreta guarda la cantidad de harina mientras el dato temporal de la conversación desaparece al cerrar la sesión."
    >
      <SelectScene labels={["Sesión abierta", "Cerrar sesión", "Nueva sesión"]}>
        {(i) => (
          <Board height={126}>
            <Paper
              x={8}
              y={18}
              title="Conversación"
              lines={[i === 0 ? "Horno caliente" : "Sin mensajes"]}
              fill={washes[2]}
            />
            <Paper
              x={180}
              y={18}
              title="Libreta"
              lines={[
                "Harina: 200 g",
                i === 2 ? "Receta recuperada" : "Receta guardada",
              ]}
              fill={washes[1]}
            />
          </Board>
        )}
      </SelectScene>
    </Frame>
  ),
  "2.5": (
    <Film
      title="De conversación a acta"
      alt="Los mensajes de la mañana, tarde y cierre se condensan en una decisión y una tarea pendiente."
      items={[
        [
          "09:00 · Propuesta",
          "¿Jueves o viernes para la entrega?",
          MessageCircle,
        ],
        [
          "14:00 · Acuerdo",
          "Entregar el viernes. Falta revisar la portada.",
          MessageCircle,
        ],
        [
          "18:00 · Acta",
          "Decisión: viernes. Pendiente: revisar portada.",
          NotebookPen,
        ],
      ]}
    />
  ),
  "2.6": (
    <Frame
      title="El dato en el centro"
      alt="Mapa de calor ilustrativo de un documento: los extremos son intensos y la pista de la página central está marcada."
    >
      <SelectScene labels={["Inicio", "Centro", "Final"]}>
        {(i) => (
          <>
            <Board height={131}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((v) => (
                <g key={v}>
                  <rect
                    x={13 + 35 * v}
                    y="28"
                    width="30"
                    height="47"
                    rx="4"
                    fill={
                      [
                        "#21568a",
                        "#5588a2",
                        "#9bb7b9",
                        "#d4dfcf",
                        "#e9e9cf",
                        "#d4dfcf",
                        "#9bb7b9",
                        "#5588a2",
                        "#21568a",
                      ][v]
                    }
                    stroke={v === [0, 4, 8][i] ? red : "none"}
                    strokeWidth="3"
                  />
                  {v === 4 && (
                    <Label x={28 + 35 * v} y={59} center>
                      ★
                    </Label>
                  )}
                </g>
              ))}
              <Label x={15} y={101} small>
                Inicio
              </Label>
              <Label x={169} y={101} small center>
                ★ Dato escondido
              </Label>
              <Label x={289} y={101} small>
                Final
              </Label>
            </Board>
            <Note>
              {
                [
                  "El comienzo presenta el informe.",
                  "La página central contiene el plazo: 14 días.",
                  "El cierre resume objetivos y omite el plazo.",
                ][i]
              }
            </Note>
          </>
        )}
      </SelectScene>
    </Frame>
  ),
};
export default function Module2({ id }: { id: string }) {
  return scenes[id];
}
