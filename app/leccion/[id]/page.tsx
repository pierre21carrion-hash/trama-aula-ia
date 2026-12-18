import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Clock3 } from "lucide-react";
import { course, lessons } from "@/lib/course";
import { ReadingMark } from "@/components/reading-mark";
import { Practice } from "@/components/practice";
import { Visual } from "@/components/lesson-visual";
import { Blocks } from "@/components/blocks";
export const generateStaticParams = () => lessons.map((t) => ({ id: t.id }));
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return { title: lessons.find((t) => t.id === id)?.title ?? "Lección" };
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params,
    m = course.find((m) => m.lessons.some((t) => t.id === id)),
    t = m?.lessons.find((t) => t.id === id);
  if (!m || !t) notFound();
  const ix = lessons.findIndex((t) => t.id === id),
    prev = lessons[ix - 1],
    next = lessons[ix + 1];
  return (
    <div className="wrap">
      <Link className="back" href={"/modulo/" + m.id}>
        <ArrowLeft size={15} /> Módulo {m.id} · {m.title}
      </Link>
      <div className="readingGrid">
        <article className="reading">
          <div className="eyebrow">
            <BookOpen size={15} /> Lección {id}
          </div>
          <h1>{t.title}</h1>
          <Visual id={id} />
          <div className="objective" id="objetivo">
            <strong>Objetivo de aprendizaje</strong>
            <p>{t.objective}</p>
          </div>
          <section id="explicacion">
            <h2>Comprende el concepto</h2>
            <Blocks data={t.explicacion} />
          </section>
          <section className="example" id="ejemplo">
            <span className="eyebrow">Del documento</span>
            <h2>Ejemplo trabajado</h2>
            <Blocks data={t.ejemplo} />
          </section>
          <details className="pitfalls">
            <summary>Errores comunes</summary>
            <Blocks data={t.errores} />
          </details>
          <section id="cierre">
            <h2>Comprueba lo aprendido</h2>
            {t.preguntas.map((b, i) => {
              if (!("text" in b)) return <Blocks key={i} data={[b]} />;
              const split = b.text.indexOf("?") + 1;
              return split ? (
                <details key={i}>
                  <summary>
                    {b.text.slice(0, split).replace(/^\d+\. /, "")}
                  </summary>
                  <p>{b.text.slice(split).trim()}</p>
                </details>
              ) : (
                <p key={i}>{b.text}</p>
              );
            })}
            <details>
              <summary>Glosario de la lección</summary>
              <dl>
                {m.glossary
                  .filter((g) => t.terms.includes(g.term))
                  .map((g) => (
                    <div key={g.term}>
                      <dt>{g.term}</dt>
                      <dd>{g.definition}</dd>
                    </div>
                  ))}
              </dl>
            </details>
            <details id="fuentes">
              <summary>Fuentes y procedencia</summary>
              <p>
                {m.doc} · Sección {id}, «{t.title}».
              </p>
              <Blocks data={t.fuentes} />
            </details>
          </section>
          <ReadingMark id={id} />
          <div className="pager">
            {prev && (
              <Link href={"/leccion/" + prev.id}>
                <ArrowLeft size={15} /> Anterior · {prev.id}
              </Link>
            )}
            {next && next.id.startsWith(m.id + ".") ? (
              <Link href={"/leccion/" + next.id}>
                Siguiente · {next.id}
                <ArrowRight size={15} />
              </Link>
            ) : (
              <Link href={"/modulo/" + m.id + "#repaso"}>
                Repasar el módulo <ArrowRight size={15} />
              </Link>
            )}
            {next && !next.id.startsWith(m.id + ".") && (
              <Link href={"/leccion/" + next.id}>
                Siguiente · {next.id}
                <ArrowRight size={15} />
              </Link>
            )}
          </div>
          <Practice lesson={t} key={id} />
        </article>
        <aside className="contents">
          <span className="eyebrow">En esta lección</span>
          {[
            ["objetivo", "Objetivo"],
            ["explicacion", "Explicación"],
            ["ejemplo", "Ejemplo trabajado"],
            ["cierre", "Comprobación"],
            ["practica", "Práctica opcional"],
          ].map(([a, name]) => (
            <a key={a} href={"#" + a}>
              {name}
            </a>
          ))}
          <small>
            <Clock3 size={14} />
            {t.minutes} min de práctica
          </small>
          {m.id > 0 && (
            <Link href={"/modulo/" + (m.id - 1) + "#repaso"}>
              Repasar el módulo anterior ↗
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
