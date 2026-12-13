import argparse
import csv
import io
import json
import subprocess
import sys
import zipfile
from pathlib import Path

from core import build, convert, table


def scan(path):
    from PIL import Image

    with Image.open(path) as im:
        if im.format not in ("PNG", "JPEG") or im.width * im.height > 16000000:
            raise ValueError("Use PNG/JPEG up to 16 megapixels")
        img = im.convert("RGB")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    proc = subprocess.run(
        ["tesseract", "stdin", "stdout", "--psm", "12", "tsv"],
        input=buf.getvalue(),
        capture_output=True,
        timeout=30,
        check=True,
    )
    lines = {}
    for r in csv.DictReader(
        io.StringIO(proc.stdout.decode()), delimiter="\t", quoting=csv.QUOTE_NONE
    ):
        if r["level"] != "5" or not r["text"].strip():
            continue
        lines.setdefault((r["block_num"], r["par_num"], r["line_num"]), []).append(r)
    nodes = []
    for words in lines.values():
        t = " ".join(w["text"] for w in words)
        if not any(ch.isalnum() for ch in t):
            continue

        def center(k, dim):
            return (
                min(int(w[k]) for w in words)
                + max(int(w[k]) + int(w[dim]) for w in words)
            ) // 2

        nodes.append(
            dict(
                id=str(len(nodes) + 1),
                label=t,
                x=center("left", "width"),
                y=center("top", "height"),
                uncertain=True,
            )
        )
    if not nodes:
        raise ValueError(
            "No readable labels. Ask a vision-capable agent to transcribe the image."
        )
    from arrows import detect

    return dict(nodes=nodes, edges=detect(img, nodes))


def excel(path):
    import openpyxl

    with zipfile.ZipFile(path) as z:
        if (
            len(z.infolist()) > 1000
            or sum(f.file_size for f in z.infolist()) > 20000000
        ):
            raise ValueError("Workbook too large")
    book = openpyxl.load_workbook(path, read_only=True, keep_links=False)
    try:
        sheet = book.worksheets[0]
        if (
            not sheet.max_column
            or sheet.max_column > 4
            or not sheet.max_row
            or sheet.max_row > 501
        ):
            raise ValueError(
                "Use a simple first sheet with 2–4 columns and up to 500 rows"
            )
        rows = list(sheet.rows)
        if any(c.data_type == "f" for row in rows for c in row):
            raise ValueError("Use values only")
        return table([[c.value for c in row] for row in rows])
    finally:
        book.close()


def run(path, mode):
    if path.is_symlink() or not path.is_file() or path.stat().st_size > 12000000:
        raise ValueError("Choose one local file up to 12 MB")
    ext = path.suffix.lower()
    if ext in [".jpg", ".jpeg", ".png", ".xlsx"]:
        graph = excel(path) if ext == ".xlsx" else scan(path)
        result = build(graph, mode)
        if ext != ".xlsx":
            result["report"]["review"].insert(
                0,
                "OCR draft. Check every label, missing link and suggested arrow direction.",
            )
        result["source_graph"] = graph
        return result
    return convert(
        path.read_text("utf-8-sig"),
        {".json": "json", ".csv": "csv", ".mmd": "mermaid", ".mermaid": "mermaid"}[ext],
        mode,
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("source", type=Path)
    p.add_argument("output", type=Path)
    p.add_argument(
        "--mode",
        choices=["faithful", "standardised", "optimised"],
        default="standardised",
    )
    args = p.parse_args()
    try:
        result = run(args.source, args.mode)
        args.output.mkdir(parents=True, exist_ok=False)
        for k, v in result.items():
            (
                args.output / ("diagram.json" if k == "board" else k + ".json")
            ).write_text(
                json.dumps(v, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
            )
        from preview import render

        (args.output / "preview.svg").write_text(
            render(result["board"]), encoding="utf8"
        )
        print(
            "Created diagram.json and report.json. Review items:",
            len(result["report"]["review"]),
        )
    except Exception as exc:
        sys.exit(f"Conversion stopped: {exc}")
