"use client";
import Link from "next/link";
import { useState } from "react";
import questions from "@/content/exams.json";
import { isDone, moduleIds } from "@/lib/learning";
import { useCourse } from "./store";
export function Exam({ module }: { module: number }) {
  const { entries, exams, examine } = useCourse(),
    [answers, set] = useState<number[]>([]),
    [result, message] = useState(""),
    [busy, working] = useState(false);
  const done = moduleIds(module).every((id) => isDone(id, entries)),
    status = exams[module];
  return (
    <section className="practice" id="evaluacion">
      <span className="eyebrow">Actividad opcional</span>
      <h2>Evaluación del módulo</h2>
      <p>
        Cinco preguntas sobre los conceptos del módulo. Apruebas con cuatro
        aciertos. Tras dos intentos fallidos tendrás que revisar todas las
        prácticas de nuevo.
      </p>
      {status === "aprobado" ? (
        <p>Evaluación aprobada.</p>
      ) : (
        <>
          <p>
            {status === "segundo"
              ? "Queda un intento."
              : status === "repetir"
                ? "Nuevo ciclo tras dos intentos fallidos. Tienes dos intentos al completar el repaso."
                : "Tienes dos intentos."}
          </p>
          {!done ? (
            <p>
              Revisa primero las prácticas pendientes:{" "}
              {moduleIds(module)
                .filter((id) => !isDone(id, entries))
                .map((id) => (
                  <Link key={id} href={"/leccion/" + id + "#practica"}>
                    {id}{" "}
                  </Link>
                ))}
            </p>
          ) : (
            <form
              onSubmit={async (ev) => {
                ev.preventDefault();
                if (busy) return;
                working(true);
                try {
                  const score = await examine(module, answers);
                  message(score + " de 5 aciertos.");
                  set([]);
                } catch (e) {
                  message((e as Error).message);
                } finally {
                  working(false);
                }
              }}
            >
              {questions[module].map((q, i) => (
                <label className="field" key={q.prompt}>
                  {i + 1}. ¿Qué término corresponde a esta definición?{" "}
                  {q.prompt}
                  <select
                    required
                    value={answers[i] ?? ""}
                    onChange={(e) => {
                      const a = [...answers];
                      a[i] = Number(e.target.value);
                      set(a);
                    }}
                  >
                    <option value="">Elige un término</option>
                    {q.options.map((v, j) => (
                      <option key={v} value={j}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <button disabled={busy} className="button primary">
                Enviar intento
              </button>
            </form>
          )}
        </>
      )}
      <p role="status">{result}</p>
    </section>
  );
}
