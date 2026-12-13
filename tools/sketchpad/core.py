"""Local, deterministic conversion. No network, file writes or model calls."""

import csv
import hashlib
import io
import json
import math
import re
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent))
import diagrams

CAT = json.loads((HERE / "catalog.json").read_text("utf8"))
roles = CAT["families"]
relations = CAT["relations"]
# Positive and negative context supplements preset labels. Index by stable role.
contexts = [
    ("Interface for people", "screen ui user browser client frontend", "database"),
    ("Sequence of work", "process task step routing handoff approval", "storage"),
    (
        "Autonomous reasoning or action",
        "agentic assistant planner orchestrator",
        "model weights",
    ),
    (
        "Reusable information or instructions",
        "knowledge wiki reference retrieval rag",
        "transaction processing",
    ),
    ("Callable capability", "backend endpoint api integration processor", "people"),
    ("Persisted records or state", "storage database persistence repository", "person"),
    (
        "Person or organisation",
        "user human reviewer employee owner staff",
        "automation",
    ),
    ("Diagram commentary", "remark assumption idea open question", "execution"),
    ("Enforces a constraint", "guardrail check control policy compliance", "dashboard"),
    ("Runtime infrastructure", "hosting compute cloud infrastructure", "person"),
    ("Build and release process", "cicd release source code deployment", "customer"),
    (
        "Operational measurements",
        "observability monitoring logging tracing",
        "authorisation",
    ),
    (
        "Asynchronous communication",
        "message queue asynchronous publish subscribe",
        "synchronous",
    ),
    (
        "Conditional branch or selection",
        "decision branch rule condition gateway",
        "storage",
    ),
    ("Inference engine", "inference neural machine learning model", "orchestration"),
    (
        "Authentication or credentials",
        "identity authentication login credential security",
        "analytics",
    ),
]
aliases = {
    "Data": ["database", "data store"],
    "Knowledge": ["knowledge base", "knowledge repository", "reference library"],
    "Curated wiki": ["enterprise wiki", "confluence"],
    "Document store": [
        "enterprise document repository",
        "document database",
        "document repository",
    ],
    "SQL database": [
        "relational database",
        "postgres",
        "postgresql",
        "transactional database",
    ],
    "Vector index": ["vector database", "vector store", "embedding index"],
    "AI agent": ["intelligent agent", "agentic assistant", "autonomous agent"],
    "Language model": ["llm", "large language model", "foundation model"],
    "Identity provider": ["idp", "login provider"],
    "SSO": ["single sign on"],
    "Manual review": ["human review", "human in the loop", "manual assessment"],
    "API gateway": ["api proxy", "gateway api"],
    "Queue": ["message queue"],
    "Object storage": ["blob storage", "object store"],
    "Case intake": ["intake", "receive request"],
    "Portal": ["customer portal", "web portal"],
    "Operator": ["human operator"],
    "Team": ["operations team"],
    "Rules engine": ["business rules", "decision engine"],
    "Logs": ["logging"],
    "Source repository": ["git repo"],
    "Build pipeline": ["continuous integration"],
    "Dashboard": ["reporting dashboard"],
    "Web application": ["web app"],
}


def norm(t):
    return " ".join(re.findall(r"[^\W_]+", t.casefold()))


def presets():
    out = {}
    for row in CAT["catalog"]:
        k, t, g = row["k"], row["t"], row["group"]
        uid = hashlib.sha256(f"{k}/{g}/{t}".encode()).hexdigest()[:12]
        desc, positive, negative = contexts[k]
        if uid in out:
            raise ValueError("Duplicate preset")
        out[uid] = dict(
            id=uid,
            title=t,
            role=roles[k],
            k=k,
            group=g,
            aliases=aliases.get(t, []),
            description=desc + " · " + g + " · " + t,
            keywords=positive.split(),
            avoid=negative,
        )
    return out


INDEX = presets()
TECH = {}
for row in diagrams.technologies().values():
    uid, t, k = row["id"], row["t"], row["k"]
    aws = row["type"] != "Brand"
    TECH[uid] = dict(
        id=uid,
        title=t,
        k=k,
        role=roles[k],
        group=row["group"],
        description=("AWS " if aws else "") + row["type"] + " · " + row["full"],
        aliases=[row["full"]]
        + (["AWS " + t, "Amazon " + t] if aws else [])
        + ([row["parent"] + " " + t] if "parent" in row else []),
        keywords=row["aliases"].split(),
        type=row["type"],
    )


