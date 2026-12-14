# Technical Sketch library

A native vector illustration pack for SketchPad's **Blank canvas**, inspired by the visual vocabulary in [LangChain RAG from Scratch](https://github.com/langchain-ai/rag-from-scratch). No original raster illustrations have been copied; all artwork is composed from editable SketchPad primitives.

## Use
- Open **Libraries** in the desktop toolbar, or **Components → Design libraries…** on smaller screens.
- Choose Technical Sketch, Classic, or Technology. Use search and category filters.
- Click a symbol to insert it near the centre of the board. New symbols are offset when they would coincide with existing objects.
- Drag any part of a grouped symbol to move it. Drag the lower-right selection handle to resize the whole group proportionally. Use Ctrl/Cmd+D to duplicate, Ctrl/Cmd+Shift+G to ungroup, then select individual primitives to edit text, lines and colour. Regroup when done.
- The Clean and Sketch canvas modes remain independent of the library choice. Existing boards remain readable. New native symbols include an optional stable preset ID for discovery.
- Save JSON to keep editable objects, or export SVG/PNG for publication.

## Scope
52 presets across AI & agents, data & retrieval, flow & systems, boundaries and annotations. Classic presets and existing technology logos remain available. Handwritten font appearance depends on installed system fonts, and outlines are original vector approximations, not pixel-identical copies.

The library works in Blank canvas, which supports free placement of grouped native primitives. The separate Component canvas continues to use its existing structured-card design system. The existing Arrow tool attaches to individual primitives rather than a semantic group-level connection port; grouped illustrations are not a new node type.

## Extending
Add a named preset via `item(name, category, draw)` in `technical-sketch.js`. Use the local primitive helpers (`rect`, `circle`, `path`, `curve`, `text`, `label`, `base`), and preserve the native board schema. Maintain unique names, positive shape sizes, valid colours and consistent label positioning. All parts of a preset share a newly generated group ID.

## Verification
The PR browser workflow builds the static distribution, checks all 52 presets through the browser validator, validates the generated native board using the contribution checker, exercises library switching, grouped editing, undo/redo, JSON import and SVG/PNG exports, and runs the existing blank-editing regression suite. It uploads screenshots and exported files for visual review. The screenshots are visual evidence, not an automated guarantee of aesthetic similarity.

## Intelligent component discovery
The Technical Sketch picker indexes all 52 concepts using names, aliases, descriptions and categories. Exact names and aliases rank ahead of token and prefix matches. The catalogue uses 84 curated directional relationships, with a plain-language explanation for every edge. Selecting a complete tagged illustration exposes at most three related components in the existing Properties panel; "Explore related" opens the fuller list. Concepts not already on the current board are preferred. No automatic insertion occurs.

Five workflow-based collections help users browse by purpose (RAG, agentic workflow, safety and approval, asynchronous operations, knowledge systems). The picker also rotates underused concepts across categories and remembers five recently inserted presets locally. It records only preset IDs and insertion counts; no diagram text or network telemetry. When local persistence is disabled, discovery history is session-only.

The optional `preset` field on native primitives is a stable concept identifier, not a rendered label. It persists through resize, duplicate, save and import. Legacy untagged groups remain editable but do not get inferred recommendations. Mixed groups and ungrouped primitives do not receive group-level suggestions. Both editors search the three libraries together. The 84 relationships and local discovery history belong to Technical Sketch. Selected Classic titles and roles and technology IDs are mapped to the same concepts in discovery-ui.js. A renamed Classic card may lose its match. No relationship is inferred for an unmapped product.

To add a Technical Sketch preset, register its stable ID, aliases and description in `sketch-discovery.js` as well as its drawing in `technical-sketch.js`. Add meaningful graph edges and update coverage tests. Do not rename existing concept IDs. Relationships are curated, not learned from usage; local usage affects discovery exposure, not the factual relationship graph. The index is entirely deterministic and offline.

## Search and placement

Type a collection name to get the same members as its chip. The shared search shows a short list per library with expansion controls. In Component Canvas the sketch links open a separate Blank Canvas with only a catalogue ID or collection name in the URL. The local MCP builder accepts Classic and Technology preset inputs. A sketch ID is metadata for a group of native primitives, not a supported MCP builder preset.

Group recognition compares a shared preset, group membership and the counts of each primitive kind. Replacing a part with another of the same kind can still pass this check. Use the original preset when reconstructing a damaged illustration. Alternative representations add a separate item.

Automatic placement uses neighbouring group bounds and a margin in board units. It ignores wires and enclosing rectangular backgrounds. Manual drops may overlap deliberately. The discovery regression suite exercises all 127 initially offered pairs on a centred single-group fixture, a blocked neighbour inside a container, the five collections, mobile headings, both search surfaces and cross-editor links.
