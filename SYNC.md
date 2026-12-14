# Publish a diagram from another repository

Keep the original in your project. SketchPad hosts the editable copy, PNG and version history. Your project needs a Git origin and a selected file. A README, project website and local SketchPad checkout inside each project are all optional.

## Try it

After the one-time setup, open any allowed project in your coding assistant and ask for a plan.

> Use sketchpad-sync on docs/review.mmd. Call it Request review, with slug request-review. Show me the preview and the proposed README.md section. Wait for my approval before publishing.

Check the labels, arrow directions, JSON, destination and readers. After approval the assistant can open a central PR and update the local project. Wait for merge and the static site build. Review the local diff before committing it. Later ask “Use sketchpad-update to refresh docs/review.mmd and show me what changed.”

| What readers need | What to use |
| --- | --- |
| A picture in Markdown | The generated PNG link. Some authenticated sites block external image proxies. Use a link or an approved local PNG in that case. |
| Interactive viewing | **View interactive diagram** opens the central viewer with zoom, drag, arrow keys, fit, fullscreen where available and a details list. |
| Editing | **Edit a copy** opens an independent board in the matching editor. Export the edited board and run another reviewed sync to publish changes. |
| An existing project website | Copy the returned iframe into an authorised HTML page if both sites allow framing. Otherwise use the view link. GitHub README files use Markdown links. |
| An approved release | Choose pinned links. Default latest links follow the most recently published revision after caches refresh. |

## One-time setup per workstation

1. Use the [installation guide](README.md#install-skills-and-mcp) with a reviewed full checkout in a stable directory. Copy the new skills and register the local MCP server at user scope in each client. Restart the client. Use a separate approved installation and destination for bank work.
2. From the trusted checkout install Node.js 22, an approved local Chrome browser, Git and GitHub CLI through your software channel. Run `npm install --prefix tools/sketchpad --no-save --no-package-lock --ignore-scripts playwright-core@1.62.1` using your approved registry. The renderer uses local browser files. For Edge set `SKETCHPAD_CHANNEL=msedge` or set `SKETCHPAD_BROWSER` to an approved executable path in the launching process. Ensure the MCP process inherits these settings and can find node, git and gh. No browser download is needed.
3. Authenticate GitHub CLI for the configured host using your organisation's process. Check `gh auth status --hostname github.example.test`. The user needs repository metadata access for both projects plus content and PR write access at the central destination. Credentials stay in the credential manager. Planning needs no GitHub API call.
4. Create **~/.config/sketchpad/sync.json** under the user's home directory, including on Windows. Replace these fictional values. Keep this file outside project control.

```json
{
  "host": "github.example.test",
  "repository": "platform/sketchpad",
  "pages": "https://pages.example.test/sketchpad",
  "namespace": "platform",
  "sources": ["team/project-a", "approved-team/*"],
  "allow_public": false
}
```

The source origin must use HTTPS or standard Git SSH on the same host. An exact repository allowlist is preferable. The central default branch must be main. Deploy the updated static site including synced/index.json, enable community in config.js and enforce the required reviews and checks. Verify access to the site and raw files separately with an authorised and unauthorised account. Private repositories can have different readers. Use separate destinations for different audiences. Anyone with access to the site assets can retrieve every published revision, even with gallery features disabled.

Public GitHub requires explicit allow_public true, including for github.com sources. Public destinations accept only public source repositories. Private sources require a private destination. Keep bank data and names out of the public installation. Never assume the repository visibility check proves the site has the same access controls.

## CLI alternative

Run from the source Git root. Use the Python interpreter from the trusted installation. On Windows call the same script with PowerShell's call operator and absolute paths.

```sh
sync_script="$SKETCHPAD_HOME/tools/sketchpad/sync.py"
"$python" "$sync_script" docs/review.mmd --slug request-review --title "Request review" --readme README.md
# After inspecting the plan, repeat the exact command with its plan digest
"$python" "$sync_script" docs/review.mmd --slug request-review --title "Request review" --readme README.md --publish REVIEWED_DIGEST
# After merge, plan a refresh
"$python" "$sync_script" docs/review.mmd
```

MCP exposes the same operation as sync_diagram. Supply an absolute project root and relative source. Options use the CLI names without dashes. Omit publish to plan. A plan writes temporary preview.png and diagram.json files. Remove those temporary copies when finished. The digest detects changes to the inputs, rendered preview, links and documentation. It cannot establish human consent. Keep tool approvals enabled and require independent PR review.

- Native SketchPad JSON, editor backups, supported Mermaid flowcharts, graph JSON, CSV, XLSX, PNG and JPEG use the existing import paths. OCR needs Tesseract and is approximate. Use `--board docs/reviewed.json` with a corrected native board for complex images. Supply it again after changing the original. The original binary stays local. The reconstructed content can still contain confidential details.
- Use `--category workflow`, architecture, workshop, data or other. Choose a unique namespace and slug using lowercase letters, digits and internal hyphens. Use `--pinned` or `--no-pinned` to change link mode. A pinned block advances only when explicitly resynced. Previously copied pinned URLs remain stable.
- The source mapping at .sketchpad/sync.json records paths, fingerprints, destination, revision and options. Commit this mapping with your reviewed documentation to share updates across machines. A marked Markdown block is inserted or replaced only in the selected document. Moving the document or disabling updates leaves the old block for manual review.
- The central PR contains synced/index.json, synced/TEAM/SLUG/preview.png and a version folder under v/REVISION with diagram.json, preview.png and meta.json. CI checks structure, board format, immutable versions, preview consistency and the index. Reviewers must compare PNG and board visually. Keep CODEOWNERS and branch protection aligned to team ownership.
- Repeating unchanged content after merge skips the PR. While pending, wait for the existing PR. For a closed PR or conflicting edit, compare the central index and correct the mapping after review. Use `--previous CURRENT_REVISION` only after reconciling changes. A first publication with no central entry requires removal of its failed mapping after review. Never delete historical revisions as a routine rollback. Point consumers to an earlier pin or submit a reviewed correction. For accidental disclosure follow the internal incident process including history and caches.

## Verify an internal port

Run `python tools/sketchpad/test_stdio.py` and `python tools/sketchpad/test_sync.py` with the configured Python environment from the trusted checkout. The latter uses two disposable repositories, a real MCP plan, simulated GitHub responses, a static server on loopback and a browser. Then test one fictional diagram on the approved internal host. Verify access, PR validation, Pages paths, copy editing, pinned links and a second update before onboarding staff.
