"use client";
import { useCourse, fresh, setAt } from "./store";

const cases = [
  { text: "¿Dónde está mi paquete?", expected: "Entrega" },
  { text: "¿Puedo abonar con tarjeta?", expected: "Pago" },
  { text: "¿Cuándo llega el envío?", expected: "Entrega" },
  { text: "Necesito el comprobante del cobro.", expected: "Pago" },
  { text: "Tengo una duda sobre mi pedido.", expected: "Revisar" },
];
const labels = ["Entrega", "Pago", "Revisar"];
export function Comparison() {
  const { entries, update } = useCourse();
  const e = entries["6.6"] ?? fresh();
  const output = (row: number, version: number) =>
    labels[e.picks[1 + row * 2 + version]];
  const paired = cases.flatMap((c, i) =>
    output(i, 0) && output(i, 1)
      ? [{ ...c, a: output(i, 0), b: output(i, 1) }]
      : [],
  );
  function record(i: number, value: number) {
    update("6.6", (old) => ({
      ...old,
      done: false,
      ratings: [],
      picks: setAt(old.picks, i, value, -1),
    }));
  }
  return (
    <details className="comparison">
      <summary>Comparador de cinco casos ficticios</summary>
      <p>
        Aplica cada prompt manualmente al mismo mensaje y registra la etiqueta
        de salida. El recuento compara esas etiquetas con las expectativas de
        este ejercicio.
      </p>
      <div
        className="tableScroll"
        role="region"
        aria-label="Comparación de versiones"
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              <th>Mensaje</th>
              <th>Esperada</th>
              <th>Salida A</th>
              <th>Salida B</th>
            </tr>
          </thead>
          <tbody>
            {cases.map((c, i) => (
              <tr key={c.text}>
                <th scope="row">{c.text}</th>
                <td>{c.expected}</td>
                {["A", "B"].map((v, j) => (
                  <td key={v}>
                    <select
                      aria-label={"Caso " + (i + 1) + ", salida " + v}
                      value={e.picks[1 + i * 2 + j] ?? -1}
                      onChange={(ev) =>
                        record(1 + i * 2 + j, Number(ev.target.value))
                      }
                    >
                      <option value={-1}>Elegir</option>
                      {labels.map((label, k) => (
                        <option key={label} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p role="status">
        {paired.length} de 5 casos comparables. Aciertos de A:{" "}
        {paired.filter((c) => c.a === c.expected).length}. Aciertos de B:{" "}
        {paired.filter((c) => c.b === c.expected).length}.
      </p>
      {paired
        .filter((c) => c.a === c.expected && c.b !== c.expected)
        .map((c) => (
          <p key={c.text} className="hint">
            Regresión en «{c.text}». A conservaba la etiqueta{" "}
            {c.expected.toLowerCase()} y B la cambió.
          </p>
        ))}
      {paired.length > 0 && (
        <button
          type="button"
          className="button secondary"
          onClick={() => {
            const text = paired
              .map((c) =>
                [
                  c.text,
                  "Esperada: " + c.expected,
                  "A: " + c.a,
                  "B: " + c.b,
                ].join(" | "),
              )
              .join("\n");
            update("6.6", (old) => ({
              ...old,
              fields: setAt(
                old.fields,
                1,
                [old.fields[1], text]
                  .filter(Boolean)
                  .join("\n")
                  .slice(0, 12000),
                "",
              ),
              done: false,
              ratings: [],
            }));
          }}
        >
          Añadir comparación a mi respuesta
        </button>
      )}
    </details>
  );
}
