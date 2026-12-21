"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { account } from "@/lib/account";
import {
  blank,
  entrySchema,
  fresh,
  grade,
  snapshotSchema,
  validId,
  type Entry,
  type Snapshot,
} from "@/lib/learning";
export { fresh, isDone, phaseReady, type Entry } from "@/lib/learning";
type Command =
  | { type: "edit"; id: string; value: Entry }
  | { type: "exam"; module: number; answers: number[] }
  | { type: "import"; entries: Snapshot["entries"] };
type Value = Snapshot & {
  ready: boolean;
  warning: string;
  email: string | null;
  owner: string | null;
  logout: () => Promise<void>;
  update: (id: string, change: (v: Entry) => Entry) => void;
  examine: (m: number, a: number[]) => Promise<number>;
  restore: (s: Snapshot) => Promise<void>;
};
const Store = createContext<Value | null>(null);
export const useCourse = () => useContext(Store)!;
const key = "trama:avance:2";
function readGuest(): Snapshot {
  const raw = localStorage.getItem(key);
  if (raw) return snapshotSchema.parse(JSON.parse(raw));
  const s = blank(),
    prefix = "trama:aula:1:";
  for (const k of Object.keys(localStorage)) {
    const id = k.slice(prefix.length);
    if (!k.startsWith(prefix) || !validId(id)) continue;
    const value = localStorage.getItem(k)!;
    try {
      const e = entrySchema.parse(JSON.parse(value));
      s.entries[id] =
        e.revision === 1
          ? e
          : { ...e, revision: 1, done: false, ratings: [], checks: [] };
    } catch {
      localStorage.setItem("trama:respaldo:" + id + ":" + Date.now(), value);
      localStorage.removeItem(k);
      sessionStorage.setItem("trama:recovery", "1");
    }
  }
  return s;
}
export function Provider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(
    account ? undefined : null,
  );
  useEffect(() => {
    if (!account) return;
    const { data } = account.auth.onAuthStateChange((_, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  if (session === undefined)
    return <p className="wrap">Abriendo el cuaderno…</p>;
  return (
    <Notebook key={session?.user.id ?? "guest"} session={session}>
      {children}
    </Notebook>
  );
}
function Notebook({
  children,
  session,
}: {
  children: ReactNode;
  session: Session | null;
}) {
  const [state, show] = useState(blank),
    [ready, setReady] = useState(false),
    [warning, warn] = useState("");
  const current = useRef(state),
    revision = useRef(0),
    queue = useRef(new Map<string, Entry>()),
    flight = useRef<Promise<void> | null>(null),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    blocked = useRef(false),
    volatile = useRef(false);
  function display(next: Snapshot) {
    current.current = next;
    show(next);
  }
  async function request(command?: Command) {
    const token = (await account?.auth.getSession())?.data.session;
    if (!session || token?.user.id !== session.user.id)
      throw Error("Inicia sesión de nuevo.");
    const response = await fetch("/api/avance", {
      method: command ? "POST" : "GET",
      headers: {
        authorization: "Bearer " + token.access_token,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      body: command
        ? JSON.stringify({ revision: revision.current, command })
        : undefined,
    });
    const result = await response.json();
    if (!response.ok) throw Error(result.message || "Error de sincronización.");
    revision.current = result.revision;
    return { ...result, state: snapshotSchema.parse(result.state) };
  }
  function localSave(s: Snapshot) {
    try {
      localStorage.setItem(key, JSON.stringify(s));
      volatile.current = false;
    } catch {
      volatile.current = true;
      warn(
        "No se pudo guardar el último cambio en este navegador. Exporta tu avance antes de salir.",
      );
    }
    display(s);
  }
  function latest() {
    if (volatile.current || session) return current.current;
    try {
      return localStorage.getItem(key) ? readGuest() : current.current;
    } catch {
      return current.current;
    }
  }
  useEffect(() => {
    let mounted = true;
    if (session)
      request()
        .then((r) => {
          if (mounted) {
            display(r.state);
            setReady(true);
          }
        })
        .catch((e) => warn(e.message));
    else {
      try {
        display(readGuest());
        if (sessionStorage.getItem("trama:recovery")) {
          warn("Una respuesta dañada se conservó en un respaldo local.");
          sessionStorage.removeItem("trama:recovery");
        }
      } catch {
        try {
          const raw = localStorage.getItem(key);
          if (raw) localStorage.setItem("trama:respaldo:" + Date.now(), raw);
        } catch {}
        warn(
          "No se pudo leer el avance local. Puedes recuperar una copia JSON.",
        );
      }
      setReady(true);
    }
    const sync = (event: StorageEvent) => {
      if (!session && event.key === key && !volatile.current) {
        try {
          display(readGuest());
        } catch {
          warn("No se pudo leer el cambio de otra pestaña.");
        }
      }
    };
    const leave = (event: BeforeUnloadEvent) => {
      if (queue.current.size || flight.current || blocked.current) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("storage", sync);
    window.addEventListener("beforeunload", leave);
    return () => {
      mounted = false;
      clearTimeout(timer.current);
      window.removeEventListener("storage", sync);
      window.removeEventListener("beforeunload", leave);
    };
  }, []);
  async function flush() {
    clearTimeout(timer.current);
    if (flight.current) return flight.current;
    if (blocked.current)
      throw Error(
        "Sincronización interrumpida. Exporta el borrador y recarga.",
      );
    const run = async () => {
      for (const [id, value] of queue.current) {
        queue.current.delete(id);
        await request({ type: "edit", id, value });
      }
    };
    flight.current = run()
      .catch((e) => {
        blocked.current = true;
        warn(e.message + " Exporta una copia antes de recargar.");
        throw e;
      })
      .finally(() => {
        flight.current = null;
      });
    return flight.current;
  }
  function update(id: string, change: (v: Entry) => Entry) {
    if (!ready || !validId(id)) return;
    const old = latest(),
      value = change(old.entries[id] ?? fresh()),
      next = { ...old, entries: { ...old.entries, [id]: value } };
    if (!session) {
      localSave(next);
      return;
    }
    display(next);
    queue.current.set(id, value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush().catch(() => {}), 400);
  }
  async function examine(module: number, answers: number[]) {
    if (!ready) throw Error("Espera a que se cargue tu progreso.");
    if (session) {
      await flush();
      const r = await request({ type: "exam", module, answers });
      display(r.state);
      return r.score;
    }
    const r = grade(latest(), module, answers);
    localSave(r.state);
    return r.score;
  }
  async function restore(snapshot: Snapshot) {
    if (!ready) throw Error("Espera a que se cargue tu progreso.");
    const s = snapshotSchema.parse(snapshot);
    if (session) {
      await flush();
      const r = await request({ type: "import", entries: s.entries });
      display(r.state);
    } else localSave(s);
  }
  return (
    <Store.Provider
      value={{
        ...state,
        ready,
        warning,
        owner: session?.user.id ?? null,
        email: session?.user.email ?? null,
        update,
        examine,
        restore,
        logout: async () => {
          await flush();
          const r = await account!.auth.signOut();
          if (r.error) throw Error("No se pudo cerrar la sesión.");
        },
      }}
    >
      {children}
    </Store.Provider>
  );
}
export function setAt<T>(arr: T[], i: number, v: T, pad: T): T[] {
  const next = arr.slice();
  while (next.length <= i) next.push(pad);
  next[i] = v;
  return next;
}
