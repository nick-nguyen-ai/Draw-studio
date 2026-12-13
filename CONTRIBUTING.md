# Contribute a Draw Studio template

Use this workflow to submit an editable diagram from any folder. The only files in a new template are a native diagram and its searchable metadata. No app server, public file upload service or editor changes are needed. This workflow validates the repository collection. The next build automatically indexes validated entries.

## Choose a collection

Use `shared-draws/individuals/<owner>/<slug>/` for contributors and `shared-draws/teams/<team>/<slug>/` for teams. Pass `--owner example` or `--owner example --team` to prepare. Reserve `templates/<slug>/` for curated starters. IDs use lowercase letters, digits and single hyphens. Names identify collections and confer no permissions. Title uniqueness applies within each collection.

Alternatively open Studio → Contribute a template and download meta.json and diagram.json into the indicated folder. Inspect both files, run the checker and build, then submit only that pair. A board backup contains additional information and cannot be substituted for diagram.json.

## For Claude Code and Codex

Install the reviewed [draw-studio-contribute](skills/draw-studio-contribute/SKILL.md) directory once in your personal skills directory on the machine where you run the agent. Use the approved internal copy for work. Copy the folder containing SKILL.md, not the entire repository.

| Client | User-level location | Invocation |
| --- | --- | --- |
| Claude Code | ~/.claude/skills/draw-studio-contribute/SKILL.md | /draw-studio-contribute |
| Codex | ~/.agents/skills/draw-studio-contribute/SKILL.md | $draw-studio-contribute |

Set DRAW_STUDIO_REPO to the authorised OWNER/REPO or HOST/OWNER/REPO in your own environment or name the destination in the request. The skill has no default public destination. The CLI path uses Python 3.10+, Git and authenticated GitHub CLI. The user does not need a permanent clone. The agent uses a disposable checkout and only stages the two template files. If the client limits filesystem access, grant access only to the intended source and working folder.

Example request from any working directory:

> Prepare a reusable workflow template from my Downloads/request.json. Use the configured repository and show the destination, diagram and checks before publishing.

Then, when the content and audience are appropriate:

> Open a pull request with those two files. Report the URL and CI result. Leave merging to a maintainer.

The validator reads native Blank and Component editor JSON. Images, Mermaid and other formats must first be reconstructed as editable Draw Studio JSON and reviewed. This is agent-assisted conversion, not a lossless importer. Never submit private, production or customer information to a public repo. Review the complete file before upload, including hidden notes. CI starts after upload.

## Manual submission or local troubleshooting

From a clean checkout of the approved destination, on a new branch, use an absolute source path. On Windows use the equivalent Python launcher and native paths.

```sh
python3 -I tools/diagrams.py prepare "/path/to/export.json" review-flow --title "Review flow" --summary "Adapt the approval steps for a workshop." --category workflow
python3 -I tools/diagrams.py check
python3 -I tools/diagrams.py test
```

Use a unique lowercase kebab-case ID up to 64 characters. Categories are architecture, workflow, workshop, data and other. The command creates templates/review-flow/meta.json and templates/review-flow/diagram.json. It refuses to overwrite an existing ID. For an intentional update edit the existing pair and rerun check. The metadata version denotes the format. Git records revisions.

Inspect the [sample metadata](templates/request-review/meta.json) and [editable diagram](templates/request-review/diagram.json). Open diagram.json in the editor named by meta.json. Verify names, links, visual fit and reuse value. Commit only the two files. Submit a PR to main describing purpose, source editor, conversion caveats, content review and tests. Keep code or policy changes separate from template PRs.

## Review standards

| Enforced by tools/diagrams.py | Requires human review |
| --- | --- |
| Folder contents, no symlinks, metadata, unique title and ID | Does a similar template already exist under a different name? |
| Native format, supported fields, finite geometry, valid IDs and endpoints | Does the diagram convey the right meaning and direction? |
| Existing 16 component roles and 10 relationship types, component title/detail limits of 24/26 UTF-16 units and edge labels up to 18 | Does the role match its purpose? Are labels legible, aligned and unclipped? |
| Supported tools, fonts, line weights, hex colours, point limits and simple markup and URL checks | Are colours useful and accessible? Is all content approved for this audience? |
| At most 1,000 objects, 1,000,000 diagram bytes, 4,096 metadata bytes, 10,000 points per pen stroke and 50,000 total | Does the template work on the supported devices? |

These contribution limits are intentionally narrower than the general editor import limits. The checker does not certify confidentiality, ownership or visual quality. Use the [design guide](README.md#design-guide-for-project-components) for role selection. Never put executable extensions in a template.

## Maintainer setup

1. Enable GitHub Actions with an approved runner and checkout action. The included workflow uses a GitHub-hosted Linux runner. Adapt the runner label and action source to the internal environment if needed. No deployment credentials are required.
2. After the initial tooling PR, every PR targeting main checks the merged catalogue with the base branch validator, then runs the candidate checker and regression tests. A template PR mixed with other files fails. Checks run on main pushes as well. The initial tooling PR bootstraps the checker and sample together.
3. In repository Settings, create an active branch ruleset for main. Require a pull request, at least one independent approval and the **Validate diagrams** status check from GitHub Actions. Require up-to-date branches or configure merge queue checks separately. Restrict bypass and direct pushes according to repository policy. A workflow on its own cannot enforce a merge block.
4. Assign trusted reviewers for .github/workflows/, tools/, skills/ and design rules. Protect the ownership file itself and require owner review where supported. The workflow file is part of the proposed change, so review it independently. Do not run untrusted PR code with privileged tokens or secrets.
5. Verify enforcement on a disposable PR with a dangling endpoint. Confirm the check fails and merge is blocked, fix it and confirm a passing check still needs review. Keep workflow and review evidence in the destination project.

To extend roles, adjust the editor and validator together in a tooling-only PR, add tests, merge it first, then submit the new templates separately. No direct writes to main are needed for contributors.
