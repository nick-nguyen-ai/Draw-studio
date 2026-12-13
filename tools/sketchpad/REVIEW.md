# SketchPad import and MCP | Implementation plan and review brief for Fable

## Product decision

Can a person who sees a diagram in a video, document or worksheet recreate it without manually redrawing the whole thing? Success means the user can inspect and edit individual objects and see which facts are uncertain. The release unit here is a local companion to SketchPad. The existing static website remains usable without it. This implementation is a review branch, with no site rollout or installation on staff devices.

## Implemented architecture

1. The agent reads only the selected material. For an image it can draw on approved vision capabilities, the local OCR draft or both. For text and tables, deterministic parsing is preferred. The user can also supply an explicit graph.
2. The intermediate graph contains string IDs, display labels, optional centre coordinates and typed references. The converter separates label text from identity. Spreadsheet labels are an exception because the two-column input has no IDs. Agent-supplied evidence belongs in a separate local note.
3. A reviewed snapshot of system.js provides 251 named presets, 16 roles, 10 relationship types and shared tokens. The generator executes only trusted project source. IDs are derived from role, group and title. A rename changes an ID. The index supplements all presets with role-level metadata and selected entries with curated aliases. Search uses exact matches, alias matches, token overlap and context. Inspect core.py for thresholds and tie handling. Scores are ranking signals. No embeddings or model endpoint are needed.
4. Graph compilation selects Blank or Component, preserves source labels, emits a separate review report, and calls the repository contribution validator. This is stricter than general editor import. The SVG is an approximate proof. Review original, native board and report together.
5. The local MCP process has ten operations. search_components, get_component, search_templates and get_design_rules retrieve data. get_schema, build_diagram, import_text and validate_diagram handle conversion. render_preview and compare_diagrams aid review. Comparison uses native IDs. It cannot compare an image directly or reconcile unrelated identifiers.
6. The user opens diagram.json through Import. The contribution process is separate. The local companion has no upload, Git or publishing tool. Exclude reports, notes and source documents. The public sample is fictional.

## What passed

| Check | Evidence | Limit |
| --- | --- | --- |
| Clean Python 3.12 environment | Installed the three direct requirements. Nine test methods passed. | Tesseract, DejaVu Sans and Node came from the test host. No managed desktop certification. |
| Catalogue | Regenerated snapshot matched. All 251 title lookups returned their own ID first. Five alias checks passed. | Exact lookup measures consistency. It does not establish accuracy on unseen language. |
| MCP | Real standard-I/O client initialised a subprocess and called all 10 tools. Malformed input returned an error. | The SDK emitted a non-fatal Pydantic settings warning about lifespan. No interactive Claude Code or Codex installation tested. |
| OCR | Raster fixture and browser screenshot both recovered Portal and Database plus one directed link. Reverse and vertical detection checked with transformed geometry. A plain line and a gap yielded no arrow. | Controlled synthetic examples, not representative accuracy. No handwriting or crowded workflow benchmark. |
| Native editing | Chromium imported the screenshot into Blank and a Mermaid graph into Component. After reload, the code panel matched the generated JSON exactly. | No end-to-end corporate browser or file policy test. |
| Tables | CSV and first-sheet XLSX passed. A formula fixture was rejected. | Charts, diagrams embedded in Excel and multiple sheets remain out of scope. |
| Contribution | An isolated copy of the 12-template collection accepted the generated board as the thirteenth entry. Baseline validation and Git fixtures passed. | No actual submission, merge or Pages deployment. |
| Regression | Existing workspace tests passed, including both editors, local storage handling and mobile menu smoke checks. Static output matched the prior build. | No evaluation of assistive technologies or complex mobile editing. |

## Next work in priority order

| ID | Change | Acceptance criterion |
| --- | --- | --- |
| P1 | Evaluate reconstruction using distinct synthetic diagrams and independently annotated reference graphs. Include rotated photos, subtitles, cropped arrows, crossing links, dense tables, repeated labels and illegible regions. | Publish node precision/recall, transcription error, directed-edge precision/recall, reversed links, missed or invented labels, review flags and correction time by source type. Match nodes one-to-one. Count omissions even when flagged. |
| P2 | Add a correction workflow with stable source IDs, explicit unknown endpoints, optional evidence regions and per-link review state. | A reversed edge can be corrected without renumbering other IDs. A missing arrow remains visible in the report. No verified status is inferred from a default. |
| P3 | Measure component ranking against a held-out set with alternative acceptable roles, hard negatives and no valid match. Include a title-only baseline. | Report top-1 and top-3 role and preset accuracy, wrong automatic matches, coverage and abstentions. Tune only on development data. Keep fallback explicit. |
| P4 | Test installation in the target managed environment. Review dependency sourcing, local file permissions, OCR process limits, agent data handling, SDK warning, storage, logs and output retention. | Confirm a clean local install or CLI-only route. Demonstrate no source data leaves the intended boundary. Test malformed input and cancellation. |
| P5 | Improve preview fidelity and handoff. Preserve explicit component details and connector meaning when long text requires Blank. | Compare the native view with the proof for both editors. Flag omitted or shortened text. Keep original JSON recoverable. |
| P6 | Extend to selected PDF pages, PowerPoint objects, draw.io and Excalidraw when fixtures and a clear user workflow exist. | Each adapter must preserve provenance, expose unsupported objects and pass round-trip and malformed-file tests. |

## Questions for independent review

- Which assumptions could make a wrong connection look authoritative? Check the default Request relationship, generic Service fallback and hidden detail fields.
- Is a simpler CLI sufficient for occasional users? Which capabilities actually benefit from repeated MCP queries?
- Where can limits be exceeded before validation? Check archive expansion, OCR input, large graph payloads, malformed IDs, XML escaping and client context limits.
- Which steps would be hard to approve on a managed laptop? Distinguish local tool execution from model processing and approved source handling.
- Which changes should precede broader distribution? For each finding give a reproducible example, user impact, severity and smallest effective fix.

Use [the setup guide](README.md) to repeat the tests. Do not publish diagrams or send source material to external services during review.
