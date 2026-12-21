"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  Copy,
  Flame,
  Lightbulb,
  Lock,
  RotateCcw,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import contentJson from "@/content/ruta/etapa-1.json";
import {
  RUTA_STORAGE_KEY,
  emptyRutaState,
  expectedClassification,
  expectedLetter,
  expectedOrder,
  expectedPairs,
  expectedSequence,
  masteryLabel,
  normalize,
  parseBank,
  parseChecklist,
  parseItems,
  parseLetterOptions,
  parseMatchOptions,
  parseRutaState,
  promptWithoutBank,
  serializeRutaState,
  type RutaActivity,
  type RutaContent,
  type RutaState,
  type RutaTask,
} from "@/lib/ruta";
import Nudo, { type NudoState } from "./Nudo";

const content = contentJson as unknown as RutaContent;
const unit1 = content.units[0];

type View = "welcome" | "onboarding" | "first" | "map" | "session" | "complete" | "tool";
type Feedback = { kind: "correct" | "wrong" | "review"; title: string } | null;

const questions = [
  {
    key: "area",
    title: "¿Dónde quieres usar la IA?",
    options: [
      ["Ventas y atención al cliente", "V"],
      ["Oficina y administración", "O"],
      ["Negocios y emprendimiento", "N"],
      ["Educación", "E"],
      ["Uso general", "G"],
    ],
  },
  {
    key: "level",
    title: "¿Cómo empiezas hoy?",
    options: [
      ["Desde cero", "cero"],
      ["Ya probé un chat", "probe"],
      ["La uso a veces", "veces"],
      ["La uso seguido", "seguido"],
    ],
  },
  {
    key: "goal",
    title: "¿Qué quieres lograr primero?",
    options: [
      ["Responder y atender mejor", "atender"],
      ["Ordenar documentos y tareas", "ordenar"],
      ["Crear propuestas e ideas", "crear"],
      ["Aprender con criterio", "aprender"],
    ],
  },
  {
    key: "minutes",
    title: "¿Cuánto tiempo tienes por sesión?",
    options: [
      ["Cinco minutos", "5"],
      ["Diez minutos", "10"],
      ["Quince minutos", "15"],
    ],
  },
] as const;

function taskDone(task: RutaTask, state: RutaState) {
  return task.activities.filter((a) => state.results[a.id]).length;
}
function taskCorrect(task: RutaTask, state: RutaState) {
  return task.activities.filter((a) => state.results[a.id]?.status === "correct").length;
}

