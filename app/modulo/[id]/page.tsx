import { Exam } from "@/components/exam";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Clock3 } from "lucide-react";
import { index, course, colors, duration } from "@/lib/course";
import { ModuleList } from "@/components/catalog";
export const generateStaticParams = () =>
  course.map((m) => ({ id: String(m.id) }));
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params,
    m = course.find((x) => String(x.id) === id);
  if (!m) notFound();
  return (
    <div className="wrap">
      <Link className="back" href="/biblioteca">
        <ArrowLeft size={15} /> Volver a Biblioteca
      </Link>
      <section className="moduleHead" style={{ backgroundColor: colors[m.id] }}>
        <div>
          <span className="eyebrow">
            Módulo {String(m.id).padStart(2, "0")}
          </span>
          <h1>{m.title}</h1>
          <p>{m.intro[0]}</p>
          <div className="inlineMeta">
            <BookOpen size={16} />
            {m.lessons.length} lecciones <Clock3 size={16} />
            {duration(m.lessons.reduce((a, t) => a + t.minutes, 0))} de práctica
          </div>
        </div>
        <img src={"/forma-" + m.id + ".webp"} alt="" width="620" height="620" />
      </section>
      <div className="moduleBody">
        <section>
          <h2>Lecciones del módulo</h2>
          <p>Orden sugerido. Elige el tema que quieras consultar.</p>
          <ModuleList mod={index[m.id]} />
        </section>
        <aside className="note">
          <span className="eyebrow">Al terminar</span>
          <h3>Qué aprenderás</h3>
          <ul>
            {m.intro.slice(1).map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <details>
            <summary>Fuentes del módulo</summary>
            <p>{m.doc}</p>
            <ul>
              {m.lessons.map((t) => (
                <li key={t.id}>
                  <Link href={"/leccion/" + t.id + "#fuentes"}>
                    {t.id} · {t.title}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        </aside>
      </div>
      <section id="repaso" className="review">
        <span className="eyebrow">Repaso del módulo</span>
        <h2>Lo que te llevas</h2>
        <p>{m.review}</p>
        <div className="actions">
          <Link href={"/glosario?modulo=" + id} className="textLink">
            Repasar términos <ArrowRight size={16} />
          </Link>
          <Link
            href={m.id < 9 ? "/modulo/" + (m.id + 1) : "/proyecto"}
            className="textLink"
          >
            {m.id < 9 ? "Siguiente módulo" : "Abrir proyecto final"}{" "}
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
      <Exam module={m.id} />
    </div>
  );
}
