"""Offline integration with two disposable Git repos and a simulated GitHub API."""

import asyncio, base64, functools, json, os, shutil, subprocess, sys, tempfile, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from unittest.mock import patch
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
import sync as s

ROOT = s.HERE.parents[1]


def git(folder, *args):
    return subprocess.check_output(
        [
            "git",
            "-C",
            folder,
            "-c",
            "user.email=test@example.test",
            "-c",
            "user.name=Test",
            *args,
        ],
        text=True,
    ).strip()


async def plan(options):
    params = StdioServerParameters(
        command=sys.executable, args=[str(s.HERE / "server.py")], env=dict(os.environ)
    )
    async with stdio_client(params) as (r, w), ClientSession(r, w) as client:
        await client.initialize()
        response = await client.call_tool("sync_diagram", options)
        assert not response.isError, response.content
        return response.structuredContent


def rejects(fn):
    try:
        fn()
    except ValueError:
        return
    raise AssertionError("Expected rejection")


def test(tmp):
    central = tmp / "studio"
    source = tmp / "project"
    source.mkdir()
    os.environ.update(HOME=str(tmp), USERPROFILE=str(tmp))
    cfg = dict(
        host="github.example.test",
        repository="platform/sketchpad",
        namespace="demo",
        pages="https://pages.example.test/studio",
        sources=["team/*"],
    )
    s.atomic(tmp / ".config/sketchpad/sync.json", s.pub.canonical(cfg))
    git(source, "init", "-q")
    git(source, "remote", "add", "origin", "git@github.example.test:team/source.git")
    shutil.copytree(
        ROOT,
        central,
        ignore=shutil.ignore_patterns(
            ".git", "dist", "node_modules", "__pycache__", ".venv"
        ),
    )
    git(central, "init", "-q", "-b", "main")

    def commit():
        git(central, "add", "synced")
        git(central, "commit", "-qm", "test")
        return git(central, "rev-parse", "HEAD")

    commit()
    blobs = {}
    prs = []

    def api(self, path, body=None, raw=False):
        if path in ("repos/team/source", self.base):
            return dict(
                full_name=path[6:],
                default_branch="main",
                private=True,
                visibility="private",
            )
        if path.endswith("/commits/main"):
            return dict(
                sha=git(central, "rev-parse", "HEAD"),
                commit=dict(tree=dict(sha=git(central, "rev-parse", "HEAD^{tree}"))),
            )
        if raw and "/contents/synced/index.json?" in path:
            return (central / "synced/index.json").read_bytes()
        if path.endswith("/git/blobs"):
            data = base64.b64decode(body["content"])
            sha = s.pub.digest(data)
            blobs[sha] = data
            return dict(sha=sha)
        if path.endswith("/git/trees"):
            for entry in body["tree"]:
                assert entry["path"].startswith("synced/")
                s.atomic(central / entry["path"], blobs[entry["sha"]])
            s.pub.check(central)
            git(central, "add", "synced")
            return dict(sha=git(central, "write-tree"))
        if path.endswith("/git/commits"):
            return dict(sha=commit())
        if path.endswith("/git/refs"):
            git(central, "update-ref", body["ref"], body["sha"])
            return {}
        if path.endswith("/pulls"):
            prs.append(body)
            return dict(html_url=cfg["pages"] + "/pull/" + str(len(prs)))
        raise AssertionError(path)

    doc = source / "README.md"
    doc.write_bytes(b"# Existing\r\n")
    file = source / "flow.json"
    shutil.copy(ROOT / "templates/request-review/diagram.json", file)
    options = dict(project=str(source), source=file.name)
    first = dict(**options, slug="flow", title="Initial", readme=doc.name, pinned=True)
    with patch.object(s.GitHub, "api", api):
        draft = asyncio.run(plan(first))
        assert not prs and not (source / ".sketchpad").exists()
        rejects(lambda: s.sync(**first, publish=draft["plan"], summary="Changed"))
        one = s.sync(**first, publish=draft["plan"])
        assert one["status"] == "pending" and one["revision"] in doc.read_text()
        assert (
            s.sync(**options, publish=s.sync(**options)["plan"])["status"]
            == "already published"
        )
        file.write_text(file.read_text().replace("Requester", "Applicant"))
        second = dict(**options, title="Updated", pinned=False)
        two = s.sync(**second)
        rejects(
            lambda: s.sync(
                **second,
                previous="0" * 64,
                publish=s.sync(**second, previous="0" * 64)["plan"],
            )
        )
        s.sync(**second, publish=two["plan"])
        assert (
            doc.read_bytes().startswith(b"# Existing\r\n")
            and doc.read_text().count("<!-- sketchpad:") == 1
            and "&v=" not in doc.read_text()
        )
        rejects(lambda: s.inside(source, "../escape"))
        rejects(lambda: s.inject(doc.read_text() * 2, "demo/flow", "test"))
        shutil.copy(ROOT / "templates/ideas/diagram.json", source / "ideas.json")
        blank = dict(project=str(source), source="ideas.json", slug="ideas")
        s.sync(**blank, publish=s.sync(**blank)["plan"])
        assert len(prs) == 3
    subprocess.run([sys.executable, "-I", "tools/build.py"], cwd=central, check=True)
    subprocess.run(
        [
            sys.executable,
            "-I",
            "-c",
            "import sys;sys.path.insert(0,'tools');import publications;publications.check(base='HEAD~3')",
        ],
        cwd=central,
        check=True,
    )

    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    with ThreadingHTTPServer(
        ("127.0.0.1", 0), functools.partial(Quiet, directory=str(central / "dist"))
    ) as http:
        threading.Thread(target=http.serve_forever, daemon=True).start()
        try:
            subprocess.run(
                [
                    "node",
                    ROOT / "tests/sync.cjs",
                    str(http.server_port),
                    one["revision"],
                ],
                check=True,
            )
        finally:
            http.shutdown()
    print(
        "Two-repo sync, plan via MCP, repeat, stale base, pins, blank and component passed"
    )


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as d:
        test(Path(d))
