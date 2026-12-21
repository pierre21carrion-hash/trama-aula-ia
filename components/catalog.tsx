"use client";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChartNoAxesColumnIncreasing,
  Clock3,
  Layers,
  Route,
  NotebookPen,
  Check,
  ChevronRight,
} from "lucide-react";
import { useCourse } from "./store";
import type { Summary } from "@/lib/course";
const pad = (n: number) => String(n).padStart(2, "0");
export function HomeHero({ mods }: { mods: Summary[] }) {
  const { entries } = useCourse(),
    topics = mods.flatMap((m) => m.lessons),
    next =
      topics.find((t) => entries[t.id]?.seen && !entries[t.id]?.read) ??
      topics.find((t) => !entries[t.id]?.read);
    const begun = topics.some((t) => entries[t.id]?.seen);
  return (
    <section className="hero">
      <div className="heroCopy">
        <span className="level">
          <i />
          Curso para principiantes
        </span>
        <h1>
          Inteligencia artificial,
          <br />
          <em>desde cero.</em>
        </h1>
        <p>
          Aprende haciendo en la ruta guiada con Nudo, o consulta todo abierto
          en la biblioteca. Sin experiencia previa.
        </p>
        <div className="actions">
          <Link className="button primary" href="/ruta">
            Empezar la ruta con Nudo <ArrowRight size={18} />
          </Link>
          <Link className="button secondary" href="/biblioteca">
            Explorar la biblioteca <ArrowRight size={18} />
          </Link>
          <Link
            className="textLink"
            href={next ? "/leccion/" + next.id : "/biblioteca"}
          >
            {begun && next ? "Continuar lectura" : "Leer desde el inicio"}
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
      <div className="heroArt">
        <i className="cross c1" />
        <i className="cross c2" />
        <i className="cross c3" />
        <i className="cross c4" />
        <div className="orbit" />
        <img
          src="/nudo.webp"
          alt="Lazo azul tridimensional que se entrecruza sobre una retícula."
          fetchPriority="high"
          width="920"
          height="920"
        />
      </div>
    </section>
  );
}
export function Facts() {
  return (
    <div className="facts">
      {[
        [Layers, "10 módulos", "De fundamentos a proyecto"],
        [NotebookPen, "Ruta guiada + biblioteca libre", "Etapa 1 completa y 63 lecciones abiertas"],
        [Clock3, "A tu ritmo", "Avance guardado en tu navegador"],
      ].map(([Icon, title, sub]) => {
        const I = Icon as typeof Layers;
        return (
          <div key={String(title)}>
            <span className="factIcon">
              <I size={21} />
            </span>
            <div>
              <strong>{String(title)}</strong>
              <small>{String(sub)}</small>
            </div>
          </div>
        );
      })}
    </div>
  );
}
export function Cards({
  mods,
  colors,
  showReading = false,
  matches,
}: {
  mods: Summary[];
  colors: string[];
  showReading?: boolean;
  matches?: Record<number, Summary["lessons"]>;
}) {
  const { entries } = useCourse();
  return (
    <div className="cardGrid">
      {mods.map((m) => {
        const read = m.lessons.filter((t) => entries[t.id]?.read).length;
        const started = read > 0 || m.lessons.some((t) => entries[t.id]?.seen);
        return (
          <div key={m.id}>
            <Link className="moduleCard" href={"/modulo/" + m.id}>
              <div className="cover" style={{ backgroundColor: colors[m.id] }}>
                <span className="moduleLabel">Módulo {pad(m.id)}</span>
                <img
                  src={"/forma-" + m.id + ".webp"}
                  alt=""
                  width={620}
                  height={620}
                  loading="lazy"
                />
                <span className="coverArrow">
                  <ArrowUpRight size={17} />
                </span>
              </div>
              <div className="cardCopy">
                <h3>{m.title}</h3>
                <p>{m.description}</p>
                <div className="cardMeta">
                  <span>
                    <BookOpen size={14} />
                    {m.lessons.length} lecciones
                  </span>
                  <span>
                    <BookOpen size={14} />
                    Solo información
                  </span>
                </div>
                {(showReading || started) && (
                  <div className="cardStatus">
                    <span>
                      {read === m.lessons.length
                        ? "Leído"
                        : started
                          ? "En lectura"
                          : "Sin leer"}
                    </span>
                    <span>Abrir módulo →</span>
                  </div>
                )}
              </div>
            </Link>
            {!!matches?.[m.id]?.length && (
              <ul className="matchingTopics">
                {matches[m.id].map((t) => (
                  <li key={t.id}>
                    <Link href={"/leccion/" + t.id}>
                      {t.id} · {t.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
export function PageTitle({
  section,
  title,
  desc,
}: {
  section: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="pageTitle">
      <div className="eyebrow">
        <span className="line" />
        {section}
      </div>
      <h1>{title}</h1>
      <p>{desc}</p>
    </div>
  );
}
export function ModuleList({ mod }: { mod: Summary }) {
  const { entries } = useCourse();
  return (
    <div className="lessonList">
      {mod.lessons.map((t) => (
        <Link href={"/leccion/" + t.id} key={t.id}>
          <span className="id">{t.id}</span>
          <div>
            <strong>{t.title}</strong>
            <p className="topicDescription">{t.description}</p>
            <small>
              {entries[t.id]?.read
                ? "Leído"
                : entries[t.id]?.seen
                  ? "En lectura"
                  : "Sin leer"}{" "}
              · Solo información
            </small>
          </div>
          <ChevronRight size={18} />
        </Link>
      ))}
    </div>
  );
}
export function Progress({ mods }: { mods: Summary[] }) {
  const { entries, exams } = useCourse(),
    topics = mods.flatMap((m) => m.lessons),
    seen = topics.filter((t) => entries[t.id]?.seen),
    read = topics.filter((t) => entries[t.id]?.read),
    archivedAnswers = topics.filter(
      (t) =>
        entries[t.id]?.fields.some((v) => v.trim()) ||
        entries[t.id]?.picks.length ||
        entries[t.id]?.order.length ||
        entries[t.id]?.checks.some(Boolean),
    ).length,
    archivedExams = Object.values(exams).filter((v) => v === "aprobado").length,
    next = topics.find((t) => !entries[t.id]?.read);
  return (
    <>
      <PageTitle
        section="Tu cuaderno"
        title="Mi progreso"
        desc="Tu avance en la ruta vive en la ruta. Aquí quedan tus lecturas de la biblioteca y una copia segura de tus datos anteriores."
      />
      <div className="stats">
        {[
          [seen.length, "Lecciones vistas"],
          [read.length, "Lecciones leídas"],
          [archivedAnswers, "Respuestas anteriores guardadas"],
        ].map(([v, k]) => (
          <div key={k}>
            <b>{v}</b>
            <span>{k}</span>
          </div>
        ))}
      </div>
      {next && (
        <Link className="nextBox" href={"/leccion/" + next.id}>
          <BookOpen />
          <div>
            <small>Siguiente lectura</small>
            <strong>
              {next.id} · {next.title}
            </strong>
          </div>
          <ArrowRight />
        </Link>
      )}
      <p className="empty">
        Las prácticas y evaluaciones anteriores ya no viven en la biblioteca:
        las actividades están solo en la ruta. Tus respuestas anteriores
        ({archivedAnswers}) y evaluaciones aprobadas ({archivedExams}) no se
        borraron; siguen en este navegador y en tu copia de avance.
      </p>
      <h2>Lecciones vistas</h2>
      {seen.length ? (
        <div className="chips">
          {seen.map((t) => (
            <Link key={t.id} href={"/leccion/" + t.id}>
              {t.id} · {t.title}
            </Link>
          ))}
        </div>
      ) : (
        <p className="empty">Abre una lección de la biblioteca para empezar a leer.</p>
      )}
    </>
  );
}
