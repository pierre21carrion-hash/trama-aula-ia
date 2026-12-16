"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  NotebookPen,
  ArrowRight,
} from "lucide-react";
import type { Lesson } from "@/lib/course";
import { sources } from "@/content/context";
import { practices } from "@/content/practices";
import { fresh, isDone, setAt, useCourse, type Entry } from "./store";
import { Blocks } from "./blocks";
import { Comparison } from "./comparison";

export function Seen({ id }: { id: string }) {
  const { ready, entries, update } = useCourse();
  useEffect(() => {
    if (ready && !entries[id]?.seen) update(id, (v) => ({ ...v, seen: true }));
  }, [ready, id, entries, update]);
  return null;
}
export function Practice({ lesson: t }: { lesson: Lesson }) {
  const { entries, update, ready, warning } = useCourse(),
    e = entries[t.id] ?? fresh(),
    studio = practices[t.id];
  const [attempted, setAttempted] = useState(false);
  const rubric = t.rubrica.flatMap((b) => ("rows" in b ? b.rows.slice(1) : []));
  const options = studio.order ?? [];
  const order =
    e.order.length === options.length &&
    new Set(e.order).size === options.length &&
    e.order.every((v) => v >= 0 && v < options.length)
      ? e.order
      : options.map((_, i) => (i + 1) % options.length);
  const orderOK = order.every((v, i) => v === i),
    choicesOK = (studio.choices ?? []).every(
      (q, i) => e.picks[i] === q.correct,
    );
  const selectionOK =
    t.id !== "2.1" || sources.every((s, i) => s.relevant === !!e.checks[i]);
  const fieldsOK = studio.fields.every((_, i) => e.fields[i]?.trim());
  const scored = rubric.every((_, i) => [0, 1, 2].includes(e.ratings[i]));
  const done = isDone(t.id, entries);
  function edit(change: (old: Entry) => Entry, keepRatings = false) {
    update(t.id, (v) => {
      const next = change(v);
      return {
        ...next,
        ratings: keepRatings ? next.ratings : [],
        seen: true,
        done: false,
      };
    });
  }
  function move(i: number, dir: number) {
    const next = [...order];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    edit((v) => ({ ...v, order: next }));
  }
  return (
    <section id="practica" className="practice">
      <div className="eyebrow">
        <NotebookPen size={16} /> Taller · {t.minutes} min
      </div>
      <h2>Ponlo en práctica</h2>
      <p className="brief">{studio.brief}</p>
      <details>
        <summary>Consigna del documento</summary>
        <Blocks data={t.practica} />
      </details>
      {t.id === "9.1" ? (
        <>
          <Link className="button primary" href="/proyecto">
            Abrir mi proyecto <ArrowRight size={17} />
          </Link>
          <details>
            <summary>Criterios del proyecto integrador</summary>
            <Blocks data={t.rubrica} />
          </details>
          <details>
            <summary>Consultar la solución modelo</summary>
            <Blocks data={t.solucion} />
          </details>
        </>
      ) : (
        <>
          {t.id.startsWith("9.") && (
            <Link className="textLink" href="/proyecto">
              Consultar mis evidencias del proyecto ↗
            </Link>
          )}
          {(t.id === "4.4" || t.id === "4.6") && (
            <Link className="textLink" href="/leccion/4.2#practica">
              Consultar mi skill de 4.2 ↗
            </Link>
          )}
          <fieldset disabled={!ready} className="formSet">
            <legend className="sr">Práctica guiada</legend>
            {t.id === "2.1" && (
              <div className="sourcePicker">
                <h3>Selecciona las fuentes</h3>
                <p>
                  ¿Está la compra de ayer dentro del plazo? Marca los documentos
                  que necesitas para contestar.
                </p>
                {sources.map((s, i) => (
                  <label key={s.name} className="sourceOption">
                    <input
                      type="checkbox"
                      checked={!!e.checks[i]}
                      onChange={(ev) => {
                        const value = ev.target.checked;
                        edit((v) => ({
                          ...v,
                          checks: setAt(v.checks, i, value, false),
                        }));
                      }}
                    />
                    <span>
                      <strong>{s.name}</strong>
                      <small>{s.body}</small>
                    </span>
                  </label>
                ))}
                <div className="objective">
                  <strong>Contexto seleccionado</strong>
                  <p>
                    {sources
                      .filter((_, i) => e.checks[i])
                      .map((s) => s.body)
                      .join(" ") || "Selecciona un documento para empezar."}
                  </p>
                </div>
                {attempted && (
                  <ul>
                    {sources
                      .filter((s, i) => s.relevant !== !!e.checks[i])
                      .map((s) => (
                        <li key={s.name}>
                          {s.name} · {s.reason}
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            )}
            {studio.choices?.map((q, i) => {
              const pick = e.picks[i];
              return (
                <div key={q.label} className="choiceGroup">
                  <label htmlFor={"pick" + i}>{q.label}</label>
                  <select
                    id={"pick" + i}
                    value={pick ?? -1}
                    onChange={(ev) =>
                      edit((v) => ({
                        ...v,
                        picks: setAt(v.picks, i, Number(ev.target.value), -1),
                      }))
                    }
                  >
                    <option value={-1}>Selecciona una opción</option>
                    {q.options.map((c, j) => (
                      <option key={c} value={j}>
                        {c}
                      </option>
                    ))}
                  </select>
                  {q.reasons[pick] && (
                    <p
                      role="status"
                      className={pick === q.correct ? "good" : "hint"}
                    >
                      {pick === q.correct ? "Así es. " : "Revisa tu elección. "}
                      {q.reasons[pick]}
                    </p>
                  )}
                </div>
              );
            })}
            {options.length > 0 && (
              <div>
                <h3>Ordena el ciclo</h3>
                <ol className="reorder">
                  {order.map((v, i) => (
                    <li key={v}>
                      <span>{options[v]}</span>
                      <button
                        aria-label={"Subir: " + options[v]}
                        disabled={i === 0}
                        onClick={() => move(i, -1)}
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        aria-label={"Bajar: " + options[v]}
                        disabled={i === order.length - 1}
                        onClick={() => move(i, 1)}
                      >
                        <ArrowDown size={15} />
                      </button>
                    </li>
                  ))}
                </ol>
                {e.order.length > 0 && (
                  <p role="status" className={orderOK ? "good" : "hint"}>
                    {orderOK
                      ? "La aplicación entrega el resultado antes de que se redacte la respuesta final."
                      : "Empieza por la pregunta. Distingue proponer la llamada de ejecutarla."}
                  </p>
                )}
              </div>
            )}
            {t.id === "6.6" && <Comparison />}
            {studio.fields.map((f, i) => (
              <label className="field" key={f}>
                {f}
                <textarea
                  maxLength={12000}
                  rows={3}
                  value={e.fields[i] ?? ""}
                  onChange={(ev) => {
                    const value = ev.target.value;
                    edit((v) => ({
                      ...v,
                      fields: setAt(v.fields, i, value, ""),
                    }));
                  }}
                />
              </label>
            ))}
            {t.id === "4.2" && e.fields.some(Boolean) && (
              <details>
                <summary>Ver el borrador de mi SKILL.md</summary>
                <pre>
                  {studio.fields
                    .map(
                      (f, i) => "## " + f + "\n" + (e.fields[i] || "Pendiente"),
                    )
                    .join("\n\n")}
                </pre>
              </details>
            )}
            <details>
              <summary>Comparar con la solución modelo</summary>
              <Blocks data={t.solucion} />
            </details>
            <h3>Autoevaluación</h3>
            <p>
              Contrasta tu trabajo con cada criterio y elige el nivel que
              describe tu respuesta.
            </p>
            {rubric.map(([criterion, ...levels], i) => (
              <div className="choiceGroup" key={criterion}>
                <label htmlFor={"rating" + i}>{criterion}</label>
                <select
                  id={"rating" + i}
                  value={e.ratings[i] ?? -1}
                  onChange={(ev) =>
                    edit(
                      (v) => ({
                        ...v,
                        ratings: setAt(
                          v.ratings,
                          i,
                          Number(ev.target.value),
                          -1,
                        ),
                      }),
                      true,
                    )
                  }
                >
                  <option value="-1">Elige tu valoración</option>
                  {levels.map((s, j) => (
                    <option key={s} value={j}>
                      {["Excelente", "Suficiente", "Por trabajar"][j]} · {s}
                    </option>
                  ))}
                </select>
                {e.ratings[i] > 0 && (
                  <p className="hint">
                    Para mejorar, comprueba este punto: {levels[0]}.
                  </p>
                )}
              </div>
            ))}
            <button
              type="button"
              className={"button " + (done ? "secondary" : "primary")}
              onClick={() => {
                setAttempted(true);
                if (fieldsOK && choicesOK && selectionOK && orderOK && scored)
                  update(t.id, (v) => ({ ...v, seen: true, done: true }));
              }}
            >
              {done ? (
                <>
                  <Check size={16} /> Práctica revisada
                </>
              ) : (
                "Registrar mi revisión"
              )}
            </button>
            {attempted && !done && (
              <p role="status" className="hint">
                {!choicesOK ? "Revisa las clasificaciones señaladas. " : ""}
                {!selectionOK
                  ? "Revisa las fuentes que llevas al contexto. "
                  : ""}
                {!orderOK ? "Revisa la secuencia de pasos. " : ""}
                {!fieldsOK ? "Completa los campos del entregable. " : ""}
                {!scored ? "Valora cada criterio de la rúbrica." : ""}
              </p>
            )}
            {!warning && ready && (
              <small className="saveNote">
                {done
                  ? "Tu autoevaluación quedó registrada."
                  : "Tus cambios se guardan en este navegador."}
              </small>
            )}
          </fieldset>
        </>
      )}
    </section>
  );
}
