"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  ChartNoAxesColumnIncreasing,
  Check,
  ChevronRight,
  Copy,
  Download,
  Lightbulb,
  Route as RouteIcon,
  RotateCcw,
  Upload,
  Wrench,
  X,
} from "lucide-react";
import contentJson from "@/content/ruta/etapa-1.json";
import { useCourse } from "@/components/store";
import { reconcileRuta, rutaStorageKey } from "@/lib/ruta-sync";
import { account } from "@/lib/account";
import {
  RUTA_BACKUP_KEY,
  RUTA_STORAGE_KEY,
  activityKind,
  checkpointFields,
  dueDate,
  emptyRutaState,
  expectedClassification,
  expectedLetter,
  expectedOrder,
  expectedPairs,
  correctFills,
  isDue,
  masteryLabel,
  nextIntervalDays,
  normalize,
  parseBank,
  parseChecklist,
  parseItems,
  parseLetterOptions,
  parseMatchOptions,
  parseRutaState,
  promptWithoutBank,
  serializeRutaState,
  type Confidence,
  type RutaActivity,
  type RutaContent,
  type RutaState,
  type RutaTask,
  type RutaUnit,
} from "@/lib/ruta";
import { rutaByteLimit } from "@/lib/ruta-schema";
import Nudo, { type NudoState } from "./Nudo";

const content = contentJson as unknown as RutaContent;
// Dirección D aprobada por Pierre. Etapa 1 completa: las cinco unidades
// están abiertas en la rama segura; la integración final viene después.
const openUnitIds = new Set(content.units.map((u) => u.id));
const openUnits = content.units;
const allTasks = openUnits.flatMap((u) => u.tasks);
const allActivities = allTasks.flatMap((t) => t.activities);
const taskShapes = ["circle", "square", "triangle", "diamond", "semicircle"] as const;
const unitById = new Map(content.units.map((u) => [u.id, u]));
const taskIndexInUnit = (task: RutaTask) =>
  Math.max(0, unitById.get(task.unit)?.tasks.findIndex((t) => t.id === task.id) ?? 0);
const taskShape = (task: RutaTask) =>
  taskShapes[taskIndexInUnit(task) % taskShapes.length];
const activityById = new Map(allActivities.map((a) => [a.id, a]));
const taskById = new Map(allTasks.map((t) => [t.id, t]));

type View =
  | "welcome"
  | "onboarding"
  | "first"
  | "map"
  | "session"
  | "quiz"
  | "complete"
  | "tool"
  | "progress"
  | "review-empty";
type Feedback = { kind: "correct" | "wrong"; title: string } | null;
type QueueItem = { activity: RutaActivity; task: RutaTask };
type SyncStatus = "local" | "syncing" | "synced" | "pending" | "conflict";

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

const taskDone = (task: RutaTask, state: RutaState) =>
  task.activities.filter((a) => state.results[a.id]).length;
const taskCorrect = (task: RutaTask, state: RutaState) =>
  task.activities.filter((a) => state.results[a.id]?.status === "correct").length;
const unitDone = (unit: RutaUnit, state: RutaState) =>
  unit.tasks.reduce((sum, t) => sum + taskDone(t, state), 0);

function taskStart(task: RutaTask, state: RutaState, requested?: string) {
  const pending = task.activities.findIndex(a => !state.results[a.id]);
  const selected = task.activities.findIndex(a => a.id === requested);
  if (selected >= 0 && (pending < 0 || selected <= pending)) return selected;
  return Math.max(0, pending);
}

function dueActivities(state: RutaState): QueueItem[] {
  const due = allActivities
    .filter((a) => state.results[a.id] && isDue(state.results[a.id]))
    .map((activity) => ({ activity, task: taskById.get(activity.task)! }))
    .sort((a, b) =>
      (state.results[a.activity.id].dueAt ?? "").localeCompare(
        state.results[b.activity.id].dueAt ?? "",
      ),
    );
  // Repaso intercalado: mezcla unidades en vez de agotar una sola.
  const byUnit = openUnits.map((unit) =>
    due.filter((item) => item.task.unit === unit.id),
  );
  const mixed: QueueItem[] = [];
  for (let round = 0; mixed.length < due.length; round++) {
    for (const bucket of byUnit) {
      if (bucket[round]) mixed.push(bucket[round]);
    }
  }
  return mixed;
}

