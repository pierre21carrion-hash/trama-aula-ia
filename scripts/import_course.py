"""Rebuild the static curriculum and block-level source map from the supplied ZIP."""

import json
import re
import sys
import unicodedata
from pathlib import Path
from docx import read_docs

ROOT = Path(__file__).resolve().parents[1]
SECTIONS = dict(
    zip(
        [
            "Explicación:",
            "Errores comunes:",
            "Ejemplo trabajado:",
            "Actividad:",
            "Rúbrica:",
            "Solución modelo:",
            "Preguntas de comprobación:",
            "Fuentes:",
        ],
        [
            "explicacion",
            "errores",
            "ejemplo",
            "practica",
            "rubrica",
            "solucion",
            "preguntas",
            "fuentes",
        ],
    )
)
COUNTS = [6, 7, 6, 6, 6, 7, 7, 8, 6, 4]


def dump(file, data):
    (ROOT / file).write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")


def fold(s):
    return "".join(
        c
        for c in unicodedata.normalize("NFD", s.lower())
        if not unicodedata.combining(c)
    )


def convert(path):
    modules, editorial, manifest = [], [], []
    for mid, name, blocks in read_docs(path):
        module = dict(
            id=mid,
            doc=name,
            title=blocks[0]["text"].split(": ", 1)[1],
            intro=[],
            lessons=[],
            glossary=[],
            review="",
        )
        topic, section = None, "intro"
        notes = dict(module=mid, doc=name, notes=[], index=[], changes=[])
        mapping = []
        for b in blocks:
            t, style = b.get("text", ""), b.get("style", "")
            at = b["at"]
            if style == "Title":
                dest = "title"
            elif style == "Heading1":
                section = {
                    "Temas": "index",
                    "Índice": "index",
                    "Glosario del módulo": "glossary",
                    "Resumen para continuidad": "review",
                    "Notas de revisión": "notes",
                }[t]
                topic = None
                dest = section
            elif style == "Heading2":
                tid, title = t.split(" ", 1)
                topic = dict(
                    id=tid,
                    title=title,
                    objective="",
                    terms=[],
                    **{s: [] for s in SECTIONS.values()},
                )
                module["lessons"].append(topic)
                dest = tid + ".title"
            elif topic and t.startswith("Objetivo:"):
                topic["objective"] = t.split(":", 1)[1].strip()
                dest = topic["id"] + ".objective"
            elif topic and t in SECTIONS:
                section = SECTIONS[t]
                dest = topic["id"] + "." + section
            elif topic:
                value = {"rows": b["rows"]} if "rows" in b else {"text": t}
                if b.get("url"):
                    value["url"] = b["url"]
                if style == "ListBullet":
                    value["bullet"] = True
                if topic["id"] == "9.4" and at == 101:
                    notes["changes"].append(
                        {
                            "at": at,
                            "original": t,
                            "reason": "La dirección antigua sin verificar y el estado del catálogo no se presentan como recomendaciones vigentes.",
                        }
                    )
                    value["text"] = (
                        "Consulta el catálogo y las condiciones directamente en las páginas oficiales del proveedor antes de elegir una formación. El documento cita OpenAI Academy y recursos educativos de Anthropic."
                    )
                dest = f"{topic['id']}.{section}[{len(topic[section])}]"
                topic[section].append(value)
            else:
                dest = section
                if section == "intro":
                    module["intro"].append(t)
                elif section == "index":
                    notes["index"] = b["rows"]
                elif section == "glossary":
                    module["glossary"] = [
                        dict(term=term, definition=definition, topics=[])
                        for term, definition in b["rows"][1:]
                    ]
                elif section == "review":
                    module["review"] += (" " if module["review"] else "") + t
                elif section == "notes":
                    notes["notes"].append(t)
                else:
                    raise ValueError((at, t))
            mapping.append([at, dest])
        assert len(module["lessons"]) == COUNTS[mid]
        for ix, t in enumerate(module["lessons"], 1):
            assert (
                t["id"] == f"{mid}.{ix}"
                and all(t[s] for s in SECTIONS.values())
                and t["objective"]
            )
            t["minutes"] = int(
                re.search(r"(\d+) minutos", t["practica"][0]["text"]).group(1)
            )
            corpus = fold(
                json.dumps(
                    [
                        t["title"],
                        t["objective"],
                        t["explicacion"],
                        t["ejemplo"],
                        t["practica"],
                    ],
                    ensure_ascii=False,
                )
            )
            for g in module["glossary"]:
                term = fold(g["term"])
                if re.search(r"(?<!\w)" + re.escape(term) + r"(?:s|es)?(?!\w)", corpus):
                    g["topics"].append(t["id"])
                    t["terms"].append(g["term"])
        for g in module["glossary"]:
            if not g["topics"]:
                linked = {
                    "Caso de prueba": "1.3",
                    "Prompt MCP": "3.6",
                    "Caso positivo": "4.4",
                    "Caso negativo": "4.4",
                    "Caso límite": "6.3",
                    "Recurso de aprendizaje": "9.4",
                    "Brecha de aprendizaje": "9.4",
                }[g["term"]]
                g["topics"] = [linked]
                next(t for t in module["lessons"] if t["id"] == linked)["terms"].append(
                    g["term"]
                )
        modules.append(module)
        editorial.append(notes)
        manifest.append(
            dict(
                module=mid,
                doc=name,
                blocks=mapping,
                tables=[b["at"] for b in blocks if "rows" in b],
            )
        )
    assert len(modules) == 10
    dump("content/course.json", modules)
    dump("docs/procedencia.json", editorial)
    dump("docs/bloques.json", manifest)
    lines = [
        "# Cobertura documental",
        "",
        "Los números indican posiciones de bloques de primer nivel en el cuerpo XML de cada DOCX, empezando por 1. Los enlaces son rutas de la aplicación. En cada fila, las cuatro columnas remiten a la lección indicada y al campo homónimo en `content/course.json`. La consigna original vive en `practica`. Los controles, ejemplos adicionales y campos para resolverla localmente viven en `content/practices.ts`.",
        "",
        "El inventario completo de párrafos, encabezados y tablas con su destino está en [bloques.json](bloques.json). [Procedencia](procedencia.json) conserva índices, notas de revisión y cambios editoriales. Los índices se representan mediante la lista navegable de temas. Los pies de página y la maquetación de Word se omiten.",
        "",
    ]
    for m, src in zip(modules, manifest):
        lines.extend(
            [
                f"## {m['id']} · {m['title']}",
                "",
                m["doc"],
                "",
                "| Lección | Objetivo | Explicación | Ejemplo | Actividad |",
                "|---|---|---|---|---|",
            ]
        )
        for t in m["lessons"]:
            cells = []
            for field in ("objective", "explicacion", "ejemplo", "practica"):
                pos = [
                    i
                    for i, p in src["blocks"]
                    if p.split("[")[0] == t["id"] + "." + field
                ]
                anchor = "objetivo" if field == "objective" else field
                cells.append(f"[{min(pos)}–{max(pos)}](/leccion/{t['id']}#{anchor})")
            lines.append(
                "| " + t["id"] + " " + t["title"] + " | " + " | ".join(cells) + " |"
            )
        lines.extend(
            [
                "",
                f"Glosario → /glosario?modulo={m['id']}. Resumen → /modulo/{m['id']}#repaso. Notas → procedencia.json, módulo {m['id']}. Tablas: {len(src['tables'])}.",
                "",
            ]
        )
    (ROOT / "docs/cobertura.md").write_text("\n".join(lines))


if __name__ == "__main__":
    convert(sys.argv[1])
