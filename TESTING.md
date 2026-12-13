# SketchPad 2 · Personal walkthrough

Use fictional content. Start in a desktop browser. Press **Ctrl / Cmd + K** in either editor to search SketchPad tools.

| Try | Expected result |
| --- | --- |
| 1. Search for Exception handoff and star it | It appears in Favourites. A template link opens the source example as a fresh copy. |
| 2. Select Use a copy twice | Two independent local boards. Change one and reopen the other in My boards. |
| 3. Edit an exception owner and click Play | The component editor retains roles, descriptions and relationship labels. |
| 4. Open Team retrospective | Move notes, select several with Shift, align or group them, switch Clean and Sketch. |
| 5. Start a blank board | Draw shapes, connect them, double-click or select and press Enter for labels. Select a connector for Elbow. Enable snap and drag near a block centre to see guides. |
| 6. Open Layers and Add swimlanes | Unlock a lane to move it. Move an object to the front or back of its group. |
| 7. Select one shape, Copy style, select another, Paste style | Styling changes without changing text. Undo reverses it. |
| 8. Open Libraries and create a preset | Try “6 &#124; Review team &#124; Check requests”. Find it in both editors. Export the library and use workspace Import to inspect it before saving. |
| 9. Search Community | Both individual and team examples can be previewed. Copies stay local. |
| 10. Rename, save a checkpoint, then Find & replace | Restore the named checkpoint. Up to eight per board. Undo covers diagram edits only. |
| 11. Open a board in two tabs | After saving an edit in the first, editing in the second should create a separate copy. Avoid truly simultaneous edits. |
| 12. Try Auto layout and Show minimap | Click the map to centre the view. Layout targets ungrouped connected graphs, up to 500 blocks. |
| 13. Open Linked pages | Create a child in either editor and return to its parent. Each page is also an independent board. |
| 14. Open Diagram checks | Inspect repeated labels, disconnected nodes, readability hints and loose lines. |
| 15. Open Code & handoff | Copy Mermaid or Markdown. Edit JSON or paste the example below and select Preview, then Open as new. The previous board stays available. |
| 16. Open AI prompt | Review text locally. No AI service is called. Clipboard use requires browser permission. |
| 17. Open Presentation | Zoom to a detail, add the current view, add notes and reorder views. Present with arrow keys and Escape. Notes appear on screen if opened. |
| 18. Export | Compare PNG, SVG and Print all slides / PDF. Use the browser print dialog to save PDF. |
| 19. Try Board backup and Import | Restore a board with its presentation views and notes. Native JSON preserves diagram data only. Save linked boards separately. |
| 20. Try Contribute a template | Generate two JSON files and copy review instructions. Confirm the target folder and review the data before a PR. |

```mermaid
flowchart LR
  A[Request] --> B[Review]
  B -->|Complete| C[Finish]
  B -->|Missing details| D[Ask for information]
  D --> B
```

The flowchart subset accepts one node or connection per line. Use simple identifiers, square labels, arrows and optional pipe labels. Preview approximates the layout. Mermaid loses freehand strokes, coordinates, styling and role metadata. Unsupported syntax should show an error. Keep native JSON.

## Test notes

Record the browser, editor, template, steps, expected result and actual result. Check whether the problem persists after reopening. Use fictional reproductions only. Save a backup before clearing site data or changing origins.

For automated smoke tests, serve the built dist directory on loopback port 8123. Run `node tests/workspace.cjs` with Playwright and @sparticuz/chromium in a disposable Linux test environment. This harness uses a sandbox-disabled test browser for local synthetic fixtures only. It is separate from the shipped runtime.
