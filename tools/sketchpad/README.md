# SketchPad local import and MCP

Start with [diagram.json](examples/demo/diagram.json). Download its raw contents, open SketchPad and choose **Import**. The five fictional blocks and four links can be edited independently. Compare [the original flow](examples/flow.mmd), [review report](examples/demo/report.json) and [layout proof](examples/demo/preview.svg). Use only synthetic material on public sites.

## Quick start

Use a reviewed local checkout of this branch, including the parent tools directory, root catalog.json and system.js. All commands here run from its root. No installation is required to try the sample board. To convert a Mermaid, CSV or intermediate graph locally, Python 3.12 and the standard library suffice.

```sh
python3 tools/sketchpad/cli.py tools/sketchpad/examples/flow.mmd output-1
python3 tools/sketchpad/cli.py tools/sketchpad/examples/rows.csv output-2 --mode optimised
```

Each destination must be new. Open diagram.json via Import. Review report.json for uncertain labels, relationship choices and fallback roles. The local preview.svg is a simplified outline with short titles. It omits freehand marks, crowded links and unattached lines. Use the real editor to verify shape artwork, connector routing and legibility.

For MCP, Excel or image conversion, create an isolated environment outside the checkout. Use approved package sources. Node is needed to regenerate or check the component catalogue. Tesseract with English and orientation data must be on PATH for image recognition. The image test also uses DejaVu Sans. Do not add these dependencies to the website.

```sh
python3 -m venv ../sketchpad-env
../sketchpad-env/bin/python -m pip install -r tools/sketchpad/requirements.txt
../sketchpad-env/bin/python tools/sketchpad/cli.py /absolute/path/screenshot.png output-3 --mode faithful
../sketchpad-env/bin/python tools/sketchpad/cli.py /absolute/path/links.xlsx output-4
```

On Windows use PowerShell and a trusted checkout. Replace paths with your own.

```powershell
py -3.12 -m venv ..\sketchpad-env
$python = (Resolve-Path ..\sketchpad-env\Scripts\python.exe).Path
& $python -m pip install -r tools/sketchpad/requirements.txt
& $python tools/sketchpad/cli.py "C:\examples\links.xlsx" output-5
& $python tools/sketchpad/test_stdio.py
```

## Local agent setup

Configure the approved MCP host to launch one standard-I/O process with the absolute virtual environment interpreter and the absolute server.py path. No URL, access token, network listener or web application change is involved. The server reads reviewed local catalogue files. It does not accept arbitrary file paths or push changes. The coding agent and CLI handle selected files separately. Check the agent's own model and logging configuration before giving it any internal material.

Example JSON for clients using mcpServers, with illustrative Windows paths.

```json
{
  "mcpServers": {
    "sketchpad": {
      "command": "C:/work/sketchpad-env/Scripts/python.exe",
      "args": ["C:/work/SketchPad/tools/sketchpad/server.py"]
    }
  }
}
```

For TOML-based clients, add a local server entry alongside existing entries.

```toml
[mcp_servers.sketchpad]
command = "C:/work/sketchpad-env/Scripts/python.exe"
args = ["C:/work/SketchPad/tools/sketchpad/server.py"]
```

Install the reviewed [sketchpad-import folder](../../skills/sketchpad-import/) in your client's skill directory and set SKETCHPAD_HOME to the trusted checkout root for CLI fallback. Example request:

> Recreate the selected diagram with SketchPad. Keep the exact wording. Flag uncertain connections, show me a preview and save a new editable JSON locally. Do not publish.

## What works

| Source | Handling and boundaries |
| --- | --- |
| PNG or JPEG | OCR in English. One block per recognised line. Up to 16 megapixels. Dark straight arrows between nearby aligned centres may be suggested for up to 80 labels. Every detection needs review. |
| XLSX or CSV | First sheet or UTF-8 CSV. Header source,target with optional label then relation. One link per row, up to 500. Same trimmed label means the same node. Use explicit graph IDs for repeated display names. No formula execution or chart extraction. |
| Mermaid | flowchart or graph with LR, TD or TB, square text labels and one directed edge per line. Unsupported syntax fails with a line reference. |
| Intermediate JSON | Required nodes and edges arrays. Use get_schema or [the example](../../skills/sketchpad-import/SKILL.md). Unique string node IDs. All coordinates or none. Optional preset, role, detail, context, shape, fill and uncertain. |
| Photos, descriptions or selected code | An approved vision or coding agent supplies the graph. Quality depends on the agent. The local server has no vision model. |

Use **faithful** to retain centres and supported shape/fill choices on a blank board with standard sizes. **Standardised** preserves supplied positions and selects roles. **Optimised** regenerates a simple column layout. Labels beyond component limits switch the board to Blank. Preserve the review report because relationships and roles can lose their native meaning in Blank. Missing relationship types use Request in the component editor. Review this default. The compiler accepts at most 250 blocks, 500 edges and a 1 MB native output under the contribution rules.

For corrections, edit source_graph.json from OCR or Excel, remove uncertain flags only for confirmed elements and run the CLI on this corrected file into a new folder. To send a contribution, use [the contribution guide](../../CONTRIBUTING.md) only after checking the destination and obtaining approval. Never submit a raw screenshot or report by default.

## Tests and maintenance

```sh
python tools/sketchpad/test_import.py
python tools/sketchpad/test_stdio.py
python -I tools/diagrams.py test
python -I tools/test_catalog.py
python -I tools/build.py
```

For browser integration, follow the repository [test environment instructions](../../TESTING.md). Serve dist at 127.0.0.1 port 8123, then run `node tests/import.cjs` and `node tests/workspace.cjs` in another terminal. Use synthetic fixtures only.

After changing system.js, run `node tools/sketchpad/catalog.cjs > tools/sketchpad/catalog.json` with UTF-8 output, review the diff and rerun the tests. The checked-in tool catalogue is distinct from the root template catalogue. Direct dependency versions are pinned. Use your organisation's reviewed dependency lock and controls before wider distribution.
