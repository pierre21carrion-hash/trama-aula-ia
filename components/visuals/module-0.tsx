"use client";
import { useState } from "react";
import {
  Camera,
  FileText,
  Image as Landscape,
  Mic,
  Volume2,
} from "lucide-react";
import {
  Board,
  Choices,
  Frame,
  Label,
  Meter,
  Note,
  Path,
  SelectScene,
  Slider,
  Tile,
  amber,
  blue,
  red,
  teal,
  washes,
} from "./kit";

function Shelves() {
  const [i, set] = useState(0);
  const names = ["IA", "ML", "DL", "LLM"],
    examples = [
      "IA · Un filtro aplica reglas para detectar mensajes sospechosos.",
      "ML · El filtro aprende de correos etiquetados como deseados o no deseados.",
      "DL · Una red profunda aprende representaciones del texto del correo.",
      "LLM · Un modelo de lenguaje puede explicar por qué el mensaje parece correo basura.",
    ];
  return (
    <>
      <Board height={214}>
        {names.map((n, k) => (
          <g key={n} onClick={() => set(k)} style={{ cursor: "pointer" }}>
            <circle
              cx="170"
              cy="106"
              r={98 - k * 24}
              fill={washes[k]}
              stroke={i === k ? blue : "#8899a9"}
              strokeWidth={i === k ? 3 : 1}
            />
            <Label x={170} y={k === 3 ? 111 : 25 + k * 24} small center>
              {n}
            </Label>
          </g>
        ))}
      </Board>
      <Choices labels={names} value={i} onChange={set} />
      <Note>{examples[i]}</Note>
    </>
  );
}
function Tokens() {
  const [phrase, write] = useState("El café está muy"),
    [selected, set] = useState(0);
  // A small explicit vocabulary makes segment boundaries reproducible without a remote model.
  const vocabulary = [
    "El",
    "el",
    " café",
    " está",
    " muy",
    "cal",
    "ien",
    "te",
    "pre",
    "ción",
    "en",
    "la",
    "de",
    "es",
    " un",
    " una",
    " a",
    " con",
    " la",
    "Los",
    "los",
  ];
  const parts: string[] = [];
  for (let rest = phrase; rest.length;) {
    const token =
      vocabulary.find((t) => rest.startsWith(t)) ?? Array.from(rest)[0];
    parts.push(token);
    rest = rest.slice(token.length);
  }
  const labels = ["caliente", "amargo", "dulce"],
    values = [60, 25, 15];
  return (
    <>
      <label className="visualField">
        Frase para tokenizar
        <input
          maxLength={160}
          value={phrase}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <div className="visualTokens" aria-label="Fichas">
        {parts.map((p, i) => (
          <span key={i} style={{ background: washes[i % 5] }}>
            {p.replaceAll(" ", "␣")}
          </span>
        ))}
      </div>
      <Board height={155}>
        <Label x={16} y={23}>
          El café está muy…
        </Label>
        {labels.map((t, i) => (
          <g key={t}>
            <Label x={16} y={54 + i * 37} small>
              {t}
            </Label>
            <Meter
              x={92}
              y={45 + i * 37}
              width={172}
              fraction={values[i] / 100}
              color={i === selected ? blue : teal}
            />
            <Label x={275} y={54 + i * 37} small>
              {values[i]} %
            </Label>
          </g>
        ))}
      </Board>
      <Choices labels={labels} value={selected} onChange={set} />
      <Note>
        «El café está muy {labels[selected]}». Vocabulario y probabilidades
        ilustrativos; el espacio se representa con ␣.
      </Note>
    </>
  );
}
function Desk() {
  const [count, set] = useState(3),
    [model, choose] = useState(1),
    [temp, tune] = useState(2);
  return (
    <>
      <Board height={206}>
        <Label x={14} y={23}>
          Mesa · tres espacios
        </Label>
        {Array.from({ length: Math.min(3, count) }, (_, i) => (
          <g key={count - i}>
            <rect
              x="23"
              y={37 + i * 31}
              width="171"
              height="26"
              rx="4"
              fill={washes[i]}
            />
            <Label x={32} y={55 + i * 31} small>
              Mensaje {Math.max(1, count - 2) + i}
            </Label>
          </g>
        ))}
        <Path d="M13 141H205 M24 141v22 M194 141v22" />
        <g key={count} className={count > 3 ? "droppedMessage" : undefined}>
          <Label x={17} y={191} small>
            {count > 3
              ? "Fuera de la mesa: 1–" + (count - 3)
              : "Todos los mensajes caben"}
          </Label>
        </g>
        {[model, temp].map((v, i) => (
          <g key={i}>
            <circle cx="263" cy={52 + i * 84} r="22" fill={washes[i + 2]} />
            <path
              d="M263 52v-16"
              transform={`translate(0 ${i * 84}) rotate(${v * 30 - 85} 263 52)`}
              stroke={blue}
              strokeWidth="4"
            />
            <Label x={263} y={86 + i * 84} small center>
              {i ? "Generación" : "Pesos del modelo"}
            </Label>
          </g>
        ))}
      </Board>
      <button className="visualAction" onClick={() => set((n) => n + 1)}>
        Añadir mensaje
      </button>
      <Slider
        label="Elegir modelo preentrenado"
        value={model}
        min={1}
        max={3}
        onChange={choose}
      />
      <Slider
        label="Variabilidad al generar"
        value={temp}
        max={6}
        onChange={tune}
      />
      <Note>
        El modelo {model} trae sus pesos aprendidos. El ajuste de generación
        cambia la variabilidad al responder.
      </Note>
    </>
  );
}
function Models() {
  const [m, set] = useState(0),
    [input, changeIn] = useState(1000),
    [out, changeOut] = useState(200);
  const rates = [
    [1, 2],
    [2, 4],
    [4, 8],
  ];
  return (
    <>
      <Board height={168}>
        <Path d="M45 25v103h267" />
        <Label x={10} y={17} small>
          Calidad ilustrativa ↑
        </Label>
        <Label x={235} y={151} small>
          Costo →
        </Label>
        {["A", "B", "C"].map((n, i) => (
          <g key={n}>
            <circle
              cx={84 + i * 95}
              cy={100 - i * 30}
              r={m === i ? 10 : 6}
              fill={m === i ? blue : teal}
            />
            <Label x={95 + i * 95} y={96 - i * 30} small>
              {n}
            </Label>
          </g>
        ))}
      </Board>
      <Choices
        labels={["Modelo A", "Modelo B", "Modelo C"]}
        value={m}
        onChange={set}
      />
      <Slider
        label="Tokens de entrada"
        value={input}
        max={10000}
        onChange={changeIn}
      />
      <Slider
        label="Tokens de salida"
        value={out}
        max={4000}
        onChange={changeOut}
      />
      <Note>
        Tarifa ficticia por 1.000 tokens: {rates[m][0]} créditos de entrada y{" "}
        {rates[m][1]} de salida. Total:{" "}
        {((input * rates[m][0] + out * rates[m][1]) / 1000).toLocaleString(
          "es",
          { maximumFractionDigits: 3 },
        )}{" "}
        créditos.
      </Note>
    </>
  );
}
const scenes: Record<string, React.ReactNode> = {
  "0.1": (
    <Frame
      title="Estantes dentro de estantes"
      alt="Cuatro círculos concéntricos sitúan LLM dentro de DL, DL dentro de ML y ML dentro de IA."
    >
      <Shelves />
    </Frame>
  ),
  "0.2": (
    <Frame
      title="Una frase en fichas"
      alt="Fichas de texto coloreadas y barras de tres posibles continuaciones de «El café está muy…»."
    >
      <Tokens />
    </Frame>
  ),
  "0.3": (
    <Frame
      title="Qué cabe en la mesa"
      alt="Una mesa conserva los tres mensajes recientes junto a dos perillas para el modelo y la generación."
    >
      <Desk />
    </Frame>
  ),
  "0.4": (
    <Frame
      title="Tres respuestas bajo la lupa"
      alt="Tres respuestas sobre Quito resaltan la capital estable, una expresión variable y un país equivocado."
    >
      <SelectScene
        labels={["Dato estable", "Redacción variable", "Dato cambiado"]}
      >
        {(i) => (
          <>
            <Board height={148}>
              {[
                "Quito es la capital de Ecuador.",
                "La capital de Ecuador es Quito.",
                "Quito es la capital de Perú.",
              ].map((v, k) => (
                <g key={v}>
                  <rect
                    x="9"
                    y={9 + k * 45}
                    width="322"
                    height="37"
                    rx="7"
                    fill={i === k ? washes[[1, 2, 4][k]] : "#f1f1eb"}
                  />
                  <Label x={17} y={32 + k * 45} color={[teal, amber, red][k]}>
                    {v}
                  </Label>
                </g>
              ))}
            </Board>
            <Note>
              {
                [
                  "Estable: las dos primeras respuestas identifican a Quito.",
                  "Variable: cambia el orden de las palabras y el hecho se mantiene.",
                  "Error: la tercera cambia Ecuador por Perú. Hay que verificar el dato.",
                ][i]
              }
            </Note>
          </>
        )}
      </SelectScene>
    </Frame>
  ),
  "0.5": (
    <Frame
      title="El precio de una respuesta"
      alt="Diagrama de dispersión con tres modelos ficticios, costo en horizontal y calidad en vertical."
    >
      <Models />
    </Frame>
  ),
  "0.6": (
    <Frame
      title="Del sensor a la respuesta"
      alt="Flechas conectan foto y texto, texto e imagen o audio, transcripción y voz."
    >
      <SelectScene
        labels={[
          "Describir una foto",
          "Ilustrar un texto",
          "Conversar por voz",
        ]}
      >
        {(i) => (
          <Board height={106}>
            <Tile
              x={8}
              y={15}
              icon={[Camera, FileText, Mic][i]}
              label={["Foto", "Texto", "Audio"][i]}
            />
            <Path d="M108 50h14l-4 -4m4 4l-4 4" />
            <Tile
              x={127}
              y={15}
              icon={[FileText, Landscape, FileText][i]}
              label={["Descripción", "Imagen", "Transcripción"][i]}
              fill={washes[1]}
            />
            {i === 2 && (
              <>
                <Path d="M226 50h11l-4 -4m4 4l-4 4" />
                <Tile
                  x={240}
                  y={15}
                  w={92}
                  icon={Volume2}
                  label="Voz"
                  fill={washes[2]}
                />
              </>
            )}
          </Board>
        )}
      </SelectScene>
    </Frame>
  ),
};
export default function Module0({ id }: { id: string }) {
  return scenes[id];
}
