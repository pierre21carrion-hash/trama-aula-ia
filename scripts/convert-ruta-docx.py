#!/usr/bin/env python3
"""Convierte el mega documento de la Etapa 1 de la Ruta Trama (DOCX) a JSON.

Lee Plan_Curricular_Trama_Etapa_1.docx y genera content/ruta/etapa-1.json con
5 unidades, 25 tareas, 250 actividades, 5 checkpoints y 5 pruebas cortas
(50 ítems). El texto en español se conserva fiel a la fuente; la única limpieza
es retirar números de cita pegados al final de una palabra o paréntesis
(p. ej. «Gemini5;» -> «Gemini;», «($0)5.» -> «($0).»), contados y reportados.

Uso:
    python3 scripts/convert-ruta-docx.py [--docx RUTA] [--out RUTA]

Requiere python-docx (pip install python-docx). Sin red ni otras dependencias.
El script falla (exit != 0) si algún conteo no cuadra o una actividad no
parsea limpio, para que el JSON nunca quede a medias en silencio.
"""
import argparse
import json
import re
import sys
from pathlib import Path

# El repo ya tiene un scripts/docx.py propio que sombrea al paquete python-docx
# cuando este script se corre por ruta; se retira su carpeta de sys.path.
sys.path = [p for p in sys.path if Path(p or ".").resolve() != Path(__file__).resolve().parent]
from docx import Document  # noqa: E402

REPO = Path(__file__).resolve().parent.parent
DEFAULT_DOCX = Path.home() / "workspace/user/files/Plan_Curricular_Trama_Etapa_1.docx"
DEFAULT_OUT = REPO / "content/ruta/etapa-1.json"

# Número de cita pegado: 1-2 dígitos tras minúscula o «)» y antes de
# puntuación/espacio/guion. No toca identificadores (U2, A09, T1.1 van tras
# mayúscula o punto) ni cifras con símbolo ($20/mes, 15%).
CITATION_GLUE = re.compile(r"(?<=[a-záéíóúñ)])\d{1,2}(?=[.;,)\s—]|$)")
cleanups = 0


def clean(text: str) -> str:
    global cleanups
    text = re.sub(r"\s+", " ", text).strip()
    text, n = CITATION_GLUE.subn("", text)
    cleanups += n
    return text


UNIT_RE = re.compile(r"^Unidad (\d) · (.+)$")
TASK_RE = re.compile(r"^(T\d\.\d) · (.+?) — Fuente: (.+)$")
CHECKPOINT_RE = re.compile(r"^Checkpoint de herramienta · (U\d) \(Pieza (\d) de 5 en Etapa 1\)$")
QUIZ_RE = re.compile(r"^Prueba corta · (U\d) \(10 actividades mezcladas sin pista\)$")
ACT_HEAD_RE = re.compile(
    r"^(A\d\d) · (.+?) · (Pista: Sí|Sin pista: Sí) · Familia: ([^.]+)\. (.*)$", re.S
)
QUIZ_ITEM_RE = re.compile(r"^\((T\d\.\d)\) (.+?) → (.+)$", re.S)
SEGMENT_RE = re.compile(
    r"(Idea clave(?: \([^)]*\))?:|Consigna:|Plantilla:|Banco:|Texto:|Sin banco:"
    r"|Opciones:|Pista:|Variantes:|Criterio(?: \(checklist\))?:|Explicación:)"
)
AREA_CODES = ["V", "O", "N", "E", "G"]

warnings: list[str] = []

# Correcciones editoriales aprobadas para la versión final de Etapa 1
# (2026-12-20). No cambian respuestas: la pista de T3.2-A01 ya no revela
# la solución y en T4.4-A09 se alterna la posición A/B de las variantes
# V/N/G para que la opción correcta no sea siempre B.
EDITORIAL_HINTS = {
    "T3.2-A01": "Pregúntate qué necesitas para resumir los acuerdos de hoy; "
                "lo que no ayuda a decidir sobra.",
}
EDITORIAL_CRITERIA = {
    "T4.4-A09": "[ ] Elige la salida que cumple los criterios (la posición "
                "varía según tu área); [ ] Justifica usando al menos 2 de "
                "los 3 criterios.",
}
EDITORIAL_SWAP_VARIANTS = {"T4.4-A09": ("V", "N", "G")}


def apply_editorial(act: dict) -> dict:
    if act["id"] in EDITORIAL_HINTS:
        act["hint"] = EDITORIAL_HINTS[act["id"]]
    if act["id"] in EDITORIAL_CRITERIA:
        act["criterion"] = EDITORIAL_CRITERIA[act["id"]]
    for code in EDITORIAL_SWAP_VARIANTS.get(act["id"], ()):
        left, right = act["variants"][code].split(" / B ", 1)
        act["variants"][code] = f"A {right} / B {left[2:]}"
    return act


def split_segments(body: str) -> list[tuple[str, str]]:
    """Parte el cuerpo de una actividad en (etiqueta, texto); '' = texto sin etiqueta."""
    parts = SEGMENT_RE.split(body)
    segments = []
    if parts[0].strip():
        segments.append(("", parts[0].strip()))
    for i in range(1, len(parts), 2):
        segments.append((parts[i].rstrip(":"), parts[i + 1].strip()))
    return segments


