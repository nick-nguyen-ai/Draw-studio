"""SketchPad contribution checks. Python 3.10+, standard library only."""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path("templates")
SLUG = r"[a-z0-9]+(?:-[a-z0-9]+)*"
KINDS = "Rectangle Rounded Ellipse Diamond Triangle Hexagon Arrow Line Pen Text Note Component".split()
BASE = "id kind x y w h t d angle ink fill size width opacity font points"
CATEGORIES = "architecture workflow workshop data other".split()


def require(ok, message):
    if not ok:
        raise ValueError(message)


def fields(obj, required, extra=""):
    require(type(obj) is dict, "expected an object")
    need = set(required.split())
    require(need <= obj.keys(), "missing fields: " + ", ".join(sorted(need - obj.keys())))
    require(obj.keys() <= need | set(extra.split()), "unexpected field, check the format")


def text(value, limit, allow_empty=False):
    require(type(value) is str and len(value.encode("utf-16-le")) <= 2 * limit,
            f"expected text up to {limit} UTF-16 units")
    require(allow_empty or value.strip(), "empty label")
    require(not re.search(r"[\x00-\x08\x0b-\x1f]|<\s*/?[a-zA-Z][^<>]*>|\b(?:https?://|javascript:|data:[a-z]+/)", value, re.I),
            "remove control characters, markup or URLs")


def unique(pairs):
    obj = dict(pairs)
    require(len(obj) == len(pairs), "duplicate JSON key")
    return obj


def read(path, limit=1_000_000):
    require(not path.is_symlink() and path.is_file(), "expected regular JSON file")
    require(path.stat().st_size <= limit, f"file exceeds {limit} bytes")
    return json.loads(path.read_text(encoding="utf-8-sig"), object_pairs_hook=unique)


def number(n):
    return type(n) in (int, float) and abs(n) < 100000


def valid_id(v, component):
    if component:
        return type(v) is int and 0 <= v < 10**9
    return type(v) is str and re.fullmatch("[a-z0-9]{1,24}", v)


from functools import lru_cache

@lru_cache(maxsize=1)
def technologies():
    path = Path(__file__).resolve().parents[1] / "technology/catalog.js"
    if not path.exists():
        path = Path("technology/catalog.js")
    rows = json.loads(path.read_text("utf8").removeprefix("const technologyEntries = ").removesuffix(";\n"))
    return {r["id"]: r for r in rows}

def card(o):
    if "tech" in o or "display" in o:
        require(isinstance(o.get("tech"), str) and o["tech"] in technologies(), "unknown technology")
        require(o.get("display") in ("card","label","icon","hidden","generic"), "unknown logo style")
    require(type(o["k"]) is int and 0 <= o["k"] < 16, "unknown component role")
    text(o["t"], 24)
    text(o["d"], 26, True)


def blank(o):
    k = o.get("kind")
    require(k in KINDS, "unknown shape")
    wire = k in ("Line", "Arrow")
    movable = k in ("Rectangle", "Rounded", "Ellipse", "Diamond", "Triangle", "Hexagon", "Note")
    fields(o, BASE + (" k" if k == "Component" else ""),
           "group lock dash" + (" preset" if k != "Component" else "") + (" labelPos" if movable else "") + (" textAlign" if movable or k == "Text" else "") + (" tech display" if k == "Component" else "") + (" a b elbow curve" if wire else ""))
    if "preset" in o:
        require(type(o["preset"]) is str and len(o["preset"]) <= 64 and re.fullmatch(SLUG, o["preset"]), "invalid preset identifier")
    if "textAlign" in o:
        require(o["textAlign"] in ("left", "center", "right"), "invalid text alignment")
    if "labelPos" in o:
        pos = o["labelPos"]
        require(type(pos) is list and len(pos) == 2 and all(number(v) and abs(v) <= 0.5 for v in pos),
                "invalid shape label position")
    for field in ("w", "h", "angle", "size", "width", "opacity"):
        require(number(o[field]), f"invalid {field}")
    if "curve" in o:
        require(wire and not o.get("elbow") and number(o["curve"]) and abs(o["curve"]) <= 5000, "invalid connector curve")
    require(wire or min(o["w"], o["h"]) > 0, "non-positive size")
    require(0.1 <= o["opacity"] <= 1 and 1 <= o["size"] <= 100, "invalid opacity or size")
    require(o["width"] in (1, 2, 4, 7), "unsupported stroke")
    require(o["font"] in ("Sans", "Serif", "Mono", "Hand"), "unsupported font")
    for field in ("lock", "dash", "elbow"):
        require(type(o.get(field, False)) is bool, f"invalid {field}")
    require(o.get("group") is None or valid_id(o["group"], False), "invalid group")
    for field in ("fill", "ink"):
        v = o[field]
        require(type(v) is str and ((field == "fill" and v == "none") or
                re.fullmatch("#[0-9a-fA-F]{6}", v)), f"invalid {field}")
    if k == "Component":
        card(o)
    else:
        text(o["t"], 600, k not in ("Text", "Note"))
        text(o["d"], 150, True)
    pts = o["points"]
    require(type(pts) is list and (2 <= len(pts) <= 10000 if k == "Pen" else not pts),
            "unexpected or invalid pen points")
    for pt in pts:
        require(type(pt) is list and len(pt) == 2 and all(number(n) and abs(n) <= 1 for n in pt),
                "invalid pen coordinate")


