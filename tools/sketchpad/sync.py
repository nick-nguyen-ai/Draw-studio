"""Cross-repository SketchPad publishing. Explicit global destination, local plan first."""

import argparse
import base64
import html
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import urlsplit
from uuid import uuid4

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import diagrams
import publications as pub
from diagrams import require


def run(args, data=None):
    result = subprocess.run(args, input=data, capture_output=True, timeout=90, cwd=HERE)
    if result.returncode:
        raise ValueError(
            f"{args[0]} failed. Check installation, access and destination. No automatic retries."
        )
    return result.stdout


def config():
    path = Path.home() / ".config/sketchpad/sync.json"
    require(path.exists(), "Configure ~/.config/sketchpad/sync.json first")
    c = diagrams.read(path, 16384)
    diagrams.fields(c, "host repository pages namespace sources", "allow_public")
    require(
        re.fullmatch(r"[A-Za-z0-9.-]+", c["host"])
        and re.fullmatch(r"[A-Za-z0-9_-]+/[A-Za-z0-9_.-]+", c["repository"]),
        "Invalid GitHub destination",
    )
    require(
        re.fullmatch(
            r"https://[A-Za-z0-9.-]+(?::[0-9]+)?(?:/[A-Za-z0-9._~-]+)*/?", c["pages"]
        )
        and ".." not in c["pages"],
        "Use a trusted HTTPS base URL",
    )
    require(
        type(c["sources"]) is list and all(isinstance(s, str) for s in c["sources"]),
        "Provide allowed source repositories",
    )
    if not c.get("allow_public") is True:
        require(
            c["host"].lower() != "github.com"
            and not urlsplit(c["pages"]).hostname.endswith("github.io"),
            "Public GitHub is disabled",
        )
    pub.check_key(c["namespace"] + "/sample")
    return c


def inside(root, name):
    require(
        isinstance(name, str)
        and name
        and not Path(name).is_absolute()
        and not Path(name).drive
        and not any(p.lower() in ("..", ".git") for p in Path(name).parts),
        "Use a repository-relative path",
    )
    p = root
    for part in Path(name).parts:
        p = p / part
        require(not p.is_symlink() and p.resolve() == p, "No links in sync paths")
    require(p != root and p.is_relative_to(root), "Path outside project")
    return p


def origin(root, c):
    require(root.is_absolute() and root.is_dir(), "Use an absolute project root")

    def git(*args):
        return run(["git", "-C", str(root), *args]).decode().strip()

    require(
        Path(git("rev-parse", "--show-toplevel")).resolve() == root,
        "Provide the Git repository root",
    )
    url = git("remote", "get-url", "origin")
    m = re.fullmatch(
        r"(?:https://|git@|ssh://git@)([A-Za-z0-9.-]+)[:/]([A-Za-z0-9_-]+/[A-Za-z0-9_.-]+)",
        url,
    )
    require(
        m and m[1].lower() == c["host"].lower(),
        "Source origin must match the configured host",
    )
    repo = m[2].removesuffix(".git")
    allowed = {s.lower() for s in c["sources"]}
    require(
        repo.lower() in allowed or repo.lower().split("/")[0] + "/*" in allowed,
        "Source repository outside allowlist",
    )
    require(repo.lower() != c["repository"].lower(), "Use a separate source repository")
    return repo


def links(pages, key, rev, pinned=False):
    pub.check_key(key)
    require(pub.REV.fullmatch(rev), "Invalid revision")
    base = pages.rstrip("/")
    url = base + "/viewer.html?id=" + key + ("&v=" + rev if pinned else "")
    image = base + "/synced/" + key + ("/v/" + rev if pinned else "") + "/preview.png"
    return dict(
        image=image,
        view=url,
        edit=url + "&edit=1",
        markdown=f"![SketchPad diagram]({image})\n\n[View interactive diagram]({url}) · [Edit a copy]({url}&edit=1)",
        iframe=f'<iframe title="SketchPad diagram" src="{html.escape(url)}" width="100%" height="520" loading="lazy" allowfullscreen></iframe>',
    )


def inject(text, key, markdown):
    start = f"<!-- sketchpad:{key} -->"
    end = f"<!-- /sketchpad:{key} -->"
    nl = "\r\n" if "\r\n" in text else "\n"
    block = start + nl + markdown.replace("\n", nl) + nl + end
    if start not in text and end not in text:
        return (
            text
            + ("" if not text else nl if text.endswith("\n") else nl * 2)
            + block
            + nl
        )
    require(
        text.count(start) == text.count(end) == 1
        and text.index(start) < text.index(end),
        "Malformed or duplicate sync markers",
    )
    a, b = text.index(start), text.index(end)
    require("<!--" not in text[a + len(start) : b], "Nested sync markers")
    return text[:a] + block + text[b + len(end) :]