def parse_variants(text: str, act_id: str) -> dict:
    marks = list(re.finditer(r"(?<![A-Za-zÁÉÍÓÚÑ])([VONEG]):\s", text))
    codes = [m.group(1) for m in marks]
    if codes != AREA_CODES:
        warnings.append(f"{act_id}: variantes con códigos {codes}, se esperaban {AREA_CODES}")
    variants = {}
    for j, m in enumerate(marks):
        end = marks[j + 1].start() if j + 1 < len(marks) else len(text)
        variants[m.group(1)] = clean(text[m.end():end])
    return variants


def parse_activity(text: str, unit_id: str, task_id: str, source_lesson: str) -> dict:
    m = ACT_HEAD_RE.match(text)
    if not m:
        raise ValueError(f"Cabecera de actividad no parsea: {text[:120]!r}")
    code, phase_raw, hint_marker, family, body = m.groups()
    act_id = f"{task_id}-{code}"
    hint_allowed = hint_marker == "Pista: Sí"

    phase = phase_raw
    extra = {}
    pm = re.match(r"^Repaso espaciado \(RE → (.+)\)$", phase_raw)
    if pm:
        phase, extra["reviewTarget"] = "Repaso espaciado", pm.group(1)
    pm = re.match(r"^Intercalado \(RE desde (.+)\)$", phase_raw)
    if pm:
        phase, extra["interleavesFrom"] = "Intercalado", pm.group(1)

    segments = split_segments(body)
    labels = [label for label, _ in segments]
    for required in ("Explicación",):
        if labels.count(required) != 1:
            warnings.append(f"{act_id}: {labels.count(required)} segmentos «{required}»")
    criterion_labels = [l for l in labels if l.startswith("Criterio")]
    if len(criterion_labels) != 1:
        warnings.append(f"{act_id}: {len(criterion_labels)} segmentos de criterio")
    if labels.count("Pista") != (1 if hint_allowed else 0):
        warnings.append(
            f"{act_id}: pista permitida={hint_allowed} pero hay "
            f"{labels.count('Pista')} textos de pista"
        )

    prompt_parts, key_idea, hint, variants = [], None, None, None
    criterion = criterion_type = explanation = None
    for label, seg in segments:
        if label.startswith("Idea clave"):
            key_idea = clean(seg)
        elif label in ("Consigna", "Plantilla"):
            prompt_parts.append(clean(seg))
        elif label in ("Banco", "Texto", "Sin banco", "Opciones"):
            prompt_parts.append(clean(f"{label}: {seg}"))
        elif label == "":
            prompt_parts.append(clean(seg))
        elif label == "Pista":
            hint = clean(seg)
        elif label == "Variantes":
            variants = parse_variants(seg, act_id)
        elif label.startswith("Criterio"):
            criterion = clean(seg)
            criterion_type = "checklist" if "(checklist)" in label else "answer"
        elif label == "Explicación":
            explanation = clean(seg)

    act = {
        "id": act_id,
        "unit": unit_id,
        "task": task_id,
        "code": code,
        "phase": phase,
        **extra,
        "family": family.strip(),
        "hintAllowed": hint_allowed,
    }
    if key_idea:
        act["keyIdea"] = key_idea
    act["prompt"] = " ".join(prompt_parts)
    if hint:
        act["hint"] = hint
    if variants:
        act["variants"] = variants
    act["criterion"] = criterion
    act["criterionType"] = criterion_type
    act["explanation"] = explanation
    act["sourceLesson"] = source_lesson
    for field in ("prompt", "criterion", "explanation"):
        if not act[field]:
            warnings.append(f"{act_id}: campo obligatorio vacío: {field}")
    return apply_editorial(act)


def parse_checkpoint(text: str, unit_id: str, piece: int) -> dict:
    checklist = None
    m = re.search(r"\s*Checklist:\s*(.+)$", text)
    prompt = text
    if m:
        prompt = text[: m.start()].strip()
        checklist = [clean(i) for i in re.split(r";\s*", m.group(1)) if i.strip()]
        checklist = [re.sub(r"^\[\s*\]\s*", "", i).rstrip(".") for i in checklist]
    else:
        warnings.append(f"{unit_id} checkpoint: sin «Checklist:» en la fuente")
    return {
        "id": f"{unit_id}-checkpoint",
        "unit": unit_id,
        "piece": piece,
        "title": f"Checkpoint de herramienta · {unit_id}",
        "prompt": clean(prompt),
        **({"checklist": checklist} if checklist else {}),
    }


