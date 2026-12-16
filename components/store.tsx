"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { z } from "zod";
import { phases } from "@/content/project";

const prefix = "trama:aula:1:";
const version = 1;
const entrySchema = z.object({
  revision: z.number().int(),
  seen: z.boolean(),
  done: z.boolean(),
  fields: z.array(z.string().max(12000)).max(32),
  picks: z.array(z.number().int()).max(24),
  order: z.array(z.number().int()).max(12),
  ratings: z.array(z.number().int().min(-1).max(2)).max(16),
  checks: z.array(z.boolean()).max(16),
});
export type Entry = z.infer<typeof entrySchema>;
export const fresh = (): Entry => ({
  revision: version,
  seen: false,
  done: false,
  fields: [],
  picks: [],
  order: [],
  ratings: [],
  checks: [],
});
const validId = (id: string) => /^(?:\d\.\d|fase-[0-5])$/.test(id);
type Value = {
  entries: Record<string, Entry>;
  ready: boolean;
  warning: string;
  update: (id: string, change: (v: Entry) => Entry) => void;
};
const Store = createContext<Value | null>(null);
export const useCourse = () => useContext(Store)!;
export function setAt<T>(arr: T[], i: number, v: T, pad: T): T[] {
  const next = arr.slice();
  while (next.length <= i) next.push(pad);
  next[i] = v;
  return next;
}
export function phaseReady(e: Entry | undefined, i: number) {
  return (
    !!e &&
    phases[i].fields.every((_, j) => !!e.fields[j]?.trim()) &&
    phases[i].checks.every((_, j) => e.checks[j])
  );
}
export function isDone(id: string, entries: Record<string, Entry>) {
  if (id === "9.1")
    return (
      phases.every((_, i) => phaseReady(entries["fase-" + i], i)) &&
      !!entries[id]?.done
    );
  return !!entries[id]?.done;
}
export function Provider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Record<string, Entry>>({}),
    [ready, setReady] = useState(false),
    [warning, warn] = useState("");
  const current = useRef(entries);
  const unsaved = useRef(new Set<string>());
  function read(id: string): Entry | undefined {
    const raw = localStorage.getItem(prefix + id);
    if (!raw) return;
    try {
      const data = entrySchema.parse(JSON.parse(raw));
      if (data.revision !== version)
        return {
          ...data,
          revision: version,
          done: false,
          ratings: [],
          checks: [],
        };
      return data;
    } catch {
      localStorage.setItem("trama:respaldo:" + id + ":" + Date.now(), raw);
      localStorage.removeItem(prefix + id);
      warn(
        "Una respuesta dañada se conservó en un respaldo local. Puedes rehacer esa actividad.",
      );
      return;
    }
  }
  useEffect(() => {
    function sync() {
      try {
        const next: Record<string, Entry> = {};
        for (const key of Object.keys(localStorage)) {
          if (!key.startsWith(prefix)) continue;
          const id = key.slice(prefix.length);
          if (validId(id)) {
            const value = read(id);
            if (value) next[id] = value;
          }
        }
        for (const id of unsaved.current)
          if (current.current[id]) next[id] = current.current[id];
        current.current = next;
        setEntries(next);
      } catch {
        warn(
          "El navegador impide guardar el avance. Puedes trabajar en esta sesión y exportar tu proyecto.",
        );
      }
      setReady(true);
    }
    sync();
    const listen = (ev: StorageEvent) => {
      if (!ev.key || ev.key.startsWith(prefix)) sync();
    };
    window.addEventListener("storage", listen);
    return () => window.removeEventListener("storage", listen);
  }, []);
  function update(id: string, change: (v: Entry) => Entry) {
    if (!validId(id)) throw Error("Identificador inválido");
    let previous = current.current[id] || fresh();
    try {
      if (!unsaved.current.has(id)) previous = read(id) ?? previous;
    } catch {}
    const value = change(previous);
    try {
      localStorage.setItem(prefix + id, JSON.stringify(value));
      unsaved.current.delete(id);
    } catch {
      unsaved.current.add(id);
      warn(
        "No se pudo guardar el último cambio en este navegador. Se conserva durante esta sesión.",
      );
    }
    current.current = { ...current.current, [id]: value };
    setEntries(current.current);
  }
  return (
    <Store.Provider value={{ entries, ready, warning, update }}>
      {children}
    </Store.Provider>
  );
}