def search(query, context="", limit=5):
    q = norm(query)
    terms = set(q.split())
    ctx = set(norm(context).split())
    if not q or len(query) + len(context) > 1000 or not 1 <= limit <= 20:
        raise ValueError("Supply a short query and limit 1–20")
    results = []
    for item in INDEX.values():
        name = norm(item["title"])
        alt = [norm(a) for a in item["aliases"]]
        match = max(
            (
                2 * len(terms & set(v.split())) / (len(terms) + len(set(v.split())))
                for v in [name] + alt
            ),
            default=0,
        )
        tags = set(item["keywords"] + norm(item["group"] + " " + item["role"]).split())
        s, why = (
            (100, "title")
            if q == name
            else (95, "alias")
            if q in alt
            else (
                round(75 * match + min(15, 5 * len(terms & tags))),
                "tokens" if match else "context",
            )
        )
        if not s:
            continue
        s += min(4, len(ctx & tags))
        if set(item["avoid"].split()) <= ctx:
            s -= 20
        if s > 0:
            results.append(dict(item, score=min(100, s), reason=why))
    for item in TECH.values():
        names = [norm(v) for v in [item["title"], *item["aliases"]]]
        direct = q in names or (
            item["type"] != "Brand" and re.sub(r"^(aws|amazon) ", "", q) in names
        )
        alias = (
            q in item["keywords"]
            and q
            in ("postgres", "pgsql", "chatgpt", "ddb", "apigw", "k8s", "nlb", "alb")
            and item["title"] != "ELB"
        ) or (q == "agentcore" and item["title"] == "Bedrock AgentCore")
        words = set(" ".join(names + item["keywords"]).split())
        if not direct and not alias and not terms <= words:
            continue
        primary = item["type"] in ("Service", "Brand")
        if direct or alias:
            score = 100 if primary or alias or len(terms) > 1 else 97
        else:
            score = (70 if primary else 64) + min(4, len(ctx & words))
        results.append(
            dict(
                item, score=score, reason="technology" if direct or alias else "keyword"
            )
        )
    return sorted(
        results,
        key=lambda x: (
            -x["score"],
            x["id"] in TECH,
            x.get("type") != "Service",
            x["title"],
            x["id"],
        ),
    )[:limit]


def validate(board):
    if len(json.dumps(board, ensure_ascii=False).encode()) > 1000000:
        raise ValueError("Board exceeds 1 MB")
    return {"editor": diagrams.validate(board), "valid": True}


def layout(keys, edges):
    levels = {}
    pending = list(keys)
    parents = {k: [] for k in keys}
    for e in edges:
        parents[e["target"]].append(e["source"])
    while pending:
        ready = [k for k in pending if all(p in levels for p in parents[k])] or pending[
            :1
        ]
        for k in ready:
            levels[k] = max(
                (levels[p] + 1 for p in parents[k] if p in levels), default=0
            )
            pending.remove(k)
    cols = Counter()
    result = {}
    for i, k in enumerate(keys):
        col = levels[k] if edges else i % math.ceil(math.sqrt(len(keys)))
        result[k] = (col * 340, cols[col] * 180)
        cols[col] += 1
    return result