export default function RutaApp() {
  const [state, setState] = useState<RutaState>(emptyRutaState);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<View>("welcome");
  const [question, setQuestion] = useState(0);
  const [profileDraft, setProfileDraft] = useState<Record<string, string>>({});
  const [taskId, setTaskId] = useState(unit1.tasks[0].id);
  const [activityIndex, setActivityIndex] = useState(0);

  useEffect(() => {
    const saved = parseRutaState(window.localStorage.getItem(RUTA_STORAGE_KEY));
    setState(saved);
    setLoaded(true);
    const requested = new URLSearchParams(window.location.search).get("t");
    if (requested && unit1.tasks.some((t) => t.id === requested)) {
      setTaskId(requested);
      const requestedTask = unit1.tasks.find((t) => t.id === requested)!;
      const firstPending = requestedTask.activities.findIndex((a) => !saved.results[a.id]);
      setActivityIndex(firstPending === -1 ? 0 : firstPending);
      if (saved.onboarded) setView("session");
    }
  }, []);

  useEffect(() => {
    if (loaded) window.localStorage.setItem(RUTA_STORAGE_KEY, serializeRutaState(state));
  }, [state, loaded]);

  const task = unit1.tasks.find((t) => t.id === taskId) ?? unit1.tasks[0];
  const totalDone = unit1.tasks.reduce((sum, t) => sum + taskDone(t, state), 0);
  const reviewCount = Object.values(state.results).filter((r) => r.status === "review").length;

  const record = (activity: RutaActivity, status: "correct" | "review", meta: {
    attempts: number; hintUsed: boolean; confidence?: "low" | "mid" | "high"; answer?: string;
  }) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      results: {
        ...prev.results,
        [activity.id]: { status, ...meta, updatedAt: new Date().toISOString() },
      },
      practiceDays: prev.practiceDays.includes(today)
        ? prev.practiceDays
        : [...prev.practiceDays, today],
    }));
  };

  const startTask = (id: string) => {
    const nextTask = unit1.tasks.find((t) => t.id === id) ?? unit1.tasks[0];
    const firstPending = nextTask.activities.findIndex((a) => !state.results[a.id]);
    setTaskId(id);
    setActivityIndex(firstPending === -1 ? 0 : firstPending);
    setView("session");
    window.history.replaceState(null, "", `/ruta?t=${id}`);
  };

  if (!loaded) return (
    <div className="ruta-shell">
      <section className="ruta-hero">
        <div>
          <p className="ruta-eyebrow">Ruta Trama · Unidad 1 lista para probar</p>
          <h1>Aprende IA haciendo, no llenando formularios.</h1>
          <p className="ruta-loading">Preparando tu ruta…</p>
        </div>
        <Nudo state="saluda" />
      </section>
    </div>
  );

  return (
    <div className="ruta-shell">
      <div className="ruta-topbar">
        <button className="ruta-chip" onClick={() => setView(state.onboarded ? "map" : "welcome")}>
          Etapa 1 · Usar la IA con criterio
        </button>
        <div className="ruta-top-actions">
          <span className="ruta-streak" title="Días de práctica guardados en este navegador">
            <Flame size={17} /> {state.practiceDays.length}
          </span>
          <Link className="ruta-chip" href="/biblioteca"><BookOpen size={16} /> Biblioteca libre</Link>
          <button className="ruta-chip" onClick={() => setView("tool")}><Wrench size={16} /> Mi herramienta</button>
        </div>
      </div>

      {view === "welcome" && (
        <section className="ruta-hero">
          <div>
            <p className="ruta-eyebrow">Ruta Trama · Unidad 1 lista para probar</p>
            <h1>Aprende IA haciendo, no llenando formularios.</h1>
            <p className="ruta-lead">
              Sesiones cortas, una decisión por pantalla, casos de tu área y una herramienta
              que vas construyendo. Sin vidas que te bloqueen: si fallas, entiendes y reintentas.
            </p>
            <div className="ruta-actions">
              <button className="ruta-primary" onClick={() => state.onboarded ? setView("map") : setView("onboarding")}>
                {state.onboarded ? "Continuar mi ruta" : "Empezar en menos de dos minutos"} <ArrowRight size={19} />
              </button>
              <Link className="ruta-secondary" href="/biblioteca">Explorar la biblioteca libre</Link>
            </div>
            <ul className="ruta-hero-facts">
              <li><strong>50</strong> actividades reales en la Unidad 1</li>
              <li><strong>5</strong> tareas cortas</li>
              <li><strong>1</strong> herramienta tuya al cerrar</li>
            </ul>
          </div>
          <Nudo state="saluda" />
        </section>
      )}

      {view === "onboarding" && (
        <Onboarding
          step={question}
          onBack={() => question === 0 ? setView("welcome") : setQuestion(question - 1)}
          onPick={(value, code) => {
            const key = questions[question].key;
            const next = { ...profileDraft, [key]: value, [`${key}Code`]: code };
            setProfileDraft(next);
            if (question < questions.length - 1) setQuestion(question + 1);
            else setView("first");
          }}
        />
      )}

      {view === "first" && (
        <FirstWin
          onDone={(correct, attempts) => {
            const activity = unit1.tasks[0].activities[4];
            setState((prev) => ({
              ...prev,
              onboarded: true,
              profile: {
                area: profileDraft.area ?? "Uso general",
                areaCode: profileDraft.areaCode ?? "G",
                level: profileDraft.level ?? "Desde cero",
                goal: profileDraft.goal ?? "Aprender con criterio",
                minutes: profileDraft.minutes ?? "Diez minutos",
              },
            }));
            record(activity, correct ? "correct" : "review", { attempts, hintUsed: false });
            setView("map");
          }}
        />
      )}

      {view === "map" && (
        <section className="ruta-map-wrap">
          <div className="ruta-map-head">
            <div>
              <p className="ruta-eyebrow">Unidad 1 · {unit1.title}</p>
              <h1>Tu camino</h1>
              <p>{unit1.objective}</p>
              <p className="ruta-progress-label">
                {totalDone} de 50 actividades · {masteryLabel(totalDone, 50)}
                {reviewCount > 0 ? ` · ${reviewCount} para repasar` : ""}
              </p>
              <div className="ruta-progress" aria-label={`${totalDone} de 50 actividades`}>
                <span style={{ width: `${(totalDone / 50) * 100}%` }} />
              </div>
            </div>
            <Nudo state={totalDone === 50 ? "celebra" : "senala"} small
              message={totalDone === 50 ? "Unidad completa. Ahora crea tu herramienta." : "Sigue el camino. Cada nodo es una tarea corta."} />
          </div>

          <ol className="ruta-path">
            {unit1.tasks.map((t, index) => {
              const done = taskDone(t, state);
              const correct = taskCorrect(t, state);
              const current = done < 10 && unit1.tasks.slice(0, index).every((p) => taskDone(p, state) === 10);
              return (
                <li key={t.id} className={index % 2 ? "ruta-node-right" : "ruta-node-left"}>
                  <button
                    className={`ruta-node ${done === 10 ? "is-done" : ""} ${current ? "is-current" : ""}`}
                    onClick={() => startTask(t.id)}
                    aria-label={`${t.id} ${t.title}, ${done} de 10 actividades`}
                  >
                    <span className="ruta-node-circle">{done === 10 ? <Check /> : index + 1}</span>
                    <span className="ruta-node-copy">
                      <small>{t.id} · {masteryLabel(done, 10)}</small>
                      <strong>{t.title}</strong>
                      <span>{done}/10 hechas{done ? ` · ${correct} correctas` : ""}</span>
                    </span>
                  </button>
                </li>
              );
            })}
            <li className="ruta-node-right">
              <button className="ruta-node ruta-node-tool" onClick={() => setView("tool")}>
                <span className="ruta-node-circle"><Wrench /></span>
                <span className="ruta-node-copy">
                  <small>Checkpoint · Pieza 1 de 5</small>
                  <strong>Mi herramienta</strong>
                  <span>{state.tool.updatedAt ? "Guardada en este navegador" : "Crea tu ficha inicial"}</span>
                </span>
              </button>
            </li>
          </ol>

          <div className="ruta-next-units">
            {content.units.slice(1).map((unit) => (
              <article key={unit.id}>
                <Lock size={18} />
                <div>
                  <strong>Unidad {unit.number} · {unit.title}</strong>
                  <p>Contenido convertido y listo. Se abre después de aprobar la experiencia de la Unidad 1.</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {view === "session" && (
        <Session
          key={`${task.id}-${activityIndex}`}
          task={task}
          index={activityIndex}
          state={state}
          onExit={() => setView("map")}
          onRecord={record}
          onNext={() => {
            if (activityIndex < task.activities.length - 1) setActivityIndex(activityIndex + 1);
            else setView("complete");
          }}
        />
      )}

      {view === "complete" && (
        <section className="ruta-complete">
          <div className="ruta-confetti" aria-hidden="true">
            {Array.from({ length: 28 }).map((_, i) => <i key={i} style={{ "--i": i } as React.CSSProperties} />)}
          </div>
          <Nudo state="celebra" message="Tarea cerrada. Eso cuenta como práctica real." />
          <h1>{task.title}</h1>
          <p>
            Completaste {taskDone(task, state)} de 10 actividades · {taskCorrect(task, state)} correctas.
            Tu avance quedó guardado en este navegador.
          </p>
          <div className="ruta-actions ruta-actions-center">
            <button className="ruta-primary" onClick={() => setView("map")}>Volver al camino <ArrowRight size={18} /></button>
            <button className="ruta-secondary" onClick={() => setView("tool")}><Wrench size={17} /> Crear mi herramienta</button>
          </div>
        </section>
      )}

      {view === "tool" && (
        <ToolBuilder
          state={state}
          onBack={() => setView(state.onboarded ? "map" : "welcome")}
          onSave={(tool) => setState((prev) => ({ ...prev, tool }))}
        />
      )}
    </div>
  );
}

function Onboarding({ step, onPick, onBack }: {
  step: number;
  onPick: (value: string, code: string) => void;
  onBack: () => void;
}) {
  const q = questions[step];
  return (
    <section className="ruta-focus">
      <div className="ruta-session-top">
        <button className="ruta-icon-button" onClick={onBack} aria-label="Volver"><X /></button>
        <div className="ruta-progress"><span style={{ width: `${((step + 1) / questions.length) * 100}%` }} /></div>
        <span>{step + 1}/4</span>
      </div>
      <Nudo state="senala" small message={step === 0 ? "Primero adapto los casos a tu mundo." : "Una respuesta rápida y seguimos."} />
      <h1>{q.title}</h1>
      <div className="ruta-choice-grid">
        {q.options.map(([label, code]) => (
          <button key={code} className="ruta-choice" onClick={() => onPick(label, code)}>
            <strong>{label}</strong><ArrowRight size={18} />
          </button>
        ))}
      </div>
    </section>
  );
}

function FirstWin({ onDone }: { onDone: (correct: boolean, attempts: number) => void }) {
  const activity = unit1.tasks[0].activities[4];
  const options = parseLetterOptions(activity.prompt);
  const [picked, setPicked] = useState("");
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [attempts, setAttempts] = useState(0);
  const check = () => {
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (picked === expectedLetter(activity.criterion)) {
      setFeedback({ kind: "correct", title: "Primera victoria. Ya empezaste." });
    } else {
      setFeedback({ kind: "wrong", title: "Casi. Ni magia ni copia rígida: busca el punto medio." });
    }
  };
  return (
    <section className="ruta-focus">
      <p className="ruta-eyebrow">Tu primera victoria · sin registro todavía</p>
      <Nudo state={feedback?.kind === "correct" ? "celebra" : feedback ? "preocupa" : "senala"} small />
      <h1>¿Qué definición de IA es la más precisa?</h1>
      <div className="ruta-choice-list">
        {options.map((option) => (
          <button key={option.key} className={`ruta-choice ${picked === option.key ? "is-picked" : ""}`}
            onClick={() => { setPicked(option.key); setFeedback(null); }} aria-pressed={picked === option.key}>
            <span className="ruta-letter">{option.key}</span><strong>{option.text}</strong>
          </button>
        ))}
      </div>
      {feedback && <div className={`ruta-feedback ruta-feedback-${feedback.kind}`} role="status">
        <strong>{feedback.title}</strong><p>{activity.explanation}</p>
      </div>}
      <div className="ruta-bottom-bar">
        {feedback?.kind === "correct" ? (
          <button className="ruta-primary" onClick={() => onDone(true, attempts)}>Guardar mi avance y ver el camino <ArrowRight size={18} /></button>
        ) : (
          <>
            {attempts > 0 && <button className="ruta-secondary" onClick={() => onDone(false, attempts)}>Seguir y repasarla luego</button>}
            <button className="ruta-primary" disabled={!picked} onClick={check}>Comprobar</button>
          </>
        )}
      </div>
    </section>
  );
}

function Session({ task, index, state, onExit, onRecord, onNext }: {
  task: RutaTask;
  index: number;
  state: RutaState;
  onExit: () => void;
  onRecord: (a: RutaActivity, status: "correct" | "review", meta: {
    attempts: number; hintUsed: boolean; confidence?: "low" | "mid" | "high"; answer?: string;
  }) => void;
  onNext: () => void;
}) {
  const activity = task.activities[index];
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [attempts, setAttempts] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [confidence, setConfidence] = useState<"low" | "mid" | "high" | undefined>();
  const [answer, setAnswer] = useState("");
  const [ready, setReady] = useState(false);
  const [checker, setChecker] = useState<(() => boolean) | null>(null);

  const nudoState: NudoState = feedback?.kind === "correct" ? "celebra"
    : feedback ? "preocupa" : showHint ? "pista" : activity.keyIdea ? "senala" : "piensa";

  const check = () => {
    if (!checker) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (checker()) {
      setFeedback({ kind: "correct", title: "¡Bien! Esa decisión tiene criterio." });
      onRecord(activity, "correct", { attempts: nextAttempts, hintUsed, confidence, answer });
    } else {
      setFeedback({ kind: "wrong", title: "Casi. Revisa la explicación y vuelve a intentarlo." });
    }
  };
  const continueReview = () => {
    onRecord(activity, "review", { attempts: Math.max(attempts, 1), hintUsed, confidence, answer });
    onNext();
  };

  return (
    <section className="ruta-focus ruta-session">
      <div className="ruta-session-top">
        <button className="ruta-icon-button" onClick={onExit} aria-label="Salir al mapa"><X /></button>
        <div className="ruta-progress" aria-label={`Actividad ${index + 1} de 10`}>
          <span style={{ width: `${((index + (feedback?.kind === "correct" ? 1 : 0)) / 10) * 100}%` }} />
        </div>
        <span>{index + 1}/10</span>
      </div>
      <div className="ruta-session-head">
        <div>
          <p className="ruta-eyebrow">{task.id} · {task.title} · {activity.phase}</p>
          <h1>{activity.family}: una decisión</h1>
        </div>
        <Nudo state={nudoState} small />
      </div>

      {activity.keyIdea && (
        <aside className="ruta-example">
          <Sparkles size={19} />
          <div><strong>Ejemplo para mirar primero</strong><p>{activity.keyIdea}</p></div>
        </aside>
      )}

      <ActivityBody
        activity={activity}
        areaCode={state.profile?.areaCode ?? "G"}
        locked={feedback?.kind === "correct"}
        onChange={(isReady, checkFn, summary) => {
          setReady(isReady);
          setChecker(() => checkFn);
          setAnswer(summary);
          if (feedback?.kind === "wrong") setFeedback(null);
        }}
      />

      {activity.hintAllowed && activity.hint && !feedback && (
        <div className="ruta-hint-row">
          <button className="ruta-hint-button" onClick={() => { setShowHint(true); setHintUsed(true); }}>
            <Lightbulb size={17} /> {showHint ? "Pista abierta" : "Necesito una pista"}
          </button>
          {showHint && <p>{activity.hint}</p>}
        </div>
      )}
      {!activity.hintAllowed && !feedback && (
        <p className="ruta-no-hint">Recuperación sin pista: intenta recordarlo por tu cuenta.</p>
      )}

      {!feedback && (
        <fieldset className="ruta-confidence">
          <legend>¿Qué tan seguro estás?</legend>
          {([["low", "Dudando"], ["mid", "Más o menos"], ["high", "Seguro"]] as const).map(([value, label]) => (
            <button key={value} type="button" className={confidence === value ? "is-picked" : ""}
              onClick={() => setConfidence(value)} aria-pressed={confidence === value}>{label}</button>
          ))}
        </fieldset>
      )}

      {feedback && (
        <div className={`ruta-feedback ruta-feedback-${feedback.kind}`} role="status">
          <strong>{feedback.kind === "correct" ? <Check size={19} /> : <RotateCcw size={19} />} {feedback.title}</strong>
          <p>{activity.explanation}</p>
          {feedback.kind === "wrong" && <p className="ruta-criterion"><span>Para contrastar:</span> {activity.criterion}</p>}
        </div>
      )}

      <div className="ruta-bottom-bar">
        {feedback?.kind === "correct" ? (
          <button className="ruta-primary" onClick={onNext}>
            {index === 9 ? "Cerrar tarea" : "Siguiente actividad"} <ArrowRight size={18} />
          </button>
        ) : (
          <>
            {feedback?.kind === "wrong" && (
              <button className="ruta-secondary" onClick={continueReview}>Seguir y repasarla luego</button>
            )}
            <button className="ruta-primary" disabled={!ready} onClick={check}>
              {feedback ? "Comprobar otra vez" : "Comprobar"}
            </button>
          </>
        )}
      </div>
      {task.sourceLesson && (
        <p className="ruta-source-link">
          ¿Quieres profundizar? <Link href={`/leccion/${task.sourceLesson}`}>Abrir la explicación {task.sourceLesson} en la biblioteca libre</Link>
        </p>
      )}
    </section>
  );
}

function ActivityBody({ activity, areaCode, locked, onChange }: {
  activity: RutaActivity;
  areaCode: string;
  locked: boolean;
  onChange: (ready: boolean, checker: () => boolean, summary: string) => void;
}) {
  const family = normalize(activity.family);
  const letterOptions = useMemo(() => parseLetterOptions(activity.prompt), [activity.prompt]);
  const expected = expectedLetter(activity.criterion);

  if (letterOptions.length >= 2 && expected) {
    return <ChoiceActivity options={letterOptions} locked={locked}
      onChange={(picked) => onChange(!!picked, () => picked === expected, picked)} />;
  }
  if (family.includes("emparejar")) {
    return <MatchActivity activity={activity} locked={locked} onChange={onChange} />;
  }
  if (family.includes("ordenar") || expectedOrder(activity.criterion).length >= 2) {
    return <OrderActivity activity={activity} locked={locked} onChange={onChange} />;
  }
  if (family.includes("completar")) {
    return <CompleteActivity activity={activity} locked={locked} onChange={onChange} />;
  }
  if (family.includes("clasificar")) {
    return <ClassifyActivity activity={activity} locked={locked} onChange={onChange} />;
  }
  return <OpenActivity activity={activity} areaCode={areaCode} locked={locked} onChange={onChange} />;
}

function PromptText({ activity, areaCode }: { activity: RutaActivity; areaCode?: string }) {
  const variant = areaCode ? activity.variants?.[areaCode] : undefined;
  return (
    <div className="ruta-prompt">
      <p>{activity.prompt}</p>
      {variant && <p className="ruta-variant"><strong>Tu caso:</strong> {variant}</p>}
    </div>
  );
}

function ChoiceActivity({ options, locked, onChange }: {
  options: { key: string; text: string }[];
  locked: boolean;
  onChange: (picked: string) => void;
}) {
  const [picked, setPicked] = useState("");
  return (
    <div className="ruta-choice-list">
      {options.map((option) => (
        <button key={option.key} disabled={locked}
          className={`ruta-choice ${picked === option.key ? "is-picked" : ""}`}
          aria-pressed={picked === option.key}
          onClick={() => { setPicked(option.key); onChange(option.key); }}>
          <span className="ruta-letter">{option.key}</span><strong>{option.text}</strong>
        </button>
      ))}
    </div>
  );
}

function ClassifyActivity({ activity, locked, onChange }: BodyProps) {
  const items = useMemo(() => parseItems(activity.prompt), [activity.prompt]);
  const expected = useMemo(
    () => expectedClassification(activity.criterion, items.map((i) => i.key)),
    [activity.criterion, items],
  );
  const completedExpected = { ...expected };
  if (Object.keys(completedExpected).length > 0 && Object.keys(completedExpected).length < items.length) {
    for (const item of items) {
      if (!completedExpected[item.key]) completedExpected[item.key] = "Lo demás";
    }
  }
  const categories = [...new Set(Object.values(completedExpected))];
  const [assignment, setAssignment] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState("");

  if (items.length < 2 || categories.length < 2 || Object.keys(completedExpected).length < items.length) {
    return <OpenActivity activity={activity} areaCode="G" locked={locked} onChange={onChange} />;
  }
  const update = (next: Record<string, string>) => {
    setAssignment(next);
    onChange(
      items.every((item) => next[item.key]),
      () => items.every((item) => normalize(next[item.key] ?? "") === normalize(completedExpected[item.key] ?? "")),
      JSON.stringify(next),
    );
  };
  return (
    <div>
      <PromptText activity={activity} />
      <p className="ruta-instruction">Toca una tarjeta y luego la zona donde va.</p>
      <div className="ruta-card-pool">
        {items.filter((item) => !assignment[item.key]).map((item) => (
          <button key={item.key} disabled={locked}
            className={`ruta-mini-card ${selected === item.key ? "is-picked" : ""}`}
            onClick={() => setSelected(item.key)} aria-pressed={selected === item.key}>
            {item.text}
          </button>
        ))}
        {items.every((item) => assignment[item.key]) && <p className="ruta-all-placed">Todas ubicadas. Puedes moverlas tocando una tarjeta.</p>}
      </div>
      <div className="ruta-zones">
        {categories.map((category) => (
          <section key={category} className="ruta-zone">
            <button className="ruta-zone-title" disabled={locked || !selected}
              onClick={() => { if (selected) { update({ ...assignment, [selected]: category }); setSelected(""); } }}>
              {category}
            </button>
            {items.filter((item) => assignment[item.key] === category).map((item) => (
              <button key={item.key} disabled={locked} className="ruta-placed-card"
                onClick={() => { const next = { ...assignment }; delete next[item.key]; setSelected(item.key); update(next); }}>
                {item.text}
              </button>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

type BodyProps = {
  activity: RutaActivity;
  locked: boolean;
  onChange: (ready: boolean, checker: () => boolean, summary: string) => void;
};

function MatchActivity({ activity, locked, onChange }: BodyProps) {
  const left = useMemo(() => parseItems(activity.prompt.split(/Opciones:/i)[0]), [activity.prompt]);
  const right = useMemo(() => parseMatchOptions(activity.prompt), [activity.prompt]);
  const expected = useMemo(() => expectedPairs(activity.criterion), [activity.criterion]);
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState("");
  if (left.length < 2 || right.length < 2 || Object.keys(expected).length < left.length) {
    return <OpenActivity activity={activity} areaCode="G" locked={locked} onChange={onChange} />;
  }
  const update = (next: Record<string, string>) => {
    setPairs(next);
    onChange(
      left.every((item) => next[item.key]),
      () => left.every((item) => next[item.key] === expected[item.key]),
      JSON.stringify(next),
    );
  };
  return (
    <div>
      <PromptText activity={activity} />
      <p className="ruta-instruction">Toca un elemento de la izquierda y su pareja de la derecha.</p>
      <div className="ruta-match-grid">
        <div>
          {left.map((item) => (
            <button key={item.key} disabled={locked}
              className={`ruta-match-card ${selected === item.key ? "is-picked" : ""} ${pairs[item.key] ? "is-matched" : ""}`}
              onClick={() => setSelected(item.key)} aria-pressed={selected === item.key}>
              <strong>{item.text}</strong>
              {pairs[item.key] && <span>→ {right.find((r) => r.key === pairs[item.key])?.text}</span>}
            </button>
          ))}
        </div>
        <div>
          {right.map((option) => {
            const usedBy = Object.entries(pairs).find(([, value]) => value === option.key)?.[0];
            return (
              <button key={option.key} disabled={locked || !selected}
                className={`ruta-match-card ${usedBy ? "is-matched" : ""}`}
                onClick={() => {
                  if (!selected) return;
                  const next = { ...pairs };
                  for (const key of Object.keys(next)) if (next[key] === option.key) delete next[key];
                  next[selected] = option.key;
                  setSelected("");
                  update(next);
                }}>
                {option.text}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function OrderActivity({ activity, locked, onChange }: BodyProps) {
  const items = useMemo(() => parseItems(activity.prompt), [activity.prompt]);
  const expected = useMemo(() => expectedOrder(activity.criterion), [activity.criterion]);
  const [order, setOrder] = useState(items);
  if (items.length < 2 || expected.length < items.length) {
    return <OpenActivity activity={activity} areaCode="G" locked={locked} onChange={onChange} />;
  }
  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
    onChange(true, () => next.every((item, i) => item.key === expected[i]), next.map((i) => i.key).join(","));
  };
  return (
    <div>
      <PromptText activity={activity} />
      <p className="ruta-instruction">Ordena con las flechas. Piensa qué ocurre primero.</p>
      <ol className="ruta-order-list">
        {order.map((item, index) => (
          <li key={item.key}>
            <span className="ruta-order-number">{index + 1}</span>
            <strong>{item.text}</strong>
            <span className="ruta-order-buttons">
              <button disabled={locked || index === 0} onClick={() => move(index, -1)} aria-label={`Subir ${item.text}`}><ArrowUp size={17} /></button>
              <button disabled={locked || index === order.length - 1} onClick={() => move(index, 1)} aria-label={`Bajar ${item.text}`}><ArrowDown size={17} /></button>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function CompleteActivity({ activity, locked, onChange }: BodyProps) {
  const bank = useMemo(() => parseBank(activity.prompt), [activity.prompt]);
  const text = promptWithoutBank(activity.prompt);
  const parts = text.split(/_{3,}/);
  const blanks = Math.max(parts.length - 1, 1);
  const checklist = parseChecklist(activity.criterion);
  const expected = activity.criterion.includes("[ ]")
    ? checklist.map((item) => item.split(":").slice(1).join(":").trim())
    : expectedSequence(activity.criterion);
  const [fills, setFills] = useState<string[]>(Array(blanks).fill(""));
  const update = (next: string[]) => {
    setFills(next);
    onChange(
      next.every((value) => value.trim().length > 0),
      () => {
        if (blanks === 1 && expected.length > 1) {
          return expected.some((option) => normalize(option).includes(normalize(next[0])) || normalize(next[0]).includes(normalize(option)));
        }
        return next.every((value, index) => {
          const options = (expected[index] ?? "").split("/").map(normalize);
          return options.some((option) => option && (normalize(value) === option || option.includes(normalize(value))));
        });
      },
      next.join(" / "),
    );
  };
  return (
    <div>
      <div className="ruta-prompt ruta-cloze">
        <p>
          {parts.map((part, index) => (
            <span key={index}>
              {part}
              {index < blanks && (
                bank.length ? (
                  <button type="button" disabled={locked} className={`ruta-blank ${fills[index] ? "is-filled" : ""}`}
                    onClick={() => { const next = [...fills]; next[index] = ""; update(next); }}
                    aria-label={`Hueco ${index + 1}${fills[index] ? `: ${fills[index]}. Toca para quitar` : " vacío"}`}>
                    {fills[index] || "_____"}
                  </button>
                ) : (
                  <input disabled={locked} value={fills[index]} aria-label={`Hueco ${index + 1}`}
                    onChange={(event) => { const next = [...fills]; next[index] = event.target.value; update(next); }} />
                )
              )}
            </span>
          ))}
        </p>
      </div>
      {bank.length > 0 && (
        <>
          <p className="ruta-instruction">Toca una palabra para llenar el siguiente hueco.</p>
          <div className="ruta-word-bank">
            {bank.map((word) => (
              <button key={word} disabled={locked || fills.includes(word)}
                onClick={() => {
                  const index = fills.findIndex((value) => !value);
                  if (index === -1) return;
                  const next = [...fills]; next[index] = word; update(next);
                }}>{word}</button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function OpenActivity({ activity, areaCode, locked, onChange }: BodyProps & { areaCode: string }) {
  const checklist = useMemo(() => parseChecklist(activity.criterion), [activity.criterion]);
  const [text, setText] = useState("");
  const [contrasted, setContrasted] = useState(false);
  const [checks, setChecks] = useState<boolean[]>(Array(checklist.length).fill(false));
  const update = (nextText: string, nextChecks: boolean[], nextContrasted: boolean) => {
    onChange(
      nextText.trim().length >= 8 && nextContrasted,
      () => nextChecks.every(Boolean),
      nextText,
    );
  };
  return (
    <div>
      <PromptText activity={activity} areaCode={areaCode} />
      <label className="ruta-textarea-label">
        Tu respuesta, en tus palabras
        <textarea disabled={locked} value={text} rows={5}
          placeholder="Escribe una respuesta breve y concreta…"
          onChange={(event) => { setText(event.target.value); update(event.target.value, checks, contrasted); }} />
      </label>
      {!contrasted ? (
        <button className="ruta-secondary" disabled={text.trim().length < 8}
          onClick={() => { setContrasted(true); update(text, checks, true); }}>
          Contrastar con los criterios
        </button>
      ) : (
        <fieldset className="ruta-checklist">
          <legend>Marca solo lo que tu respuesta sí cumple</legend>
          {checklist.map((item, index) => (
            <label key={item}>
              <input type="checkbox" disabled={locked} checked={checks[index]}
                onChange={(event) => {
                  const next = [...checks]; next[index] = event.target.checked;
                  setChecks(next); update(text, next, true);
                }} />
              <span>{item}</span>
            </label>
          ))}
        </fieldset>
      )}
    </div>
  );
}

function ToolBuilder({ state, onBack, onSave }: {
  state: RutaState;
  onBack: () => void;
  onSave: (tool: RutaState["tool"]) => void;
}) {
  const [tool, setTool] = useState(state.tool);
  const [saved, setSaved] = useState(false);
  const types = [
    "Respuestas a clientes",
    "Redactor/ordenador de documentos",
    "Propuestas y análisis básico",
    "Guías y rúbricas educativas",
    "Asistente personal diario",
  ];
  const markdown = `# Mi herramienta Trama\n\n- Tipo: ${tool.type}\n- Tarea que apoya: ${tool.task}\n- Tipo de IA: ${tool.modality}\n- Chat y plan inicial: ${tool.chat}\n- Nunca sin mi revisión: ${tool.humanReview}\n`;
  const complete = Object.values(tool).filter(Boolean).length >= 5;
  return (
    <section className="ruta-focus ruta-tool">
      <button className="ruta-secondary" onClick={onBack}>← Volver al camino</button>
      <Nudo state="senala" small message="Esta ficha es la primera pieza de tu herramienta." />
      <h1>Mi herramienta</h1>
      <p className="ruta-lead">{unit1.checkpoint?.prompt}</p>
      <div className="ruta-choice-grid">
        {types.map((type) => (
          <button key={type} className={`ruta-choice ${tool.type === type ? "is-picked" : ""}`}
            aria-pressed={tool.type === type} onClick={() => setTool({ ...tool, type })}>
            <strong>{type}</strong>{tool.type === type && <Check size={18} />}
          </button>
        ))}
      </div>
      {([
        ["task", "¿Qué tarea exacta sí apoyará?", "Ejemplo: preparar borradores de respuesta para dudas repetidas"],
        ["modality", "¿Qué tipo de IA necesita?", "Texto, audio, imagen o búsqueda"],
        ["chat", "¿Qué chat y plan inicial usarás?", "Ejemplo: plan gratuito para probar dos semanas"],
        ["humanReview", "¿Qué parte no hará sin tu revisión?", "Ejemplo: enviar, cobrar o decidir por mí"],
      ] as const).map(([key, label, placeholder]) => (
        <label key={key} className="ruta-field">
          {label}
          <input value={tool[key]} placeholder={placeholder}
            onChange={(event) => setTool({ ...tool, [key]: event.target.value })} />
        </label>
      ))}
      <ul className="ruta-tool-checks">
        {(unit1.checkpoint?.checklist ?? []).map((item) => <li key={item}><Check size={16} /> {item}</li>)}
      </ul>
      {saved && <p className="ruta-saved" role="status">Guardada en este navegador. Sal y vuelve: seguirá aquí.</p>}
      <div className="ruta-bottom-bar">
        <button className="ruta-secondary" disabled={!complete}
          onClick={() => navigator.clipboard?.writeText(markdown)}>
          <Copy size={16} /> Copiar ficha
        </button>
        <button className="ruta-primary" disabled={!complete}
          onClick={() => { onSave({ ...tool, updatedAt: new Date().toISOString() }); setSaved(true); }}>
          Guardar mi herramienta
        </button>
      </div>
    </section>
  );
}
