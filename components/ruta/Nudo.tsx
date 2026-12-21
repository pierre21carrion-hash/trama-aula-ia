export type NudoState = "saluda" | "senala" | "piensa" | "celebra" | "preocupa" | "pista";

const messages: Record<NudoState, string> = {
  saluda: "Hola, soy Nudo. Aprendemos haciendo, paso a paso.",
  senala: "Mira esta parte. Una decisión a la vez.",
  piensa: "Tómate tu tiempo. Pensar también es avanzar.",
  celebra: "¡Eso! Lo hiciste tú.",
  preocupa: "Casi. El error nos muestra qué ajustar.",
  pista: "Te dejo una pista, sin darte la respuesta.",
};

export default function Nudo({
  state = "senala",
  message,
  small = false,
}: {
  state?: NudoState;
  message?: string;
  small?: boolean;
}) {
  return (
    <div className={`ruta-nudo ruta-nudo-${state} ${small ? "ruta-nudo-small" : ""}`}>
      <svg viewBox="0 0 180 180" role="img" aria-label={`Nudo, tu guía, ${state}`}>
        <path
          className="ruta-nudo-loop ruta-nudo-loop-back"
          d="M38 112 C18 72 58 28 96 38 C132 47 142 88 118 116 C94 144 52 142 38 112 Z"
        />
        <path
          className="ruta-nudo-loop"
          d="M52 132 C34 96 66 52 104 58 C140 64 148 104 124 128 C100 152 64 156 52 132 Z"
        />
        <path className="ruta-nudo-thread" d="M48 126 C76 104 104 82 132 58" />
        {state === "piensa" ? (
          <>
            <path className="ruta-nudo-eye" d="M76 96 q7 -6 14 0" />
            <path className="ruta-nudo-eye" d="M104 96 q7 -6 14 0" />
          </>
        ) : (
          <>
            <circle className="ruta-nudo-pupil" cx="83" cy="96" r="5" />
            <circle className="ruta-nudo-pupil" cx="111" cy="96" r="5" />
          </>
        )}
        {state === "celebra" ? (
          <path className="ruta-nudo-mouth" d="M82 114 q15 16 32 0" />
        ) : state === "preocupa" ? (
          <path className="ruta-nudo-mouth" d="M86 122 q12 -9 24 0" />
        ) : state === "piensa" ? (
          <circle className="ruta-nudo-mouth-dot" cx="98" cy="117" r="4" />
        ) : (
          <path className="ruta-nudo-mouth" d="M84 114 q14 10 28 0" />
        )}
        <path
          className="ruta-nudo-arm"
          d={
            state === "celebra"
              ? "M132 104 C150 88 156 70 154 52"
              : state === "saluda"
                ? "M134 96 C152 86 160 70 158 54"
                : "M132 108 C148 104 158 96 164 84"
          }
        />
        <circle className="ruta-nudo-hand" cx={state === "celebra" || state === "saluda" ? 157 : 165} cy={state === "celebra" || state === "saluda" ? 50 : 82} r="8" />
        {state === "pista" && (
          <g className="ruta-nudo-spark">
            <path d="M148 28 v18 M139 37 h18 M142 31 l12 12 M154 31 l-12 12" />
          </g>
        )}
      </svg>
      <p className="ruta-nudo-bubble">{message ?? messages[state]}</p>
    </div>
  );
}