export default function RutaApp() {
  const { owner } = useCourse();
  const storageKey = rutaStorageKey(RUTA_STORAGE_KEY, owner);
  const backupKey = rutaStorageKey(RUTA_BACKUP_KEY, owner);
  const preserveStorage = useRef(false);
  const diskText = useRef<string | null>(null);
  const diskState = useRef(emptyRutaState);
  const pauseForConflict = useCallback(() => {
    preserveStorage.current = true;
    setWarning("Otra pestaña guardó cambios. Tu borrador sigue aquí. Descárgalo desde Mi progreso antes de recargar.");
  }, []);

  const [retry, setRetry] = useState(0);
  const [remoteCopy, setRemoteCopy] = useState<RutaState | null>(null);
  const [state, setState] = useState<RutaState>(emptyRutaState);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<View>("welcome");
  const [question, setQuestion] = useState(0);
  const [profileDraft, setProfileDraft] = useState<Record<string, string>>({});
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [queueMode, setQueueMode] = useState<"task" | "review">("task");
  const [quizReview, setQuizReview] = useState(false);
  const [quizUnitId, setQuizUnitId] = useState("U1");
  const [toolUnitId, setToolUnitId] = useState("U1");
  const [completedUnitId, setCompletedUnitId] = useState<string | undefined>();
  const [warning, setWarning] = useState("");
  const [sync, setSync] = useState<SyncStatus>("local");
  const revision = useRef<number | null>(null);
  const [syncReady, setSyncReady] = useState(false);
  const acknowledged = useRef<RutaState | null>(null);
  const saving = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  const applyState = useCallback((next: RutaState) => {
    setState({ ...next, updatedAt: new Date().toISOString() });
  }, []);

  useEffect(() => {
    let initial = emptyRutaState;
    try {
      const raw = window.localStorage.getItem(storageKey);
      diskText.current = raw;
      const saved = parseRutaState(raw);
      if (saved) initial = saved;
      else if (raw !== null) {
        window.localStorage.setItem(backupKey, raw);
        setWarning("Tu avance guardado estaba dañado. Conservé una copia de respaldo en este navegador.");
      }
    } catch {
      preserveStorage.current = true;
      setWarning("No pude leer o respaldar el avance local. Descarga una copia antes de salir.");
    }
    diskState.current = initial;
    setState(initial);
    setLoaded(true);
    const params = new URLSearchParams(window.location.search);
    const taskParam = params.get("t");
    const activityParam = params.get("a");
    const vista = params.get("vista");
    const quiz = params.get("quiz");
    const pieza = params.get("pieza");
    if (quiz && openUnitIds.has(quiz) && initial.onboarded) {
      setQuizReview(params.get("repaso") === "1");
      setQuizUnitId(quiz);
      setView("quiz");
    } else if (vista === "herramienta") {
      if (pieza && openUnitIds.has(pieza)) setToolUnitId(pieza);
      setView("tool");
    }
    else if (vista === "progreso") setView("progress");
    else if (initial.onboarded && (taskParam || activityParam)) {
      const activity = activityParam ? activityById.get(activityParam) : undefined;
      const task = activity
        ? taskById.get(activity.task)
        : taskParam
          ? taskById.get(taskParam)
          : undefined;
      if (task && openUnitIds.has(task.unit)) {
        const start = taskStart(task, initial, activity?.id);
        setQueue(task.activities.map((a) => ({ activity: a, task })));
        setQueueIndex(start);
        setQueueMode("task");
        setView("session");
      } else {
        setView("map");
      }
    } else if (initial.onboarded && vista === "repaso") {
      const items = dueActivities(initial).slice(0, 12);
      setQueue(items); setQueueMode("review");
      setView(items.length ? "session" : "review-empty");
    } else if (initial.onboarded) setView("map");

    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey || preserveStorage.current) return;
      const raw = localStorage.getItem(storageKey);
      if (raw === diskText.current) return;
      if (stateRef.current !== diskState.current) return pauseForConflict();
      const next = parseRutaState(raw);
      if (!next) return pauseForConflict();
      diskText.current = raw;
      diskState.current = next;
      setState(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loaded || preserveStorage.current) return;
    let cancelled = false;
    const save = () => {
      if (cancelled || preserveStorage.current) return;
      if (localStorage.getItem(storageKey) !== diskText.current) {
        if (state !== diskState.current) pauseForConflict();
        return;
      }
      const raw = serializeRutaState(state);
      if (raw !== diskText.current) localStorage.setItem(storageKey, raw);
      diskText.current = raw;
      diskState.current = state;
    };
    const persist = async () => {
      try {
        if (navigator.locks) await navigator.locks.request(storageKey, save);
        else save();
      } catch {
        preserveStorage.current = true;
        setWarning("No se pudo guardar en este navegador. Descarga una copia desde Mi progreso.");
      }
    };
    void persist();
    return () => { cancelled = true; };
  }, [state, loaded]);

  useEffect(() => {
    if (!loaded || !account || !owner) return;
    const client = account;
    const abort = new AbortController();
    const connect = async () => {
      setSyncReady(false);
      setRemoteCopy(null);
      setSync("syncing");
      const session = (await client.auth.getSession()).data.session;
      if (session?.user.id !== owner || abort.signal.aborted) return;
      const response = await fetch("/api/ruta", {
        headers: { authorization: `Bearer ${session.access_token}` },
        cache: "no-store", signal: abort.signal,
      });
      if (!response.ok) throw Error();
      const data = await response.json();
      if (abort.signal.aborted) return;
      const remote = data.state === null ? null : parseRutaState(JSON.stringify(data.state));
      if ((!remote && data.state !== null) || !Number.isSafeInteger(data.revision)) throw Error();
      revision.current = data.revision;
      const local = stateRef.current;
      const action = reconcileRuta(local, remote);
      if (action === "conflict") {
        setRemoteCopy(remote);
        setSync("conflict");
        return;
      }
      if (action === "download" && remote) {
        acknowledged.current = remote;
        setState(remote);
        if (remote.onboarded) setView(current => current === "welcome" ? "map" : current);
      } else {
        acknowledged.current = action === "equal" ? local : null;
      }
      setSyncReady(true);
      setSync("synced");
    };
    connect().catch(() => { if (!abort.signal.aborted) setSync("pending"); });
    return () => abort.abort();
  }, [owner, loaded, retry]);

  useEffect(() => {
    if (!account || !owner || !syncReady || acknowledged.current === state) return;
    const client = account;
    const save = async () => {
      if (saving.current) return;
      saving.current = true;
      try {
        setSync("syncing");
        while (acknowledged.current !== stateRef.current) {
          if (preserveStorage.current) throw Error();
          const snapshot = stateRef.current;
          const session = (await client.auth.getSession()).data.session;
          if (session?.user.id !== owner) throw Error();
          const response = await fetch("/api/ruta", {
            method: "POST",
            headers: { authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" },
            body: JSON.stringify({ revision: revision.current, state: snapshot }),
          });
          if (response.status === 409) {
            setSyncReady(false);
            setRetry(value => value + 1);
            return;
          }
          if (!response.ok) throw Error();
          const data = await response.json();
          revision.current = data.revision;
          acknowledged.current = snapshot;
        }
        setSync("synced");
      } catch {
        setSyncReady(false);
        setSync("pending");
      } finally {
        saving.current = false;
      }
    };
    const timer = setTimeout(() => void save(), 1200);
    return () => clearTimeout(timer);
  }, [owner, state, syncReady]);

  const record = useCallback(
    (
      activity: RutaActivity,
      status: "correct" | "review",
      meta: {
        attempts: number;
        hintUsed: boolean;
        confidence?: Confidence;
        answer?: string;
      },
    ) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        const previous = prev.results[activity.id];
        const interval = nextIntervalDays(previous, status, meta);
        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          results: {
            ...prev.results,
            [activity.id]: {
              status,
              ...meta,
              intervalDays: interval,
              dueAt: dueDate(interval),
              reviews: (previous?.reviews ?? 0) + (previous ? 1 : 0),
              updatedAt: new Date().toISOString(),
            },
          },
          practiceDays: prev.practiceDays.includes(today)
            ? prev.practiceDays
            : [...prev.practiceDays, today],
        };
      });
    },
    [],
  );

  const startTask = (task: RutaTask, activityId?: string) => {
    if (!openUnitIds.has(task.unit)) return;
    const start = taskStart(task, state, activityId);
    setQueue(task.activities.map((a) => ({ activity: a, task })));
    setQueueIndex(start);
    setQueueMode("task");
    setView("session");
    window.history.replaceState(null, "", `/ruta?t=${task.id}`);
    setState((prev) => ({
      ...prev,
      resume: {
        taskId: task.id,
        activityId: task.activities[start].id,
      },
    }));
  };

  const startReview = () => {
    const due = dueActivities(state);
    if (!due.length) return setView("review-empty");
    setQueue(due.slice(0, 12));
    setQueueIndex(0);
    setQueueMode("review");
    setView("session");
    window.history.replaceState(null, "", "/ruta?vista=repaso");
  };

  const totalDone = allActivities.filter((a) => state.results[a.id]).length;
  const due = useMemo(() => dueActivities(state), [state]);
  const resumedTask = state.resume && taskById.get(state.resume.taskId);
  const nextTask = resumedTask && taskDone(resumedTask, state) < resumedTask.activities.length
    ? resumedTask : allTasks.find((t) => taskDone(t, state) < 10) ?? allTasks[allTasks.length - 1];

  useEffect(() => {
    if (!loaded) return;
    let query: string;
    if (view === "session" && queue[queueIndex]) {
      query = queueMode === "review" ? "?vista=repaso" : "?a=" + queue[queueIndex].activity.id;
    } else if (view === "tool") query = "?vista=herramienta&pieza=" + toolUnitId;
    else if (view === "quiz") query = "?quiz=" + quizUnitId + (quizReview ? "&repaso=1" : "");
    else if (view === "progress") query = "?vista=progreso";
    else if (view === "map" || view === "complete") query = "?vista=mapa";
    else return;
    if (window.location.search !== query) window.history.replaceState(null, "", "/ruta" + query);
  }, [loaded, view, queue, queueIndex, queueMode, toolUnitId, quizUnitId, quizReview]);

  if (!loaded)
    return (
      <div className="ruta-shell ruta-shell-focus">
        <p className="ruta-loading">Preparando tu ruta…</p>
      </div>
    );

  const inSession = view === "session" || view === "quiz";
  const inFocus = inSession || view === "onboarding" || view === "first";

  return (
    <div className={`ruta-shell ${inFocus ? "ruta-shell-focus" : ""}`}>
      {!inFocus && (
        <header className="ruta-topbar">
          <button
            className="ruta-brand"
            onClick={() => setView(state.onboarded ? "map" : "welcome")}
          >
            Trama <span>Etapa 1</span>
          </button>
          <nav className="ruta-top-actions" aria-label="Ruta">
            <Link className="ruta-chip" href="/">
              Inicio
            </Link>
            <button
              className={`ruta-chip ${view === "map" ? "is-active" : ""}`}
              aria-current={view === "map" ? "page" : undefined}
              onClick={() => setView(state.onboarded ? "map" : "welcome")}
            >
              <RouteIcon size={16} strokeWidth={1.8} /> Ruta
            </button>
            <Link className="ruta-chip" href="/biblioteca">
              <BookOpen size={16} strokeWidth={1.8} /> Biblioteca
            </Link>
            <button
              className={`ruta-chip ${view === "progress" ? "is-active" : ""}`}
              aria-current={view === "progress" ? "page" : undefined}
              onClick={() => setView("progress")}
            >
              <ChartNoAxesColumnIncreasing size={16} strokeWidth={1.8} /> Mi progreso
            </button>
          </nav>
        </header>
      )}
      {warning && (
        <p className="ruta-warning" role="status">
          {warning}
        </p>
      )}

      {owner && sync === "pending" && <button className="ruta-secondary"
        onClick={() => setRetry(value => value + 1)}>Reintentar sincronización</button>}
      {owner && remoteCopy && <section className="ruta-warning">
        <p>La cuenta y este navegador tienen avances distintos. Descarga la copia local antes de elegir.</p>
        <button className="ruta-secondary" onClick={() => setView("progress")}>Ver mi copia local</button>
        <button className="ruta-secondary" onClick={() => {
          try {
            localStorage.setItem(backupKey, serializeRutaState(stateRef.current));
          } catch {
            setWarning("No se pudo guardar el respaldo. Descarga una copia antes de continuar.");
            return;
          }
          acknowledged.current = remoteCopy; setState(remoteCopy); setRemoteCopy(null);
          setView(remoteCopy.onboarded ? "map" : "welcome");
          setSyncReady(true); setSync("synced");
        }}>Usar el avance de la cuenta</button>
        <button className="ruta-secondary" onClick={() => {
          acknowledged.current = null; setRemoteCopy(null); setSyncReady(true);
        }}>Guardar mi copia local en la cuenta</button>
      </section>}

      {view === "welcome" && (
        <section className="ruta-hero">
          <div>
            <p className="ruta-eyebrow">Etapa 1 · Usar la IA con criterio</p>
            <h1>Aprende IA haciendo.</h1>
            <p className="ruta-lead">
              Cinco unidades, sesiones cortas y una herramienta que crece
              pieza a pieza. Una decisión por pantalla. Si fallas,
              entiendes y reintentas: aquí nadie pierde por equivocarse.
            </p>
            <div className="ruta-actions">
              <button
                className="ruta-primary"
                onClick={() =>
                  state.onboarded ? setView("map") : setView("onboarding")
                }
              >
                {state.onboarded ? "Continuar mi ruta" : "Empezar"}
                <ArrowRight size={18} strokeWidth={1.8} />
              </button>
              <Link className="ruta-secondary" href="/biblioteca">
                Biblioteca libre
              </Link>
            </div>
            <dl className="ruta-facts">
              <div><dt>250</dt><dd>actividades</dd></div>
              <div><dt>25</dt><dd>tareas</dd></div>
              <div><dt>5</dt><dd>unidades</dd></div>
              <div><dt>5</dt><dd>piezas de herramienta</dd></div>
            </dl>
          </div>
          <Nudo state="saluda" />
        </section>
      )}

      {view === "onboarding" && (
        <Onboarding
          step={question}
          onBack={() =>
            question === 0 ? setView("welcome") : setQuestion(question - 1)
          }
          onPick={(value, code) => {
            const key = questions[question].key;
            setProfileDraft((prev) => ({
              ...prev,
              [key]: value,
              [`${key}Code`]: code,
            }));
            if (question < questions.length - 1) setQuestion(question + 1);
            else setView("first");
          }}
        />
      )}

      {view === "first" && (
        <FirstWin
          onDone={(correct, attempts) => {
            const activity = content.units[0].tasks[0].activities[4];
            applyState({
              ...state,
              onboarded: true,
              profile: {
                area: profileDraft.area ?? "Uso general",
                areaCode: profileDraft.areaCode ?? "G",
                level: profileDraft.level ?? "Desde cero",
                goal: profileDraft.goal ?? "Aprender con criterio",
                minutes: profileDraft.minutes ?? "Diez minutos",
              },
            });
            record(activity, correct ? "correct" : "review", { attempts, hintUsed: false });
            const params = new URLSearchParams(window.location.search);
            const requested = activityById.get(params.get("a") ?? "");
            const task = taskById.get(requested?.task ?? params.get("t") ?? "");
            if (task) startTask(task, requested?.id);
            else setView("map");
          }}
        />
      )}

      {view === "map" && (
        <MapView
          state={state}
          totalDone={totalDone}
          dueCount={due.length}
          nextTask={nextTask}
          onTask={(task) => startTask(task)}
          onReview={startReview}
          onTool={(unitId) => {
            setToolUnitId(unitId);
            setView("tool");
          }}
          onQuiz={(unitId) => {
            setQuizReview(false);
            setQuizUnitId(unitId);
            setView("quiz");
          }}
        />
      )}

      {view === "session" && queue[queueIndex] && (
        <Session
          key={`${queue[queueIndex].activity.id}-${queueIndex}-${queueMode}`}
          item={queue[queueIndex]}
          index={queueIndex}
          total={queue.length}
          mode={queueMode}
          state={state}
          onExit={() => setView(state.onboarded ? "map" : "welcome")}
          onRecord={record}
          onNext={() => {
            if (queueIndex < queue.length - 1) setQueueIndex(queueIndex + 1);
            else {
              setCompletedUnitId(queueMode === "review" ? undefined : queue[queue.length - 1]?.task.unit);
              setView("complete");
            }
          }}
        />
      )}

      {view === "quiz" && (
        <QuizSession
          key={quizUnitId}
          review={quizReview}
          unit={content.units.find((u) => u.id === quizUnitId) ?? content.units[0]}
          state={state}
          onExit={() => setView(state.onboarded ? "map" : "welcome")}
          onRecord={(itemId, status, answer) =>
            applyState({
              ...stateRef.current,
              quizResults: {
                ...stateRef.current.quizResults,
                [itemId]: { status, answer, updatedAt: new Date().toISOString() },
              },
              practiceDays: stateRef.current.practiceDays.includes(
                new Date().toISOString().slice(0, 10),
              )
                ? stateRef.current.practiceDays
                : [
                    ...stateRef.current.practiceDays,
                    new Date().toISOString().slice(0, 10),
                  ],
            })
          }
          onDone={() => {
            setQueue([]);
            setQueueMode("task");
            setCompletedUnitId(quizUnitId);
            setView("complete");
          }}
        />
      )}

      {view === "complete" && (
        <CompleteView
          state={state}
          mode={queueMode}
          lastTask={queue[queue.length - 1]?.task}
          completedUnitId={completedUnitId}
          totalDone={totalDone}
          onMap={() => setView("map")}
          onNextTask={(task) => startTask(task)}
          onTool={(unitId) => {
            setToolUnitId(unitId);
            setView("tool");
          }}
          onReview={startReview}
        />
      )}

      {view === "review-empty" && (
        <section className="ruta-empty">
          <Nudo state="celebra" small message="Nada vencido por ahora." />
          <h1>Repaso al día</h1>
          <p>
            Lo que practicas vuelve solo cuando empieza a olvidarse: mañana,
            a los tres días y luego en intervalos más largos.
          </p>
          <button className="ruta-primary" onClick={() => startTask(nextTask)}>
            Seguir con {nextTask.id} · {nextTask.title}
          </button>
        </section>
      )}

      {view === "tool" && (
        <ToolBuilder
          state={state}
          unitId={toolUnitId}
          onUnit={setToolUnitId}
          onBack={() => setView(state.onboarded ? "map" : "welcome")}
          onSave={(unitId, piece) =>
            applyState({
              ...stateRef.current,
              toolPieces: { ...stateRef.current.toolPieces, [unitId]: piece },
            })
          }
        />
      )}

      {view === "progress" && (
        <ProgressView
          state={state}
          sync={sync}
          dueCount={due.length}
          onReview={startReview}
          onQuizReview={unitId => {
            setQuizReview(true);
            setQuizUnitId(unitId);
            setView("quiz");
          }}
          onImport={(next) => applyState(next)}
          onMap={() => setView(state.onboarded ? "map" : "welcome")}
        />
      )}
    </div>
  );
}