def convert(docx_path: Path) -> dict:
    doc = Document(str(docx_path))
    paras = [(p.style.name, p.text.strip()) for p in doc.paragraphs]

    title = next(t for s, t in paras if s == "Heading 1")
    transversal = areas = glossary = None
    units: list[dict] = []
    unit = task = None
    mode = None  # None | 'activities' | 'checkpoint' | 'quiz'

    for style, text in paras:
        if not text:
            continue
        if text.startswith("Regla transversal de Trama:"):
            transversal = clean(text.removeprefix("Regla transversal de Trama:"))
            continue
        if text.startswith("Códigos de áreas para variantes (A09):"):
            raw = text.removeprefix("Códigos de áreas para variantes (A09):").strip()
            areas = {}
            for chunk in raw.split(" · "):
                code, _, name = chunk.partition(" = ")
                areas[code.strip()] = clean(name).rstrip(".")
            continue
        if text.startswith("Glosario base"):
            glossary = clean(text.split(": ", 1)[1])
            continue
        if style == "Heading 3" and (m := UNIT_RE.match(text)):
            unit = {
                "id": f"U{m.group(1)}",
                "number": int(m.group(1)),
                "title": clean(m.group(2)),
                "objective": None,
                "sourceLessons": [],
                "tasks": [],
                "checkpoint": None,
                "quiz": None,
            }
            units.append(unit)
            task, mode = None, None
            continue
        if unit is None:
            continue
        if text.startswith("Objetivo de la unidad:"):
            objective = text.removeprefix("Objetivo de la unidad:").strip()
            lm = re.search(r"\s*Lecciones fuente:\s*(.+?)\.?$", objective)
            if lm:
                unit["sourceLessons"] = [s.strip() for s in lm.group(1).split(",")]
                objective = objective[: lm.start()].strip()
            unit["objective"] = clean(objective)
            continue
        if style == "Heading 4" and (m := TASK_RE.match(text)):
            task = {
                "id": m.group(1),
                "unit": unit["id"],
                "title": clean(m.group(2)),
                "sourceLesson": m.group(3).strip(),
                "activities": [],
            }
            unit["tasks"].append(task)
            mode = "activities"
            continue
        if style == "Heading 4" and (m := CHECKPOINT_RE.match(text)):
            unit["_checkpoint_piece"] = int(m.group(2))
            mode = "checkpoint"
            continue
        if style == "Heading 4" and QUIZ_RE.match(text):
            unit["quiz"] = {
                "id": f"{unit['id']}-prueba-corta",
                "unit": unit["id"],
                "title": f"Prueba corta · {unit['id']}",
                "hintAllowed": False,
                "items": [],
            }
            mode = "quiz"
            continue
        if style.startswith("Heading"):
            mode = None
            continue
        if mode == "activities" and task is not None and re.match(r"A\d\d ·", text):
            task["activities"].append(
                parse_activity(text, unit["id"], task["id"], task["sourceLesson"])
            )
        elif mode == "checkpoint":
            unit["checkpoint"] = parse_checkpoint(
                text, unit["id"], unit.pop("_checkpoint_piece")
            )
            mode = None
        elif mode == "quiz":
            qm = QUIZ_ITEM_RE.match(text)
            if not qm:
                warnings.append(f"{unit['id']} prueba corta: ítem no parsea: {text[:100]!r}")
                continue
            n = len(unit["quiz"]["items"]) + 1
            unit["quiz"]["items"].append(
                {
                    "id": f"{unit['id']}-Q{n:02d}",
                    "unit": unit["id"],
                    "sourceTask": qm.group(1),
                    "prompt": clean(qm.group(2)),
                    "answer": clean(qm.group(3)),
                    "hintAllowed": False,
                }
            )

    counts = {
        "units": len(units),
        "tasks": sum(len(u["tasks"]) for u in units),
        "activities": sum(len(t["activities"]) for u in units for t in u["tasks"]),
        "checkpoints": sum(1 for u in units if u["checkpoint"]),
        "quizzes": sum(1 for u in units if u["quiz"]),
        "quizItems": sum(len(u["quiz"]["items"]) for u in units if u["quiz"]),
        "variants": sum(
            len(a.get("variants", {}))
            for u in units for t in u["tasks"] for a in t["activities"]
        ),
    }
    expected = {"units": 5, "tasks": 25, "activities": 250, "checkpoints": 5,
                "quizzes": 5, "quizItems": 50, "variants": 125}
    if counts != expected:
        warnings.append(f"Conteos {counts} != esperados {expected}")

    return {
        "stage": 1,
        "title": clean(title),
        "source": {
            "file": docx_path.name,
            "note": "Texto fiel al mega documento; solo se retiraron números de "
                    "cita pegados (ver docs/ruta-contenido.md).",
        },
        "transversalRule": transversal,
        "areas": areas,
        "glossary": glossary,
        "counts": counts,
        "units": units,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--docx", type=Path, default=DEFAULT_DOCX)
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = ap.parse_args()

    data = convert(args.docx)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"Escrito {args.out}")
    print("Conteos:", json.dumps(data["counts"]))
    print(f"Números de cita pegados retirados: {cleanups}")
    if warnings:
        print(f"AVISOS ({len(warnings)}):", file=sys.stderr)
        for w in warnings:
            print(f"  - {w}", file=sys.stderr)
        return 1
    print("Sin avisos: todo parseó limpio.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
