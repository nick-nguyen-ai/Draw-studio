# Draw Studio

[Try the blank canvas](https://nick-nguyen-ai.github.io/Draw-studio/) · [Try the component editor](https://nick-nguyen-ai.github.io/Draw-studio/components.html) · [Internal adoption guide](#internal-adoption-guide) · [Coding agent brief](#coding-agent-brief) · [Project component design](#design-guide-for-project-components)

**Use synthetic examples on the public demo.** Keep internal diagrams, project names, configuration and changes in your approved environment. The public website is not required to run the software internally.

## Using the editors

- **Blank canvas** — Pick a tool and click to place it or drag to size it. Hold Shift for a square or circle. Double-click a shape to edit its label. Drag an arrow between two objects to connect them. Try **Clean** and **Sketch** on the same board. **Components** adds presets without leaving the board.
- **Navigation and editing** — Hold Space and drag to pan, scroll to zoom and press F to fit. Drag across empty space or Shift-click to select several objects. Use Ctrl or Cmd with G to group, Shift + G to ungroup, D to duplicate and Z to undo. Press Escape to return to selection. Open **?** for more shortcuts.
- **Component canvas** — Open the Draw Studio menu and choose **Component canvas**. Use **Create component** to customise a role. Choose **Connect**, select two blocks and edit the line to change the relationship. **Play** illustrates direction only. **View original** previews the example. **Back to draft** restores edits.
- **Saving** — Each editor has one separate browser draft. Switching editors does not transfer the open document. Export JSON for an editable copy before replacing a draft. PNG is a snapshot. Blank canvas also exports SVG. See [document compatibility](#document-compatibility) before moving data between editors.

# Internal adoption guide

**Recommended first delivery:** add **Draw Studio** as a top navigation tab inside an existing personal, group, team or project page. Keep the current site header and render the editor in the content area below it. Keep the two editors and shared component catalogue. Start with synthetic data and one in-memory board per user and context in each editor. Enable storage, imports and downloads individually when their handling is agreed. The code in this repository still has local saving, import and download enabled.

An employee can open the same application as a colleague without sharing the same board. This repository contains no identity service, permissions engine, document database, sync server, AI service or live co-editing. If a workshop needs only one facilitator, screen sharing can cover the first trial.

**Integrating into an existing site?** Go to [step 3](#3-add-draw-studio-to-an-existing-page) for a complete HTML, CSS and JavaScript example, a React layout pattern, route mapping and project-switch behaviour.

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
Adopt Draw Studio in the current internal project using the attached or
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
   fixtures. Then implement a restricted pilot using steps 3–5. Prefer
   existing internal services. Do not introduce a backend, CDN, analytics,
   agent framework or package manager solely for this pilot.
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

### Source intake

1. Use an approved mirror, reviewed archive or permitted repository checkout. If external Git access is blocked, use the organisation’s source intake process. The build and running app need no connection to GitHub.
2. Record the upstream URL, reviewed revision, date, reviewer and any licence or ownership decision in the private project. The reference code for this guide is [revision 6a598eca](https://github.com/nick-nguyen-ai/Draw-studio/tree/6a598eca1f0fc75b19b1f60bfb0a535df62415d6). That revision predates this README update. No licence file was included in that snapshot. Confirm reuse rights with the owner through your normal process.
3. Inspect the source before running it. Keep the destination repository private. Copy only the runtime files below. Exclude Git history, personal settings, exported boards and credentials. Check `git remote -v` locally before pushing any changes. Do not attach an internal checkout to the public repository as a writable remote.
4. Compare the unmodified files with the digest list below. Hashes establish byte equality to the listed snapshot. They do not establish approval or trust. If a digest differs, inspect the diff and record whether it is a different revision or line-ending conversion. Keep downstream changes as separate commits.

### Runtime source map

| File | Purpose | What to preserve |
| --- | --- | --- |
| `index.html` | Blank board, toolbars, dialogs, file picker and link to the component editor | Element IDs, relative URLs and script order |
| `canvas.css` | Blank editor layout, grid, panels and responsive toolbar | Full viewport and touch behaviour |
| `canvas.js` | Blank board model, drawing, history, selection, components, import and export | `make`, `render`, `art`, `draw`, `validate`, `save` and file handlers |
| `components.html` | Original editor, embedded styles, inline editor logic, sample, storage, import and PNG | Extract inline code for a restrictive host. Retain its position in the load order. |
| `controls.js` | Catalogue, custom role builder, component and design-system downloads, flow playback | Depends on the component editor globals |
| `theme.css` | Component editor styling | Load after the original base styles |
| `system.js` | Tokens, role families, catalogue, SVG art, ports and connector definitions | Shared by both editors. Keep numeric identifiers stable. |

Both pages use **classic scripts**. The blank page loads `system.js` then `canvas.js`. The component page loads `system.js`, its embedded editor logic, then `controls.js`. The editor supplies helpers such as `txt` and `esc` to shared drawing functions. Keep scripts in order after the markup. Do not add `async`, switch individual scripts to modules or concatenate both editors into one global scope without refactoring their dependencies.

<details>
<summary>Reference SHA-256 digests for the seven original runtime files</summary>

```text
11a5046249e8191f1827f8771ee5134fb22f9d7cef84eac54e23ef2e56b7b749  canvas.js
9e4352379a8d7456206af44dd577bf9430c01b8e84e828940abf8be49af1ea27  controls.js
c1c611f3a983d29a8eac32d51e77fc2d1ac5dedeaacfc2d57d99bb145da4f85b  system.js
be3bbce836f0f54c23f005fb3d0e79701ac7795b95e142c005934974ca3b79ac  canvas.css
af64f89e92b137359f9f3af4bd4ff66b3ba20eb3aa728a69435697dd1a4a8b50  theme.css
4d424f62128a2d0ce797791e618fe2a920bc8cb853255f924b28aeda6e44ad24  components.html
b839dcefb33c1ed6217868ec1eb3061535fe370b9c747db7ed7e2a5b6f1236ba  index.html
```

</details>

### Local smoke test on a managed Windows laptop

Use the following in PowerShell from the reviewed source directory. It stages a fresh directory under the OS temporary path and serves only the seven files. Substitute your approved static server if Python is unavailable. No npm install, bundler or database is needed.

```powershell
$ErrorActionPreference = 'Stop'
$source = (Get-Location).Path
$stage = Join-Path ([System.IO.Path]::GetTempPath()) ("draw-studio-" + [guid]::NewGuid())
$web = Join-Path $stage 'draw-studio'
New-Item -ItemType Directory -Path $web -Force | Out-Null
$files = @('index.html','canvas.css','canvas.js','system.js',
           'components.html','theme.css','controls.js')
foreach ($name in $files) {
    $path = Join-Path $source $name
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { throw "Missing $name" }
    Get-FileHash -Algorithm SHA256 -LiteralPath $path
    Copy-Item -LiteralPath $path -Destination $web
}
py -3 -m http.server 8000 --bind 127.0.0.1 --directory $stage
```

Equivalent shell commands for Linux, macOS or an approved development container, from the source directory:

```sh
set -eu
stage="$(mktemp -d)"
mkdir "$stage/draw-studio"
for name in index.html canvas.css canvas.js system.js components.html theme.css controls.js
do
  test -f "$name"
  cp "$name" "$stage/draw-studio/"
done
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$stage"
```

Open [the local blank board](http://127.0.0.1:8000/draw-studio/) and [the local component editor](http://127.0.0.1:8000/draw-studio/components.html). Stop the server with Ctrl+C. This server is for local verification only. If port 8000 is occupied, use another approved port and update both URLs.

On the unchanged build, use **Try an example**, move a connected block, toggle styles and reopen the page. Check that the separate component editor opens and shows its own example. In a clean test profile, inspect Network and Console. Expect local HTML, CSS and JavaScript. SVG namespace strings such as `http://www.w3.org/2000/svg` are identifiers, not a dependency to download. Record any unexpected origin, failed asset or script error.

## 3. Add Draw Studio to an existing page

**Target experience** — Someone opens a team homepage, clicks **Draw Studio** beside Overview and Resources, and starts drawing below the existing header. The host keeps its logo, account menu, project selector, breadcrumbs and active navigation. Switching back to Overview and returning to Draw Studio should keep the same in-progress board for that user and context.

For the current code, use **a host-owned subpage with an embedded internal editor** when framing is allowed. The editor has its own document so its global CSS, IDs, keyboard shortcuts and viewport calculations do not take over the homepage. The host provides the navigation and determines access. Users need no separate bookmark or new browser tab. An iframe isolates layout and event handling. A same-origin iframe does **not** provide a security boundary.

### 3.1 Choose the host pattern

| Existing site | Add to its top navigation | What the selected page should render |
| --- | --- | --- |
| Personal homepage | Overview · Projects · **Draw Studio** | Personal workspace. Resolve the signed-in user before restoring anything. |
| Group or team page | Home · People · Resources · **Draw Studio** | Workspace scoped to that group and user. Group membership does not automatically share boards. |
| Project page | Overview · Delivery · **Draw Studio** · Settings | Workspace scoped to the active project and user. Never show project A’s draft under B’s heading. |
| Existing React, Vue, Angular or other router | One entry in the existing navigation registry | A child route inside the current layout, using the framework’s own link, route guard and active state. |
| CMS or managed portal | An approved page, web part or embed slot | A reviewed internal editor URL if the platform supports it. If scripts or frames are prohibited, use the supported extension mechanism described in 3.6. |

Do not create a second portal, a second navigation bar or a second sign-in flow. Reuse the host’s existing patterns. The three-item navigation below is a **test harness** for a plain HTML host. In an existing project, add only the missing entry, panel and lifecycle logic.

### 3.2 Separate the page users visit from the files the editor loads

| Purpose | Example address |
| --- | --- |
| Existing project overview | `/projects/demo/overview` |
| New route in the same host layout | `/projects/demo/draw-studio` |
| Blank editor document inside that route | `/tools/draw-studio/index.html` |
| Component editor document, opened inside the same frame | `/tools/draw-studio/components.html` |

The names above are placeholders. In a nested deployment derive the base path from the host’s route or asset helper. **Do not set the iframe source to the host subpage itself.** That creates recursive nesting. Never load the public GitHub Pages demo into an internal portal.

1. Find how a neighbouring page such as Resources is registered. Identify its navigation array, route module, layout slot, access check, feature toggle and tests. Trace one deep link from the server to the final rendered view.
2. Copy the seven files together into the host’s static asset directory under `draw-studio/` or use a reviewed internal static origin. Configure the build to copy them unchanged. Add any new files created during hardening. Keep both HTML documents separate from the host’s entry point.
3. Protect both the host route and the underlying static resource paths with existing identity and access controls. Hiding the tab alone is insufficient. Apply the host’s permission check before loading the editor.
4. Register the subpage beside its siblings, inside the parent layout. Reserve the static asset prefix **before** the SPA catch-all. Let a hard refresh of the host subpage load the host router. A request for `canvas.js` must return JavaScript, not the host HTML. A missing asset should return 404.
5. Give the editor the available content area below the header. Set `min-height: 0` on flex/grid ancestors, give the panel a definite height and let the iframe fill it. Leave the host’s global body styles alone. Avoid a hard-coded header height when the top navigation can wrap.
6. Create the frame on first use. Keep the same frame element and URL while switching sibling tabs in the same authorised context. Do not reload it on every click, change its key on every render or hide it by removing it from the DOM. If the host discards route components, use a persistent layout slot or a navigation guard and an approved save mechanism.
7. Preserve the existing editor controls within the frame. If removing duplicate branding, replace only the brand area. Keep a reachable board menu, navigation between editors, export controls where enabled, and an accessible return path. The component editor’s back link is currently attached to its brand.

### 3.3 Working plain HTML example

This example runs under a path prefix with no extra packages. Create these three files in a **temporary host directory**. Put the seven runtime files under its `draw-studio/` child directory. If you ran step 2, the temporary host directory is `$stage`. Leave the server running and open [the example homepage](http://127.0.0.1:8000/home.html). The URL [home.html?view=studio](http://127.0.0.1:8000/home.html?view=studio) opens directly in the editor.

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
      <a href="?view=studio" data-view="studio">Draw Studio</a>
    </nav>
  </header>
  <main id="workspace-main">
    <section id="overview" tabindex="-1"><h1>Overview</h1></section>
    <section id="resources" tabindex="-1" hidden><h1>Resources</h1></section>
    <section id="studio" aria-label="Draw Studio" tabindex="-1" hidden>
      <iframe id="studio-frame" title="Draw Studio drawing workspace"
              data-src="./draw-studio/index.html"></iframe>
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

**Verify the example.** Start on Overview. Select Draw Studio, try an example and zoom in. Select Resources, press Back and check the board and zoom. Press Forward and confirm Resources is active. Reload the direct Studio link. The host header should appear once, the editor should fill the remaining area and the address bar should show the host URL. A full reload starts a new session if memory mode is enabled.

### 3.4 Adapting the example to a real router

Use the existing router instead of copying the example’s History API handlers. Register the new page under the same parent as Overview. Use a route segment such as `draw-studio` and generate its URL from the current project’s trusted route parameters. Keep project identity out of user-editable document data.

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
    <section hidden={!active} className="studio-slot" aria-label="Draw Studio">
      <iframe title="Draw Studio drawing workspace" src={assetUrl} />
    </section>
  )
}
```

Pass a stable, host-controlled asset URL. Give `.studio-slot` and its iframe the same sizing as `#studio` and `#studio-frame` above. Key the slot by the authorised user and workspace context, never by the active sibling tab. Remove the frame on access revocation or logout. For Vue, use a persistent layout with visibility toggling after first activation. For Angular, place the editor in a stable parent alongside the router outlet and toggle visibility. Do not install a new framework just to embed the editor.

### 3.5 Prevent a board from following the wrong user or project

The original keys are shared across paths on the same origin. Embedding the same URL in two project pages does **not** create two independent boards. Neither a different navigation label nor a different iframe ID solves this.

| Transition | Expected behaviour |
| --- | --- |
| Overview → Draw Studio → Overview → Draw Studio, same project | Retain the live frame, board, zoom and undo history. |
| Project A → project B | If permitted, offer to save or discard pending edits before the switch. Tear down A’s frame and in-memory history. Resolve B’s access before creating its workspace. |
| User signs out or access is revoked | Dispose of the frame and clear in-memory data. Apply the approved draft retention rules. Never leave a hidden authorised session running for the next user. |
| Hard refresh or editor switch | The document is recreated. Memory-only work can be lost. Warn before voluntary navigation or add approved persistence. |
| Two people open the same project | Separate drafts by default. Shared editing requires a separately designed storage and authorisation service. |

For the first pilot, disable both legacy storage reads and writes as described in step 4. If adding persistence, scope by environment, tenant where applicable, opaque user ID, workspace type and ID, editor, version and board ID. Never use a display name or a query parameter as proof of access. The current application does not implement this context bridge.

No cross-window protocol is required just to display the editor. If adding unsaved-change reporting or host-driven save, define a minimal versioned contract such as `studio.ready` and `studio.dirtyChanged` with a Boolean flag. Verify the sender window, exact expected origin and payload shape on receipt. Send only to the configured target origin. Remove listeners on teardown. Do not pass credentials, board content or arbitrary navigation commands through the URL. If readiness cannot be verified, show an actionable error. An iframe load event alone is not proof the correct editor or session loaded.

### 3.6 Framing rules and fallback

- **Parent page:** its effective `frame-src` policy must allow the approved editor origin. **Editor responses:** `frame-ancestors` must permit the actual host and any other approved ancestors. Check both editor pages, any `X-Frame-Options` header and the actual response after redirects. Set these at the serving layer. An HTML meta tag cannot supply `frame-ancestors`.
- For a reviewed same-origin deployment, the relevant policy fragments might be `frame-src 'self'` on the parent and `frame-ancestors 'self'` on both editor pages. These are fragments to reconcile with existing headers. Multiple policies can restrict one another. Never substitute a wildcard or remove protections globally.
- For a different internal origin, agree exact allowed origins in both directions. Verify sign-in, cookie behaviour, storage restrictions and any iframe sandbox permissions in the managed browser. Do not embed an interactive sign-in page that the identity provider forbids framing. Use the platform’s supported top-level authentication flow.
- If framing is prohibited, implement a **native child view** inside the same host layout. Move editor initialisation into `mountStudio(container, options)` with a corresponding cleanup function. Scope selectors, IDs, dialogs and CSS to the container. Replace viewport calculations in `coords`, `draw`, `fit` and zoom with the drawing area’s bounding rectangle and a resize observer. Replace global keyboard handlers with focus-aware listeners. Remove observers, timers and listeners on unmount. Preserve both editors’ document formats and test repeated route changes.
- If the CMS supports neither frames nor custom components, ask the platform owner for its supported extension point. A link to an approved internal editor is a temporary fallback and does not meet the embedded-page acceptance criteria.

## 4. Adapt data handling in both editors

### Current data flow

The browser requests static assets, then edits a JavaScript object in memory. Rendering creates SVG in the page. Saved drafts go to browser storage. File import reads a file selected on the device. Download handlers create local files from the model or drawing. This snapshot has no application API that uploads the board. The internal host, browser extensions, injected scripts, telemetry and managed device controls can change the effective data flow. Verify it again after integration.

| Surface | Blank editor | Component editor |
| --- | --- | --- |
| Active state | `doc` and undo/redo snapshots | `model`, `base`, preview and history |
| Persistent draft | `draw-studio-blank-v2` in `canvas.js` | `draw-studio-v1` in `components.html` |
| Restore | Startup reads storage and calls `validate` | Startup parses storage directly. Apply the same validation used for file import before rendering. |
| File picker | `file.onchange` via the element with ID `file` | Handler in `components.html` |
| Downloads | JSON, PNG, SVG and Ctrl/Cmd + S | JSON, PNG, component specification and design-system JSON via `controls.js` |
| Additional inputs | Labels, settings, component drop and keyboard actions | Component properties, role builder, link types and labels |

### Implement a restricted pilot profile

The following interface is a **proposed change**. These flags do not exist upstream. Adapt it to the internal configuration conventions. Browser flags control user experience and are not an authorisation boundary.

```js
// Example internal configuration. No secrets or identity tokens.
const studioPolicy = Object.freeze({
  draftMode: "memory",
  allowJsonImport: false,
  allowJsonExport: false,
  allowPngExport: false,
  allowSvgExport: false,
  allowDesignExport: false
})
```

1. **Centralise policy.** Read reviewed configuration before either editor initialises. Use restrictive defaults if missing or invalid. Do not allow query strings, documents or stored browser preferences to override restrictions.
2. **Use a shared draft adapter.** Introduce `load(editor)`, `save(editor, document)` and `clear(editor)`. Replace direct reads and writes in blank `save()` and startup, component `persist()` and startup. In memory mode, skip all persistent reads and writes, including older keys. Keep undo/redo in the active tab. Do not silently delete existing user drafts during a migration.
3. **Make loss visible.** In memory mode display “Session only — closing or refreshing loses this board”. Remove local-save claims in both editors, status text, Help, import messages and reset confirmation. Warn before leaving a changed board, including switching editors, because navigation replaces the document. Test browser back, reload and sign-out. Avoid promising recovery after a tab closes.
4. **Guard actions as well as buttons.** Check policy before reading a file, generating an image, serialising a download or triggering a keyboard shortcut. Cover the blank export menu, hidden file inputs, Ctrl/Cmd + S, both `download` helpers and the `spec` and `downloadSystem` actions. Treat component/system files as separate export actions. Show a clear explanation when an action is unavailable.
5. **If local persistence is permitted**, use a dedicated origin and a scoped draft namespace for environment, app version, editor and user context. A key prefix is only a naming convention. Agree expiry and explicit clearing, handle quota failure, validate restored values and avoid stale drafts after sign-out or account switching. Clear only app-owned keys, never all storage on a shared origin. Handle multiple tabs to avoid silent overwrites.
6. **Keep sensitive content out of diagnostics.** Exclude diagram titles, labels, freehand data, filenames, JSON, SVG, screenshots, form fields and board contents from analytics, session replay, crash reports, URLs and CI logs. Inspect shared host tooling as well as application code. Capture approved operational metadata only.
7. **Do not promise download prevention from JavaScript alone.** Use the organisation’s approved device and data-handling controls for any stronger boundary. Decide how screenshots, printing, clipboard actions and local files should be treated.

### Document compatibility

| Source | Blank canvas | Component canvas |
| --- | --- | --- |
| Blank JSON | Editable native format. Includes `name`, `sketch` and `nodes`. Lines and arrows are nodes. | No native blank-board importer |
| Component diagram JSON | Converts compatible numeric component IDs to string IDs and edges to plain arrows. Relationship types, labels and animation semantics are lost. Retain the original file. | Native `nodes` and `edges` format. Use this editor for typed relationships. |
| Component or system specification | Treat as a catalogue artefact unless explicitly validated as a diagram | A component specification can represent a one-node diagram. A full design-system export is not a diagram. |
| PNG or SVG | Visual output only | Visual output only |

For a synthetic test, save the following as `sample-components.json` in a **test** directory. Use only where local file import is enabled. In the component editor expect two blocks and a labelled edge. In the blank editor expect the same two blocks joined by an unlabelled arrow.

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

Use the host design system for the navigation tab, page heading and access messages. Use Draw Studio’s shared renderer for everything drawn on the board. A project-specific diagram block does not need its own React component, CSS file or icon library.

### Brief to give the internal coding agent

```text
Add a project catalogue to both Draw Studio editors. Use the approved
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

**Preserve descriptions in both editors.** In `canvas.js`, change the final insertion inside `addCard(item, x, y)` to the following. Preserve the existing positioning loop. Both click and drop call this function. In the original component editor, `add` already copies `item.d`.

```js
insert({
  ...make("Component", x, y, 248, 112, item.t),
  k: item.k,
  d: item.d ?? ""
})
```

**Render titles as text.** In `components.html`, or the extracted `component-editor.js`, find `tile(item)`. The original app appends `t` directly to SVG markup. Replace only that assignment with these statements. Keep the existing append and pointer handlers. The blank palette already escapes its title.

```js
b.innerHTML = '<svg width="46" height="27" viewBox="-130 -65 260 130">' +
  shapeArt(k, false, true) + '</svg>'
b.append(document.createTextNode(t))
```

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
| NAV-01 | Visit Overview, then choose Draw Studio | Existing header and project context stay visible. One tab is active. One editor loads inside the content area. |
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
| Component labels disappear on import | Open the original component JSON in the component editor. Blank conversion does not preserve relationship labels. |
| PNG works locally but fails on the internal page | Check the approved image policy, browser download controls and frame restrictions. Keep export disabled until resolved. |

### When the scope grows

For shared boards, first agree who can read, edit, export and delete each board. Add an approved internal document service only if required. Enforce authorisation for every operation using authenticated context, validate documents server-side, version writes to handle conflicts, and define recovery, retention and audit behaviour. Real-time collaboration is a separate design decision. Adding a common tab does not synchronise browsers.

### Reference material

- [MDN on iframe behaviour and permissions](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe)
- [MDN on frame-src for the parent](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-src) and [frame-ancestors for the embedded page](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors)
- [MDN on browser local storage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- [OWASP HTML5 security guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html) and [content security policy guidance](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)
- [GitHub guidance on repository licensing](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository)
