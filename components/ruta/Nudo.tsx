export type NudoState = "saluda" | "senala" | "piensa" | "celebra" | "preocupa" | "pista";

const messages: Record<NudoState, string> = {
  saluda: "Hola, soy Nudo. Aprendemos haciendo, paso a paso.",
  senala: "Sigue aquí. Una decisión a la vez.",
  piensa: "Tómate tu tiempo. Pensar también es avanzar.",
  celebra: "¡Eso! Lo hiciste tú.",
  preocupa: "Casi. El error nos muestra qué ajustar.",
  pista: "Te dejo una pista, sin darte la respuesta.",
};

/** Nudo en dirección D: geometría pura, sin ilustración blanda. */
export default function Nudo({
  state = "senala",
  message,
  small = false,
  hideBubble = false,
}: {
  state?: NudoState;
  message?: string;
  small?: boolean;
  hideBubble?: boolean;
}) {
  return (
    <div className={`ruta-nudo ruta-nudo-${state} ${small ? "ruta-nudo-small" : ""}`}>
      <svg viewBox="0 0 180 180" role="img" aria-label={`Nudo, tu guía, ${state}`}>
        <polygon className="ruta-nudo-triangle" points="90,12 164,150 16,150" />
        <circle className="ruta-nudo-body" cx="90" cy="104" r="54" />
        <rect className="ruta-nudo-square" x="118" y="24" width="34" height="34" rx="6" />
        <polygon className="ruta-nudo-diamond" points="34,42 56,70 34,98 12,70" />
        <path className="ruta-nudo-semicircle" d="M52 58 A38 38 0 0 1 128 58 Z" />
        {state === "piensa" ? (
          <>
            <path className="ruta-nudo-eye" d="M62 104 q8 -7 16 0" />
            <path className="ruta-nudo-eye" d="M102 104 q8 -7 16 0" />
          </>
        ) : (
          <>
            <circle className="ruta-nudo-pupil" cx="70" cy="104" r="6" />
            <circle className="ruta-nudo-pupil" cx="110" cy="104" r="6" />
          </>
        )}
        {state === "celebra" ? (
          <path className="ruta-nudo-mouth" d="M68 126 q22 20 44 0" />
        ) : state === "preocupa" ? (
          <path className="ruta-nudo-mouth" d="M72 136 q18 -12 36 0" />
        ) : state === "piensa" ? (
          <circle className="ruta-nudo-mouth-dot" cx="90" cy="130" r="5" />
        ) : (
          <path className="ruta-nudo-mouth" d="M70 124 q20 14 40 0" />
        )}
        <line
          className="ruta-nudo-arm"
          x1="140"
          y1="112"
          x2={state === "celebra" || state === "saluda" ? 166 : 162}
          y2={state === "celebra" || state === "saluda" ? 62 : 92}
        />
        <circle
          className="ruta-nudo-hand"
          cx={state === "celebra" || state === "saluda" ? 168 : 164}
          cy={state === "celebra" || state === "saluda" ? 58 : 90}
          r="10"
        />
        {state === "pista" && (
          <g className="ruta-nudo-spark">
            <path d="M150 8 v22 M139 19 h22 M142 11 l16 16 M158 11 l-16 16" />
          </g>
        )}
      </svg>
      {!hideBubble && <p className="ruta-nudo-bubble">{message ?? messages[state]}</p>}
    </div>
  );
}