def board_from(path):
    if path.suffix.lower() == ".json":
        obj = diagrams.read(path)
        if isinstance(obj, dict) and obj.get("studio") == 2:
            obj = obj["data"]
        if (
            isinstance(obj, dict)
            and "nodes" in obj
            and (
                "sketch" in obj
                or (
                    isinstance(obj["nodes"], list)
                    and obj["nodes"]
                    and isinstance(obj["nodes"][0], dict)
                    and "t" in obj["nodes"][0]
                )
            )
        ):
            return obj, []
    require(
        path.suffix.lower()
        in (".json", ".csv", ".mmd", ".mermaid", ".png", ".jpg", ".jpeg", ".xlsx"),
        "Unsupported source. Provide a reviewed native board.",
    )
    import cli

    result = cli.run(path, "standardised")
    return result["board"], result["report"].get("review", [])


def render(board):
    png = run(["node", str(HERE / "render.cjs")], pub.canonical(board))
    require(len(png) <= 8_000_000, "Preview too large")
    pub.validate_png(png)
    return png


class GitHub:
    def __init__(self, c):
        self.c = c
        self.base = "repos/" + c["repository"]

    def api(self, path="", body=None, raw=False):
        args = ["gh", "api", "--hostname", self.c["host"], path]
        if body is not None:
            args += ["--method", "POST", "--input", "-"]
        if raw:
            args += ["-H", "Accept: application/vnd.github.raw+json"]
        data = run(args, pub.canonical(body) if body is not None else None)
        return data if raw else json.loads(data)

    def snapshot(self, source):
        dest = self.api(self.base)
        src = self.api("repos/" + source)
        for entry, name in [(dest, self.c["repository"]), (src, source)]:
            require(
                entry.get("visibility") in ("private", "internal", "public"),
                "Unknown repository visibility",
            )
            require(
                entry["full_name"].lower() == name.lower(),
                "Unexpected repository identity",
            )
        require(dest["default_branch"] == "main", "Central repository must use main")
        if dest.get("visibility") == "public" or not dest.get("private", True):
            require(
                self.c.get("allow_public") is True
                and src.get("visibility") == "public",
                "Public destination blocked for this source",
            )
        if src.get("visibility") == "private":
            require(
                dest.get("visibility") == "private",
                "Private sources require a private central repository",
            )
        commit = self.api(self.base + "/commits/main")
        self.head = commit["sha"]
        self.tree = commit["commit"]["tree"]["sha"]
        index = json.loads(
            self.api(
                self.base + "/contents/synced/index.json?ref=" + self.head, raw=True
            )
        )
        require(type(index) is dict, "Invalid central index")
        return index

    def submit(self, key, rev, files):
        branch = "sync/" + key + "-" + uuid4().hex[:10]
        changes = []
        blobs = {}
        for path, content in files.items():
            if content not in blobs:
                blobs[content] = self.api(
                    self.base + "/git/blobs",
                    {
                        "content": base64.b64encode(content).decode(),
                        "encoding": "base64",
                    },
                )["sha"]
            changes.append(
                dict(path=path, sha=blobs[content], mode="100644", type="blob")
            )
        tree = self.api(
            self.base + "/git/trees", dict(base_tree=self.tree, tree=changes)
        )
        title = "Sync diagram " + key + " · " + rev[:12]
        commit = self.api(
            self.base + "/git/commits",
            dict(tree=tree["sha"], parents=[self.head], message=title),
        )
        self.api(
            self.base + "/git/refs", dict(ref="refs/heads/" + branch, sha=commit["sha"])
        )
        try:
            return self.api(
                self.base + "/pulls",
                dict(
                    base="main",
                    head=branch,
                    title=title,
                    body="Review the editable board, preview and audience before merging.",
                ),
            )["html_url"]
        except Exception as error:
            raise ValueError(
                "Branch created. Open a PR from " + branch + " before retrying."
            ) from error


