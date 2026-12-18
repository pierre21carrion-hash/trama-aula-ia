"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import type { Summary } from "@/lib/course";
import { Cards } from "./catalog";

const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();

export function Library({
  modules,
  colors,
}: {
  modules: Summary[];
  colors: string[];
}) {
  const [query, setQuery] = useState("");
  const [moduleId, setModuleId] = useState("");
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const matches = (text: string) =>
    words.every((word) => normalize(text).includes(word));
  const topics: Record<number, Summary["lessons"]> = {};
  const results = modules.filter((m) => {
    if (moduleId && String(m.id) !== moduleId) return false;
    if (!words.length) return true;
    topics[m.id] = m.lessons.filter((t) =>
      matches([t.id, t.title, t.description, ...t.keywords].join(" ")),
    );
    return (
      topics[m.id].length > 0 || matches([m.title, m.description].join(" "))
    );
  });
  function clear() {
    setQuery("");
    setModuleId("");
  }
  return (
    <>
      <div className="filters">
        <label>
          <span>Buscar en la biblioteca</span>
          <div className="search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              placeholder="Tema, concepto o palabra clave"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </label>
        <label>
          <span>Filtrar por módulo</span>
          <select
            value={moduleId}
            onChange={(e) => setModuleId(e.target.value)}
          >
            <option value="">Todos los módulos</option>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id} · {m.title}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="button" onClick={clear}>
          Limpiar filtros
        </button>
      </div>
      <p className="muted" role="status">
        {results.length} {results.length === 1 ? "módulo" : "módulos"}
      </p>
      {results.length ? (
        <Cards mods={results} colors={colors} showReading matches={topics} />
      ) : (
        <div className="empty">
          <p>No se encontraron módulos ni lecciones con esa búsqueda.</p>
          <button type="button" className="textLink" onClick={clear}>
            Ver toda la biblioteca
          </button>
        </div>
      )}
    </>
  );
}
