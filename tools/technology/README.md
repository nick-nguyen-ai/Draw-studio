# Technology catalogue

The browser and Python tools read the same generated catalogue. Each diagram stores a stable ID and display style. Images are rasterised at build time. No diagram supplies executable artwork or an image URL.

## Sources

- [AWS Architecture Icons](https://aws.amazon.com/architecture/icons/) via [aws-icons 3.3.0](https://www.npmjs.com/package/aws-icons/v/3.3.0). The [package licence](../../technology/AWS-icons-LICENSE.txt) covers the wrapper. Review AWS terms for the artwork.
- [SVG Logos](https://icon-sets.iconify.design/logos/) via @iconify-json/logos 1.2.21 and [Simple Icons](https://icon-sets.iconify.design/simple-icons/) via @iconify-json/simple-icons 1.2.107. The collections list CC0. Each record in technology/catalog.js identifies the source file or icon key.
- Names and marks belong to their owners. Check each vendor’s usage guidelines for the intended use and obtain any required permissions. Keep private brand assets and diagrams in a separate internal checkout.

## Regenerate from the repository root

Normal editor users and site builds use the checked-in files. Only maintainers who change the artwork need these dependencies. Use a clean working tree and approved packages.

```sh
npm install --ignore-scripts --no-save --no-package-lock aws-icons@3.3.0 @iconify-json/logos@1.2.21 @iconify-json/simple-icons@1.2.107 @resvg/resvg-js@2.6.2
node tools/technology/generate.cjs
python3 -I tools/build.py
python3 tools/sketchpad/test_import.py
python3 tools/sketchpad/test_stdio.py
```

Use the MCP Python environment for the last command. Serve dist on localhost port 8123 and run `node tests/technology.cjs` with the browser dependencies in TESTING.md.

1. To add an existing brand from the pinned sets, append its display name to the appropriate category line of brands.txt. The middle number is its zero-based role in system.js. Set an explicit key in the generator map when the lookup is ambiguous. Check the actual image, spelling, colour contrast and licence.
2. For an internal-only symbol, use a reviewed, self-contained SVG in your private repository. In generate.cjs, call `put` before the catalogue write with a permanent unique ID, short title t, full name, type Brand, group, role index k, search aliases, source attribution and the trusted SVG string as the second argument. Keep any custom files outside the public site. Never accept arbitrary SVG from board imports.
3. For an AWS update, review changes to IDs and preserve old entries referenced by existing diagrams. Update abbreviations, synonyms and the documented counts as needed. Run the generator and inspect the diff. Test search, reload and exports at desktop and phone widths. Commit the generator, source list, attribution and generated files together, separately from diagram contributions.
