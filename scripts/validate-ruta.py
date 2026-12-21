#!/usr/bin/env python3
"""Valida content/ruta/etapa-1.json: conteos, IDs únicos y campos obligatorios.

Uso: python3 scripts/validate-ruta.py [ruta-al-json]
Sale con código != 0 y lista cada problema si algo no cuadra. Solo stdlib.
"""
import json
import re
import sys
from pathlib import Path

DEFAULT = Path(__file__).resolve().parent.parent / "content/ruta/etapa-1.json"
ACT_ID_RE = re.compile(r"^T([1-5])\.([1-5])-(A(0[1-9]|10))$")
PHASES = {"Intro guiada", "Práctica dirigida", "Recuperación",
          "Intercalado", "Aplicación", "Repaso espaciado"}
AREAS = {"V", "O", "N", "E", "G"}

errors: list[str] = []


def check(cond: bool, msg: str) -> None:
    if not cond:
        errors.append(msg)


def main() -> int:
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT
    data = json.loads(path.read_text(encoding="utf-8"))
    units = data.get("units", [])

    check(len(units) == 5, f"unidades: {len(units)} != 5")
    check([u["id"] for u in units] == [f"U{i}" for i in range(1, 6)],
          "IDs de unidad no son U1..U5 en orden")

    course = json.loads((DEFAULT.parents[1] / "course.json").read_text(encoding="utf-8"))
    lessons = [lesson["id"] for module in course for lesson in module["lessons"]]
    check(len(lessons) == len(set(lessons)) == 63, "Biblioteca: se esperan 63 lecciones únicas")
    task_ids = {task["id"] for unit in units for task in unit["tasks"]}

    all_ids: list[str] = []
    n_tasks = n_acts = n_quiz_items = 0
    for unit in units:
        check(bool(unit.get("title")) and bool(unit.get("objective")),
              f"{unit['id']}: falta título u objetivo")
        check(len(unit["tasks"]) == 5, f"{unit['id']}: {len(unit['tasks'])} tareas != 5")

        cp = unit.get("checkpoint")
        check(cp is not None, f"{unit['id']}: falta checkpoint")
        if cp:
            check(cp["unit"] == unit["id"] and bool(cp.get("prompt")),
                  f"{unit['id']}: checkpoint sin unidad/prompt")
            check(bool(cp.get("checklist")), f"{unit['id']}: checkpoint sin checklist")
            all_ids.append(cp["id"])

        quiz = unit.get("quiz")
        check(quiz is not None, f"{unit['id']}: falta prueba corta")
        if quiz:
            check(len(quiz["items"]) == 10,
                  f"{unit['id']}: prueba corta con {len(quiz['items'])} ítems != 10")
            for item in quiz["items"]:
                n_quiz_items += 1
                all_ids.append(item["id"])
                check(item.get("sourceTask") in task_ids, f"{item['id']}: tarea fuente desconocida")
                check(bool(item.get("prompt")) and bool(item.get("answer")),
                      f"{item['id']}: ítem sin prompt/respuesta")
                check(item.get("hintAllowed") is False,
                      f"{item['id']}: la prueba corta es sin pista")

        for task in unit["tasks"]:
            n_tasks += 1
            all_ids.append(task["id"])
            check(task["unit"] == unit["id"], f"{task['id']}: unidad no coincide")
            check(bool(task.get("sourceLesson")), f"{task['id']}: falta sourceLesson")
            for source in task["sourceLesson"].split(","):
                check(source.strip() in lessons, f"{task['id']}: lección inexistente {source}")
            acts = task["activities"]
            check(len(acts) == 10, f"{task['id']}: {len(acts)} actividades != 10")
            check([a["code"] for a in acts] == [f"A{i:02d}" for i in range(1, 11)],
                  f"{task['id']}: códigos no son A01..A10 en orden")
            for a in acts:
                n_acts += 1
                all_ids.append(a["id"])
                check(a["task"] == task["id"] and a["unit"] == unit["id"],
                      f"{a['id']}: está en otra tarea o unidad")
                check(a["sourceLesson"] == task["sourceLesson"], f"{a['id']}: lección inconsistente")
                for source in re.findall(r"T\d+\.\d+", a.get("interleavesFrom", "") + " " + a.get("reviewTarget", "")):
                    check(source in task_ids, f"{a['id']}: referencia inexistente {source}")
                m = ACT_ID_RE.match(a["id"])
                check(bool(m), f"{a['id']}: ID con formato inesperado")
                if m:
                    check(a["task"] == f"T{m.group(1)}.{m.group(2)}"
                          and a["code"] == m.group(3)
                          and a["unit"] == f"U{m.group(1)}",
                          f"{a['id']}: id/unit/task/code no coinciden")
                for field in ("phase", "family", "prompt", "criterion",
                              "criterionType", "explanation", "sourceLesson"):
                    check(bool(a.get(field)), f"{a['id']}: falta {field}")
                check(a["phase"] in PHASES, f"{a['id']}: fase desconocida {a['phase']!r}")
                check(isinstance(a.get("hintAllowed"), bool),
                      f"{a['id']}: hintAllowed no es boolean")
                check(a["hintAllowed"] == bool(a.get("hint")),
                      f"{a['id']}: hintAllowed={a['hintAllowed']} pero hint="
                      f"{'presente' if a.get('hint') else 'ausente'}")
                check(a["criterionType"] in ("answer", "checklist"),
                      f"{a['id']}: criterionType inválido")
                if a["code"] == "A09":
                    check(set(a.get("variants", {})) == AREAS,
                          f"{a['id']}: variantes por área incompletas")
                    check(all(a["variants"].values()),
                          f"{a['id']}: variante vacía")
                if a["code"] == "A10":
                    check(bool(a.get("reviewTarget")),
                          f"{a['id']}: A10 sin reviewTarget (RE)")

    check(n_tasks == 25, f"tareas: {n_tasks} != 25")
    check(n_acts == 250, f"actividades: {n_acts} != 250")
    check(n_quiz_items == 50, f"ítems de prueba corta: {n_quiz_items} != 50")
    by_id = {a["id"]: a for u in units for t in u["tasks"] for a in t["activities"]}
    check("Solo queda" not in by_id["T3.2-A01"].get("hint", ""),
          "T3.2-A01: la pista vuelve a revelar la respuesta")
    check("Elige B en todos" not in by_id["T4.4-A09"]["criterion"],
          "T4.4-A09: la respuesta correcta vuelve a ser siempre B")
    dupes = sorted({i for i in all_ids if all_ids.count(i) > 1})
    check(not dupes, f"IDs duplicados: {dupes}")
    check(data.get("counts") == {"units": 5, "tasks": 25, "activities": 250,
                                  "checkpoints": 5, "quizzes": 5,
                                  "quizItems": 50, "variants": 125},
          f"counts del JSON no cuadran: {data.get('counts')}")

    if errors:
        print(f"INVÁLIDO: {len(errors)} problema(s) en {path}")
        for e in errors:
            print(f"  - {e}")
        return 1
    print(f"OK {path}: 5 unidades, 25 tareas, 250 actividades, "
          f"5 checkpoints, 5 pruebas cortas / 50 ítems, IDs únicos.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
