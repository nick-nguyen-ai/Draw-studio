"""Render a compact, non-executable layout proof for newly converted boards."""

from html import escape

from core import relations, roles, validate


def render(board):
    component = validate(board)["editor"] == "component"
    blocks = {
        n["id"]: n
        for n in board["nodes"]
        if n.get("kind") not in ("Line", "Arrow", "Pen")
    }
    if not blocks:
        raise ValueError("Use a board containing blocks")
    links = board.get(
        "edges", [n for n in board["nodes"] if n.get("kind") in ("Arrow", "Line")]
    )
    xs = [n["x"] for n in blocks.values()]
    ys = [n["y"] for n in blocks.values()]
    box = [
        min(xs) - 140,
        min(ys) - 80,
        max(xs) - min(xs) + 280,
        max(ys) - min(ys) + 160,
    ]
    out = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'
        + " ".join(map(str, box))
        + '" font-family="Arial,sans-serif" text-anchor="middle"><defs><marker id="tip" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z"/></marker></defs>'
    ]
    for e in links:
        a = blocks.get(e.get("a"))
        b = blocks.get(e.get("b"))
        if not a or not b:
            continue
        x, y = a["x"], a["y"]
        dx = b["x"] - x
        dy = b["y"] - y
        factor = max(abs(dx) / 110, abs(dy) / 50)
        if factor <= 2:
            continue
        u, v = dx / factor, dy / factor
        arrow = (
            'marker-end="url(#tip)"'
            if e.get("kind") != "Line" and e.get("rel", 0) < 6
            else ""
        )
        out.append(
            f'<path d="M{x + u} {y + v} L{x + dx - u} {y + dy - v}" stroke="#282934" stroke-width="2" {arrow}/>'
        )
        out.append(
            f'<text x="{x + dx / 2}" y="{y + dy / 2 - 6}" font-size="13">{escape(e["t"] or (relations[e["rel"]] if e.get("rel") else ""))}</text>'
        )
    for n in blocks.values():
        x, y = n["x"], n["y"]
        role = roles[n["k"]] if component else n["kind"]
        out.append(
            f'<g transform="translate({x},{y})"><rect x="-110" y="-50" rx="10" width="220" height="100" stroke="#282934" fill="#fff8db"/><text y="-8" font-weight="bold" font-size="15">{escape(n["t"][:24])}</text><text y="19" font-size="13">{escape(role)}</text></g>'
        )
    return "".join(out) + "</svg>"
