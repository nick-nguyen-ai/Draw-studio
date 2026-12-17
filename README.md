# SketchPad 2

[Open SketchPad](https://nick-nguyen-ai.github.io/Draw-studio/) · [User manual](#user-manual) · [Install skills and MCP](#install-skills-and-mcp) · [Internal adoption guide](#internal-adoption-guide) · [Contribute a template](CONTRIBUTING.md) · [Sync across repositories](SYNC.md)

SketchPad lets you sketch an idea, map a process or explain how a system works. **The web editor needs no installation.** The optional local tools help a coding assistant turn existing material into editable boards.

**Use fictional examples on the public site.** Keep internal diagrams, screenshots, customer information and project names in approved environments. Your browser saves drafts locally when enabled. Anyone opening the same website gets their own workspace.

## Your first board

1. Open **Templates**, search for **Exception handoff**, select the preview and choose **Use a copy**. The arrow on a card opens a copy directly.
2. Select **Reviewer**. Under **Properties**, change the title to **Operations team**. Follow the **No** branch from **Complete?** to check where the case goes.
3. Open **Tools → Rename** and enter **Exception review**. Check for **Saved locally**. If the editor says **Session only** or **Unsaved**, make a backup before leaving.
4. Choose **Tools → Board backup** for a file you can edit later. Use **PNG** for a slide or email.
5. Choose **Tools → Workspace → My boards** and reopen your copy. The original template is still available for your next workshop.

**Finding a command** — Select **Tools** in either editor or press **Ctrl + K** on Windows and **Cmd + K** on Mac. Type part of a command, then press Enter. In an embedded installation, some commands may be disabled by the host.

## User manual

| What you want to do | Where to start |
| --- | --- |
| Brainstorm in a meeting | [Blank canvas](#blank-canvas) or the Team retrospective template |
| Add AWS and other technology logos | [Technologies](#aws-and-technology-icons) |
| Map a workflow, AI system or architecture | [Component canvas](#component-canvas) or the Knowledge assistant template |
| Turn a photo or Excel worksheet into a board | [Import existing material](#import-existing-material) |
| Reuse a set of blocks | [Personal libraries](#personal-libraries) |
| Work on a large diagram | [Organise and check a board](#organise-and-check-a-board) |
| Present a walkthrough | [Present a board](#present-a-board) |
| Hand off an editable file or recover work | [Save and share](#save-and-share) |
| Fix a problem | [Troubleshooting](#troubleshooting) |

### Find a component

In either editor, search for **vector database**, **human in the loop**, **AWS S3** or **Agentic workflow**. Results are grouped by library. Click **More** to expand a section. Blank Canvas also supports the **/** shortcut and drag-and-drop. On phones open **Components** or **Add** first.

- **Technical Sketch** gives you 52 grouped illustrations. From Component Canvas, a sketch link opens a new Blank Canvas tab with the choice ready to insert. Your current board stays open.
- **Classic** uses role-based cards. **Technology** uses product logos. The dedicated Technologies picker also lets you choose the display style.
- In Blank Canvas, open **Libraries** for five purpose collections, daily suggestions and recent choices. Select a complete illustration or a supported card such as Bedrock to see up to three suggested additions. **Explore related** gives more choices. Additions are separate objects you can move, undo or connect yourself.

See [Technical Sketch](TECHNICAL_SKETCH.md) for editing and [the changelog](CHANGELOG.md) for downstream integration.

### AWS and technology icons

1. On the workspace, choose **Technologies** to start a component board. On an open board, choose **Tools → Technologies**. You can also use **Technologies** above the component search field in either editor.
2. Search by name or abbreviation. Try `Bedrock AgentCore`, `AWS S3`, `S3 bucket`, `IAM`, `Lambda`, `Postgres` or `OpenAI`. Choose **AWS services** for the product, **AWS resources** for a specific resource, **AWS groups & categories** for symbols, or **Technology brands** for tools such as Anthropic, PostgreSQL and Redis. A group symbol is an icon. Use a frame or swimlane to enclose other nodes.
3. Choose **Add as**, then select an icon. Choose **Component card** for an editable title and description, **Logo + name** for an architecture overview, or **Logo only** for compact visuals. To try a small example, add API Gateway, Lambda and DynamoDB, connect them in order, then give Lambda the description “Validate request”.
4. Choose **Tools → Logo display** to restyle selected technology nodes or the entire board. **Text only** keeps your labels. **Generic role** shows the role in place of the product. Undo restores the previous style. These are presentation controls. **The underlying board still contains the technology IDs and text.** Check all labels and exported content before sharing.
5. Use PNG or SVG to share a picture. SVG embeds the local PNG icons. Editable JSON stores catalogue IDs and needs a compatible release. The browser loads the icon files from the same site as the editor. There is no icon API, CDN, AWS login or cloud account lookup.

The bundled snapshot includes **300 AWS service entries, 468 resources, 15 groups, 26 categories and 188 technology brands**. Entries can include legacy products and variants. Availability in this library does not imply availability in a region, vendor endorsement or approval for internal use.

**With the local MCP server**, ask your coding agent to “Draw API Gateway → Lambda → S3. Use SketchPad technology presets, label the Lambda block Validate request, and show me the preview.” The agent can call `search_components`, inspect the result with `get_component` and use its ID as `preset` in `build_diagram`. For example, use `{"id":"validate","label":"Validate request","preset":"aws-service-awslambda","display":"card"}`. Supported styles are `card`, `label`, `icon`, `hidden` and `generic`. Use labels up to 24 UTF-16 units and details up to 26 for branded nodes. Use a specific preset when the name is ambiguous. Restart your MCP client after updating the checkout.

**Maintainers** can [rebuild the icon catalogue and review sources](tools/technology/README.md). Keep the icon bundle and MCP tools on the same revision.

### Workspace

- **Templates** contains curated examples. Press **/** to search, choose a category to narrow the list and star a card to keep it in **Favourites**. The card preview is a simplified layout. Open a copy to inspect the full diagram.
- **Community** contains examples from contributors and teams. **Copy template link** sends people to the starter. It never includes edits made in your local copy.
- **My boards** lists local drafts in the current browser. Select a card to open, duplicate, download or delete it. **Duplicate** is useful for current and proposed versions. It copies the board and presentation views. Checkpoint history and child pages stay separate. Deleting a board also removes its checkpoints.
- **New board** offers two editors. Pick the one that fits the task. Workspace **Import** detects the editor for a native board. Switching editors does not convert the open diagram.

### Blank canvas

Choose **Blank canvas** for notes, drawings, decision trees and diagrams where position matters. **Clean** and **Sketch** change the visual style of the same board.

1. Choose a shape, then click to place it or drag to size it. Hold Shift for a square or circle. Double-click to edit its text. Choose **Left**, **Centre** or **Right** above the text field. Press Shift+Enter for a new line. You can also select several text boxes, notes or shapes and use **Properties → Text alignment**. A manually positioned label retains its location and aligns lines within its own block. Drag the handles to resize or rotate. Drag a label within its shape to make space for child objects. Drag the body to move the whole shape. **Centre label** resets placement. Search the shared component catalogue in the header or press **/**. Click a preset, drag it onto the canvas or press Enter for the first match. On smaller screens open **Components** to search.
2. Drag an arrow from inside one shape to another. Arrows stay visible across nested containers. Move either shape to check the attachment. To repair an old arrow, select it and drag its endpoint handle onto the intended shape. Hold Alt (Option on Mac) while placing either endpoint to leave it unattached. Select the arrow and use **Edit text** for a label such as *Yes*. Under **Properties → Connector path** choose **Straight**, **Elbow** or **Curved**. Drag the middle handle of a curve to bend it to either side. This also works for lines. When drawing from a nested box, drag across the container to the highlighted destination. Release on the container border to connect to the container itself.
3. Drag over empty space or Shift-click to select multiple objects. Inside an existing shape, use **Box Select** (**M**) and drag around the objects you want to move. Fully enclose them, then drag any selected object. To take the parent too, select it and choose **Select with contents**. Locked containers offer **Select contents**. Use **Group**, centre alignment or distribution controls. Distribution needs at least three objects. Use **Lock** to keep a background in place.
4. Use **Tools → Add swimlanes** and enter `Intake, Review, Decision`. The lane shapes start locked. Open **Layers** to locate, unlock or reorder them. Blocks placed over a lane move independently.
5. To match styles, select one shape and choose **Tools → Copy style**. Select the targets and choose **Paste style**. Locked shapes and role-based components keep their existing styling.
6. Use the grid and snap controls for alignment. With snap enabled, drag a shape near another centre to see a guide. Hold Alt to suppress the centre guide.

**Workshop recipe** — Start with **Team retrospective**. Give each participant a turn while one facilitator shares the screen and enters notes. Group repeated ideas, duplicate the board, and use the copy to agree on actions. SketchPad has no live multi-user editing.

### Component canvas

Use **Component canvas** for consistent role-based blocks and typed connections. The built-in catalogue contains 251 presets across 16 roles.

1. Search **Components** or choose a category. Drag a preset onto the board or tap to add it. On narrow screens, use **Add** to show the palette.
2. Select a block to edit its title, description and role. For reusable examples, keep titles within 24 characters, details within 26 and connector labels within 18. The contribution checker counts UTF-16 units.
3. Select **Connect**, then choose the source and destination in that order. Select the line to edit the label and connection type. For example, use *Request* for a call, *Response* for its result and *Owned by* for responsibility.
4. Use **Play** to illustrate motion, then **Pause**. Active flows run together. Playback does not simulate timing, decisions or execution order.
5. **View original** shows the baseline loaded for this editing session. Use **Back to draft** to continue. **Reset** restores that baseline. Reopening a saved board establishes a new baseline, so keep checkpoints for earlier versions.

**Create a block once** — Open **Create component** or **Design system**, choose the role, enter a name and description, inspect the preview and select **Add to canvas**. **Design JSON** exports a single block. **Download design system** exports the visual specification for developers. Use a library for blocks you want in the palette every day.

### Personal libraries

Open **Libraries → + Create**. Name the library *Case handling* and paste one preset per line. The fields are role number, title and optional description. The dialog lists the role numbers.

```text
6 | Review team | Assess requests
8 | Quality check | Verify totals
1 | Manual review | Resolve exceptions
```

Choose **Save library**. Open the library and select a preset to start a new component board, or search for it in either editor. Reopen an already-loaded editor if the new presets do not appear. **Edit library** changes your local collection. Existing boards retain their labels.

To reuse a library on a different computer, choose **Export library**, transfer the file through an approved channel and choose **Import** in the destination workspace. Review the entries, give the library a unique name and save it.

### Organise and check a board

| Tool | Best use and limits |
| --- | --- |
| **Checkpoints** | Save a named snapshot before a major edit. Up to eight are kept locally per board. Restoring a checkpoint can replace presentation views. Undo covers diagram edits. |
| **Find & replace** | Search exact, case-sensitive text in labels and descriptions. Select a match to locate it. Check the matches before **Replace all**. |
| **Auto layout** | Arrange up to 500 blocks. Start with a duplicate. Use ungrouped shapes with attached connectors and no freehand ink. Check loops and overlaps afterwards. |
| **Show minimap** | Click an area of the map to centre the editor there. Use **Fit** to recover the overview. |
| **Linked pages** | Create a blank or component child page for detail. Use Linked pages again to return to its parent. Each page is an independent board. Back up every page separately. |
| **Diagram checks** | Look for missing or repeated labels, disconnected blocks, long labels and loose lines. Manually trace every decision branch and check arrow direction. |

### Present a board

1. Finish arranging the board first. **Tools → Presentation** automatically starts the sequence with an overview.
2. Close the dialog, pan and zoom to the first detail, then choose **Presentation → Add current view**. Name the slide. Repeat for each area. Try *Intake*, *Exception path* and *Final decision*.
3. Move slides up, remove unwanted views or add **Notes**. The slides show live board content. Moving objects later can move them outside a saved view.
4. Choose **Present**. Use the left and right arrows to navigate and Esc to exit. Notes appear on the shared screen when opened and are included in board backups.
5. Choose **Print all slides / PDF** for the whole deck and select the browser’s PDF destination. **Print / PDF** in presentation mode prints the current view.

### Save and share

| What the recipient needs | Choose | What travels |
| --- | --- | --- |
| A board to continue presenting | **Tools → Board backup** | One board with its title, views and notes. Excludes linked boards, libraries and checkpoint history. |
| A diagram to edit or contribute | **Tools → Save JSON** | Native shapes, components, positions and connections. No presentation views. |
| A picture for a document | **Export → PNG** on Blank or **PNG** on Component | A raster image. Keep JSON as well. |
| A scalable graphic | **Tools → Save SVG** | Vector artwork for compatible viewers. |
| A printable overview | **Tools → Print / PDF** | Use the browser print dialog. |
| A documentation snippet | **Tools → Code & handoff → Mermaid** or **Markdown** | A simplified flowchart, optionally inside Markdown. |
| The same starting point | **Copy template link** in the gallery preview | A fresh copy of the template. |

**To continue on another device**, download a backup and choose **Import** in the other workspace. A local board URL contains an identifier. The board itself stays in the original browser profile. Another browser, another site address or cleared site data may leave **My boards** empty. Avoid editing the same board in two tabs. A stale tab can save a separate copy.

### Import existing material

**Native files** — Use **Import** on the workspace for SketchPad JSON, board backups or library exports. A board import creates a separate copy. For a quick test, [download this example JSON](https://raw.githubusercontent.com/nick-nguyen-ai/Draw-studio/main/tools/sketchpad/examples/demo/diagram.json) and follow the four arrows from *Portal*.

**Mermaid** — Open either canvas, choose **Tools → Code & handoff → Mermaid**, replace the contents with the following text, then select **Preview → Open as new**.

```text
flowchart LR
A[Request] --> B[Review]
B -->|Complete| C[Finish]
B -->|Missing details| D[Ask for information]
D --> B
```

Use one connection per line, simple IDs and square labels. The browser supports a flowchart subset. Expect a new layout. Colours, exact positions, freehand marks, component roles and loose lines can be lost. Keep the original JSON. The **JSON** tab also lets you preview edited native data and open it as a new board.

**Screenshots and spreadsheets** — Convert these locally first using the [optional setup below](#install-skills-and-mcp). Import the resulting `diagram.json`. The browser’s Import button does not accept raw images, PDFs or workbooks.

- **Images** — Use a real PNG or JPEG. Crop away video controls and unrelated content. OCR proposes English labels and some simple straight arrows. Handwriting, crossings and branching paths need visual review. For a whiteboard, ask an approved vision-capable assistant to check the image and trace the arrowheads.
- **Excel or CSV** — Use the first worksheet with columns `source,target,label,relation`. Only source and target are required. Use values, one connection per row, and distinct names for distinct nodes. Embedded charts and formulas are unsupported. [Example CSV](tools/sketchpad/examples/rows.csv).
- **Corrections** — Compare the input with the rendered board. Check decisions, parallel paths, joins and endpoints. Edit the board directly or correct `source_graph.json` when available and convert into a fresh folder. Keep the review report alongside the source.

**AI prompt** — Choose **Tools → AI prompt** to prepare text containing the board for an approved assistant. Read it before sharing. The editor does not call an AI service. Ask for native JSON, inspect the proposed changes in **Code & handoff → JSON** and open a new copy.

### Keyboard shortcuts

Use Ctrl on Windows or Cmd on macOS. Click the canvas first so a text field does not receive the keystrokes.

| Where | Shortcut | Action |
| --- | --- | --- |
| Workspace | `/` | Search the current collection |
| Either editor | Ctrl/Cmd + K | Search Tools |
| Either editor | Ctrl/Cmd + Z or Shift + Ctrl/Cmd + Z | Undo or redo |
| Blank | V, H, F | Select, hand or fit |
| Blank | R, O, E, D, T, G | Rectangle, rounded rectangle, ellipse, diamond, triangle or hexagon |
| Blank | A, L, P, X, N | Arrow, line, pen, text or note |
| Blank | Space + drag, mouse wheel | Pan or zoom |
| Blank | Enter, Esc, Delete | Edit text, cancel or delete |
| Blank | Arrow keys, Shift + arrow keys | Move by one or ten units |
| Blank | Ctrl/Cmd + A, D, G or Shift + G | Select all, duplicate, group or ungroup |
| Blank | Ctrl/Cmd + S | Download editable JSON when downloads are enabled |
| Presentation | Left, Right, Esc | Previous, next or exit |

## Install skills and MCP

Choose the smallest setup that fits your work. **No database, SQL server, API key or hosted MCP service is required.** The local server communicates over standard input and output. Your coding assistant may still use a remote model, so check the approved data boundary before supplying any source.

| Goal | What to install |
| --- | --- |
| Draw, present, export or open an existing JSON file | Browser only |
| Convert simple Mermaid, CSV or intermediate graph JSON yourself | A reviewed checkout and Python 3.12. The command-line converter uses the standard library for these formats. |
| Ask a coding assistant to reconstruct a diagram | `sketchpad-import` plus a trusted local checkout. The skill can use the CLI when MCP is unavailable. |
| Search components, generate and validate boards through an agent | Add the local `sketchpad` MCP server |
| Prepare or submit a reusable example | `sketchpad-contribute`, Git, Python and authenticated GitHub CLI or an approved equivalent |
| Publish a diagram from another project | [Cross-repository setup](SYNC.md), `sketchpad-sync`, `sketchpad-update`, local browser rendering and GitHub CLI |
| Read Excel or recognise image text locally | Install the Python dependencies below. Image OCR also requires the Tesseract executable with English and orientation data. |

### 1. Get a reviewed copy

Install Git and Python 3.12 using your approved software source. Install the client you intend to use, either Claude Code or Codex. For personal use, run the following once from the parent directory where you want the checkout. For work, substitute your approved internal repository. If you already have a reviewed checkout, open its root instead.

```sh
git clone https://github.com/nick-nguyen-ai/Draw-studio.git SketchPad
cd SketchPad
```

Keep the checkout at a stable location. Run the remaining commands from the directory containing `README.md`, `skills` and `tools`. Use one OS section and keep the same terminal open through registration. The scripts below copy all four skill folders. To install just one, remove the other names from the list. Existing copies are left untouched.

### 2A. Windows PowerShell

Choose the skill directory for your client. To install in both clients, repeat the copy block with the other destination.

```powershell
$env:SKETCHPAD_HOME = (Get-Location).Path
$skillRoot = Join-Path $HOME ".agents\skills"   # Codex
# For Claude Code use this assignment instead
# $skillRoot = Join-Path $HOME ".claude\skills"
New-Item -ItemType Directory -Path $skillRoot -Force | Out-Null
foreach ($name in @("sketchpad-import", "sketchpad-contribute", "sketchpad-sync", "sketchpad-update")) {
    $dest = Join-Path $skillRoot $name
    if (Test-Path -LiteralPath $dest) {
        Write-Warning "Already installed, skipped $dest"
        continue
    }
    Copy-Item -LiteralPath (Join-Path $env:SKETCHPAD_HOME "skills\$name") -Destination $dest -Recurse -ErrorAction Stop
    Get-Item -LiteralPath (Join-Path $dest "SKILL.md")
}
```

For MCP and full file conversion, create an isolated Python environment outside the checkout.

```powershell
py -3.12 -m venv ..\sketchpad-env
$python = (Resolve-Path ..\sketchpad-env\Scripts\python.exe).Path
$server = (Resolve-Path tools\sketchpad\server.py).Path
& $python -m pip install -r tools\sketchpad\requirements.txt
& $python tools\sketchpad\test_stdio.py
```

### 2B. macOS or Linux

Use a Bash or Zsh terminal. Choose the destination for your client.

```sh
export SKETCHPAD_HOME="$PWD"
skillRoot="$HOME/.agents/skills"   # Codex
# For Claude Code use this assignment instead
# skillRoot="$HOME/.claude/skills"
mkdir -p "$skillRoot"
for name in sketchpad-import sketchpad-contribute sketchpad-sync sketchpad-update; do
  if [ -e "$skillRoot/$name" ]; then
    echo "Already installed, skipped $name"
    continue
  fi
  cp -R "$SKETCHPAD_HOME/skills/$name" "$skillRoot/"
  ls "$skillRoot/$name/SKILL.md"
done
```

For MCP and full file conversion, run the following.

```sh
python3.12 -m venv ../sketchpad-env
python="$(cd ../sketchpad-env/bin && pwd)/python"
server="$SKETCHPAD_HOME/tools/sketchpad/server.py"
"$python" -m pip install -r tools/sketchpad/requirements.txt
"$python" tools/sketchpad/test_stdio.py
```

**Expected result on either OS** — The final line should say `MCP handshake, all 11 tools and invalid input passed`. This starts a real test client and server, then stops them. It verifies the local process independently of client configuration. If it fails, fix that before registering.

### 3. Register the server with your client

Use the matching block below in the same terminal. The variables work in both PowerShell and Bash/Zsh. First inspect existing entries with `codex mcp list` or `claude mcp list`. If the name already exists, check its path before changing anything.

**Codex**

```sh
codex mcp add sketchpad -- "$python" "$server"
codex mcp get sketchpad
```

**Claude Code**

```sh
claude mcp add --transport stdio --scope user sketchpad -- "$python" "$server"
claude mcp get sketchpad
```

These examples use personal installation paths for access across projects. If client settings are managed, use the approved configuration route. See [JSON and TOML configuration examples](tools/sketchpad/README.md#local-agent-setup). Start a fresh client session after installation. The client launches the process when needed. Running `server.py` manually can appear idle because it waits for protocol messages.

The copied skills and registered absolute paths persist. The shell variables only last for this terminal session. For CLI fallback in another session, set `SKETCHPAD_HOME` to the checkout root again or tell the agent its absolute path. To use Excel, the environment above includes openpyxl. For OCR, install Tesseract separately and check `tesseract --list-langs` for `eng` and `osd`. Node.js is needed for catalogue regeneration and additional tests, not routine MCP calls.

### 4. Verify the agent and open a result

First ask your client to exercise the actual server. Check that the tool calls appear in the session.

> Use the sketchpad MCP server. Call search_components for “vector database”, then get_component for the first result. Tell me the title and role. If the server is unavailable, report that and stop.

Expect **Vector index** with the **Store** role. Next invoke the import skill. Use `$sketchpad-import` in Codex or `/sketchpad-import` in Claude Code, followed by this request.

> Recreate Portal → AI agent → Manual review as a standardised SketchPad board. Use build_diagram, validate_diagram and render_preview. Save diagram.json, report.json and preview.svg in a fresh local folder. Tell me which tools ran and which assumptions need review. Keep everything local.

Import **diagram.json** into SketchPad. Expect three editable blocks and two arrows. Move the middle block and check that both arrows follow. Review the report for fallback choices. The preview is a simplified drawing. The editor shows the final role artwork.

**Independent check without an agent** — Run one command below from the checkout root, using a new output folder each time. With only Python installed, use `py -3.12` or `python3.12` in place of the configured interpreter.

```powershell
& $python tools/sketchpad/cli.py tools/sketchpad/examples/flow.mmd ../sketchpad-example
```

```sh
"$python" tools/sketchpad/cli.py tools/sketchpad/examples/flow.mmd ../sketchpad-example
```

This example produces five blocks and four links. Replace the input with a selected PNG, JPEG, CSV or XLSX to convert your own file. Choose `--mode faithful` for supplied positions, `--mode standardised` for library roles or `--mode optimised` for a new layout. Faithful mode requires coordinates. The [local guide](tools/sketchpad/README.md) explains format limits and how to correct the intermediate graph.

### 5. Contribute a reusable template

In the editor, choose **Tools → Contribute a template**. Supply a title, summary, category, collection, owner ID and template ID. Download both `meta.json` and `diagram.json`. The dialog displays their folder path. **Copy PR instructions** prepares text for a coding assistant. This action does not upload anything.

Alternatively, give the contribution skill the native JSON and an explicit approved destination. For the CLI route, verify Git and GitHub CLI access with `git --version` and `gh auth status`. Supply the destination in the request or set `SKETCHPAD_REPO` to the approved `OWNER/REPO` or `HOST/OWNER/REPO`. This is separate from the local checkout path.

Use `$sketchpad-contribute` in Codex or `/sketchpad-contribute` in Claude Code.

> Prepare a reusable workflow from my selected diagram.json for the repository I specify. Check the destination and visibility. Show the two proposed files and validation results. Stop before pushing or opening a PR.

Check the audience, content, labels, arrows and any hidden details. Authorise the PR separately when ready. Keep screenshots, reports and backups out of the template folder. See [contribution rules](CONTRIBUTING.md) for review and publication. A merged entry appears once the published catalogue is refreshed.

### Maintenance and troubleshooting

- **Updating tools** — Review changes in your checkout before updating it. Reinstall the requirements if they changed and rerun the handshake. The skills are copies. Compare each installed folder with the new version and back up local changes before replacing it. Re-register MCP if either absolute path changed.
- **Removing tools** — Remove the SketchPad entry with `codex mcp remove sketchpad` or `claude mcp remove sketchpad --scope user`. Move the installed skill folders out of the client's skills directory. Leave unrelated settings and board files intact.
- **Client references** — [Codex skills](https://developers.openai.com/codex/skills/), [Codex MCP](https://developers.openai.com/codex/mcp/), [Claude Code skills](https://code.claude.com/docs/en/skills) and [Claude Code MCP](https://code.claude.com/docs/en/mcp).

### Troubleshooting

| Symptom | What to try |
| --- | --- |
| A board is missing | Return to the same browser profile and site address. Check **My boards** for duplicates. Import a saved backup if needed. |
| Saving fails | Export a backup immediately. Verify it opens before clearing any storage. Check browser restrictions or available space. |
| A colleague cannot open my board link | Send an approved backup or JSON file. Use a template link only for a shared starting point. |
| An arrow disappears from Mermaid | Attach both ends to shapes. Export the native board to preserve artwork and loose lines. |
| No templates appear in a self-hosted copy | Serve the built directory over HTTP and verify the catalogue and diagram files were deployed together. |
| The skill is missing | Verify the exact path ends in `skills/<skill-name>/SKILL.md`, with no duplicate folder level. Restart the client and check managed settings. |
| MCP is listed but calls fail | Run the handshake with the same interpreter. Check absolute paths and client permissions. Registration alone does not prove the server runs. |
| OCR fails or returns nonsense | Check the actual image format, Tesseract language files and resolution. Ask for a visual transcription when handwriting or connectors are unclear. |
| A new template is missing | Confirm the correct branch, collection and published catalogue. Review [release control](#release-control). |

## For maintainers

[Browser walkthrough](TESTING.md) · [Import and MCP reference](tools/sketchpad/README.md) · [Integration example](#3-add-sketchpad-to-an-existing-page) · [Component design rules](#design-guide-for-project-components)

## Run the branch

From the repository root with Python 3.10 or newer, run the following. On Windows use `py -3` in place of `python3`.

```sh
python3 -I tools/diagrams.py test
python3 -I tools/test_catalog.py
python3 -I tools/build.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [the local workspace](http://127.0.0.1:8000/). The build replaces the generated dist folder. Serve that folder over HTTP so catalogue requests work. No local server is needed once hosted.

## Release control

For personal testing every tool is enabled. To introduce three features first, demonstrate **Templates**, **Use a copy** and **Export**. You can leave everything else discoverable. For a smaller menu edit `config.js` before building. For example `features: ["libraries", "history", "export"]` keeps the core editors and enables libraries, checkpoints and advanced export. Community, code, prompt, share, present and arrange are independent options. Core controls remain available. These are presentation switches. Never distribute restricted data hidden by a switch.

The public site uses branch-based Pages with a generated catalog.json at the root. After accepting template changes, run the build and copy dist/catalog.json to catalog.json in a separate maintenance commit to refresh the gallery. Keep tracked files public-safe. For an internal installation, serve only dist.

To migrate to artifact-based releases, switch hosting first. For GitHub Pages choose GitHub Actions as the source when ready, review the workflow actions and dispatch **Publish SketchPad V2** on main. Leave AUTO_PUBLISH_V2 unset for manual releases. Set the repository variable to true only to publish automatically after main updates. A different static host can copy dist as a unit. Preserve the previous distribution for rollback.

The V2 branch incorporates the contribution baseline. If the target already has that baseline and enforces data-only PRs, land the compatible tools and UI first and then a separate catalogue change. Preserve existing rules and resolve any newer target changes before merging.

# Internal adoption guide

**Recommended first delivery:** add **SketchPad** as a top navigation tab inside an existing personal, group, team or project page. Keep the current site header and render the editor in the content area below it. Keep the two editors and shared component catalogue. Start with synthetic data and one in-memory board per user and context in each editor. Enable storage, imports and downloads individually when their handling is agreed. The code in this repository still has local saving, import and download enabled.

An employee can open the same application as a colleague without sharing the same board. This repository contains no identity service, permissions engine, document database, sync server, AI service or live co-editing. If a workshop needs only one facilitator, screen sharing can cover the first trial.

**Integrating into an existing site?** Go to [step 3](#3-add-sketchpad-to-an-existing-page) for a complete HTML, CSS and JavaScript example, a React layout pattern, route mapping and project-switch behaviour.

### Where to start

| Reader | First action |
| --- | --- |
| Internal coding agent | Read the brief below, inspect the target repository, then follow steps 1–7. |
| Project owner | Decide the audience, permitted data and what should happen to work when a tab closes. |
| Platform engineer | Check the route, identity boundary, response headers, caching and rollback in steps 3, 5 and 7. |
| Reviewer | Compare the source map, data flow and acceptance tests with the actual internal diff and browser evidence. |

## Coding agent brief

Copy this block into the coding agent on the managed device. Give it the reviewed source files and the destination project workspace. The README alone does not contain the application.

```text
Adopt SketchPad in the current internal project using the attached or
approved local source snapshot. Read the internal repository instructions
and this README first. Work only in the internal workspace. Do not send
code, logs, diagrams or configuration upstream. Do not use the public
demo as an iframe, runtime dependency or test destination.

For project-specific blocks, follow the Design guide for project components
in this README. Reuse existing roles and verify both editors.

1. Inspect the host repository for routing, static assets, identity,
   authorisation, headers, storage, downloads, approved build tools,
   tests, CI and release conventions. Cite actual paths in your plan.
2. Report the smallest viable integration and any unresolved decisions.
   If the host has an established integration pattern, follow it. Otherwise
   add a host tab and a persistent editor frame as shown in section 3.3. Preserve
   the current host framework and the existing diagram formats.
3. Keep the existing header and navigation. Add a child route or tab, never a second homepage. Verify tab switching, deep links, Back, Forward, project changes and sign-out. Work on a private branch. Reproduce the unchanged baseline with synthetic
   fixtures. Then implement a restricted integration using steps 3–5. Prefer
   existing internal services. Do not introduce a backend, CDN, analytics,
   agent framework or package manager solely for this integration.
4. Default both editors to memory-only and disable file exchange if policy
   is unknown. Tell the user before they start drawing if work will be lost.
   Apply restrictions to every action and shortcut. Never weaken host
   controls to get the demo working.
5. Run the relevant checks in step 6. Record commands, outcomes and skipped
   tests. Fix failures in scope. Do not fabricate an SSO integration or
   mark unverified controls as passing.
6. Return the local launch command, internal route, changed files, test
   evidence, remaining decisions, release steps and rollback instructions.
   Keep any production deployment within the internal release process.
```

## 1. Inspect the destination before changing it

Read the nearest repository instructions, contribution guide, hosting definitions, pipeline and one comparable internal tool. Search for the location where the host copies static files and for the code that protects routes. Inspect configuration names without printing credentials. Record answers in an **internal** implementation note.

| Decision | Evidence to find | Fallback for a local trial |
| --- | --- | --- |
| Where will it run? | Existing static host or asset directory, route prefix, reverse proxy and rewrite order | Loopback web server serving a clean directory |
| Who can open it? | Existing sign-in mechanism, group checks, owner of access changes | Developer on their own device, no shared endpoint |
| What can users draw? | Agreed data classification, records policy and support owner | Fictitious labels and examples only |
| Can work persist? | Browser storage rules, retention, shared-device and logout behaviour | Memory only, explicit loss warning |
| Can files move? | Allowed imports, downloads, types, destinations and device controls | Disable all file actions including keyboard paths |
| What can run in the browser? | Supported browser versions, content security policy, embedding and accessibility requirements | Use an approved local browser and record gaps |
| Who ships changes? | Approved source intake, private remote, checks, release owner and recovery path | Private review branch and local test evidence |

If a decision is missing, continue the parts that can be tested locally with synthetic fixtures. Keep the unresolved decision visible. These defaults are recommendations for this guide, not a claim about any organisation’s policies.

## 2. Acquire and reproduce the baseline

Pin a reviewed revision in the destination. Follow Run the branch above, inspect dist and record its digest. Deploy only generated runtime assets. Do not expose repository workflows, tests, temporary files or authoring tools through the application route.

All three pages also need technology.css, technology.js and the technology/ directory. Preserve the script order and allow local data images for the icons. The workspace uses index.html, home.js and studio.css. Both classic-script editors load config.js, system.js, studio.js and extras.js. Blank uses blank.html with canvas.js and canvas.css. Components uses components.html with controls.js and theme.css. The build generates catalog.json and copies the native diagram for each accepted entry. Keep all paths together and use the same release for every asset.

## 3. Add SketchPad to an existing page

**Target experience** — Someone opens a team homepage, clicks **SketchPad** beside Overview and Resources, and starts drawing below the existing header. The host keeps its logo, account menu, project selector, breadcrumbs and active navigation. Switching back to Overview and returning to SketchPad should keep the same in-progress board for that user and context.

For the current code, use **a host-owned subpage with an embedded internal editor** when framing is allowed. The editor has its own document so its global CSS, IDs, keyboard shortcuts and viewport calculations do not take over the homepage. The host provides the navigation and determines access. Users need no separate bookmark or new browser tab. An iframe isolates layout and event handling. A same-origin iframe does **not** provide a security boundary.

### 3.1 Choose the host pattern

| Existing site | Add to its top navigation | What the selected page should render |
| --- | --- | --- |
| Personal homepage | Overview · Projects · **SketchPad** | Personal workspace. Resolve the signed-in user before restoring anything. |
| Group or team page | Home · People · Resources · **SketchPad** | Workspace scoped to that group and user. Group membership does not automatically share boards. |
| Project page | Overview · Delivery · **SketchPad** · Settings | Workspace scoped to the active project and user. Never show project A’s draft under B’s heading. |
| Existing React, Vue, Angular or other router | One entry in the existing navigation registry | A child route inside the current layout, using the framework’s own link, route guard and active state. |
| CMS or managed portal | An approved page, web part or embed slot | A reviewed internal editor URL if the platform supports it. If scripts or frames are prohibited, use the supported extension mechanism described in 3.6. |

Do not create a second portal, a second navigation bar or a second sign-in flow. Reuse the host’s existing patterns. The three-item navigation below is a **test harness** for a plain HTML host. In an existing project, add only the missing entry, panel and lifecycle logic.

### 3.2 Separate the page users visit from the files the editor loads

| Purpose | Example address |
| --- | --- |
| Existing project overview | `/projects/demo/overview` |
| New route in the same host layout | `/projects/demo/sketchpad` |
| Workspace inside that route | `/tools/sketchpad/index.html` |
| Component editor document, opened inside the same frame | `/tools/sketchpad/components.html` |

The names above are placeholders. In a nested deployment derive the base path from the host’s route or asset helper. **Do not set the iframe source to the host subpage itself.** That creates recursive nesting. Never load the public GitHub Pages demo into an internal portal.

1. Find how a neighbouring page such as Resources is registered. Identify its navigation array, route module, layout slot, access check, feature toggle and tests. Trace one deep link from the server to the final rendered view.
2. Copy the contents of dist together into the host’s static asset directory under `sketchpad/` or use a reviewed internal static origin. Configure the build to copy them unchanged. Add any new files created during hardening. Keep both HTML documents separate from the host’s entry point.
3. Protect both the host route and the underlying static resource paths with existing identity and access controls. Hiding the tab alone is insufficient. Apply the host’s permission check before loading the editor.
4. Register the subpage beside its siblings, inside the parent layout. Reserve the static asset prefix **before** the SPA catch-all. Let a hard refresh of the host subpage load the host router. A request for `canvas.js` must return JavaScript, not the host HTML. A missing asset should return 404.
5. Give the editor the available content area below the header. Set `min-height: 0` on flex/grid ancestors, give the panel a definite height and let the iframe fill it. Leave the host’s global body styles alone. Avoid a hard-coded header height when the top navigation can wrap.
6. Create the frame on first use. Keep the same frame element and URL while switching sibling tabs in the same authorised context. Do not reload it on every click, change its key on every render or hide it by removing it from the DOM. If the host discards route components, use a persistent layout slot or a navigation guard and an approved save mechanism.
7. Preserve the existing editor controls within the frame. If removing duplicate branding, replace only the brand area. Keep a reachable board menu, navigation between editors, export controls where enabled, and an accessible return path. The component editor’s back link is currently attached to its brand.

### 3.3 Working plain HTML example

This example runs under a path prefix with no extra packages. Create these three files in a **temporary host directory**. Put the contents of dist under its `sketchpad/` child directory. If you ran step 2, the temporary host directory is `$stage`. Leave the server running and open [the example homepage](http://127.0.0.1:8000/home.html). The URL [home.html?view=studio](http://127.0.0.1:8000/home.html?view=studio) opens directly in the editor.

This example uses navigation links and `aria-current` because each view has an address and supports Back and Forward. If the host uses a tab widget, reuse its keyboard and focus handling instead. The local harness demonstrates layout and navigation only. It uses the upstream editor defaults and has no authentication.

**`home.html`**

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Team workspace</title>
  <link rel="stylesheet" href="./host.css">
  <script defer src="./host.js"></script>
</head>
<body class="ds-demo">
  <header class="ds-header">
    <strong>Team workspace</strong>
    <nav id="workspace-nav" aria-label="Workspace">
      <a href="?view=overview" data-view="overview">Overview</a>
      <a href="?view=resources" data-view="resources">Resources</a>
      <a href="?view=studio" data-view="studio">SketchPad</a>
    </nav>
  </header>
  <main id="workspace-main">
    <section id="overview" tabindex="-1"><h1>Overview</h1></section>
    <section id="resources" tabindex="-1" hidden><h1>Resources</h1></section>
    <section id="studio" aria-label="SketchPad" tabindex="-1" hidden>
      <iframe id="studio-frame" title="SketchPad drawing workspace"
              data-src="./sketchpad/index.html"></iframe>
    </section>
  </main>
</body>
</html>
```

**`host.css`**

```css
/* Scope these rules to the demo. Retain the real host's own header and typography. */
.ds-demo {
  margin: 0;
  height: 100vh;
  height: 100dvh;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  font: 16px system-ui, sans-serif;
  color: #20222b;
}
.ds-header, .ds-header nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}
.ds-header { padding: .65rem 1rem; border-bottom: 1px solid #ddd; }
.ds-header a { color: inherit; text-decoration: none; padding: .45rem 0; }
.ds-header a[aria-current="page"] { box-shadow: inset 0 -3px #e6ac00; font-weight: 650; }
#workspace-main, #studio { min-height: 0; min-width: 0; }
#workspace-main > section[hidden] { display: none; }
#workspace-main > section:not(#studio) { padding: 1rem; height: 100%; overflow: auto; box-sizing: border-box; }
#studio, #studio-frame { width: 100%; height: 100%; }
#studio-frame { display: block; border: 0; }
```

**`host.js`**

```js
(() => {
  const nav = document.getElementById("workspace-nav")
  const links = [...nav.querySelectorAll("a[data-view]")]
  const frame = document.getElementById("studio-frame")
  const panels = new Map(links.map(link => [
    link.dataset.view, document.getElementById(link.dataset.view)
  ]))

  function showView(moveFocus) {
    const requested = new URL(location.href).searchParams.get("view")
    const view = panels.has(requested) ? requested : "overview"
    for (const [name, panel] of panels) panel.hidden = name !== view
    for (const link of links) {
      if (link.dataset.view === view) link.setAttribute("aria-current", "page")
      else link.removeAttribute("aria-current")
    }
    // Fixed, reviewed source. Never assign a URL supplied in the query string.
    if (view === "studio" && !frame.hasAttribute("src")) {
      frame.src = frame.dataset.src
    }
    const active = links.find(link => link.dataset.view === view)
    document.title = active.textContent + " · Team workspace"
    if (moveFocus) panels.get(view).focus({preventScroll: true})
  }

  nav.addEventListener("click", event => {
    const link = event.target.closest("a[data-view]")
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const next = new URL(location.href)
    next.searchParams.set("view", link.dataset.view)
    if (next.href !== location.href) history.pushState(null, "", next)
    showView(true)
  })
  window.addEventListener("popstate", () => showView(true))
  showView(false)
})()
```

**Verify the example.** Start on Overview. Select SketchPad, try an example and zoom in. Select Resources, press Back and check the board and zoom. Press Forward and confirm Resources is active. Reload the direct SketchPad link. The host header should appear once, the editor should fill the remaining area and the address bar should show the host URL. A full reload starts a new session if memory mode is enabled.

### 3.4 Adapting the example to a real router

Use the existing router instead of copying the example’s History API handlers. Register the new page under the same parent as Overview. Use a route segment such as `sketchpad` and generate its URL from the current project’s trusted route parameters. Keep project identity out of user-editable document data.

For a React host, this example illustrates the **persistent layout slot**. Adapt props and asset resolution to the project. Render this component in the persistent parent next to the route outlet. Show the outlet for other routes. Keep the slot mounted when inactive. The host must resolve permissions and handle any unsaved work **before** changing context.

```jsx
import { useEffect, useState } from "react"

function StudioSlot({ active, permitted, assetUrl }) {
  const [visited, setVisited] = useState(false)
  useEffect(() => {
    if (permitted && active) setVisited(true)
  }, [permitted, active])

  if (!permitted || (!active && !visited)) return null
  return (
    <section hidden={!active} className="studio-slot" aria-label="SketchPad">
      <iframe title="SketchPad drawing workspace" src={assetUrl} />
    </section>
  )
}
```

Pass a stable, host-controlled asset URL. Give `.studio-slot` and its iframe the same sizing as `#studio` and `#studio-frame` above. Key the slot by the authorised user and workspace context, never by the active sibling tab. Remove the frame on access revocation or logout. For Vue, use a persistent layout with visibility toggling after first activation. For Angular, place the editor in a stable parent alongside the router outlet and toggle visibility. Do not install a new framework just to embed the editor.

### 3.5 Prevent a board from following the wrong user or project

The original keys are shared across paths on the same origin. Embedding the same URL in two project pages does **not** create two independent boards. Neither a different navigation label nor a different iframe ID solves this.

| Transition | Expected behaviour |
| --- | --- |
| Overview → SketchPad → Overview → SketchPad, same project | Retain the live frame, board, zoom and undo history. |
| Project A → project B | If permitted, offer to save or discard pending edits before the switch. Tear down A’s frame and in-memory history. Resolve B’s access before creating its workspace. |
| User signs out or access is revoked | Dispose of the frame and clear in-memory data. Apply the approved draft retention rules. Never leave a hidden authorised session running for the next user. |
| Hard refresh or editor switch | The document is recreated. Memory-only work can be lost. Warn before voluntary navigation or add approved persistence. |
| Two people open the same project | Separate drafts by default. Shared editing requires a separately designed storage and authorisation service. |

For shared machines, disable both legacy storage reads and writes as described in step 4. If adding persistence, scope by environment, tenant where applicable, opaque user ID, workspace type and ID, editor, version and board ID. Never use a display name or a query parameter as proof of access. The current application does not implement this context bridge.

No cross-window protocol is required just to display the editor. If adding unsaved-change reporting or host-driven save, define a minimal versioned contract such as `studio.ready` and `studio.dirtyChanged` with a Boolean flag. Verify the sender window, exact expected origin and payload shape on receipt. Send only to the configured target origin. Remove listeners on teardown. Do not pass credentials, board content or arbitrary navigation commands through the URL. If readiness cannot be verified, show an actionable error. An iframe load event alone is not proof the correct editor or session loaded.

### 3.6 Framing rules and fallback

- **Parent page:** its effective `frame-src` policy must allow the approved editor origin. **Editor responses:** `frame-ancestors` must permit the actual host and any other approved ancestors. Check both editor pages, any `X-Frame-Options` header and the actual response after redirects. Set these at the serving layer. An HTML meta tag cannot supply `frame-ancestors`.
- For a reviewed same-origin deployment, the relevant policy fragments might be `frame-src 'self'` on the parent and `frame-ancestors 'self'` on both editor pages. These are fragments to reconcile with existing headers. Multiple policies can restrict one another. Never substitute a wildcard or remove protections globally.
- For a different internal origin, agree exact allowed origins in both directions. Verify sign-in, cookie behaviour, storage restrictions and any iframe sandbox permissions in the managed browser. Do not embed an interactive sign-in page that the identity provider forbids framing. Use the platform’s supported top-level authentication flow.
- If framing is prohibited, implement a **native child view** inside the same host layout. Move editor initialisation into `mountStudio(container, options)` with a corresponding cleanup function. Scope selectors, IDs, dialogs and CSS to the container. Replace viewport calculations in `coords`, `draw`, `fit` and zoom with the drawing area’s bounding rectangle and a resize observer. Replace global keyboard handlers with focus-aware listeners. Remove observers, timers and listeners on unmount. Preserve both editors’ document formats and test repeated route changes.
- If the CMS supports neither frames nor custom components, ask the platform owner for its supported extension point. A link to an approved internal editor is a temporary fallback and does not meet the embedded-page acceptance criteria.

## 4. Adapt data handling in both editors

### Current data flow

Controls live in config.js. Set local to false for memory-only use, files to false to hide file exchange, and remove prompt, code and share from features when handoff is inappropriate. Check clipboard, print, browser navigation, shortcuts and host policies independently. Warn about loss before the user begins. The app has no access-control service.

Personal boards are stored by origin, path, scope and random board ID. They are subject to browser quota, clearing and eviction. Do not rely on browser storage for durable retention. Change the scope only with a migration plan. Disable local storage if the same device or host path is shared across identities. Direct editor routes without query parameters can read legacy unscoped drafts when local is enabled. Remove those legacy reads before a multi-user deployment. No cross-device sync, automatic upload or simultaneous editing is provided.

Both editors validate the native document before restore or import. My boards records can be duplicated or deleted. Download a Board backup for a page with presentation views or native JSON for contribution. Linked pages, personal packs, favourites and checkpoints are separate local records.

### Document compatibility

| Source | Blank canvas | Component canvas |
| --- | --- | --- |
| Blank JSON | Editable native format. Includes `name`, `sketch` and `nodes`. Lines and arrows are nodes. | No native blank-board importer |
| Component diagram JSON | Use the component editor for this file. | Native `nodes` and `edges` format. Use this editor for typed relationships. |
| Component or system specification | Treat as a catalogue artefact unless explicitly validated as a diagram | A component specification can represent a one-node diagram. A full design-system export is not a diagram. |
| PNG or SVG | Visual output only | Visual output only |

For a synthetic test, save the following as `sample-components.json` in a **test** directory. Use only where local file import is enabled. In the component editor expect two blocks and a labelled edge. The blank editor should direct you to the component editor and preserve existing work.

```json
{
  "nodes": [
    {"id": 1, "k": 6, "x": -170, "y": 0, "t": "Workshop team", "d": "Proposes ideas"},
    {"id": 2, "k": 1, "x": 170, "y": 0, "t": "Review", "d": "Discuss options"}
  ],
  "edges": [
    {"id": 3, "a": 1, "b": 2, "rel": 0, "t": "Submit"}
  ]
}
```

**Existing limits.** Blank file import checks 15,000,000 bytes, up to 5,000 nodes and up to 100,000 points per node. The component editor checks 1,000,000 bytes and 1,000 total nodes plus edges. These are current parser checks, not performance guarantees. An export can exceed the corresponding import limit. Exercise real target devices and ensure an enabled save path never silently produces an unrecoverable file.

**Before enabling untrusted imports or persistent restore**, define one validation path per format. Check byte size before parsing, cap total points and string lengths, validate unique IDs and link endpoints, bound geometry and style values, reject unknown role indices and unsupported structures, and rebuild clean objects from permitted fields. Check legacy node and edge counts before conversion. Keep the last good draft unchanged on failure. Treat restored data and internally shared files as untrusted. Prefer DOM text nodes and typed SVG attributes where possible. Review all string-generated markup, especially `paper.innerHTML`, `board.innerHTML`, catalogue tiles and the standalone SVG export. Test ordinary punctuation, Unicode, multiline labels and invalid inputs. Do not accept arbitrary HTML, executable SVG, remote assets or URLs as catalogue entries.

## Design guide for project components

**Treat a new name as a preset first.** A preset is a named diagram block that inherits an existing role’s artwork. A role determines the silhouette, decoration, connector geometry and text layout. A project name, team, workflow stage or product line is not by itself a reason to invent a new role.

Use the host design system for the navigation tab, page heading and access messages. Use SketchPad’s shared renderer for everything drawn on the board. A project-specific diagram block does not need its own React component, CSS file or icon library.

### Brief to give the internal coding agent

```text
Add a project catalogue to both SketchPad editors. Use the approved
component names and purpose statements supplied in the internal workspace.
Read this design guide, system.js, both editors and controls.js first.
Inspect Design system in the component editor for visual references.

Return a mapping of approved name | purpose | existing role | k | reason |
display title | unresolved question. Use behaviour to choose a role.
Keep exact names when they fit. Flag ambiguous meanings and long names.
Do not invent project facts, new colours, icons, roles or relationship types.

Implement agreed entries as data in one shared catalogue. Render with
shapeArt and card. Keep existing IDs, shapes, typography, ports, selection
states, export behaviour and the host navigation. Apply the description
and safe-label changes below if needed in the internal revision.

Demonstrate the new group in both editors. Compare each new block with a
stock block of the same role. Test click, drag, search, connections, editing,
theme switching and permitted exports. Return the map, changed files,
screenshots using synthetic data, tests and any deliberate differences.
Keep private names, screenshots and catalogue files in the internal project.
```

### Choose the smallest change

| Need | Implementation | Files to change |
| --- | --- | --- |
| One block for one meeting | Open Component canvas → Create component. Select a role, enter title and purpose, preview and place it. | None. Placing a block does not register a reusable preset. |
| A permanent group of project names | Add a group before catalogue construction. Use existing roles. | `system.js` for title-only entries |
| Reusable titles and purpose statements | Use the data-only extension below and preserve descriptions on insertion. | `system.js`, `canvas.js` and the component editor’s `tile` function |
| A genuinely different visual meaning | Document what none of the 16 roles can communicate. Review the proposed silhouette alongside existing roles. | Follow the new-role checklist only after design review. |
| A new toolbar, tab or button | Use the host’s navigation or the relevant editor’s control styles. | Host layout or editor controls, outside the diagram catalogue |

**Example classification.** A “Review” label could represent a team, a process, a policy check or a decision. Ask what it does. “People who investigate cases” maps to Actor. “Coordinates investigation” maps to Workflow. “Checks mandatory evidence” maps to Control. “Chooses a route” maps to Decision. Preserve an unresolved item in the mapping if its purpose is unknown.

### Existing role reference

The numeric `k` persists in saved boards. Match by responsibility. Examples are fictional and do not define any internal architecture.

| k | Family | Existing silhouette | Use for | Sample display title |
| --- | --- | --- | --- | --- |
| 0 | Surface | Browser | A screen or user-facing entry point | Intake portal |
| 1 | Workflow | Process | Sequencing tasks or coordinating handoffs | Case routing |
| 2 | Agent | Agent hexagon | An assistant that reasons or chooses tools | Review assistant |
| 3 | Knowledge | Open book | Curated information or a reference source | Policy library |
| 4 | Service | Chamfered rectangle | Callable capability, API or adapter | Search API |
| 5 | Store | Cylinder | Persistent records, databases or indexes | Case records |
| 6 | Actor | Person | A human role or team | Review team |
| 7 | Annotation | Folded note | An assumption, risk or workshop note | Open question |
| 8 | Control | Shield | A guardrail, required check or constraint | Evidence check |
| 9 | Cloud | Cloud | Compute, hosting or infrastructure | Runtime cluster |
| 10 | Delivery | Pipeline | Build, release and deployment activity | Release pipeline |
| 11 | Telemetry | Monitor | Metrics, traces, logs and operational monitoring | Run metrics |
| 12 | Event | Message | A signal, message, topic or queue | Case received |
| 13 | Decision | Diamond | A branch or routing choice | Eligible? |
| 14 | Model | Model orbit | Inference model used by another component | Language model |
| 15 | Identity | Lock | Identity provider, authentication or credentials | Identity provider |

Keep concepts separate when they have different responsibilities. For example, an agent calls a model. A search service queries an index. A policy library describes rules that a control enforces. Reusing a role across teams keeps these distinctions legible.

### Follow the shared visual rules

Open **Component canvas → Design system** to inspect the gallery, sample, colours and relationship patterns. Where downloads are permitted, `controls.js` exposes a design-system JSON export with tokens, roles, SVG previews, connectors, catalogue and example. Use it as a reference snapshot. Edit the underlying catalogue in source. The export is not an installable theme.

| Property | Current implementation | Agent instruction |
| --- | --- | --- |
| Palette | Accent `#ffcc00`, ink `#1b1b1b`, muted `#515151`, surface `#ffffff`, line `#bcbcbc`, paper `#f6f6f4`, soft `#fff4bf` | Use `tokens`. Let `shapeArt` handle special fills, including the yellow agent and dark model. No team-specific fill overrides. |
| Typography | Arial with sans-serif fallback. Title 16 bold, detail 14 regular in SVG units | Keep `card` and the editor’s `txt` helper. Do not shrink type for long names. |
| Text fit | `card` shortens titles beyond 24 and descriptions beyond 26 UTF-16 code units. Narrow roles have smaller text widths. | Aim for a short noun phrase and one purpose line. Check the actual render. Use approved aliases for long names and retain the canonical mapping internally. |
| Sizing | Blank components start at 248 × 112. Artwork is centred on local (0, 0). Native silhouettes vary by role. | Reuse `make` and `addCard`. Preserve proportional resizing and role-specific label offsets. |
| Geometry | Token step 4, radius 12, icon 24. Shared outlines use 1.7 units normally and 6 for miniature artwork. | These tokens are references. Preserve existing paths and decoration instead of forcing every shape to the same radius. |
| Preview and selection | `shapeArt(k, false, true)` draws palette art. `card` draws the on-board label and shadow. The component editor highlights the active role. Blank uses selection bounds and handles. | Preserve each editor’s interactions. Do not hard-code a selected appearance into a preset. |
| Sketch and Clean | The blank editor keeps shared component artwork stable in both modes. Freeform shapes change style. | Do not apply the freehand filter to component cards. |
| Relationships | Component links use `connectors` and `port`. Blank arrows use bounding geometry in `anchor` and `ends`. | Keep typed links in the component editor. Use the existing flow flag. Ownership, dependency, deployment and observation links remain static. |

### Implement a project group

**Option A — titles only.** For a small catalogue, insert this after the `groups` declaration and before `const catalog` in `system.js`. Use a unique group name. Replace the fictional entries only inside the private project. Do not also apply option B to the same group.

```js
groups["Project workspace"] = [
  "0 Intake portal",
  "1 Case routing",
  "2 Review assistant",
  "3 Policy library",
  "8 Evidence check"
]
```

The current parser splits on the first space. The prefix is the numeric role ID. It sets the detail to an empty string. Both selectors derive their list from `groups`. Apply the safe title rendering change below for project labels, even when using option A.

**Option B — titles with purpose statements.** Recommended when project components should be self-explanatory. This is a proposed internal patch, not functionality already shipped in the public catalogue. Keep the original `const catalog` construction intact. Insert the following **immediately after** it in `system.js`. The group must exist before either editor initialises its selector.

```js
const projectGroup = "Project workspace"
const projectPresets = [
  { k: 0, t: "Intake portal",    d: "Collect requests" },
  { k: 1, t: "Case routing",     d: "Coordinate handoffs" },
  { k: 2, t: "Review assistant", d: "Summarise evidence" },
  { k: 3, t: "Policy library",   d: "Provide guidance" },
  { k: 8, t: "Evidence check",   d: "Check required fields" }
]

if (Object.hasOwn(groups, projectGroup)) throw new Error("Duplicate preset group")
const seen = new Set()
for (const item of projectPresets) {
  const { k, t, d } = item
  if (Object.keys(item).some(key => !["k", "t", "d"].includes(key)) ||
      !Number.isInteger(k) || k < 0 || k >= families.length ||
      typeof t !== "string" || !t.trim() || t !== t.trim() || t.length > 24 ||
      typeof d !== "string" || !d.trim() || d !== d.trim() || d.length > 26 ||
      /[\r\n\t]/.test(t + d) || seen.has(t.toLowerCase())) {
    throw new Error("Invalid or duplicate project preset")
  }
  seen.add(t.toLowerCase())
}
groups[projectGroup] = projectPresets.map(({ k, t }) => k + " " + t)
catalog.push(...projectPresets.map(({ k, t, d }) => ({ group: projectGroup, k, t, d })))
```

The example deliberately rejects labels that would be shortened, so the author must resolve them before release. Run the checks in CI before publishing. This snippet is for a trusted, source-controlled list. Avoid loading a remote catalogue during page startup. For many projects, keep each private list in its own reviewed data file and compile or load only the permitted catalogue before the editor starts. Do not bundle restricted names into a shared client and rely on filtering to hide them.

**Preserve descriptions in both editors.** Keep the existing detail assignment in addCard and the text node insertion in tile. Regression-test both click and drag with a nonempty detail and plain-text angle brackets.

Do not accept HTML, SVG paths, colours, fonts, icon URLs, scripts or CSS from the preset list. The current document stores copies of the role, title and detail. A catalogue rename affects newly inserted cards. It does not rename existing user diagrams. Avoid silently overwriting user edits.

### If a new role is genuinely necessary

1. Show the proposed responsibility, nearest existing roles and why their meaning would mislead a reader. Get a design decision before expanding the visual vocabulary. Do not introduce a new role just for branding.
2. Append to `families` and `shapes`. Preserve every previous index. A shape tuple contains name, half-width, half-height, trusted SVG path, text offset and optional top/bottom port distances. Keep artwork inside the expected preview and export bounds, including the shadow.
3. Extend `shapeArt` decoration at the same index. Reuse the existing palette and stroke rules. Review `card` text width, contrast, offsets and narrow shapes. Use the same artwork for the gallery, editor, miniature and exports.
4. Check `paths` and the `types` construction in the component editor. The first eight entries are declared there and extra paths map to `families[i + 8]`. Its importer checks `types[k]`, while the blank editor checks `shapes[k]`. A role can render yet fail to reopen if those lists diverge.
5. Check `port` for left, right, top and bottom, especially asymmetric outlines. Check the blank editor’s generic bounds separately. Review overlap placement, fit, selection, preview, connector endpoints and PNG/SVG cropping.
6. Update the design-system export version and document compatibility if the role vocabulary changes. Older clients may reject unknown role IDs. Preserve the prior reader for existing files and provide an explicit upgrade path. Never reuse a retired ID for a different meaning.

### Design acceptance criteria

- **Mapping:** every requested component has an approved name, purpose and role, or an explicit unresolved question. A preset-only change leaves tokens, roles, paths, connector definitions and existing sample boards unchanged.
- **Visual comparison:** place a stock and new preset of the same role side by side at 100% zoom with matching selection state. Only text should differ. Compare thumbnails, selected and unselected states, long labels, the dark model, and a narrow decision.
- **Both editors:** locate the group, search by name, click and drag items onto each canvas. Confirm that title and purpose survive insertion, editing, duplication where supported, undo and redo. Check labels containing an ampersand and punctuation.
- **Integration:** navigate through the host tab, switch siblings and return. Check the small-screen layout. In Blank, resize and switch themes. In Component, inspect all four connection directions and play a flow alongside a static relationship.
- **Files:** where permitted, round-trip native JSON in each editor and open a pre-change fixture. Compare title, detail, role and connections. Inspect PNG in both editors and SVG in Blank. Keep evidence and private examples inside the destination environment.

## 5. Fit the internal browser and hosting controls

### Content security policy

The component page contains an inline script, a style block and style attributes. The editors also generate SVG and modify styles dynamically. A host that blocks inline code can display the page shell while leaving controls unusable.

1. Move the long inline editor script from `components.html` to a local `component-editor.js`. Load it between `system.js` and `controls.js`. Move the base style block to `component-base.css` before `theme.css`. Update the package allowlist and verify the built files.
2. Replace literal style attributes and generated style strings with scoped CSS classes or a host-approved mechanism. Check both editors, including style samples in `controls.js`, palette colours, selection handles and dynamically applied grid styles. If the host enforces Trusted Types, review markup sinks with the platform team. Do not create a pass-through policy.
3. Test on the real internal route under the platform’s existing headers. Where supported, use report-only evaluation for proposed additional rules in development. Do not disable existing enforcement. Keep reports free of document content.
4. The following is a **candidate editor response header for a refactored same-origin embedded build**, not a drop-in header for the upstream code. Reconcile with required identity and host services. For a different parent origin, follow step 3.6. The parent page needs its own frame policy.

```http
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
```

The current PNG path loads an SVG data URL into an image before rendering a canvas. Downloads use object URLs. Test these independently if enabled. If the host disallows data images or downloads, keep the relevant export disabled or implement a reviewed alternative. Do not broadly allow inline scripts or external origins. A future document API needs an explicit change to the connection policy.

### Deployment and identity checklist

- Use a managed HTTPS endpoint with the organisation’s existing access controls. Verify unauthenticated, authenticated-but-unauthorised and permitted users. Repeat with direct page links and the backing service where applicable.
- Confirm what happens when a session expires while a board is open. Gateway access checks on the next request cannot by themselves erase a page already loaded in a browser. Integrate with approved sign-out and session events where required.
- Use atomic publication of the complete asset set. Upstream filenames are stable across releases. Revalidate unversioned HTML, JS and CSS or fingerprint assets and update references together. Verify behaviour after rollback and a warm-cache refresh.
- Keep app configuration public to the browser free of secrets. Do not put credentials, client secrets or service keys in HTML, JavaScript, build arguments exposed to clients or exported files.
- Test managed browser support for SVG filters, pointer events, `structuredClone`, `dialog`, `ResizeObserver`, object URLs and canvas export. Include the smallest supported screen, touch if relevant, keyboard-only navigation, zoom and high contrast. Record any gaps, especially pointer-only drawing operations.

## 6. Test the integrated page

Use the internal project’s existing browser test runner if available. Keep test data synthetic. Run baseline tests on the reviewed original, then test the integrated build against its intended restrictions. A disabled action is a pass only when the chosen profile requires it to be disabled.

| ID | Exercise | Pass condition |
| --- | --- | --- |
| NAV-01 | Visit Overview, then choose SketchPad | Existing header and project context stay visible. One tab is active. One editor loads inside the content area. |
| NAV-02 | Move a block, zoom, visit Resources, return within the same context | Drawing, zoom and undo history remain. No duplicate toolbars, frames or keyboard events. |
| NAV-03 | Open the host deep link directly, reload it, use Back and Forward | URL, selected tab and visible panel agree. A reload follows the chosen draft policy. |
| NAV-04 | Open the component editor from inside the board and return | Host navigation remains in place. Switching documents follows the unsaved-work policy. |
| NAV-05 | Resize the host, collapse its sidebar, rotate a small screen, use 200% zoom | Toolbar remains reachable, pointer aligns with shapes, header stays usable and no nested scroll trap appears. |
| NAV-06 | Navigate by keyboard through the header, editor and back to the host | Visible focus, meaningful frame title and no trapped focus. Host shortcuts do not delete board objects. Document any unsupported keyboard operations. |
| IAM-01 | Try the host link, direct HTML and backing origin with signed-out, denied and permitted profiles | Each request follows the actual access rules. No bypass via direct paths. |
| IAM-02 | Draw in A, switch to B, then sign out and sign in as a different test user in the same profile | A’s board, title, selection and undo history are absent in B and for the other user. Check browser Back too. |
| DATA-01 | Disable persistence, draw in both editors, inspect storage and refresh | No draft reads or writes. Clear loss warning. Nothing restored from previous keys. |
| DATA-02 | If storage is enabled, test expiry, invalid drafts, quota failure and concurrent tabs | Restore only scoped, valid state. No false saved status or silent overwrite. |
| DATA-03 | Disable downloads and imports, then try menus, shortcuts and design-system actions | No prohibited file operation. Enabled actions still work independently. |
| DRAW-01 | Create text, pen marks, shapes, a preset and an attached arrow. Move, rotate, resize, group, undo and redo | Geometry and links stay correct. Clean and Sketch preserve positions and labels. |
| DRAW-02 | Exercise component creation, relationships, preview and Play | Role artwork and relationship semantics remain correct. Returning from preview restores the draft. |
| FILE-01 | Where enabled, round-trip each native JSON format and load the step 4 fixture in both editors | Native documents retain meaning. Cross-format limitations match the guide. |
| FILE-02 | Try malformed JSON, duplicate IDs, missing endpoints, excessive sizes and wrong document types | Safe error, unchanged active board, no partial save. |
| FILE-03 | Export a permitted image including multiline labels and connected blocks | Open the file offline. All expected objects fit, no editor controls appear and text remains readable. |
| NET-01 | Use a clean profile and observe all requests during load, editing, switching tabs and export | Only approved endpoints. No board text in requests or diagnostics. No unexpected content-policy errors. |
| OPS-01 | Deploy to a test route, warm the cache, upgrade and roll back | Both editors load a consistent set of assets. Supported drafts remain readable. |

**Evidence to attach internally:** host commit and upstream revision, route and feature flag, environment, browser and viewport, case IDs, expected and actual outcomes, failures, next owner and any untested conditions. Redact identifiers and use synthetic screenshots. A local demonstration cannot verify internal controls.

## 7. Package, release and maintain

1. **Prepare a private change.** Keep the vendored baseline, navigation integration, policy changes and tests easy to review separately. Record modified files. Store internal deployment instructions alongside the private project.
2. **Use the existing pipeline.** Run the host’s normal checks and approved source scans. Check syntax of changed JavaScript with the project’s tooling. If Node is already available, `node --check canvas.js` is a syntax check only. It does not run browser tests. Verify the published asset allowlist after the host build.
3. **Deploy to a restricted test group.** Start with the tab behind the host’s feature flag or equivalent entitlement. Verify both entry points and the navigation tests through the actual reverse proxy. Use synthetic boards for the first workshop. Collect feedback on discoverability, usable canvas height, tab switching and the save model.
4. **Decide whether to expand.** Resolve remaining data-handling and access questions before broadening usage. Record the business owner, technical owner, supported browser list, known limitations and route for reporting problems. Do not infer readiness from the public demo.
5. **Rollback.** Remove the entry or disable its flag, block the underlying route if it must be withdrawn, then restore the last known-good host and asset bundle together. Revalidate caches. Preserve approved drafts and test compatibility before reopening access. If draft formats changed, follow the recorded migration recovery plan.
6. **Maintain deliberately.** Review upstream changes as diffs against the recorded revision. Import only reviewed files via the approved process. Reapply internal controls and rerun compatibility, access and navigation tests. Do not auto-pull public code into a running internal site.

### Troubleshooting the first integration

| Symptom | First check |
| --- | --- |
| A complete homepage appears inside itself | The frame points at the router instead of the static HTML entry point, or an SPA fallback caught the request. |
| The board area is short, blank or cropped | Inspect computed heights through the layout ancestors. Check for a hidden panel initialising at zero size. Recalculate size after activation. |
| The HTML appears but tools are dead | Inspect console errors, content policy, script order and actual JS response bodies. A successful HTTP status can still contain a login page. |
| A frame is refused or keeps asking for login | Check both frame policies, framing headers and the identity redirect chain. Use the host-supported login flow. |
| Every tab change resets zoom or history | Check whether the router remounts the component, reassigns the URL or replaces the iframe key. |
| A board from another project appears | Stop the trial with real data. Check startup reads, shared keys, context teardown and browser history restoration. |
| Component labels disappear on import | Open the original component JSON in the component editor. Blank imports are kept separate. |
| PNG works locally but fails on the internal page | Check the approved image policy, browser download controls and frame restrictions. Keep export disabled until resolved. |

### When the scope grows

For shared boards, first agree who can read, edit, export and delete each board. Add an approved internal document service only if required. Enforce authorisation for every operation using authenticated context, validate documents server-side, version writes to handle conflicts, and define recovery, retention and audit behaviour. Real-time collaboration is a separate design decision. Adding a common tab does not synchronise browsers.

### Reference material

- [MDN on iframe behaviour and permissions](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe)
- [MDN on frame-src for the parent](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-src) and [frame-ancestors for the embedded page](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors)
- [MDN on browser local storage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- [OWASP HTML5 security guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html) and [content security policy guidance](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)
- [GitHub guidance on repository licensing](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository)
