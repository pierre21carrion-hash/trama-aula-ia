"use client";
import { useState } from "react";
import {
  Brain,
  Compass,
  Lightbulb,
  ListChecks,
  Notebook,
  Search,
  Utensils,
  Wrench,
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
  Slider,
  Tile,
  blue,
  teal,
  washes,
} from "./kit";
function Complexity() {
  const [v, set] = useState(0);
  return (
    <>
      <Board height={121}>
        <Path d="M42 55h260" />
        {[Lightbulb, ListChecks, Compass].map((Icon, i) => (
          <Tile
            key={i}
            x={7 + i * 113}
            y={15}
            w={99}
            icon={Icon}
            label={["Interruptor", "Regla", "Agente"][i]}
            fill={v === i ? washes[2] : "#efeee7"}
          />
        ))}
      </Board>
      <Slider
        label="Complejidad de la decisión"
        value={v}
        max={2}
        onChange={set}
      />
      <Note>
        {
          [
            "Encender la luz: un interruptor directo basta.",
            "Encender a una hora concreta: un temporizador basta.",
            "Examinar la habitación y decidir qué hacer exige observar alternativas.",
          ][v]
        }
      </Note>
    </>
  );
}
const scenes: Record<string, React.ReactNode> = {
  "5.1": (
    <Frame
      title="Decidir dentro de los permisos"
      kind="Animado"
      alt="Un muro encierra un ciclo de decisión, acción autorizada, resultado y nueva decisión."
    >
      <Sequence steps={4}>
        {(s) => (
          <Board height={211}>
            <rect
              x="8"
              y="10"
              width="324"
              height="189"
              rx="12"
              fill="none"
              stroke={teal}
              strokeDasharray="8 3"
              strokeWidth="3"
            />
            <Label x={19} y={32} small>
              Límite: consultar existencias
            </Label>
            <Path d="M72 77h187l-6 -5m6 5l-6 5 M264 88v57l-5 -6m5 6l5 -6 M246 153H79l6 -5m-6 5l6 5 M65 145V88l-5 6m5 -6l5 6" />
            {["Decidir", "Consultar", "Resultado", "Reevaluar"].map((n, i) => (
              <g key={n}>
                <rect
                  x={[24, 213, 213, 24][i]}
                  y={i < 2 ? 48 : 142}
                  width="102"
                  height="32"
                  rx="7"
                  fill={s === i ? washes[2] : washes[0]}
                />
                <Label
                  x={[75, 264, 264, 75][i]}
                  y={i < 2 ? 69 : 163}
                  center
                  small
                >
                  {n}
                </Label>
              </g>
            ))}
          </Board>
        )}
      </Sequence>
    </Frame>
  ),
  "5.2": (
    <Frame
      title="Receta o reclamación"
      kind="Imagen"
      alt="Un café sigue tres pasos fijos. Una queja lleva a preguntar y elegir entre rehacer la bebida o revisar el cobro."
    >
      <Board height={167}>
        <Paper
          x={8}
          y={14}
          title="Café del día"
          lines={["1  Moler", "2  Preparar", "3  Servir"]}
          fill={washes[2]}
        />
        <Paper
          x={174}
          y={14}
          w={158}
          title="Una queja"
          lines={["¿Qué ocurrió?", "├ Bebida → rehacer", "└ Precio → revisar"]}
          fill={washes[1]}
        />
      </Board>
    </Frame>
  ),
  "5.3": (
    <Frame
      title="Un modelo con apoyos"
      alt="Recuperación, herramientas y memoria se conectan con un modelo central."
    >
      <SelectScene labels={["Recuperación", "Herramientas", "Memoria"]}>
        {(i) => (
          <>
            <Board height={170}>
              <Path d="M170 52L60 111 M170 52v65 M170 52l110 60" />
              <Brain x={146} y={10} width={48} height={48} color={blue} />
              {[Search, Wrench, Notebook].map((Icon, k) => (
                <Tile
                  key={k}
                  x={8 + k * 112}
                  y={86}
                  w={100}
                  h={71}
                  icon={Icon}
                  label={["Recuperación", "Herramientas", "Memoria"][k]}
                  fill={i === k ? washes[1] : washes[0]}
                />
              ))}
            </Board>
            <Note>
              {
                [
                  "Recupera un documento para fundamentar la respuesta.",
                  "Solicita una acción a una aplicación externa.",
                  "Consulta una nota guardada de una sesión anterior.",
                ][i]
              }
            </Note>
          </>
        )}
      </SelectScene>
    </Frame>
  ),
  "5.4": (
    <Frame
      title="Tres cocinas de un restaurante"
      kind="Animado"
      alt="Una orden pasa en línea de estación a estación, otra se enruta según su tipo y una tercera activa dos estaciones simultáneas."
    >
      <Sequence steps={3}>
        {(s) => (
          <Board height={167}>
            <Label x={15} y={24}>
              {["En cadena", "Por tipo de pedido", "En paralelo"][s]}
            </Label>
            {s === 0 ? (
              <>
                <Path d="M47 86h246" />
                {["Cortar", "Cocer", "Servir"].map((n, i) => (
                  <Tile
                    x={6 + i * 113}
                    y={49}
                    w={100}
                    key={n}
                    label={n}
                    icon={Utensils}
                    fill={washes[i]}
                  />
                ))}
              </>
            ) : (
              <>
                <Tile x={8} y={50} icon={ListChecks} label="Pedido" />
                <Path
                  d="M104 88h29 M133 88l40 -42 M133 88l40 45"
                  color={blue}
                />
                <Paper
                  x={177}
                  y={30}
                  title={s === 1 ? "Bebida" : "Ensalada"}
                  lines={[]}
                  fill={washes[1]}
                />
                <Paper
                  x={177}
                  y={107}
                  title={s === 1 ? "Plato" : "Bebida"}
                  lines={[]}
                  fill={s === 1 ? "#eee" : washes[1]}
                />
              </>
            )}
          </Board>
        )}
      </Sequence>
    </Frame>
  ),
  "5.5": (
    <Frame
      title="La mesa de edición"
      kind="Animado"
      alt="La editora distribuye dos secciones, las reúne en un borrador y recorre el ciclo de evaluación y corrección."
    >
      <Sequence steps={4}>
        {(s) => (
          <>
            <Board height={146}>
              <Label x={170} y={24} center>
                Editora
              </Label>
              <Path d="M170 31l-74 22 M170 31l74 22 M96 83l74 30 74 -30" />
              {["Sección A", "Sección B"].map((n, i) => (
                <g key={n}>
                  <rect
                    x={49 + i * 148}
                    y={51}
                    width="94"
                    height="31"
                    rx="5"
                    fill={s === 0 ? washes[2] : washes[1]}
                  />
                  <Label x={96 + i * 148} y={71} center small>
                    {n}
                  </Label>
                </g>
              ))}
              <Label x={170} y={136} center>
                {
                  [
                    "Repartir tareas",
                    "Reunir borrador",
                    "Evaluar el texto",
                    "Corregir y reevaluar",
                  ][s]
                }
              </Label>
            </Board>
            <Note>
              {
                [
                  "Cada autor recibe una sección.",
                  "La editora integra ambas secciones.",
                  "El evaluador encuentra una cifra sin fuente.",
                  "Se añade la fuente y se revisa de nuevo.",
                ][s]
              }
            </Note>
          </>
        )}
      </Sequence>
    </Frame>
  ),
  "5.6": (
    <Frame
      title="Delegar o transferir"
      kind="Imagen"
      alt="Una coordinadora delega tareas y recibe resultados. En el traspaso, la persona especialista recibe el caso y continúa con el usuario."
    >
      <Board height={152}>
        <Paper
          x={8}
          y={13}
          w={154}
          title="Coordinadora"
          lines={[
            "Coordinadora → equipo",
            "Equipo → coordinadora",
            "Ella entrega el resultado",
          ]}
        />
        <Paper
          x={175}
          y={13}
          w={157}
          title="Traspaso"
          lines={[
            "Recepción → especialista",
            "Especialista ↔ usuario",
            "El caso cambia de manos",
          ]}
          fill={washes[1]}
        />
      </Board>
    </Frame>
  ),
  "5.7": (
    <Frame
      title="Cuánta decisión hace falta"
      alt="Una escala va de un interruptor directo a examinar la habitación y decidir cómo iluminarla."
    >
      <Complexity />
    </Frame>
  ),
};

export default function Module5({ id }: { id: string }) {
  return scenes[id];
}
