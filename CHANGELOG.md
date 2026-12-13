# SketchPad changelog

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