def atomic(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
        f.write(data)
    tmp = Path(f.name)
    try:
        if path.exists():
            tmp.chmod(path.stat().st_mode & 0o777)
        tmp.replace(path)
    finally:
        tmp.unlink(missing_ok=True)


def sync(
    project,
    source,
    slug=None,
    title=None,
    summary=None,
    category=None,
    readme=None,
    pinned=None,
    board=None,
    publish=None,
    previous=None,
):
    """Plan locally or submit exactly the previously reviewed plan."""
    c = config()
    require(Path(project).is_absolute(), "Use an absolute project path")
    root = Path(project).resolve()
    repo = origin(root, c)
    src = inside(root, source)
    require(
        src.is_file() and src.stat().st_size <= 12_000_000,
        "Select one source file up to 12 MB",
    )
    name = src.relative_to(root).as_posix()
    manifest = inside(root, ".sketchpad/sync.json")
    require(manifest != src, "Select a diagram file")
    original = (
        manifest.read_bytes()
        if manifest.exists() and manifest.stat().st_size <= 1000000
        else None
    )
    mapping = diagrams.read(manifest) if manifest.exists() else {}
    require(type(mapping) is dict, "Invalid local mapping")
    old = mapping.get(name, {})
    require(type(old) is dict, "Invalid source mapping")
    slug = slug or old.get("slug")
    require(slug, "Supply a stable slug on first sync")
    key = c["namespace"] + "/" + slug
    pub.check_key(key)
    dest = c["host"] + "/" + c["repository"]
    if old:
        require(
            old["destination"] == dest and old["key"] == key,
            "Destination or ID changed. Review the mapping first.",
        )
    require(
        not any(k != name and v.get("key") == key for k, v in mapping.items()),
        "Another source already owns this ID",
    )
    readme = readme if readme is not None else old.get("readme", "")
    pinned = pinned if pinned is not None else old.get("pinned", False)
    source_hash = pub.digest(src.read_bytes())
    if board is None and old.get("board"):
        require(
            old["source_hash"] == source_hash,
            "Source changed. Supply an updated reviewed board.",
        )
        board = old["board"]
    target = inside(root, board) if board else src
    if board:
        require(
            target.suffix.lower() == ".json" and target != manifest,
            "Provide a reviewed JSON file",
        )
    native, issues = board_from(target)
    editor = diagrams.validate(native)
    meta = dict(
        version=1,
        title=title or old.get("title") or slug,
        summary=summary or old.get("summary") or "Reusable diagram",
        category=category or old.get("category") or "architecture",
        editor=editor,
    )
    diagrams.validate_entry(slug, meta, native)
    require(len(pub.canonical(native)) <= 1_000_000, "Board exceeds 1 MB")
    rev = pub.revision(meta, native)
    selected = links(c["pages"], key, rev, pinned)
    expected = previous or old.get("revision")
    if expected:
        require(pub.REV.fullmatch(expected), "Invalid previous revision")
    docs = {}
    if readme:
        doc = inside(root, readme)
        require(
            doc.suffix.lower() in (".md", ".markdown")
            and doc.is_file()
            and doc.stat().st_size <= 5_000_000
            and doc != src,
            "Choose an existing Markdown document",
        )
        before = doc.read_bytes()
        after = inject(before.decode("utf8"), key, selected["markdown"]).encode()
        docs = dict(path=readme, hash=pub.digest(before))
    png = render(native)
    token = pub.digest(
        pub.canonical(
            [
                repo,
                dest,
                key,
                rev,
                pub.digest(png),
                source_hash,
                expected,
                docs,
                selected,
                board,
                name,
                original and pub.digest(original),
            ]
        )
    )
    result = dict(
        source=name,
        repository=repo,
        destination=dest,
        key=key,
        revision=rev,
        review=issues,
        links=selected,
        plan=token,
        previous=expected,
        readme=readme,
        metadata=meta,
    )
    if not publish:
        preview = Path(tempfile.mkdtemp(prefix="sketchpad-plan-"))
        (preview / "preview.png").write_bytes(png)
        (preview / "diagram.json").write_bytes(pub.canonical(native))
        return dict(
            result,
            status="planned",
            preview=str(preview / "preview.png"),
            diagram=str(preview / "diagram.json"),
        )
    require(publish == token, "Inputs changed. Review a fresh plan.")
    require(pub.digest(src.read_bytes()) == source_hash, "Source changed during sync")
    remote = GitHub(c)
    index = remote.snapshot(repo)
    current = index.get(key, {}).get("revision")
    if current != rev:
        require(
            current == expected,
            "Central revision changed or ID taken. Compare the published diagram before updating.",
        )
        parent = "synced/" + key
        version = parent + "/v/" + rev
        index[key] = dict(meta, revision=rev)
        files = {
            version + "/meta.json": pub.canonical(meta),
            version + "/diagram.json": pub.canonical(native),
            version + "/preview.png": png,
            parent + "/preview.png": png,
            "synced/index.json": (
                json.dumps(index, sort_keys=True, indent=2, ensure_ascii=False) + "\n"
            ).encode(),
        }
        pr = remote.submit(key, rev, files)
        result.update(status="pending", pull_request=pr)
    else:
        result.update(status="already published")
    mapping[name] = dict(
        key=key,
        slug=slug,
        destination=dest,
        source_hash=source_hash,
        readme=readme,
        pinned=pinned,
        board=board,
        revision=rev,
        **meta,
    )
    if result.get("pull_request"):
        mapping[name]["pull_request"] = result["pull_request"]
    elif old.get("pull_request"):
        mapping[name]["pull_request"] = old["pull_request"]
    require(
        (manifest.read_bytes() if manifest.exists() else None) == original,
        "Mapping changed during sync. Reconcile before retrying.",
    )
    atomic(manifest, pub.canonical(mapping))
    if readme and after != before:
        require(
            doc.read_bytes() == before, "README changed during sync. Rerun after merge."
        )
        atomic(doc, after)
    return result


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("source")
    p.add_argument("--project", default=str(Path.cwd()))
    for name in (
        "slug",
        "title",
        "summary",
        "category",
        "readme",
        "board",
        "publish",
        "previous",
    ):
        p.add_argument("--" + name)
    p.add_argument("--pinned", action=argparse.BooleanOptionalAction, default=None)
    try:
        print(json.dumps(sync(**vars(p.parse_args())), indent=2))
    except (ValueError, OSError, subprocess.SubprocessError) as e:
        p.exit(1, str(e) + "\n")