def build(graph, mode="standardised"):
    if mode not in ["standardised", "faithful", "optimised"]:
        raise ValueError("Unknown mode")
    diagrams.fields(graph, "nodes edges")
    nodes, edges = graph["nodes"], graph["edges"]
    if (
        not isinstance(nodes, list)
        or not isinstance(edges, list)
        or not 1 <= len(nodes) <= 250
        or len(edges) > 500
    ):
        raise ValueError("Use 1–250 nodes and up to 500 edges")
    ids = {}
    issues = []
    mapping = []
    for i, n in enumerate(nodes, 1):
        diagrams.fields(
            n, "id label", "x y role preset display detail context uncertain shape fill"
        )
        k = n["id"]
        if not isinstance(k, str) or not k.strip() or len(k) > 100 or k in ids:
            raise ValueError("Invalid or duplicate source ID")
        ids[k] = i
        diagrams.text(n["label"], 600)
        if "detail" in n:
            diagrams.text(n["detail"], 150, True)
    for e in edges:
        diagrams.fields(e, "source target", "label relation uncertain")
        if e["source"] not in ids or e["target"] not in ids:
            raise ValueError("Unknown endpoint")
        if e["source"] == e["target"]:
            raise ValueError("Self-link requires manual review")
        if e.get("relation", "Request") not in relations:
            raise ValueError("Unknown relation")
        diagrams.text(e.get("label", ""), 600, True)
    positioned = all("x" in n and "y" in n for n in nodes)
    if mode == "faithful" and not positioned:
        raise ValueError("Faithful mode needs x and y centres")
    if not positioned and any("x" in n or "y" in n for n in nodes):
        raise ValueError("Provide all coordinates or none")
    positions = (
        layout(ids, edges)
        if mode == "optimised" or not positioned
        else {n["id"]: (n["x"], n["y"]) for n in nodes}
    )

    def units(s):
        return len(s.encode("utf-16-le")) // 2

    blank = (
        mode == "faithful"
        or any(units(n["label"]) > 24 or units(n.get("detail", "")) > 26 for n in nodes)
        or any(units(e.get("label", "")) > 18 for e in edges)
    )

    def shape(i, kind, x, y, t, fill="#ffffff"):
        return dict(
            id="n" + str(i),
            kind=kind,
            x=x,
            y=y,
            t=t,
            d="",
            w=220,
            h=104,
            angle=0,
            ink="#282934",
            fill=fill,
            size=16,
            width=2,
            opacity=1,
            font="Sans",
            points=[],
        )

    blocks = []
    links = []
    if blank:
        issues.append(
            "Blank format preserves labels. Typed relationships and role details are recorded in the review report."
        )
    for n in nodes:
        key = n["id"]
        i = ids[key]
        t = n["label"]
        x, y = positions[key]
        if not all(diagrams.number(v) for v in (x, y)):
            raise ValueError("Invalid coordinates")
        if any(abs(x - b["x"]) < 248 and abs(y - b["y"]) < 112 for b in blocks):
            issues.append(f"{key}: possible overlap")
        if n.get("uncertain"):
            issues.append(f"{key}: check transcription")
        candidates = (
            search(t, n.get("context", ""), 2) if norm(t) and len(t) < 500 else []
        )
        item = None
        if "preset" in n:
            item = INDEX.get(n["preset"]) or TECH.get(n["preset"])
            if not item:
                raise ValueError("Unknown preset")
            k = item["k"]
            if "role" in n and roles[k] != n["role"]:
                raise ValueError("Role conflicts with preset")
        elif "role" in n:
            k = roles.index(n["role"])
        elif (
            candidates
            and candidates[0]["score"] >= 85
            and (
                len(candidates) < 2
                or candidates[0]["k"] == candidates[1]["k"]
                or candidates[0]["score"] - candidates[1]["score"] >= 10
            )
        ):
            item = candidates[0]
            k = item["k"]
        else:
            k = 4
            if mode != "faithful":
                issues.append(f"{key}: generic Service fallback, confirm role")
        mapping.append(
            dict(
                source=key,
                native="n" + str(i) if blank else i,
                role=roles[k],
                preset=item["id"] if item else None,
                detail=n.get("detail", ""),
            )
        )
        if blank:
            kind = n.get("shape", "Rounded")
            if kind not in [
                "Rounded",
                "Rectangle",
                "Diamond",
                "Ellipse",
                "Triangle",
                "Hexagon",
                "Note",
            ]:
                raise ValueError("Unsupported shape")
            b = shape(i, kind, x, y, t, n.get("fill", "#ffffff"))
            b["d"] = n.get("detail", "")
        else:
            b = dict(id=i, x=x, y=y, t=t, d=n.get("detail", ""), k=k)
        if item and item["id"] in TECH and units(t) <= 24 and units(b["d"]) <= 26:
            if blank:
                b.update(kind="Component", k=k, w=248, h=112)
            b.update(tech=item["id"], display=n.get("display", "card"))
        elif "display" in n:
            raise ValueError(
                "Logo display requires a technology with a short label and detail"
            )
        elif item and item["id"] in TECH:
            issues.append(f"{key}: technology label or detail too long, kept text only")
        blocks.append(b)
    for j, e in enumerate(edges, len(nodes) + 1):
        a, b = ids[e["source"]], ids[e["target"]]
        label = e.get("label", "")
        if e.get("uncertain"):
            issues.append(f"Edge {j}: confirm endpoints and direction")
        if blank:
            link = shape(j, "Arrow", 0, 0, label or e.get("relation", ""), "none")
            link.update(a="n" + str(a), b="n" + str(b), elbow=True)
        else:
            link = dict(
                id=j,
                a=a,
                b=b,
                t=label,
                rel=relations.index(e.get("relation", "Request")),
            )
        links.append(link)
    if len(nodes) > 1 and not links:
        issues.append("No connections supplied. Check source arrows.")
    board = (
        dict(nodes=blocks + links, name="Imported sketch", sketch=False)
        if blank
        else dict(nodes=blocks, edges=links)
    )
    return dict(
        board=board,
        report=dict(
            **validate(board),
            mode=mode,
            nodes=len(blocks),
            edges=len(links),
            mapping=mapping,
            relationships=edges,
            review=issues,
        ),
    )


