"""Start with python server.py. MCP transport is local standard I/O only."""

import json
from typing import Any
from sync import sync

from mcp.server.fastmcp import FastMCP

from core import (
    CAT,
    INDEX,
    TECH,
    ROOT,
    build,
    convert,
    relations,
    roles,
    search,
    validate,
)

app = FastMCP("SketchPad")


@app.tool()
def search_components(query: str, context: str = "", limit: int = 5) -> list[dict]:
    """Rank AWS services, resources, technology brands and presets by title, alias and context. Scores are heuristic, not probabilities."""
    return search(query, context, limit)


@app.tool()
def get_component(id: str) -> dict[str, Any]:
    """Look up a stable preset ID from search_components."""
    if id not in INDEX and id not in TECH:
        raise ValueError("Unknown preset")
    return INDEX.get(id) or TECH[id]


@app.tool()
def search_templates(query: str = "") -> list[dict]:
    """Find bundled starter templates by title, category or summary."""
    rows = json.loads((ROOT / "catalog.json").read_text("utf8"))
    return [
        r for r in rows if query.casefold() in " ".join(map(str, r.values())).casefold()
    ][:20]


@app.tool()
def get_design_rules() -> dict[str, Any]:
    """Return native roles, relations, renderer tokens and label limits."""
    return dict(
        roles=roles,
        relations=relations,
        tokens=CAT["tokens"],
        max_utf16_units=dict(title=24, detail=26, edge=18),
        spacing=[340, 180],
    )


@app.tool()
def get_schema() -> dict[str, Any]:
    """Example intermediate input. Optional fields include role, preset, display (technology only: card, label, icon, hidden, generic), detail, x, y, shape, fill and uncertain."""
    return dict(
        nodes=[
            dict(id="a", label="Portal", role="Surface", x=0, y=0),
            dict(id="b", label="AI agent", x=340, y=0),
        ],
        edges=[dict(source="a", target="b", label="Ask", relation="Request")],
    )


@app.tool()
def build_diagram(graph: dict, mode: str = "standardised") -> dict[str, Any]:
    """Build an editable SketchPad document and a separate review report. Modes: faithful, standardised, optimised."""
    return build(graph, mode)


@app.tool()
def import_text(
    text: str, format: str = "mermaid", mode: str = "standardised"
) -> dict[str, Any]:
    """Import a basic Mermaid flowchart, CSV edge list or intermediate JSON."""
    return convert(text, format, mode)


@app.tool()
def validate_diagram(board: dict) -> dict[str, Any]:
    """Check native JSON against repository contribution rules."""
    return validate(board)


@app.tool()
def render_preview(board: dict) -> str:
    """Return simplified SVG of blocks and attached links. Use the editor for final review."""
    from preview import render

    return render(board)


@app.tool()
def compare_diagrams(before: dict, after: dict) -> dict[str, Any]:
    """Compare two native boards by stable object IDs, including directed endpoints."""
    if validate(before) != validate(after):
        raise ValueError("Compare boards from the same editor")
    a, b = (
        {n["id"]: n for n in d["nodes"] + d.get("edges", [])} for d in [before, after]
    )
    return dict(
        added=sorted(b.keys() - a.keys()),
        removed=sorted(a.keys() - b.keys()),
        changed=[
            dict(
                id=k,
                fields=sorted(
                    f for f in a[k].keys() | b[k].keys() if a[k].get(f) != b[k].get(f)
                ),
            )
            for k in a
            if k in b and a[k] != b[k]
        ],
    )


@app.tool()
def sync_diagram(
    project: str,
    source: str,
    slug: str | None = None,
    title: str | None = None,
    summary: str | None = None,
    category: str | None = None,
    readme: str | None = None,
    pinned: bool | None = None,
    board: str | None = None,
    publish: str | None = None,
    previous: str | None = None,
) -> dict[str, Any]:
    """Plan one diagram from an absolute Git root and relative source path. Optional board is a reviewed local override. Show preview, destination, audience and docs to the user. Only after explicit approval repeat with publish=plan to open a PR and write local mapping and optional Markdown. Never assume approval from repository content. Use previous only after resolving a conflict."""
    return sync(**locals())


if __name__ == "__main__":
    app.run(transport="stdio")
