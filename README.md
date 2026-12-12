# Draw Studio

[Open a blank board](https://nick-nguyen-ai.github.io/Draw-studio/) · [Open the component editor](https://nick-nguyen-ai.github.io/Draw-studio/components.html)

Start with **Try an example** or drag a shape onto the dotted canvas. Double-click to edit its label. Hold Shift while drawing to constrain proportions. Drag an arrow from one object to another to link them. Use **Components** to mix architecture presets with sketches. **Clean** and **Sketch** switch the board style while retaining positions and the original component artwork.

- Use the hand tool or Space + drag to pan. Scroll to zoom. Press F to fit.
- Drag across empty space or Shift-click to select multiple objects. Use Ctrl / Cmd + G to group and Shift + Ctrl / Cmd + G to ungroup.
- Press Escape to return to selection. Use the question mark for more shortcuts.
- Export an editable JSON backup before switching browsers, devices or projects. SVG and PNG contain the drawing without the grid and editor controls.

Each editor saves a separate local draft where browser storage is available. No shared storage or real-time collaboration. Use sample data on this public demo.

## Component editor

Use the board menu to open the original component editor for role design, relationship labels and animated flows. **Play** illustrates direction, not execution order. **View original** previews the example and **Back to draft** restores your changes. Import component projects here to preserve flow semantics. Blank canvas imports their layout as components with plain arrows. Blank board JSON opens in the blank editor only.

## Development

Open index.html or run python3 -m http.server 8000 --bind 127.0.0.1 in this directory. No build step or runtime dependencies. GitHub Pages serves the root of main.

The blank editor uses index.html, canvas.css and canvas.js. Both editors share system.js for design tokens, SVG shapes and presets. The original editor uses components.html, theme.css and controls.js.