def table(rows):
    it = iter(rows)
    header = [str(v).strip().lower() for v in next(it, [])]
    if header[:2] != ["source", "target"] or header[2:] not in (
        [],
        ["label"],
        ["label", "relation"],
    ):
        raise ValueError("Expected source,target[,label[,relation]]")
    names = {}
    edges = []
    for row in it:
        if not any(row):
            continue
        if len(row) != len(header) or len(edges) >= 500:
            raise ValueError("Check column count and 500-row maximum")
        fields = [str(v if v is not None else "").strip() for v in row]
        a, b = fields[:2]
        if not a or not b:
            raise ValueError("Missing endpoint")
        for t in [a, b]:
            names.setdefault(t, str(len(names) + 1))
        e = dict(source=names[a], target=names[b])
        for k, v in zip(header[2:], fields[2:]):
            if v:
                e[k] = v
        edges.append(e)
    return dict(nodes=[dict(id=k, label=t) for t, k in names.items()], edges=edges)


def parse(text, fmt):
    if len(text) > 250000:
        raise ValueError("Input too large")
    if fmt == "json":
        return json.loads(text, object_pairs_hook=diagrams.unique)
    if fmt == "csv":
        return table(csv.reader(io.StringIO(text.lstrip("\ufeff")), strict=True))
    if fmt != "mermaid":
        raise ValueError("Expected json, csv or mermaid")
    lines = text.strip().splitlines()
    if not lines or not re.fullmatch(r"(flowchart|graph) (LR|TD|TB)", lines[0].strip()):
        raise ValueError("Start with flowchart LR, TD or TB")
    token = r'([\w]+)(?:\["?([^"\]]+)"?\])?'
    rule = re.compile(token + r"(?:\s*-->\s*(?:\|([^|]+)\|\s*)?" + token + r")?;?")
    names = {}
    edges = []
    for i, l in enumerate(lines[1:], 2):
        if not l.strip():
            continue
        m = rule.fullmatch(l.strip())
        if not m:
            raise ValueError(f"Unsupported Mermaid line {i}")
        a, x, t, b, y = m.groups()
        for k, v in [(a, x), (b, y)]:
            if k:
                if v and names.get(k) and names[k] != v:
                    raise ValueError("Conflicting labels")
                names[k] = v or names.get(k)
        if b:
            edges.append(dict(source=a, target=b, label=t or ""))
    return dict(nodes=[dict(id=k, label=v or k) for k, v in names.items()], edges=edges)


def convert(text, fmt, mode="standardised"):
    graph = parse(text, fmt)
    if (
        fmt == "mermaid"
        and mode != "faithful"
        and text.strip().splitlines()[0].strip().endswith(("TD", "TB"))
    ):
        result = build(graph, "optimised")
        for b in result["board"]["nodes"]:
            b["x"], b["y"] = round(b["y"] * 340 / 180), round(b["x"] * 180 / 340)
        result["report"]["mode"] = mode
        validate(result["board"])
        return result
    return build(graph, mode)
