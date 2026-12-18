"use client";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChartNoAxesColumnIncreasing,
  Clock3,
  Layers,
  Shapes,
  Route,
  NotebookPen,
  Check,
  ChevronRight,
} from "lucide-react";
import { isDone, useCourse } from "./store";
import type { Summary } from "@/lib/course";
const pad = (n: number) => String(n).padStart(2, "0");
export function HomeHero({ mods }: { mods: Summary[] }) {
  const { entries, exams } = useCourse(),
    topics = mods.flatMap((m) => m.lessons),
    next =
      topics.find((t) => entries[t.id]?.seen && !isDone(t.id, entries)) ??
      topics.find((t) => !isDone(t.id, entries));
  const pending = mods.find((m) => exams[m.id] !== "aprobado");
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
          Aprende cómo funciona la IA, practica con casos concretos y construye
          tu propio proyecto. Sin experiencia previa.
        </p>
        <div className="actions">
          <Link
            className="button primary"
            href={
              next
                ? "/leccion/" + next.id
                : pending
                  ? "/modulo/" + pending.id + "#evaluacion"
                  : "/progreso"
            }
          >
            {begun
              ? next
                ? "Continuar curso"
                : pending
                  ? "Ir a la evaluación"
                  : "Ver mi progreso"
              : "Empezar el curso"}
            <ArrowRight size={18} />
          </Link>
          <Link className="textLink" href="/mapa">
            Mapa completo del curso <ArrowUpRight size={16} />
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
        [NotebookPen, "63 prácticas en el curso", "Una por cada lección"],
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
                    <Clock3 size={14} />
                    {m.lessons.reduce((sum, t) => sum + t.minutes, 0)} min de
                    práctica por módulo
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
              · {t.minutes} min de práctica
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
    done = topics.filter((t) => isDone(t.id, entries)),
    drafts = topics.filter(
      (t) =>
        entries[t.id]?.fields.some((v) => v.trim()) ||
        entries[t.id]?.picks.length ||
        entries[t.id]?.order.length ||
        entries[t.id]?.checks.some(Boolean) ||
        (t.id === "9.1" &&
          Object.keys(entries).some((k) => k.startsWith("fase-"))) ||
        isDone(t.id, entries),
    ),
    next =
      topics.find((t) => entries[t.id]?.seen && !isDone(t.id, entries)) ??
      topics.find((t) => !isDone(t.id, entries));
  return (
    <>
      <PageTitle
        section="Tu cuaderno"
        title="Mi progreso"
        desc="Consulta tus lecturas, retoma tus prácticas y revisa las respuestas que guardaste en este navegador."
      />
      <div className="stats">
        {[
          [seen.length, "Lecciones vistas"],
          [done.length, "Prácticas revisadas"],
          [drafts.length, "Actividades con respuestas"],
        ].map(([v, k]) => (
          <div key={k}>
            <b>{v}</b>
            <span>{k}</span>
          </div>
        ))}
      </div>
      {next && (
        <Link className="nextBox" href={"/leccion/" + next.id}>
          <Route />
          <div>
            <small>Siguiente paso</small>
            <strong>
              {next.id} · {next.title}
            </strong>
          </div>
          <ArrowRight />
        </Link>
      )}
      {!next && mods.some((m) => exams[m.id] !== "aprobado") && (
        <Link
          className="nextBox"
          href={
            "/modulo/" +
            mods.find((m) => exams[m.id] !== "aprobado")!.id +
            "#evaluacion"
          }
        >
          Ir a la evaluación pendiente <ArrowRight />
        </Link>
      )}
      <h2>Mis respuestas</h2>
      {drafts.length ? (
        <div className="lessonList">
          {drafts.map((t) => (
            <Link
              key={t.id}
              href={
                t.id === "9.1" ? "/proyecto" : "/leccion/" + t.id + "#practica"
              }
            >
              <span className="id">{t.id}</span>
              <div>
                <strong>{t.title}</strong>
                <small>
                  {entries[t.id]?.fields.find((x) => x.trim())?.slice(0, 100) ??
                    "Abrir actividad"}
                </small>
              </div>
              {isDone(t.id, entries) ? <Check /> : <ChevronRight />}
            </Link>
          ))}
        </div>
      ) : (
        <p className="empty">
          Tus respuestas aparecerán aquí cuando trabajes en una práctica.
        </p>
      )}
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
        <p className="empty">
          Abre la primera lección para empezar tu recorrido.
        </p>
      )}
      <Link className="nextBox" href="/proyecto">
        <Shapes />
        <div>
          <small>Taller de seis fases</small>
          <strong>Mi proyecto final</strong>
        </div>
        <ArrowUpRight />
      </Link>
    </>
  );
}
