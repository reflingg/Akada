"""Build a PDF for every topic in data/notes/*.js.

Usage (from the project folder):
    python pdf/build.py              # all courses
    python pdf/build.py sta111       # one course

Needs Typst on the PATH (https://github.com/typst/typst/releases). PDFs are written to
pdfs/<course id>/<topic slug>.pdf, the same slug the app uses in its #/notes/... links.

The notes use the app's small Markdown dialect (see md() in js/app.js): ## and ### headings,
paragraphs, **bold**, *italic*, "-" and "1." lists, | tables |, $$ display maths $$,
\\( inline maths \\) and boxes written as "> [!TYPE] Title". This file turns it into Typst.
"""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PDF_DIR = ROOT / "pdf"
OUT_DIR = ROOT / "pdfs"
BUILD_DIR = PDF_DIR / "build"
SCHOOL = "For AFIT students · Faculty of Computing"
BOXES = {"DEF", "KEY", "EXAMPLE", "TIP", "MISTAKE", "EXAM", "ANSWERS"}


def slug(s):
    return re.sub(r"^-|-$", "", re.sub(r"[^a-z0-9]+", "-", s.lower()))


# ---------- reading the JS data files ----------

def courses():
    """{ id: (code, title) } from data/courses.js."""
    src = (ROOT / "data" / "courses.js").read_text(encoding="utf-8")
    found = re.findall(r'id:\s*"([^"]+)",\s*code:\s*"([^"]+)",\s*title:\s*"([^"]+)"', src)
    return {cid: (code, title) for cid, code, title in found}


def notes(path):
    """(course id, [(topic, body), ...]) from one data/notes/<id>.js file."""
    src = path.read_text(encoding="utf-8")
    cid = re.search(r"window\.NOTES\.(\w+)\s*=", src).group(1)
    topics = re.findall(r'topic:\s*"((?:[^"\\]|\\.)*)",\s*body:\s*String\.raw`(.*?)`', src, re.S)
    return cid, [(t.replace('\\"', '"'), body) for t, body in topics]


# ---------- Markdown -> Typst ----------

def esc(text):
    """Escape characters that mean something in Typst markup."""
    text = re.sub(r'([\\*_`$#@<>\[\]~/])', r"\\\1", text)
    # Characters that start a heading, list or term at the beginning of a line.
    return re.sub(r"^(\s*)([=+\-]|\d+\.)", r"\1\\\2", text)


def raw(src):
    """LaTeX for mitex: a raw `...` string, or a quoted string if the maths has a backtick."""
    src = src.strip()
    return f"`{src}`" if "`" not in src else typst_str(src)


def emphasis(text):
    """**bold** and *italic* (outside maths) to Typst."""
    out, pos = [], 0
    for m in re.finditer(r"\*\*(.+?)\*\*|\*(.+?)\*", text):
        out.append(esc(text[pos:m.start()]))
        if m.group(1) is not None:
            out.append(f"#strong[{esc(m.group(1))}]")
        else:
            out.append(f"#emph[{esc(m.group(2))}]")
        pos = m.end()
    out.append(esc(text[pos:]))
    return "".join(out)


def inline(text):
    parts = re.split(r"(\$\$[\s\S]*?\$\$|\\\([\s\S]*?\\\))", text)
    # Odd parts are maths ($$..$$ or \(..\)); both delimiters are 2 characters long.
    return "".join(emphasis(p) if i % 2 == 0 else f"#mi({raw(p[2:-2])})" for i, p in enumerate(parts))


def cells(row):
    return [c.strip() for c in re.sub(r"^\||\|$", "", row.strip()).split("|")]


def list_item(t):
    return re.match(r"^([-*]|\d+\.)\s+(.*)$", t)


