import type { ReactNode } from "react";

export function PracticeProgress({
  steps,
  total,
}: {
  steps: number;
  total: number;
}) {
  return (
    <div className="practiceProgress">
      <p aria-live="polite">
        {steps} de {total} pasos completados
      </p>
      <progress aria-label="Avance de la práctica" value={steps} max={total} />
    </div>
  );
}

export function PracticeStep({
  number,
  title,
  complete,
  children,
}: {
  number: number;
  title: string;
  complete: boolean;
  children: ReactNode;
}) {
  return (
    <li className="practiceStep">
      <div className="practiceStepTitle">
        <span className="stepIndex" aria-hidden="true">
          {number}
        </span>
        <h3>
          <span className="sr">Paso {number}. </span>
          {title}
        </h3>
        <span className="stepState" data-complete={complete}>
          {complete ? "Completo" : "Pendiente"}
        </span>
      </div>
      {children}
    </li>
  );
}
