"""Read WordprocessingML in document order, without extracting archive paths."""

import io
import re
import unicodedata
import zipfile
from xml.etree import ElementTree as ET

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"


def paragraph(el):
    parts = []
    for node in el.iter():
        if node.tag == W + "t":
            parts.append(node.text or "")
        elif node.tag in (W + "br", W + "cr"):
            parts.append("\n")
        elif node.tag == W + "tab":
            parts.append("\t")
    return "".join(parts).strip()


def read_docs(path):
    docs = []
    with zipfile.ZipFile(path) as archive:
        for info in archive.infolist():
            if not info.filename.startswith("Curso-IA/") or not info.filename.endswith(
                ".docx"
            ):
                continue
            name = info.filename.rsplit("/", 1)[-1]
            if not info.flag_bits & 0x800:
                try:
                    name = name.encode("cp437").decode("utf8")
                except UnicodeError:
                    pass
            name = unicodedata.normalize("NFC", name)
            assert info.file_size < 8_000_000
            with zipfile.ZipFile(io.BytesIO(archive.read(info))) as doc:
                xml = doc.getinfo("word/document.xml")
                assert xml.file_size < 12_000_000
                body = ET.fromstring(doc.read(xml)).find(W + "body")
                rels = {
                    r.get("Id"): r.get("Target")
                    for r in ET.fromstring(doc.read("word/_rels/document.xml.rels"))
                }
                blocks = []
                for i, el in enumerate(body):
                    if el.tag == W + "p" and paragraph(el):
                        style = el.find(W + "pPr/" + W + "pStyle")
                        num = el.find(W + "pPr/" + W + "numPr")
                        blocks.append(
                            dict(
                                at=i + 1,
                                style=style.get(W + "val") if style is not None else "",
                                text=paragraph(el),
                                numbered=num is not None,
                            )
                        )
                        links = [
                            rels[
                                h.get(
                                    "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
                                )
                            ]
                            for h in el.findall(".//" + W + "hyperlink")
                        ]
                        if links:
                            assert len(links) == 1 and links[0].startswith("https://")
                            blocks[-1]["url"] = links[0]
                    elif el.tag == W + "tbl":
                        rows = [
                            [
                                "\n".join(paragraph(p) for p in cell.findall(W + "p"))
                                for cell in row.findall(W + "tc")
                            ]
                            for row in el.findall(W + "tr")
                        ]
                        blocks.append(dict(at=i + 1, rows=rows))
                    elif el.tag not in {W + "p", W + "sectPr"}:
                        raise ValueError(el.tag)
                docs.append((int(re.search(r"\d+", name).group()), name, blocks))
    return sorted(docs)
