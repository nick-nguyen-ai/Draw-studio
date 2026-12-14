# Technical Sketch library

A native vector illustration pack for SketchPad's **Blank canvas**, inspired by the visual vocabulary in [LangChain RAG from Scratch](https://github.com/langchain-ai/rag-from-scratch). No original raster illustrations have been copied; all artwork is composed from editable SketchPad primitives.

## Use
- Open **Libraries** in the desktop toolbar, or **Components → Design libraries…** on smaller screens.
- Choose Technical Sketch, Classic, or Technology. Use search and category filters.
- Click a symbol to insert it near the centre of the board. New symbols are offset when they would coincide with existing objects.
- Drag any part of a grouped symbol to move it. Drag the lower-right selection handle to resize the whole group proportionally. Use Ctrl/Cmd+D to duplicate, Ctrl/Cmd+Shift+G to ungroup, then select individual primitives to edit text, lines and colour. Regroup when done.
- The Clean and Sketch canvas modes remain independent of the library choice. Existing boards and JSON schema are unchanged.
- Save JSON to keep editable objects, or export SVG/PNG for publication.

## Scope
52 presets across AI & agents, data & retrieval, flow & systems, boundaries and annotations. Classic presets and existing technology logos remain available. Handwritten font appearance depends on installed system fonts, and outlines are original vector approximations, not pixel-identical copies.

The library works in Blank canvas, which supports free placement of grouped native primitives. The separate Component canvas continues to use its existing structured-card design system. The existing Arrow tool attaches to individual primitives rather than a semantic group-level connection port; grouped illustrations are not a new node type.

## Extending
Add a named preset via `item(name, category, draw)` in `technical-sketch.js`. Use the local primitive helpers (`rect`, `circle`, `path`, `curve`, `text`, `label`, `base`), and preserve the native board schema. Maintain unique names, positive shape sizes, valid colours and consistent label positioning. All parts of a preset share a newly generated group ID.

## Verification
The PR browser workflow builds the static distribution, checks all 52 presets through the browser validator, validates the generated native board using the contribution checker, exercises library switching, grouped editing, undo/redo, JSON import and SVG/PNG exports, and runs the existing blank-editing regression suite. It uploads screenshots and exported files for visual review. The screenshots are visual evidence, not an automated guarantee of aesthetic similarity.
