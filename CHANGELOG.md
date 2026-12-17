# SketchPad changelog

## 2026-12-17 — Nested arrow targeting and curved connectors

Based on [566fb19](https://github.com/nick-nguyen-ai/Draw-studio/commit/566fb19c69c5e72db65c46613221d3fd653d86ca) after PR #10.

- Port the Blank Canvas changes in `canvas.js`. Arrow and line endpoints now tolerate a seven-screen-pixel miss and prefer nested children to enclosing frames. Dragging across a container keeps the preview on the pointer. Release on its border to attach to it. Highlights show which objects are attached. Drag an existing endpoint to repair an incorrect connection.
- In Properties select Straight, Elbow or Curved. Drag the middle handle to bend a curve. The arrowhead follows the tangent and the label follows the midpoint. Existing straight and elbow paths retain their modes.
- Include the optional signed `curve` field in both `studio.js` and `tools/diagrams.py` validators before contributing boards. Keep the help in `blank.html` and `README.md`. Run `tests/blank-editing.cjs` against the built app and the diagram validation suite. Coverage includes creating A, then B, then C inside B, connecting C to A, edge tolerance, frame release, curve adjustment, persistence and SVG export.

## 2026-12-16 — Blank canvas text alignment

Based on [20711a7](https://github.com/nick-nguyen-ai/Draw-studio/commit/20711a718e123a307d0af34d5dd7873134ce93b6) after PR #9.

- Port the Edit text controls in `blank.html` and `canvas.css`, the editor, properties and SVG rendering changes in `canvas.js`, and style copying in `extras.js`.
- Include both validators in `studio.js` and `tools/diagrams.py` before sharing new boards. Optional `textAlign` accepts left, center and right on text boxes, notes and shape labels. Existing boards default to centre. No migration is needed.
- Run `tests/blank-editing.cjs` and the diagram validation tests. Check multiline alignment, dragged labels, undo, cancellation, reload and export. See the Blank canvas section of `README.md` for usage.

## 2026-12-16 — Blank canvas connectors inside containers

Based on [2ce3d23](https://github.com/nick-nguyen-ai/Draw-studio/commit/2ce3d23522e3be3d1c9979be4130688c3abda59a) after PR #8.

- Port the shared drawing order and endpoint handling in `canvas.js` with the matching Layers list in `extras.js`. Lines and arrows now appear above containers covering their endpoints on the canvas and in new exports. Existing attachments remain intact. No file migration is required.
- Update `blank.html` and `README.md` for Alt or Option to place free endpoints. Drag a handle to reconnect an arrow that was previously attached to the wrong object.
- Run `tests/blank-editing.cjs` against the static build. It checks both directions across two filled containers, movement, text targets, free endpoints and reconnection.

## 2026-12-15 — Cross-repository publishing

Based on [66317e9](https://github.com/nick-nguyen-ai/Draw-studio/commit/66317e975f0d9d8a960083a1360138973f093c6a) after PR #7. See [SYNC.md](SYNC.md) for installation, permissions and tests.

- Port viewer.html, viewer.js, synced/index.json (initialise only if missing), the publication lookup in studio.js, gallery filter in home.js and copy loading and local rendering in extras.js. Keep internal configuration, navigation and existing publications.
- Port tools/publications.py, tools/build.py, tools/sketchpad/{sync.py,render.cjs,server.py,test_stdio.py,test_sync.py}, tests/sync.cjs and both new skill directories. Update the installation guide and ignore node_modules.
- Carry over the trusted base validation in .github/workflows/diagrams.yml or the equivalent internal pipeline. For branch Pages use the updated _config.yml. Ensure synced version metadata is served. Run both integration tests before enabling publication.

## 2026-12-15 — Unified component discovery

Based on [355d389](https://github.com/nick-nguyen-ai/Draw-studio/commit/355d389d4ba9ee401eb51f604cb8e378eed72052) after PR #6.

- Search all three catalogues from either editor. Query a workflow by name, choose a style or expand a section. Technical illustrations open in a separate Blank Canvas tab from Component Canvas. No current board content is passed through the link.
- Accept a suggestion beside its source. Blank Canvas checks group bounds, tries alternate positions, then adjusts the view if required. Manual drops keep their coordinates. No connections are created implicitly.
- Selected mapped cards and technology nodes offer up to three initial recommendations with reasons. Try Bedrock or Vector index. Use **Explore related** for more. This is curated coverage, not a learned model. Technical Sketch also offers alternative representations when mapped.
- Mobile discovery headings are visible. Equal-count rotation now reaches all 52 illustrations. A partial group with the wrong number or kinds of parts no longer triggers recommendations.

### Porting this update

Choose exactly one baseline. Use the smaller update from PR #6 if both sketch scripts already exist with discovery metadata. Use the cumulative change from PR #4 ([fdcec27](https://github.com/nick-nguyen-ai/Draw-studio/commit/fdcec2745d578cc6fd729bb43e96f05ac5c4de1c)) if the internal branch has the blank editing update but neither new library script. For an intermediate or customised checkout, use the matching changes as a reference and merge by section. Never overwrite local catalogues, host navigation, access controls or the local storage configuration.

| Files | Integration points |
| --- | --- |
| blank.html, components.html, tools/build.py | Load sketch-discovery.js, technical-sketch.js and discovery-ui.js in that order. Deploy the three files together. Preserve any internal asset prefixes. |
| discovery-ui.js, controls.js, components.html | Shared search, per-editor insertion, explicit catalogue mappings, related choices and the component selection hook. Extend the mappings for local names. |
| canvas.js | placeSymbols, addCard, tiles, Enter handling and drop. Keep existing Classic drag support. |
| sketch-discovery.js | Collection queries, purpose ranking, edge validation, direction and daily rotation. |
| technical-sketch.js, technology.js, studio.css | Group recognition, suggestions, placement, alternate representations, vendor results, visible headings and result styles. |
| tests/discovery.cjs, tests/blank-editing.cjs | New browser checks plus a zoom-relative drag test. Run discovery after the existing editor browser tests in internal CI. |
| README.md, TECHNICAL_SKETCH.md | User instructions, known boundaries and integration guidance. |

If starting at PR #4, also port the entries below. The portable patches omit repository workflows. Use a clean branch, run `git apply --check FILE.patch` and apply with `git apply FILE.patch` only after a clean check. If a hunk fails, adapt it to the local equivalent. Run the Python checks in the previous entry, serve dist on loopback port 8123 and run the browser suites blank-editing, technical-sketch, discovery, technology and workspace with Node. Verify an internal preset, a legacy board and the host route manually. No new runtime dependency or server is required.

## 2026-12-15 — PRs #5 and #6

- [PR #5](https://github.com/nick-nguyen-ai/Draw-studio/pull/5) introduced 52 editable vector drawings, a design picker, grouped resizing and closed-stroke fills. Port blank.html, canvas.css, canvas.js, technical-sketch.js, tools/build.py and tests/technical-sketch.cjs.
- [PR #6](https://github.com/nick-nguyen-ai/Draw-studio/pull/6) introduced sketch-discovery.js with 84 relationships, five collections and local history. Keep the optional primitive preset ID checks in studio.js and tools/diagrams.py in sync with the runtime. Update the picker, browser tests and build list together. Legacy untagged groups remain editable.

## 2026-12-14 — Blank canvas editing

The baseline is [c6ce878](https://github.com/nick-nguyen-ai/Draw-studio/commit/c6ce8787c102b00b5bf59344045c2e78f7783707), the release with the technology library. This entry covers the single commit titled **Improve blank canvas label placement, nested selection and component search**.

### User changes

- Double-click a shape to add text. Drag its label anywhere it fits. Drag the body to move the shape. Select the parent to expose a label covered by a child. **Centre label** restores the default position. This works on rectangles, rounded rectangles, ellipses, triangles, hexagons, diamonds and notes. Component cards retain their prescribed layouts.
- Press **M** or choose the dashed **Box Select** tool. Start inside a container and drag in either direction to fully enclose the objects you want. Drag any selected object to move the selection. Hold Shift while drawing another box to extend the selection. Select the parent and use **Select with contents** to take everything inside its bounding box. Locked parents offer **Select contents**. Existing groups move as units. Selection is temporary unless you use Ctrl/Cmd + G.
- Search in the header or press **/**. On screens up to 900 px wide, open **Components** for the same field. Both canvases search the shared catalogue by name, group, role, description and aliases such as database and LLM. Click or drag a result, or press Enter for the first one. Escape closes search.

### Port only this update

Start from the reviewed upstream snapshot for this entry. Identify the exact commit by its subject in the imported history. If you only have the two source snapshots, compare the corresponding files below. Keep all internal branding, catalogue entries, paths, security controls, storage settings and host navigation. Apply the relevant hunks to a feature branch, including any equivalent local modules where the source has been split. Do not replace a customised application with the upstream tree.

| File | Sections to port | Purpose |
| --- | --- | --- |
| blank.html | Header input quickFind, panel search and Canvas shortcuts | Expose search and explain gestures |
| canvas.css | Final section starting at Blank canvas label dragging | Cursor, responsive search and panel placement |
| canvas.js | canPlaceLabel, placeLabel, label, draw, properties and pointer handlers | Measure labels, constrain their local position, lift a selected label over children, support undo and reset |
| canvas.js | icons, kinds, keys, tool buttons, enclosed, properties, pointer handlers | Box Select, single-use tool reset, locked objects and group handling |
| canvas.js | library button, tiles, searchField, openSearch, input handlers, group change and onkeydown | Synchronise both fields and support Enter, Escape and slash |
| system.js and controls.js | findPresets and fillTiles | Use one filter for the two editors. Preserve local synonyms and preset data |
| studio.js | validate, before blank shape type checks | Validate optional labelPos during browser imports and restore |
| tools/diagrams.py | blank and test | Keep contribution checks and local MCP validation compatible |
| tests/blank-editing.cjs | New browser regression suite | Run locally against the built site |
| README.md and CHANGELOG.md | Blank canvas manual and this entry | Documentation only |

From a local upstream Git checkout with the baseline available, produce a focused implementation patch. Replace REVISION with the reviewed commit hash from the first command. Run the final two commands in the destination checkout with the patch available there.

```sh
git log --no-merges -1 --format=%H --fixed-strings --grep='Improve blank canvas label placement, nested selection and component search'
git diff c6ce8787c102b00b5bf59344045c2e78f7783707 REVISION -- blank.html canvas.css canvas.js controls.js system.js studio.js tools/diagrams.py tests/blank-editing.cjs > blank-editing.patch
git apply --check blank-editing.patch
git apply blank-editing.patch
```

If the check fails, merge the affected sections individually. Verify the local component catalogue is still intact. Publish the updated HTML, CSS and scripts together after the normal internal build. No additional runtime dependencies, icon changes, backend services or storage migration are required. Existing standalone HTML exports embed their original editor. Import their board JSON into the updated app to use these controls.

### Data and verification

- The optional blank shape field `labelPos: [x, y]` holds finite offsets relative to the shape centre in local axes, as fractions of width and height. Both values must be between −0.5 and 0.5. A missing field uses default placement. Rendering clamps the label to the contour after edits and resizing. Old strict contribution validators reject this new field, so update them before accepting new diagrams.
- Run `python3 -I tools/diagrams.py test`, `python3 -I tools/test_catalog.py` and `python3 -I tools/build.py`. Serve dist at 127.0.0.1 on port 8123. With the test dependencies in TESTING.md run `node tests/blank-editing.cjs`, `node tests/workspace.cjs` and `node tests/technology.cjs`.
- Check a board from before the update. Nest three rectangles, move the parent label into a corner, move the inner two together, then move all three. Undo, reload and inspect SVG export. Search for an internal preset on both canvases and confirm the results agree.