function Onboarding({
  step,
  onPick,
  onBack,
}: {
  step: number;
  onPick: (value: string, code: string) => void;
  onBack: () => void;
}) {
  const q = questions[step];
  return (
    <section className="ruta-focus">
      <div className="ruta-session-top">
        <button className="ruta-icon-button" onClick={onBack} aria-label="Volver">
          <X size={20} strokeWidth={1.8} />
        </button>
        <div className="ruta-progress" aria-hidden="true">
          <span style={{ width: `${((step + 1) / questions.length) * 100}%` }} />
        </div>
        <span className="ruta-count">{step + 1}/4</span>
      </div>
      <div className="ruta-focus-head">
        <h1>{q.title}</h1>
        <Nudo state="senala" small hideBubble />
      </div>
      <div className="ruta-choice-list">
        {q.options.map(([label, code]) => (
          <button key={code} className="ruta-choice" onClick={() => onPick(label, code)}>
            <strong>{label}</strong>
            <ChevronRight size={18} strokeWidth={1.8} />
          </button>
        ))}
      </div>
    </section>
  );
}

function FirstWin({
  onDone,
}: {
  onDone: (correct: boolean, attempts: number) => void;
}) {
  const activity = content.units[0].tasks[0].activities[4];
  const options = parseLetterOptions(activity.prompt);
  const [picked, setPicked] = useState("");
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [attempts, setAttempts] = useState(0);
  const check = () => {
    setAttempts(attempts + 1);
    setFeedback(
      picked === expectedLetter(activity.criterion)
        ? { kind: "correct", title: "Primera victoria. Ya empezaste." }
        : { kind: "wrong", title: "Casi. Ni magia ni copia rígida: busca el punto medio." },
    );
  };
  return (
    <section className="ruta-focus ruta-session">
      <div className="ruta-session-scroll">
        <p className="ruta-eyebrow">Tu primera victoria</p>
        <div className="ruta-focus-head">
          <h1>¿Qué definición de IA es la más precisa?</h1>
          <Nudo
            state={feedback?.kind === "correct" ? "celebra" : feedback ? "preocupa" : "senala"}
            small
            hideBubble
          />
        </div>
        <div className="ruta-choice-list">
          {options.map((option) => (
            <button
              key={option.key}
              className={`ruta-choice ${picked === option.key ? "is-picked" : ""}`}
              onClick={() => {
                setPicked(option.key);
                setFeedback(null);
              }}
              aria-pressed={picked === option.key}
            >
              <span className="ruta-letter">{option.key}</span>
              <strong>{option.text}</strong>
            </button>
          ))}
        </div>
        {feedback && (
          <div className={`ruta-feedback ruta-feedback-${feedback.kind}`} role="status">
            <strong>{feedback.title}</strong>
            <p>{activity.explanation}</p>
          </div>
        )}
      </div>
      <div className="ruta-bottom-bar">
        {feedback?.kind === "correct" ? (
          <button className="ruta-primary ruta-primary-wide" onClick={() => onDone(true, attempts)}>
            Guardar mi avance y ver el camino
          </button>
        ) : (
          <>
            {attempts > 0 && (
              <button className="ruta-secondary" onClick={() => onDone(false, attempts)}>
                Seguir y repasarla luego
              </button>
            )}
            <button className="ruta-primary" disabled={!picked} onClick={check}>
              Comprobar
            </button>
          </>
        )}
      </div>
    </section>
  );
}

const pathPositions = [-1, 0, 1, 0, -1, 0, 1] as const;