def md(src):
    lines = src.replace("\r", "").split("\n")
    out, para = [], []

    def flush():
        if para:
            out.append(inline(" ".join(para)))
            out.append("")
            para.clear()

    i = 0
    while i < len(lines):
        t = lines[i].strip()
        if not t:
            flush()
            i += 1
            continue

        if t.startswith("$$"):
            flush()
            buf = [t]
            closed = len(t) > 2 and t.endswith("$$")
            while not closed and i + 1 < len(lines):
                i += 1
                n = lines[i].strip()
                buf.append(n)
                closed = n.endswith("$$")
            body = "\n".join(buf)[2:-2]
            out.append(f"#display-math({raw(body)})")
            out.append("")
            i += 1
            continue

        h = re.match(r"^(#{2,3})\s+(.*)$", t)
        if h:
            flush()
            out.append("=" * len(h.group(1)) + " " + inline(h.group(2)))
            out.append("")
            i += 1
            continue

        if t.startswith(">"):
            flush()
            buf = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                buf.append(re.sub(r"^>\s?", "", lines[i].strip()))
                i += 1
            m = re.match(r"^\[!(\w+)\]\s*(.*)$", buf[0])
            kind = m.group(1) if m and m.group(1) in BOXES else "TIP"
            title = m.group(2) if m else ""
            if kind == "ANSWERS" and title.lower() == "show answers":
                title = ""
            body = md("\n".join(buf[1:] if m else buf))
            title_arg = f", title: [{inline(title)}]" if title else ""
            out.append(f'#callout("{kind}"{title_arg})[\n{body}\n]')
            out.append("")
            continue

        if t.startswith("|"):
            flush()
            rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append(lines[i])
                i += 1
            head = cells(rows[0])
            body = [r for r in rows[1:] if not re.match(r"^\|?\s*:?-{2,}", r.strip())]
            cols = len(head)
            cell = lambda c: f"[{inline(c)}]"
            out.append(f"#table(columns: {cols}, table.header({', '.join(cell(c) for c in head)}),")
            for r in body:
                cs = (cells(r) + [""] * cols)[:cols]
                out.append("  " + ", ".join(cell(c) for c in cs) + ",")
            out.append(")")
            out.append("")
            continue

        first = list_item(t)
        if first:
            flush()
            ordered = first.group(1)[0].isdigit()
            items = []
            while i < len(lines):
                line = lines[i]
                m = list_item(line.strip())
                if m and m.group(1)[0].isdigit() == ordered:
                    items.append(m.group(2))
                elif line.strip() and re.match(r"^\s", line) and items:
                    items[-1] += " " + line.strip()
                else:
                    break
                i += 1
            mark = "+" if ordered else "-"
            for x in items:
                out.append(f"{mark} {inline(x)}")
            out.append("")
            continue

        para.append(t)
        i += 1
    flush()
    return "\n".join(out)


def typst_str(s):
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


# ---------- build ----------

def build(only=None):
    info = courses()
    BUILD_DIR.mkdir(exist_ok=True)
    made = 0
    for path in sorted((ROOT / "data" / "notes").glob("*.js")):
        cid, topics = notes(path)
        if only and cid not in only:
            continue
        code, title = info.get(cid, (cid.upper(), ""))
        for topic, body in topics:
            name = slug(topic)
            src = BUILD_DIR / f"{cid}-{name}.typ"
            src.write_text(
                '#import "../template.typ": *\n'
                f"#show: note.with(course: {typst_str(code)}, course-title: {typst_str(title)}, "
                f"topic: {typst_str(topic)}, school: {typst_str(SCHOOL)})\n\n"
                + md(body),
                encoding="utf-8",
            )
            out = OUT_DIR / cid / f"{name}.pdf"
            out.parent.mkdir(parents=True, exist_ok=True)
            subprocess.run(
                ["typst", "compile", "--root", str(ROOT), "--font-path", str(PDF_DIR / "fonts"),
                 "--ignore-system-fonts", str(src), str(out)],
                check=True,
            )
            print(f"made {out.relative_to(ROOT)}")
            made += 1
    print(f"{made} PDF(s) done")


if __name__ == "__main__":
    build(set(sys.argv[1:]) or None)
