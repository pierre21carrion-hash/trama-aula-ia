"use client";
import Link from "next/link";
import { useState } from "react";
import { Search } from "lucide-react";
import { PageTitle } from "./catalog";
type Group = {
  id: number;
  title: string;
  glossary: { term: string; definition: string; topics: string[] }[];
};
const fold = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
export function Glossary({
  groups,
  initial,
}: {
  groups: Group[];
  initial: string;
}) {
  const [q, search] = useState(""),
    [mod, filter] = useState(initial);
  const list = groups
    .filter((g) => mod === "" || String(g.id) === mod)
    .flatMap((g) => g.glossary.map((item) => ({ ...item, mid: g.id })))
    .filter((x) => fold(x.term + " " + x.definition).includes(fold(q)))
    .sort((a, b) => a.term.localeCompare(b.term, "es"));
  return (
    <>
      <PageTitle
        section="Biblioteca del curso"
        title="Glosario"
        desc="Encuentra una definición y vuelve a la lección donde se aplica."
      />
      <div className="filters">
        <label>
          <span>Buscar un término</span>
          <div className="search">
            <Search size={18} />
            <input
              type="search"
              value={q}
              onChange={(ev) => search(ev.target.value)}
              placeholder="Por ejemplo, contexto"
            />
          </div>
        </label>
        <label>
          <span>Filtrar por módulo</span>
          <select value={mod} onChange={(ev) => filter(ev.target.value)}>
            <option value="">Todos los módulos</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.id} · {g.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p role="status" className="muted">
        {list.length} {list.length === 1 ? "entrada" : "entradas"}
      </p>
      {list.length ? (
        <div className="glossaryGrid">
          {list.map((x) => (
            <article key={x.mid + x.term}>
              <span className="eyebrow">Módulo {x.mid}</span>
              <h2>{x.term}</h2>
              <p>{x.definition}</p>
              <div className="chips">
                {x.topics.map((t) => (
                  <Link href={"/leccion/" + t} key={t}>
                    Lección {t} ↗
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty">
          No se encontraron términos. Prueba otra palabra o cambia el módulo.
        </p>
      )}
    </>
  );
}