def validate(doc):
    require(type(doc) is dict, "expected a native diagram")
    component = "edges" in doc
    fields(doc, "nodes edges" if component else "name sketch nodes")
    if not component:
        text(doc["name"], 60)
        require(type(doc["sketch"]) is bool, "invalid theme flag")
    nodes, edges = doc["nodes"], doc.get("edges", [])
    require(type(nodes) is list and type(edges) is list and nodes and len(nodes)+len(edges) <= 1000,
            "expected 1–1000 total objects including at least one node")
    ids, targets, links = set(), set(), []
    total = 0
    for i, o in enumerate(nodes + edges):
        try:
            require(type(o) is dict and valid_id(o.get("id"), component), "invalid ID")
            require(o["id"] not in ids, "duplicate ID")
            ids.add(o["id"])
            if i >= len(nodes):
                fields(o, "id a b t", "rel")
                rel = o.get("rel", 0)
                require(type(rel) is int and 0 <= rel < 10, "unknown relationship")
                text(o["t"], 18, True)
                links.append((o["a"], o["b"], i))
                continue
            require(number(o.get("x")) and number(o.get("y")), "invalid position")
            if component:
                fields(o, "id x y k t d", "tech display")
                card(o)
            else:
                blank(o)
                total += len(o["points"])
                if o["kind"] in ("Line", "Arrow"):
                    links.append((o.get("a"), o.get("b"), i))
                    continue
            targets.add(o["id"])
        except ValueError as exc:
            raise ValueError(f"object {i+1}: {exc}") from exc
    require(total <= 50000, "too many pen points")
    for a, b, i in links:
        for v in (a, b):
            if v is None and not component:
                continue
            require(valid_id(v, component) and v in targets, f"object {i+1}: missing endpoint")
        require(a is None or a != b, f"object {i+1}: self-link")
    return "component" if component else "blank"


def validate_entry(slug, meta, doc):
    require(len(slug) <= 64 and re.fullmatch(SLUG, slug), "use a lowercase kebab-case folder ID")
    fields(meta, "version title summary category editor")
    require(type(meta["version"]) is int and meta["version"] == 1, "unsupported metadata version")
    text(meta["title"], 70)
    text(meta["summary"], 240)
    require(meta["category"] in CATEGORIES, "unknown category")
    require(validate(doc) == meta["editor"], "incorrect editor")


def entries():
    yield from sorted(ROOT.iterdir())
    community = Path("shared-draws")
    require(not community.is_symlink(), "symlink at community root")
    if community.exists():
        for section in sorted(community.iterdir()):
            require(not section.is_symlink() and section.is_dir() and section.name in ("teams", "individuals"), "invalid collection")
            for owner in sorted(section.iterdir()):
                require(not owner.is_symlink() and owner.is_dir() and len(owner.name)<=64 and re.fullmatch(SLUG,owner.name), "invalid owner path")
                yield from sorted(owner.iterdir())


def check(base=None):
    if base:
        files = subprocess.check_output(["git", "diff", "--no-renames", "--name-only", "-z", base, "HEAD"]).split(b"\0")
        paths = [p for p in files if p]
        if any(p.lower().startswith((b"templates/",b"shared-draws/")) for p in paths):
            require(all(p.startswith((b"templates/",b"shared-draws/")) for p in paths),
                    "submit template data separately from code or rule changes")
    require(ROOT.is_dir() and not ROOT.is_symlink(), "missing regular templates directory")
    titles = set()
    for index, directory in enumerate(entries(), 1):
        try:
            require(directory.is_dir() and not directory.is_symlink(), "expected a template folder")
            require({p.name for p in directory.iterdir()} == {"meta.json", "diagram.json"},
                    "expected exactly meta.json and diagram.json")
            meta = read(directory / "meta.json", 4096)
            validate_entry(directory.name, meta, read(directory / "diagram.json"))
            title = (directory.parent, " ".join(meta["title"].casefold().split()))
            require(title not in titles, "duplicate template title")
            titles.add(title)
        except ValueError as exc:
            label = directory.name if re.fullmatch(SLUG, directory.name) else f"entry {index}"
            raise ValueError(f"{label}: {exc}") from exc
    require(titles, "empty catalogue")
    print(f"Checked {len(titles)} template(s)")
    return titles


