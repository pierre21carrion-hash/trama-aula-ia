"""Compare each extracted teaching block against its OOXML paragraph or table."""

import json
import sys
import io
import re
import zipfile
from xml.etree import ElementTree as ET
from pathlib import Path
from docx import read_docs

root = Path(__file__).resolve().parents[1]
load = lambda f: json.loads((root / f).read_text())
course, maps, notes = map(
    load, ["content/course.json", "docs/bloques.json", "docs/procedencia.json"]
)
total = tables = links = 0
for (mid, name, blocks), module, manifest, editorial in zip(
    read_docs(sys.argv[1]), course, maps, notes, strict=True
):
    expected = {b["at"]: b for b in blocks}
    assert [i for i, _ in manifest["blocks"]] == list(expected)
    lesson = {t["id"]: t for t in module["lessons"]}
    changed = {b["at"]: b["original"] for b in editorial["changes"]}
    for at, dest in manifest["blocks"]:
        b = expected[at]
        if "[" in dest:
            field, ix = dest[:-1].rsplit("[", 1)
            tid, section = field.rsplit(".", 1)
            out = lesson[tid][section][int(ix)]
            if "rows" in b:
                assert out["rows"] == b["rows"]
            else:
                assert changed.get(at, out["text"]) == b["text"]
            assert b.get("url") == out.get("url")
        elif "rows" in b:
            if dest == "index":
                assert editorial["index"] == b["rows"]
            elif dest == "glossary":
                assert [[g["term"], g["definition"]] for g in module["glossary"]] == b[
                    "rows"
                ][1:]
            else:
                raise AssertionError(dest)
        elif dest.endswith(".objective"):
            assert (
                lesson[dest.rsplit(".", 1)[0]]["objective"]
                == b["text"].split(":", 1)[1].strip()
            )
        elif dest in ("intro", "notes", "review") and b["style"] != "Heading1":
            assert b["text"] in (
                editorial["notes"] if dest == "notes" else module[dest]
            )
        tables += int("rows" in b)
        links += int("url" in b)
    total += len(expected)
# Independent XML inventory catches text or nested tables skipped by the reader.
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
compact = lambda v: "".join(v.split())
docs = read_docs(sys.argv[1])
with zipfile.ZipFile(sys.argv[1]) as archive:
    for name in archive.namelist():
        if not name.startswith("Curso-IA/") or not name.endswith(".docx"):
            continue
        mid = int(re.search(r"\d+", name).group())
        with zipfile.ZipFile(io.BytesIO(archive.read(name))) as doc:
            body = ET.fromstring(doc.read("word/document.xml")).find(W + "body")
            text = "".join(n.text or "" for n in body.iter(W + "t"))
            extracted = "".join(
                b["text"]
                if "text" in b
                else "".join(cell for row in b["rows"] for cell in row)
                for b in docs[mid][2]
            )
            assert compact(text) == compact(extracted), name
            assert len(list(body.iter(W + "tbl"))) == len(maps[mid]["tables"]), name
assert sum(len(m["lessons"]) for m in course) == 63 and tables == 86
print(
    f"10 módulos, 63 temas, {total} bloques, {tables} tablas y {links} hipervínculos verificados."
)