function PathConnector({
  from,
  to,
  state,
}: {
  from: number;
  to: number;
  state: "done" | "current" | "upcoming";
}) {
  const direction = to > from ? "right" : "left";
  return (
    <span
      className={`ruta-path-connector ruta-path-connector-from-${from} ruta-path-connector-${direction} is-${state}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
        <path d={direction === "right" ? "M 0 0 C 0 62, 100 38, 100 100" : "M 100 0 C 100 62, 0 38, 0 100"} />
      </svg>
    </span>
  );
}

function useSheetFocus(open: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sheet = ref.current;
    if (!open || !sheet) return;
    const previous = document.activeElement;
    const controls = sheet.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)");
    controls[0]?.focus();
    function keepFocus(event: KeyboardEvent) {
      if (event.key !== "Tab") return;
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first?.focus();
      }
    }
    sheet.addEventListener("keydown", keepFocus);
    return () => {
      sheet.removeEventListener("keydown", keepFocus);
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [open]);
  return ref;
}

function MapView({
  state,
  totalDone,
  dueCount,
  nextTask,
  onTask,
  onReview,
  onTool,
  onQuiz,
}: {
  state: RutaState;
  totalDone: number;
  dueCount: number;
  nextTask: RutaTask;
  onTask: (task: RutaTask) => void;
  onReview: () => void;
  onTool: (unitId: string) => void;
  onQuiz: (unitId: string) => void;
}) {
  const [selected, setSelected] = useState<RutaTask | null>(null);
  useEffect(() => {
    if (!selected) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);
  const sheetRef = useSheetFocus(!!selected);
  const selectedUnit = selected ? unitById.get(selected.unit) : undefined;
  return (
    <section className="ruta-map">
      <div className="ruta-map-head">
        <p className="ruta-eyebrow">Etapa 1 · Usar la IA con criterio</p>
        <h1>Tu camino completo</h1>
        <p className="ruta-progress-label">
          {totalDone} de 250 actividades · {masteryLabel(totalDone, 250)}
        </p>
        <div className="ruta-progress" role="progressbar" aria-valuenow={totalDone} aria-valuemax={250} aria-label={`${totalDone} de 250 actividades`}>
          <span style={{ width: `${(totalDone / 250) * 100}%` }} />
        </div>
        <div className="ruta-map-actions" aria-label="Acciones de tu ruta">
          <button className="ruta-primary" onClick={() => onTask(nextTask)}>
            Continuar: {nextTask.id}
            <ArrowRight size={18} strokeWidth={1.8} />
          </button>
          <button className="ruta-secondary" onClick={() => onTool(nextTask.unit)}>
            <Wrench size={17} strokeWidth={1.8} /> Mi herramienta
          </button>
          {dueCount > 0 && (
            <button className="ruta-secondary" onClick={onReview}>
              <RotateCcw size={17} strokeWidth={1.8} /> Repaso breve ({dueCount})
            </button>
          )}
        </div>
        <nav className="ruta-unit-index" aria-label="Unidades de la Etapa 1">
          {openUnits.map((unit) => {
            const done = unitDone(unit, state);
            const status = done === 50 ? "Completada" : unit.id === nextTask.unit ? "Estás aquí" : done > 0 ? "En camino" : "Próxima";
            return (
              <a key={unit.id} href={`#ruta-unidad-${unit.number}`} className={unit.id === nextTask.unit ? "is-current" : ""}>
                <span className={`ruta-node ruta-node-${taskShapes[(unit.number - 1) % taskShapes.length]} ruta-node-mini`} aria-hidden="true">
                  <span>{done === 50 ? <Check size={18} strokeWidth={2.4} /> : unit.number}</span>
                </span>
                <span><strong>Unidad {unit.number}</strong><small>{status} · {done}/50</small></span>
              </a>
            );
          })}
        </nav>
      </div>

      {openUnits.map((unit) => {
        const done = unitDone(unit, state);
        const piece = state.toolPieces[unit.id];
        const quizDone = unit.quiz
          ? unit.quiz.items.filter((i) => state.quizResults[i.id]).length
          : 0;
        return (
          <section
            key={unit.id}
            id={`ruta-unidad-${unit.number}`}
            className={`ruta-unit ruta-unit-${unit.number}`}
            aria-label={`Unidad ${unit.number}: ${unit.title}`}
          >
            <div className="ruta-unit-head">
              <span
                className={`ruta-node ruta-node-${taskShapes[(unit.number - 1) % taskShapes.length]} ruta-node-mini`}
                aria-hidden="true"
              >
                <span>{unit.number}</span>
              </span>
              <div>
                <p className="ruta-eyebrow">
                  Unidad {unit.number} · {done === 50 ? "Completada" : unit.id === nextTask.unit ? "Estás aquí" : done > 0 ? "En camino" : "Próxima"}
                </p>
                <h2>{unit.title}</h2>
                <p className="ruta-unit-objective">{unit.objective}</p>
                <p className="ruta-progress-label">
                  {done} de 50 actividades · {masteryLabel(done, 50)}
                </p>
                <div className="ruta-progress ruta-progress-thin" aria-hidden="true">
                  <span style={{ width: `${(done / 50) * 100}%` }} />
                </div>
              </div>
            </div>
            <ol
              className="ruta-path"
              aria-label={`Camino de la Unidad ${unit.number}`}
            >
              {unit.tasks.map((task, index) => {
                const doneCount = taskDone(task, state);
                const isCurrent = task.id === nextTask.id && doneCount < 10;
                const next = unit.tasks[index + 1];
                const nextDone = next ? taskDone(next, state) === 10 : Boolean(piece?.updatedAt);
                const nextCurrent = next ? next.id === nextTask.id && taskDone(next, state) < 10 : false;
                const connectorState = doneCount === 10 && (nextDone || nextCurrent)
                  ? "done"
                  : isCurrent || nextCurrent
                    ? "current"
                    : "upcoming";
                return (
                  <li
                    key={task.id}
                    className={`ruta-path-stop ruta-path-stop-${pathPositions[index] + 1} ${isCurrent ? "is-current" : ""}`}
                  >
                    <PathConnector from={pathPositions[index]} to={pathPositions[index + 1]} state={connectorState} />
                    {isCurrent && <Nudo state="senala" small hideBubble />}
                    <button
                      className={`ruta-node ruta-node-${taskShape(task)} ${doneCount === 10 ? "is-done" : ""}`}
                      onClick={() => setSelected(task)}
                      aria-label={`${task.id} ${task.title}, ${doneCount} de 10 actividades${isCurrent ? ", sigue aquí" : ""}`}
                    >
                      <span>
                        {doneCount === 10 ? (
                          <Check size={26} strokeWidth={2.4} />
                        ) : (
                          index + 1
                        )}
                      </span>
                    </button>
                    <span className="ruta-node-label">
                      <strong>{task.title}</strong>
                      <small>
                        {doneCount === 10
                          ? "Completada"
                          : isCurrent
                            ? "Sigue aquí"
                            : doneCount > 0
                              ? `En camino · ${doneCount}/10`
                              : "Próxima"}
                      </small>
                    </span>
                  </li>
                );
              })}
              <li className={`ruta-path-stop ruta-path-stop-${pathPositions[5] + 1}`}>
                <PathConnector
                  from={pathPositions[5]}
                  to={pathPositions[6]}
                  state={piece?.updatedAt && quizDone > 0 ? "done" : piece?.updatedAt ? "current" : "upcoming"}
                />
                <button
                  className="ruta-node ruta-node-diamond ruta-node-special"
                  onClick={() => onTool(unit.id)}
                  aria-label={`Checkpoint Unidad ${unit.number}, pieza ${unit.checkpoint?.piece} de tu herramienta`}
                >
                  <span>
                    <Wrench size={24} strokeWidth={2} />
                  </span>
                </button>
                <span className="ruta-node-label">
                  <strong>Mi herramienta</strong>
                  <small>
                    {piece?.updatedAt
                      ? `Pieza ${unit.checkpoint?.piece} guardada`
                      : `Pieza ${unit.checkpoint?.piece} por construir`}
                  </small>
                </span>
              </li>
              <li className={`ruta-path-stop ruta-path-stop-${pathPositions[6] + 1}`}>
                <button
                  className="ruta-node ruta-node-circle ruta-node-special"
                  onClick={() => onQuiz(unit.id)}
                  aria-label={`Prueba corta de la Unidad ${unit.number}`}
                >
                  <span>?</span>
                </button>
                <span className="ruta-node-label">
                  <strong>Prueba corta</strong>
                  <small>{quizDone}/10 · sin pista</small>
                </span>
              </li>
            </ol>
          </section>
        );
      })}


      <p className="ruta-library-note">
        La <Link href="/biblioteca">biblioteca libre</Link> sigue abierta para profundizar.
      </p>

      {selected && (
        <div className="ruta-sheet-backdrop" onClick={() => setSelected(null)}>
          <div
            className="ruta-sheet ruta-node-sheet"
            role="dialog"
            ref={sheetRef}
            aria-modal="true"
            aria-label={`${selected.id} ${selected.title}`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="ruta-sheet-grab" aria-hidden="true" />
            <span
              className={`ruta-node ruta-node-${taskShape(selected)} ruta-node-mini`}
              aria-hidden="true"
            >
              <span>{taskIndexInUnit(selected) + 1}</span>
            </span>
            <p className="ruta-eyebrow">
              Unidad {selectedUnit?.number} · {selected.id}
            </p>
            <h2>{selected.title}</h2>
            <p>{taskDone(selected, state)}/10 actividades · unos siete minutos</p>
            {selected.sourceLesson && (
              <p className="ruta-lesson-links">
                {selected.sourceLesson.split(",").map((lessonId) => lessonId.trim()).filter(Boolean).map((lessonId) => (
                  <Link key={lessonId} href={`/leccion/${lessonId}#explicacion`}>
                    Ver la lección de apoyo {lessonId} en la biblioteca
                  </Link>
                ))}
              </p>
            )}
            <button
              className="ruta-primary ruta-primary-wide"
              onClick={() => onTask(selected)}
            >
              {taskDone(selected, state) ? "Continuar" : "Empezar"}
            </button>
            <button className="ruta-text-button" onClick={() => setSelected(null)}>
              Volver al camino
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function CompleteView({
  state,
  mode,
  lastTask,
  completedUnitId,
  totalDone,
  onMap,
  onNextTask,
  onTool,
  onReview,
}: {
  state: RutaState;
  mode: "task" | "review";
  lastTask?: RutaTask;
  completedUnitId?: string;
  totalDone: number;
  onMap: () => void;
  onNextTask: (task: RutaTask) => void;
  onTool: (unitId: string) => void;
  onReview: () => void;
}) {
  const unit = completedUnitId
    ? unitById.get(completedUnitId)
    : lastTask
      ? unitById.get(lastTask.unit)
      : undefined;
  const unitComplete = unit ? unitDone(unit, state) === 50 : false;
  const stageComplete = totalDone === 250;
  const next = allTasks.find((t) => taskDone(t, state) < 10);
  const dueCount = dueActivities(state).length;
  const quizDone = unit?.quiz
    ? unit.quiz.items.filter((i) => state.quizResults[i.id]).length
    : 0;
  return (
    <section className="ruta-complete">
      <Nudo
        state="celebra"
        message={
          stageComplete
            ? "Etapa 1 completa. Lo hiciste tú."
            : unitComplete
              ? `Unidad ${unit?.number} completa. Tu herramienta creció.`
              : "Sesión cerrada. Eso cuenta como práctica real."
        }
      />
      <h1>
        {stageComplete
          ? "Etapa 1 completa"
          : unitComplete
            ? `Unidad ${unit?.number} completa`
            : mode === "review" && !completedUnitId
              ? "Repaso terminado"
              : lastTask && completedUnitId === lastTask.unit
                ? `${lastTask.id} · ${lastTask.title}`
                : unit
                  ? `Prueba corta · Unidad ${unit.number}`
                  : "Sesión terminada"}
      </h1>
      <p>
        Llevas {totalDone} de 250 actividades
        {unit ? ` · Unidad ${unit.number}: ${unitDone(unit, state)} de 50` : ""}.
        Tu avance quedó guardado en este navegador
        {dueCount ? ` y ${dueCount} actividades esperan repaso` : ""}.
      </p>
      <div className="ruta-actions ruta-actions-center">
        {next && !stageComplete && (
          <button className="ruta-primary" onClick={() => onNextTask(next)}>
            Siguiente: {next.id} · {next.title}
          </button>
        )}
        {unit && (
          <button className="ruta-secondary" onClick={() => onTool(unit.id)}>
            <Wrench size={16} strokeWidth={1.8} /> Pieza {unit.checkpoint?.piece} de mi
            herramienta
          </button>
        )}
        {dueCount > 0 && (
          <button className="ruta-secondary" onClick={onReview}>
            <RotateCcw size={16} strokeWidth={1.8} /> Repasar ahora
          </button>
        )}
        <button className="ruta-secondary" onClick={onMap}>
          Volver al camino
        </button>
      </div>
      {unit && quizDone > 0 && (
        <p className="ruta-note">
          Prueba corta de la Unidad {unit.number}: {quizDone} de 10 ítems.
        </p>
      )}
    </section>
  );
}

function Session({
  item,
  index,
  total,
  mode,
  state,
  onExit,
  onRecord,
  onNext,
}: {
  item: QueueItem;
  index: number;
  total: number;
  mode: "task" | "review";
  state: RutaState;
  onExit: () => void;
  onRecord: (
    a: RutaActivity,
    status: "correct" | "review",
    meta: { attempts: number; hintUsed: boolean; confidence?: Confidence; answer?: string },
  ) => void;
  onNext: () => void;
}) {
  const { activity, task } = item;
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [attempts, setAttempts] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [sheet, setSheet] = useState<"hint" | "example" | null>(null);
  const [confidence, setConfidence] = useState<Confidence | undefined>();
  const recorded = useRef(false);
  const [answer, setAnswer] = useState("");
  const [ready, setReady] = useState(false);
  const [checker, setChecker] = useState<(() => boolean) | null>(null);
  useEffect(() => {
    if (!sheet) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSheet(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  const sheetRef = useSheetFocus(!!sheet);
  const nudoState: NudoState =
    feedback?.kind === "correct"
      ? "celebra"
      : feedback
        ? "preocupa"
        : sheet === "hint"
          ? "pista"
          : activity.keyIdea
            ? "senala"
            : "piensa";

  const check = () => {
    if (!checker || recorded.current) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (checker()) {
      recorded.current = true;
      setFeedback({ kind: "correct", title: "Bien. Esa decisión tiene criterio." });
      onRecord(activity, "correct", {
        attempts: nextAttempts,
        hintUsed,
        confidence,
        answer,
      });
    } else {
      setFeedback({
        kind: "wrong",
        title: "Casi. Mira qué faltó y vuelve a intentarlo.",
      });
    }
  };
  const continueReview = () => {
    if (recorded.current) return;
    recorded.current = true;
    onRecord(activity, "review", {
      attempts: Math.max(attempts, 1),
      hintUsed,
      confidence,
      answer,
    });
    onNext();
  };

  return (
    <section className="ruta-session" aria-label={`${activity.id} ${activity.family}`}>
      <div className="ruta-session-top">
        <button className="ruta-icon-button" onClick={onExit} aria-label="Salir al mapa">
          <X size={20} strokeWidth={1.8} />
        </button>
        <div
          className="ruta-progress" role="progressbar" aria-valuenow={index + 1} aria-valuemax={total}
          aria-label={`Actividad ${index + 1} de ${total}`}
        >
          <span
            style={{
              width: `${((index + (feedback?.kind === "correct" ? 1 : 0)) / total) * 100}%`,
            }}
          />
        </div>
        <span className="ruta-count">
          {index + 1}/{total}
        </span>
      </div>

      <div className="ruta-session-scroll">
        <div className="ruta-session-head">
          <span className={`ruta-node ruta-node-${taskShape(task)} ruta-node-mini`} aria-hidden="true">
            <span>{taskIndexInUnit(task) + 1}</span>
          </span>
          <h1>{mode === "review" ? "Repaso" : activity.family}</h1>
          {activity.keyIdea && (
            <button
              className="ruta-icon-button"
              onClick={() => setSheet("example")}
              aria-label="Ver idea clave"
            >
              <Lightbulb size={18} strokeWidth={1.8} />
            </button>
          )}
        </div>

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
      </div>

      <div className="ruta-session-foot">
        {!feedback && (
          <div className="ruta-foot-row">
            {activity.hintAllowed && activity.hint ? (
              <button
                className="ruta-text-button"
                onClick={() => {
                  setSheet("hint");
                  setHintUsed(true);
                }}
              >
                <Lightbulb size={16} strokeWidth={1.8} /> Pista
              </button>
            ) : (
              <span />
            )}
          </div>
        )}
        <div className="ruta-bottom-bar">
          {feedback?.kind === "correct" ? (
            <button className="ruta-primary ruta-primary-wide" onClick={onNext}>
              {index === total - 1 ? "Cerrar sesión" : "Seguir"}
              <ArrowRight size={18} strokeWidth={1.8} />
            </button>
          ) : feedback?.kind === "wrong" ? (
            <>
              <button className="ruta-secondary" onClick={continueReview}>
                Repasarla luego
              </button>
              <button className="ruta-primary" disabled={!ready} onClick={check}>
                Comprobar otra vez
              </button>
            </>
          ) : (
            <button
              className="ruta-primary ruta-primary-wide"
              disabled={!ready}
              onClick={check}
            >
              Comprobar
            </button>
          )}
        </div>
      </div>

      {sheet && (
        <div className="ruta-sheet-backdrop" onClick={() => setSheet(null)}>
          <div
            className="ruta-sheet"
            role="dialog"
            ref={sheetRef}
            aria-modal="true"
            aria-label={sheet === "hint" ? "Pista" : "Idea clave"}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="ruta-sheet-grab" aria-hidden="true" />
            <div className="ruta-sheet-head">
              <Nudo state={sheet === "hint" ? "pista" : "senala"} small hideBubble />
              <h2>{sheet === "hint" ? "Una pista" : "Idea clave"}</h2>
              <button
                className="ruta-icon-button"
                onClick={() => setSheet(null)}
                aria-label="Cerrar"
              >
                <X size={18} strokeWidth={1.8} />
              </button>
            </div>
            <p>{sheet === "hint" ? activity.hint : activity.keyIdea}</p>
            <button className="ruta-primary ruta-primary-wide" onClick={() => setSheet(null)}>
              Entendido, sigo
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <div
          className={`ruta-result ruta-result-${feedback.kind}`}
          role="status"
          aria-live="polite"
        >
          <Nudo state={feedback.kind === "correct" ? "celebra" : "preocupa"} small hideBubble />
          <strong>
            {feedback.kind === "correct" ? (
              <Check size={18} strokeWidth={2} />
            ) : (
              <RotateCcw size={18} strokeWidth={1.8} />
            )}
            {feedback.title}
          </strong>
          <p>{activity.explanation}</p>
          {feedback.kind === "wrong" && (
            <p className="ruta-criterion">
              <span>Para contrastar:</span> {activity.criterion}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

type BodyProps = {
  activity: RutaActivity;
  locked: boolean;
  onChange: (ready: boolean, checker: () => boolean, summary: string) => void;
};

function PromptText({
  activity,
  areaCode,
  stripOptions = false,
}: {
  activity: RutaActivity;
  areaCode?: string;
  stripOptions?: boolean;
}) {
  const variant = areaCode ? activity.variants?.[areaCode] : undefined;
  const prompt = stripOptions
    ? activity.prompt.split(/\s*\([A-D]\)\s/)[0]
    : activity.prompt;
  return (
    <div className="ruta-prompt">
      <p>{prompt}</p>
      {variant && (
        <p className="ruta-variant">
          <strong>Tu caso:</strong> {variant}
        </p>
      )}
    </div>
  );
}

function ActivityBody({
  activity,
  areaCode,
  locked,
  onChange,
}: BodyProps & { areaCode: string }) {
  const kind = activityKind(activity);
  if (kind === "choice") {
    const options = parseLetterOptions(activity.prompt);
    const expected = expectedLetter(activity.criterion);
    return (
      <div>
        <PromptText activity={activity} areaCode={areaCode} stripOptions />
        <ChoiceList
          options={options}
          locked={locked}
          onChange={(picked) =>
            onChange(!!picked, () => picked === expected, picked)
          }
        />
      </div>
    );
  }
  if (kind === "match")
    return <MatchActivity activity={activity} locked={locked} onChange={onChange} />;
  if (kind === "order")
    return <OrderActivity activity={activity} locked={locked} onChange={onChange} />;
  if (kind === "complete")
    return <CompleteActivity activity={activity} locked={locked} onChange={onChange} />;
  if (kind === "classify")
    return <ClassifyActivity activity={activity} locked={locked} onChange={onChange} />;
  if (kind === "detect")
    return <DetectActivity activity={activity} locked={locked} onChange={onChange} />;
  return (
    <OpenActivity
      activity={activity}
      areaCode={areaCode}
      locked={locked}
      onChange={onChange}
    />
  );
}

function ChoiceList({
  options,
  locked,
  onChange,
}: {
  options: { key: string; text: string }[];
  locked: boolean;
  onChange: (picked: string) => void;
}) {
  const [picked, setPicked] = useState("");
  return (
    <div className="ruta-choice-list">
      {options.map((option) => (
        <button
          key={option.key}
          disabled={locked}
          className={`ruta-choice ${picked === option.key ? "is-picked" : ""}`}
          aria-pressed={picked === option.key}
          onClick={() => {
            setPicked(option.key);
            onChange(option.key);
          }}
        >
          <span className="ruta-letter">{option.key}</span>
          <strong>{option.text}</strong>
          {picked === option.key && <Check size={18} strokeWidth={2} />}
        </button>
      ))}
    </div>
  );
}

function DetectActivity({ activity, locked, onChange }: BodyProps) {
  const items = useMemo(() => parseItems(activity.prompt), [activity.prompt]);
  const expected = useMemo(
    () =>
      new Set(
        [...activity.criterion.matchAll(/\(([a-d])\)/gi)].map((m) =>
          m[1].toLowerCase(),
        ),
      ),
    [activity.criterion],
  );
  const [picked, setPicked] = useState<string[]>([]);
  const intro = activity.prompt.split(/\s*\([a-d]\)\s/i)[0];
  const toggle = (key: string) => {
    const next = picked.includes(key)
      ? picked.filter((k) => k !== key)
      : [...picked, key];
    setPicked(next);
    onChange(
      next.length > 0,
      () =>
        next.length === expected.size && next.every((k) => expected.has(k)),
      next.join(","),
    );
  };
  return (
    <div>
      <div className="ruta-prompt">
        <p>{intro}</p>
      </div>
      <p className="ruta-instruction">Toca todo lo que sobra o no encaja.</p>
      <div className="ruta-choice-list">
        {items.map((item) => (
          <button
            key={item.key}
            disabled={locked}
            className={`ruta-choice ${picked.includes(item.key) ? "is-picked" : ""}`}
            aria-pressed={picked.includes(item.key)}
            onClick={() => toggle(item.key)}
          >
            <span className="ruta-letter">{item.key}</span>
            <strong>{item.text}</strong>
            {picked.includes(item.key) && <Check size={18} strokeWidth={2} />}
          </button>
        ))}
      </div>
    </div>
  );
}

function ClassifyActivity({ activity, locked, onChange }: BodyProps) {
  const items = useMemo(() => parseItems(activity.prompt), [activity.prompt]);
  const expected = useMemo(() => {
    const base = expectedClassification(
      activity.criterion,
      items.map((i) => i.key),
    );
    if (Object.keys(base).length && Object.keys(base).length < items.length) {
      for (const item of items)
        if (!base[item.key]) base[item.key] = "Lo demás";
    }
    return base;
  }, [activity.criterion, items]);
  const categories = [...new Set(Object.values(expected))];
  const [assignment, setAssignment] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState("");
  const intro = activity.prompt.split(/\s*\([a-d1-9]\)\s/i)[0];
  const update = (next: Record<string, string>) => {
    setAssignment(next);
    onChange(
      items.every((item) => next[item.key]),
      () =>
        items.every(
          (item) =>
            normalize(next[item.key] ?? "") ===
            normalize(expected[item.key] ?? ""),
        ),
      JSON.stringify(next),
    );
  };
  return (
    <div>
      <div className="ruta-prompt">
        <p>{intro}</p>
      </div>
      <p className="ruta-instruction">
        Toca una tarjeta y luego la zona donde va. Una a la vez.
      </p>
      <div className="ruta-card-pool">
        {items
          .filter((item) => !assignment[item.key])
          .map((item) => (
            <button
              key={item.key}
              disabled={locked}
              className={`ruta-mini-card ${selected === item.key ? "is-picked" : ""}`}
              onClick={() => setSelected(item.key)}
              aria-pressed={selected === item.key}
            >
              {item.text}
            </button>
          ))}
        {items.every((item) => assignment[item.key]) && (
          <p className="ruta-all-placed">
            Todas ubicadas. Toca una para moverla si cambias de idea.
          </p>
        )}
      </div>
      <div className="ruta-zones">
        {categories.map((category) => (
          <section key={category} className="ruta-zone">
            <button
              className="ruta-zone-title"
              disabled={locked || !selected}
              onClick={() => {
                if (!selected) return;
                update({ ...assignment, [selected]: category });
                setSelected("");
              }}
            >
              {category}
            </button>
            {items
              .filter((item) => assignment[item.key] === category)
              .map((item) => (
                <button
                  key={item.key}
                  disabled={locked}
                  className="ruta-placed-card"
                  onClick={() => {
                    const next = { ...assignment };
                    delete next[item.key];
                    setSelected(item.key);
                    update(next);
                  }}
                >
                  {item.text}
                </button>
              ))}
          </section>
        ))}
      </div>
    </div>
  );
}

function MatchActivity({ activity, locked, onChange }: BodyProps) {
  const left = useMemo(
    () => parseItems(activity.prompt.split(/Opciones:/i)[0]),
    [activity.prompt],
  );
  const right = useMemo(() => parseMatchOptions(activity.prompt), [activity.prompt]);
  const expected = useMemo(
    () => expectedPairs(activity.criterion),
    [activity.criterion],
  );
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState("");
  const intro = activity.prompt.split(/\s*\(\d\)\s/)[0];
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
      <div className="ruta-prompt">
        <p>{intro}</p>
      </div>
      <p className="ruta-instruction">Toca un elemento y luego su pareja.</p>
      <div className="ruta-match-grid">
        <div>
          {left.map((item) => (
            <button
              key={item.key}
              disabled={locked}
              className={`ruta-match-card ${selected === item.key ? "is-picked" : ""} ${pairs[item.key] ? "is-matched" : ""}`}
              onClick={() => setSelected(item.key)}
              aria-pressed={selected === item.key}
            >
              <strong>{item.text}</strong>
              {pairs[item.key] && (
                <span>→ {right.find((r) => r.key === pairs[item.key])?.text}</span>
              )}
            </button>
          ))}
        </div>
        <div>
          {right.map((option) => {
            const used = Object.values(pairs).includes(option.key);
            return (
              <button
                key={option.key}
                disabled={locked || !selected}
                className={`ruta-match-card ${used ? "is-matched" : ""}`}
                onClick={() => {
                  if (!selected) return;
                  const next = { ...pairs };
                  for (const key of Object.keys(next))
                    if (next[key] === option.key) delete next[key];
                  next[selected] = option.key;
                  setSelected("");
                  update(next);
                }}
              >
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
  const expected = useMemo(
    () => expectedOrder(activity.criterion),
    [activity.criterion],
  );
  const [order, setOrder] = useState(items);
  const intro = activity.prompt.split(/\s*\([a-d1-9]\)\s/i)[0];
  useEffect(() => {
    onChange(
      true,
      () => order.every((item, i) => item.key === expected[i]),
      order.map((i) => i.key).join(","),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
    onChange(
      true,
      () => next.every((item, i) => item.key === expected[i]),
      next.map((i) => i.key).join(","),
    );
  };
  return (
    <div>
      <div className="ruta-prompt">
        <p>{intro}</p>
      </div>
      <p className="ruta-instruction">Ordena con las flechas. ¿Qué ocurre primero?</p>
      <ol className="ruta-order-list">
        {order.map((item, index) => (
          <li key={item.key}>
            <span className="ruta-order-number">{index + 1}</span>
            <strong>{item.text}</strong>
            <span className="ruta-order-buttons">
              <button
                disabled={locked || index === 0}
                onClick={() => move(index, -1)}
                aria-label={`Subir ${item.text}`}
              >
                <ArrowUp size={16} strokeWidth={1.8} />
              </button>
              <button
                disabled={locked || index === order.length - 1}
                onClick={() => move(index, 1)}
                aria-label={`Bajar ${item.text}`}
              >
                <ArrowDown size={16} strokeWidth={1.8} />
              </button>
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
  const [fills, setFills] = useState<string[]>(Array(blanks).fill(""));
  const update = (next: string[]) => {
    setFills(next);
    onChange(
      next.every((value) => value.trim().length > 0),
      () => correctFills(activity, next),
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
              {index < blanks &&
                (bank.length ? (
                  <button
                    type="button"
                    disabled={locked}
                    className={`ruta-blank ${fills[index] ? "is-filled" : ""}`}
                    onClick={() => {
                      const next = [...fills];
                      next[index] = "";
                      update(next);
                    }}
                    aria-label={`Hueco ${index + 1}${fills[index] ? `: ${fills[index]}. Toca para quitar` : " vacío"}`}
                  >
                    {fills[index] || "_____"}
                  </button>
                ) : (
                  <input
                    disabled={locked}
                    maxLength={200}
                    value={fills[index]}
                    aria-label={`Hueco ${index + 1}`}
                    autoComplete="off"
                    onChange={(event) => {
                      const next = [...fills];
                      next[index] = event.target.value;
                      update(next);
                    }}
                  />
                ))}
            </span>
          ))}
        </p>
      </div>
      {bank.length > 0 && (
        <>
          <p className="ruta-instruction">Toca una palabra para el siguiente hueco.</p>
          <div className="ruta-word-bank">
            {bank.map((word) => (
              <button
                key={word}
                disabled={locked || fills.includes(word)}
                onClick={() => {
                  const index = fills.findIndex((value) => !value);
                  if (index === -1) return;
                  const next = [...fills];
                  next[index] = word;
                  update(next);
                }}
              >
                {word}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const openLabels: Record<string, { write: string; placeholder: string }> = {
  detectar: {
    write: "Señala el problema en tus palabras",
    placeholder: "El problema es que…",
  },
  reescribir: {
    write: "Tu versión mejorada",
    placeholder: "Escribe la instrucción mejorada…",
  },
  construir: {
    write: "Constrúyelo aquí",
    placeholder: "Escribe tu pieza, breve y concreta…",
  },
  simular: {
    write: "Tu respuesta en la simulación",
    placeholder: "Responde como lo harías de verdad…",
  },
  caso: {
    write: "Tu decisión para este caso",
    placeholder: "En este caso yo…",
  },
  comparar: {
    write: "Tu comparación, con criterio",
    placeholder: "La diferencia clave es…",
  },
};

function OpenActivity({
  activity,
  areaCode,
  locked,
  onChange,
}: BodyProps & { areaCode: string }) {
  const checklist = useMemo(
    () => parseChecklist(activity.criterion),
    [activity.criterion],
  );
  const [text, setText] = useState("");
  const [step, setStep] = useState<"write" | "contrast">("write");
  const [checks, setChecks] = useState<boolean[]>(Array(checklist.length).fill(false));
  const labels = openLabels[normalize(activity.family)] ?? {
    write: "Tu respuesta, en tus palabras",
    placeholder: "Escribe una respuesta breve y concreta…",
  };
  const update = (nextText: string, nextChecks: boolean[], contrasted: boolean) => {
    onChange(
      nextText.trim().length >= 8 && contrasted,
      () => nextChecks.every(Boolean),
      nextText,
    );
  };
  return (
    <div>
      <PromptText activity={activity} areaCode={areaCode} />
      {step === "write" ? (
        <>
          <label className="ruta-textarea-label">
            {labels.write}
            <textarea
              maxLength={4000}
              disabled={locked}
              value={text}
              rows={4}
              placeholder={labels.placeholder}
              onChange={(event) => {
                setText(event.target.value);
                update(event.target.value, checks, false);
              }}
            />
          </label>
          <button
            className="ruta-secondary ruta-secondary-wide"
            disabled={text.trim().length < 8}
            onClick={() => {
              setStep("contrast");
              update(text, checks, true);
            }}
          >
            Contrastar con los criterios
          </button>
        </>
      ) : (
        <>
          <div className="ruta-your-answer">
            <small>Tu respuesta</small>
            <p>{text}</p>
            <button
              className="ruta-text-button"
              disabled={locked}
              onClick={() => {
                setStep("write");
                update(text, checks, false);
              }}
            >
              Editar
            </button>
          </div>
          <fieldset className="ruta-checklist">
            <legend>Marca solo lo que tu respuesta sí cumple</legend>
            {checklist.map((item, index) => (
              <label key={`${item}-${index}`}>
                <input
                  type="checkbox"
                  disabled={locked}
                  checked={checks[index]}
                  onChange={(event) => {
                    const next = [...checks];
                    next[index] = event.target.checked;
                    setChecks(next);
                    update(text, next, true);
                  }}
                />
                <span>{item}</span>
              </label>
            ))}
          </fieldset>
          <p className="ruta-instruction">
            Si falta algo, edita tu respuesta. Marcar sin cumplir no enseña.
          </p>
        </>
      )}
    </div>
  );
}

function QuizSession({
  unit,
  review,
  state,
  onExit,
  onRecord,
  onDone,
}: {
  unit: RutaUnit;
  review: boolean;
  state: RutaState;
  onExit: () => void;
  onRecord: (itemId: string, status: "correct" | "review", answer: string) => void;
  onDone: () => void;
}) {
  const [items] = useState(() => {
    const all = unit.quiz?.items ?? [];
    return review ? all.filter(item => state.quizResults[item.id]?.status === "review") : all;
  });
  const firstPending = items.findIndex((i) => !state.quizResults[i.id]);
  const [index, setIndex] = useState(firstPending === -1 ? 0 : firstPending);
  const [text, setText] = useState("");
  const [revealed, setRevealed] = useState(false);
  const item = items[index];
  if (!item) return <section className="ruta-focus"><h1>Prueba al día</h1>
    <button className="ruta-secondary" onClick={onExit}>Volver al camino</button></section>;
  const advance = (status: "correct" | "review") => {
    onRecord(item.id, status, text);
    setText("");
    setRevealed(false);
    if (index < items.length - 1) setIndex(index + 1);
    else onDone();
  };
  return (
    <section className="ruta-session" aria-label={`Prueba corta unidad ${unit.number}`}>
      <div className="ruta-session-top">
        <button className="ruta-icon-button" onClick={onExit} aria-label="Salir al mapa">
          <X size={20} strokeWidth={1.8} />
        </button>
        <div className="ruta-progress" role="progressbar" aria-valuenow={index + 1} aria-valuemax={items.length} aria-label={`Ítem ${index + 1} de ${items.length}`}>
          <span style={{ width: `${(index / items.length) * 100}%` }} />
        </div>
        <span className="ruta-count">
          {index + 1}/{items.length}
        </span>
      </div>
      <div className="ruta-session-scroll">
        <div className="ruta-session-head">
          <div>
            <p className="ruta-eyebrow">
              Prueba corta · Unidad {unit.number} · sin pista
            </p>
            <h1>Recupera de memoria</h1>
          </div>
        </div>
        <div className="ruta-prompt">
          <p>{item.prompt}</p>
          {item.sourceTask && <small>De la tarea {item.sourceTask}</small>}
        </div>
        <label className="ruta-textarea-label">
          Tu respuesta
          <textarea
            maxLength={4000}
            value={text}
            rows={3}
            placeholder="Escríbela sin mirar…"
            disabled={revealed}
            onChange={(event) => setText(event.target.value)}
          />
        </label>
        {revealed && (
          <div className="ruta-feedback ruta-feedback-review" role="status">
            <strong>Respuesta de la fuente</strong>
            <p>{item.answer}</p>
            <p>Sé honesto contigo: ¿la tenías?</p>
          </div>
        )}
      </div>
      <div className="ruta-session-foot">
        <div className="ruta-bottom-bar">
          {!revealed ? (
            <button
              className="ruta-primary ruta-primary-wide"
              disabled={text.trim().length < 2}
              onClick={() => setRevealed(true)}
            >
              Contrastar
            </button>
          ) : (
            <>
              <button className="ruta-secondary" onClick={() => advance("review")}>
                Aún no, a repasar
              </button>
              <button className="ruta-primary" onClick={() => advance("correct")}>
                La tenía
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

const toolTypes = [
  "Respuestas a clientes",
  "Redactor/ordenador de documentos",
  "Propuestas y análisis básico",
  "Guías y rúbricas educativas",
  "Asistente personal diario",
];

function ToolBuilder({
  state,
  unitId,
  onUnit,
  onBack,
  onSave,
}: {
  state: RutaState;
  unitId: string;
  onUnit: (unitId: string) => void;
  onBack: () => void;
  onSave: (
    unitId: string,
    piece: { fields: Record<string, string>; checks: boolean[]; updatedAt: string },
  ) => void;
}) {
  const unit = content.units.find((u) => u.id === unitId) ?? content.units[0];
  const checkpoint = unit.checkpoint!;
  const labels = useMemo(
    () => checkpointFields(checkpoint.prompt),
    [checkpoint.prompt],
  );
  const saved = state.toolPieces[unit.id];
  const [fields, setFields] = useState<Record<string, string>>(saved?.fields ?? {});
  const [checks, setChecks] = useState<boolean[]>(
    saved?.checks?.length
      ? saved.checks
      : Array(checkpoint.checklist?.length ?? 0).fill(false),
  );
  const [savedNow, setSavedNow] = useState(false);
  const [copyNotice, setCopyNotice] = useState("");

  useEffect(() => {
    const piece = state.toolPieces[unit.id];
    setFields(piece?.fields ?? {});
    setChecks(
      piece?.checks?.length
        ? piece.checks
        : Array(checkpoint.checklist?.length ?? 0).fill(false),
    );
    setSavedNow(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit.id]);

  const complete =
    labels.every((_, i) => (fields[String(i)] ?? "").trim().length >= 3) &&
    (unit.id !== "U1" || Boolean(fields.type));
  const piecesDone = openUnits.filter(
    (u) => state.toolPieces[u.id]?.updatedAt,
  ).length;

  const markdown = () => {
    const lines = ["# Mi herramienta Trama", ""];
    for (const u of openUnits) {
      const piece = u.id === unit.id ? { fields } : state.toolPieces[u.id];
      lines.push(`## Pieza ${u.checkpoint?.piece} · ${u.title}`);
      if (piece?.fields?.type) lines.push(`- Tipo: ${piece.fields.type}`);
      checkpointFields(u.checkpoint!.prompt).forEach((label, i) => {
        lines.push(`- ${label}: ${piece?.fields?.[String(i)] ?? ""}`);
      });
      lines.push("");
    }
    return lines.join("\n");
  };

  return (
    <section className="ruta-focus ruta-tool">
      <button className="ruta-text-button" onClick={onBack}>
        ← Volver al camino
      </button>
      <div className="ruta-focus-head">
        <div>
          <p className="ruta-eyebrow">
            Mi herramienta · pieza {checkpoint.piece} de 5 · {piecesDone} guardada
          </p>
          <h1>Pieza {checkpoint.piece}: {unit.title}</h1>
        </div>
        <Nudo state="senala" small hideBubble />
      </div>
      <div className="ruta-segmented ruta-segmented-wide" role="group" aria-label="Pieza">
        {content.units.map((u) => (
          <button
            key={u.id}
            className={u.id === unit.id ? "is-picked" : ""}
            aria-pressed={u.id === unit.id}
            aria-label={`Pieza ${u.checkpoint?.piece}: ${u.title}`}
            onClick={() => onUnit(u.id)}
          >
            {u.checkpoint?.piece}
            {state.toolPieces[u.id]?.updatedAt ? " ✓" : ""}
          </button>
        ))}
      </div>
      <p className="ruta-lead ruta-lead-small">{checkpoint.prompt}</p>

      {unit.id === "U1" && (
        <div className="ruta-choice-list">
          {toolTypes.map((type) => (
            <button
              key={type}
              className={`ruta-choice ${fields.type === type ? "is-picked" : ""}`}
              aria-pressed={fields.type === type}
              onClick={() => setFields({ ...fields, type })}
            >
              <strong>{type}</strong>
              {fields.type === type && <Check size={18} strokeWidth={2} />}
            </button>
          ))}
        </div>
      )}

      {labels.map((label, index) => (
        <label key={index} className="ruta-field">
          {label}
          <textarea
            maxLength={4000}
            rows={2}
            value={fields[String(index)] ?? ""}
            placeholder="Escríbelo con tus datos, sin datos sensibles reales…"
            onChange={(event) =>
              setFields({ ...fields, [String(index)]: event.target.value })
            }
          />
        </label>
      ))}

      <fieldset className="ruta-checklist">
        <legend>Antes de guardar, contrasta</legend>
        {(checkpoint.checklist ?? []).map((item, index) => (
          <label key={item}>
            <input
              type="checkbox"
              checked={checks[index] ?? false}
              onChange={(event) => {
                const next = [...checks];
                next[index] = event.target.checked;
                setChecks(next);
              }}
            />
            <span>{item}</span>
          </label>
        ))}
      </fieldset>

      {savedNow && (
        <p className="ruta-saved" role="status">
          Pieza guardada en este navegador. Sal y vuelve: seguirá aquí.
        </p>
      )}
      {copyNotice && (
        <p className="ruta-saved" role="status">
          {copyNotice}
        </p>
      )}
      <div className="ruta-bottom-bar ruta-bottom-bar-static">
        <button
          className="ruta-secondary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(markdown());
              setCopyNotice("Ficha completa copiada en Markdown.");
            } catch {
              setCopyNotice("No se pudo copiar. Revisa el permiso del portapapeles y vuelve a intentarlo.");
            }
          }}
        >
          <Copy size={16} strokeWidth={1.8} /> Copiar ficha
        </button>
        <button
          className="ruta-primary"
          disabled={!complete}
          onClick={() => {
            onSave(unit.id, {
              fields,
              checks,
              updatedAt: new Date().toISOString(),
            });
            setSavedNow(true);
          }}
        >
          Guardar pieza {checkpoint.piece}
        </button>
      </div>
    </section>
  );
}

function ProgressView({
  state,
  sync,
  dueCount,
  onReview,
  onQuizReview,
  onImport,
  onMap,
}: {
  state: RutaState;
  sync: SyncStatus;
  dueCount: number;
  onReview: () => void;
  onQuizReview: (unitId: string) => void;
  onImport: (state: RutaState) => void;
  onMap: () => void;
}) {
  const [importNotice, setImportNotice] = useState("");
  const [candidate, setCandidate] = useState<RutaState | null>(null);
  const results = allActivities
    .map((a) => state.results[a.id])
    .filter(Boolean);
  const done = results.length;
  const correct = results.filter((r) => r.status === "correct").length;
  const review = results.filter((r) => r.status === "review").length;
  const withHint = results.filter((r) => r.hintUsed).length;
  const quizDone = openUnits.reduce(
    (sum, unit) =>
      sum + (unit.quiz?.items.filter((i) => state.quizResults[i.id]).length ?? 0),
    0,
  );
  const pieces = openUnits.filter(
    (u) => state.toolPieces[u.id]?.updatedAt,
  ).length;
  const calibration = (["low", "mid", "high"] as const).map((level) => {
    const subset = results.filter((r) => r.confidence === level);
    return {
      level,
      total: subset.length,
      correct: subset.filter((r) => r.status === "correct").length,
    };
  });
  const syncLabel: Record<SyncStatus, string> = {
    local: "Guardado en este navegador",
    syncing: "Sincronizando con tu cuenta…",
    synced: "Sincronizado con tu cuenta",
    pending: "En este navegador; la sincronización aún no está activa",
    conflict: "Hay dos copias distintas. Elige cuál conservar",
  };
  const exportCopy = () => {
    const blob = new Blob([serializeRutaState(state)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "trama-ruta-avance.json";
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <section className="ruta-focus ruta-progress-view">
      <p className="ruta-eyebrow">Mi avance en la ruta</p>
      <h1>
        {done} de 250 · {masteryLabel(done, 250)}
      </h1>
      <div className="ruta-progress" aria-hidden="true">
        <span style={{ width: `${(done / 250) * 100}%` }} />
      </div>
      <dl className="ruta-stats">
        <div><dt>{correct}</dt><dd>correctas</dd></div>
        <div><dt>{review}</dt><dd>para repasar</dd></div>
        <div><dt>{dueCount}</dt><dd>vencidas hoy</dd></div>
        <div><dt>{state.practiceDays.length}</dt><dd>días de práctica</dd></div>
        <div><dt>{quizDone}/50</dt><dd>pruebas cortas</dd></div>
        <div><dt>{pieces}/5</dt><dd>piezas de herramienta</dd></div>
      </dl>
      <p className="ruta-note">
        {withHint} actividades salieron con pista: no es trampa, es el andamio
        haciendo su trabajo. Volverán antes en el repaso.
      </p>
      {dueCount > 0 && (
        <button className="ruta-primary ruta-primary-wide" onClick={onReview}>
          <RotateCcw size={16} strokeWidth={1.8} /> Calentamiento de repaso (
          {dueCount})
        </button>
      )}

      {openUnits.filter(unit => unit.quiz?.items.some(item => state.quizResults[item.id]?.status === "review")).map(unit =>
        <button className="ruta-secondary" key={unit.id} onClick={() => onQuizReview(unit.id)}>
          Repasar prueba corta de la Unidad {unit.number}
        </button>)}
      <h2 className="ruta-section-title">Por unidad</h2>
      <ol className="ruta-list">
        {openUnits.map((unit) => {
          const unitCount = unitDone(unit, state);
          return (
            <li key={unit.id} className="ruta-progress-row">
              <span>
                <strong>
                  Unidad {unit.number} · {unit.title}
                </strong>
                <small>{masteryLabel(unitCount, 50)}</small>
              </span>
              <span className="ruta-progress ruta-progress-thin">
                <span style={{ width: `${(unitCount / 50) * 100}%` }} />
              </span>
              <span className="ruta-unit-count">{unitCount}/50</span>
            </li>
          );
        })}
      </ol>

      <h2 className="ruta-section-title">Tu confianza, calibrada</h2>
      <ul className="ruta-calibration">
        {calibration.map(({ level, total, correct: hits }) => (
          <li key={level}>
            <span>
              {level === "low" ? "Dudando" : level === "mid" ? "Más o menos" : "Seguro"}
            </span>
            <strong>
              {total ? `${hits} de ${total} correctas` : "Sin datos aún"}
            </strong>
          </li>
        ))}
      </ul>

      <h2 className="ruta-section-title">Guardado</h2>
      <p className="ruta-note" role="status">
        {syncLabel[sync]}. Tu avance también puede viajar en una copia JSON.
      </p>
      <div className="ruta-actions">
        <button className="ruta-secondary" onClick={exportCopy}>
          <Download size={16} strokeWidth={1.8} /> Descargar copia
        </button>
        <label className="ruta-secondary ruta-import">
          <Upload size={16} strokeWidth={1.8} /> Restaurar copia
          <input
            type="file"
            accept="application/json"
            className="ruta-file-input"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.currentTarget.value = "";
              setCandidate(null);
              setImportNotice("");
              if (!file) return;
              try {
                if (file.size > rutaByteLimit) throw Error();
                const parsed = parseRutaState(await file.text());
                if (!parsed) throw Error();
                setCandidate(parsed);
              } catch {
                setImportNotice("Copia incompatible. Tu avance sigue intacto.");
              }
            }}
          />
        </label>
        {candidate && <div>
          <p>Esta copia reemplazará tu avance de Ruta. Puedes descargar el actual antes de continuar.</p>
          <button className="ruta-primary" onClick={() => {
            onImport(candidate); setCandidate(null); setImportNotice("Copia restaurada.");
          }}>Confirmar restauración</button>
          <button className="ruta-secondary" onClick={() => setCandidate(null)}>Cancelar</button>
        </div>}
        {importNotice && <p role="status">{importNotice}</p>}
        <button className="ruta-secondary" onClick={onMap}>
          Volver al camino
        </button>
      </div>
    </section>
  );
}