def prepare(args):
    doc = read(args.source)
    meta = dict(version=1, title=args.title, summary=args.summary, category=args.category, editor=validate(doc))
    validate_entry(args.slug, meta, doc)
    titles = check()
    parent = ROOT
    if args.owner:
        require(len(args.owner)<=64 and re.fullmatch(SLUG, args.owner),"invalid owner")
        parent = Path("shared-draws", "teams" if args.team else "individuals", args.owner)
    require(not args.team or args.owner, "team requires owner")
    require((parent," ".join(meta["title"].casefold().split())) not in titles, "duplicate template title")
    target = parent / args.slug
    parent.mkdir(parents=True,exist_ok=True)
    require(not target.exists(), "template ID already exists")
    with TemporaryDirectory(dir=parent) as tmp:
        for name, data in [("meta", meta), ("diagram", doc)]:
            path = Path(tmp, name + ".json")
            path.write_text(json.dumps(data, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
            read(path, 4096 if name == "meta" else 1_000_000)
        Path(tmp).rename(target)
    check()


def test():
    node = dict(id=1, x=0, y=0, k=2, t="Agent", d="Review")
    base = dict(nodes=[node], edges=[])
    shape = dict(id="r", kind="Rectangle", x=0, y=0, w=100, h=100, t="", d="", angle=0,
                 ink="#282934", fill="none", size=18, width=2, opacity=1, font="Sans", points=[])
    board = dict(name="Test", sketch=False, nodes=[shape])
    for label in ["Raw data: CSV","Metadata: owner","Score < Limit","a<b"]:
        text(label,24)
    validate(base)
    validate(board)
    validate(dict(board, nodes=[dict(shape, t="Title", labelPos=[0.25,-0.4])]))
    invalid = [dict(base, nodes=[node, node]), dict(base, edges=[dict(id=2,a=1,b=3,t="")]),
               dict(base, nodes=[]), dict(base, nodes=[dict(node,k=16)]),
               dict(base, nodes=[dict(node,t="x"*25)])]
    for alignment in ("left", "center", "right"):
        validate(dict(board, nodes=[dict(shape, kind="Text", t="Title", textAlign=alignment)]))
    validate(dict(board, nodes=[dict(shape, kind="Arrow", curve=-36)]))
    for bad in [dict(curve=1), dict(kind="Arrow", curve=True), dict(kind="Line", curve=1, elbow=True), dict(kind="Arrow", curve=5001),
                dict(textAlign="justify"), dict(kind="Arrow",textAlign="left"), dict(labelPos=[1,0]), dict(labelPos=[True,0]), dict(labelPos=[]),
                dict(kind="Text", labelPos=[0,0]), dict(ink="red"), dict(kind="Arrow",a="bad"), dict(w=0), dict(t="<svg>"),
                dict(x=float("inf")), dict(html="x"), dict(font="custom"), dict(points=[[0,1]])]:
        invalid.append(dict(board, nodes=[dict(shape, **bad)]))
    for i, doc in enumerate(invalid):
        try:
            validate(doc)
        except ValueError:
            continue
        raise ValueError(f"negative test {i} failed")
    print(f"Passed 7 valid and {len(invalid)} invalid document tests")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("test")
    commands.add_parser("check").add_argument("--base")
    cmd = commands.add_parser("prepare")
    cmd.add_argument("source", type=Path)
    cmd.add_argument("slug")
    cmd.add_argument("--owner")
    cmd.add_argument("--team",action="store_true")
    cmd.add_argument("--title", required=True)
    cmd.add_argument("--summary", required=True)
    cmd.add_argument("--category", choices=CATEGORIES, required=True)
    args = parser.parse_args()
    try:
        if args.command == "prepare":
            prepare(args)
        elif args.command == "check":
            check(args.base)
        else:
            test()
    except (ValueError, OSError, RecursionError) as exc:
        sys.exit(f"Diagram validation failed: {exc}")
