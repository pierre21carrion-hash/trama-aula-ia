"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Download, FileText } from "lucide-react";
import { phases } from "@/content/project";
import {
  fresh,
  isDone,
  phaseReady,
  setAt,
  useCourse,
  type Entry,
} from "./store";
import { PageTitle } from "./catalog";
export function Project({
  minutes,
  objective,
}: {
  minutes: number;
  objective: string;
}) {
  const { ready, entries, update, warning } = useCourse(),
    [tab, open] = useState(0),
    [msg, message] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const complete = phases.filter((_, i) =>
      phaseReady(entries["fase-" + i], i),
    ).length,
    final = tab === phases.length;
  const p = phases[tab],
    e = entries["fase-" + tab] ?? fresh(),
    done = isDone("9.1", entries);
  const missingEvidence =
    p?.fields.filter((_, i) => !e.fields[i]?.trim()) ?? [];
  const pendingChecks = p?.checks.filter((_, i) => !e.checks[i]) ?? [];
  function edit(change: (v: Entry) => Entry) {
    update("fase-" + tab, change);
    update("9.1", (v) => ({ ...v, done: false }));
    message("");
  }
  function exportProject() {
    const data = {
      curso: "Trama",
      version: 1,
      estado: done ? "Revisión personal registrada" : "Borrador",
      fases: phases.map((phase, i) => {
        const saved = entries["fase-" + i] ?? fresh();
        return {
          fase: phase.name,
          lecciones: phase.links,
          entregables: phase.fields.map((campo, j) => ({
            campo,
            respuesta: saved.fields[j] ?? "",
          })),
          revision: phase.checks.map((criterio, j) => ({
            criterio,
            revisado: !!saved.checks[j],
          })),
        };
      }),
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "trama-mi-proyecto.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function go(i: number) {
    if (i === tab) return;
    open(i);
    message("");
    requestAnimationFrame(() => heading.current?.focus());
  }
  return (
    <>
      <PageTitle
        section="Taller integrador · Lección 9.1"
        title="Mi proyecto final"
        desc="Construye un proyecto pequeño en seis fases. Guarda decisiones, reúne evidencias y revisa si está listo para una prueba limitada."
      />
      <p className="objective">
        <strong>{minutes} min estimados.</strong> {objective}
      </p>
      <div className="projectGrid">
        <aside className="phaseNav">
          <strong>{complete} de 6 fases revisadas</strong>
          <progress value={complete} max={6} aria-label="Fases revisadas" />
          {phases.map((s, i) => (
            <button
              key={s.name}
              aria-current={tab === i ? "step" : undefined}
              onClick={() => go(i)}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {s.name}
              {phaseReady(entries["fase-" + i], i) && (
                <>
                  <Check size={15} aria-hidden="true" />
                  <span className="sr">, revisada</span>
                </>
              )}
            </button>
          ))}
          <button
            aria-current={final ? "step" : undefined}
            onClick={() => go(6)}
          >
            <FileText size={17} /> Síntesis y exportación
          </button>
        </aside>
        <section className="phasePanel">
          {final ? (
            <>
              <span className="eyebrow">Entrega del proyecto</span>
              <h2 className="phaseStepHeading" tabIndex={-1} ref={heading}>
                Síntesis y exportación
              </h2>
              <p>
                {done
                  ? "Has registrado tu revisión personal."
                  : complete < 6
                    ? "Tu proyecto está en borrador. Las fases pendientes se indican a continuación."
                    : "Tus seis fases tienen evidencias y criterios revisados. Lee la síntesis antes de registrar tu revisión."}
              </p>
              {phases.map((phase, i) => (
                <details key={phase.name} open>
                  <summary>
                    {i + 1}. {phase.name} ·{" "}
                    {phaseReady(entries["fase-" + i], i)
                      ? "Revisada"
                      : "Pendiente"}
                  </summary>
                  <dl>
                    {phase.fields.map((f, j) => (
                      <div key={f}>
                        <dt>{f}</dt>
                        <dd>
                          {entries["fase-" + i]?.fields[j] || "Sin completar"}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <button className="linkButton" onClick={() => go(i)}>
                    Editar esta fase
                  </button>
                </details>
              ))}
              <div className="actions">
                <button className="button primary" onClick={exportProject}>
                  <Download size={16} /> Exportar JSON
                </button>
                <button
                  className="button secondary"
                  disabled={!ready || complete !== 6 || done}
                  onClick={() =>
                    update("9.1", (v) => ({ ...v, done: true }))
                  }
                >
                  {done ? "Revisión registrada" : "Registrar revisión final"}
                </button>
              </div>
            </>
          ) : (
            <>
              <span className="eyebrow">
                Fase {String(tab + 1).padStart(2, "0")} / 06
              </span>
              <h2 className="phaseStepHeading" tabIndex={-1} ref={heading}>
                {p.name}
              </h2>
              <div className="objective">
                <strong>Ejemplo de trabajo</strong>
                <p>{p.hint}</p>
              </div>
              <details>
                <summary>Lecciones y respuestas de apoyo</summary>
                {p.links.map((id) => (
                  <div key={id}>
                    <Link href={"/leccion/" + id + "#practica"}>
                      Lección {id} ↗
                    </Link>
                    {entries[id]?.fields.filter(Boolean).map((v, i) => (
                      <p key={i}>{v}</p>
                    ))}
                  </div>
                ))}
              </details>
              <details>
                <summary>Ver pista</summary>
                <p>
                  Usa la primera evidencia como punto de partida. Revisa si lo
                  que escribiste serviría para justificar este criterio:{" "}
                  {p.checks[0]}
                </p>
              </details>
              <fieldset className="formSet" disabled={!ready}>
                <legend className="sr">Evidencias de {p.name}</legend>
                {p.fields.map((f, i) => (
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
                          checks: [],
                        }));
                      }}
                    />
                  </label>
                ))}
                <h3>Revisa tus evidencias</h3>
                {p.checks.map((c, i) => (
                  <label key={c} className="tick">
                    <input
                      type="checkbox"
                      checked={e.checks[i] ?? false}
                      onChange={(ev) => {
                        const value = ev.target.checked;
                        edit((v) => ({
                          ...v,
                          checks: setAt(v.checks, i, value, false),
                        }));
                      }}
                    />
                    {c}
                  </label>
                ))}
                <p
                  aria-live="polite"
                  className={phaseReady(e, tab) ? "good" : "stepFeedback"}
                >
                  {phaseReady(e, tab)
                    ? "Registraste toda la evidencia de «" +
                      p.name +
                      "» y revisaste sus criterios. Puedes continuar."
                    : p.fields.length -
                      missingEvidence.length +
                      " de " +
                      p.fields.length +
                      " evidencias escritas · " +
                      (p.checks.length - pendingChecks.length) +
                      " de " +
                      p.checks.length +
                      " criterios revisados."}
                </p>
                <div className="actions">
                  <button
                    className="button primary"
                    onClick={() => {
                      if (phaseReady(e, tab)) go(tab + 1);
                      else
                        message(
                          [
                            missingEvidence.length
                              ? "Falta completar: " +
                                missingEvidence.join(" · ") +
                                "."
                              : "",
                            pendingChecks.length
                              ? "Falta revisar: " + pendingChecks.join(" · ")
                              : "",
                          ]
                            .filter(Boolean)
                            .join(" "),
                        );
                    }}
                  >
                    {tab === 5 ? "Ver la síntesis" : "Siguiente fase"}{" "}
                    <ArrowRight size={16} />
                  </button>
                </div>
                {msg && (
                  <p role="status" className="hint">
                    {msg}
                  </p>
                )}
                {ready && !warning && (
                  <small className="saveNote">
                    Tus cambios se guardan en este navegador.
                  </small>
                )}
              </fieldset>
            </>
          )}
        </section>
      </div>
    </>
  );
}
