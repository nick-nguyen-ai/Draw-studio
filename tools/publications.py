"""Validation shared by the trusted sync client, CI and static build."""

import hashlib
import json
import re
import struct
import subprocess
import zlib
from pathlib import Path

import diagrams
from diagrams import require

KEY = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*/[a-z0-9]+(?:-[a-z0-9]+)*")
REV = re.compile("[0-9a-f]{64}")


def canonical(obj):
    return (
        json.dumps(
            obj,
            sort_keys=True,
            separators=(",", ":"),
            ensure_ascii=False,
            allow_nan=False,
        )
        + "\n"
    ).encode()


def digest(data):
    return hashlib.sha256(data).hexdigest()


def check_key(key):
    require(
        isinstance(key, str)
        and KEY.fullmatch(key)
        and all(len(part) <= 64 for part in key.split("/")),
        "Invalid publication ID",
    )


def revision(meta, board):
    return digest(canonical([meta, board]))


def validate_png(data):
    require(data.startswith(b"\x89PNG\r\n\x1a\n"), "Expected a PNG preview")
    offset = 8
    seen = False
    while offset + 12 <= len(data):
        size, tag = struct.unpack_from(">I4s", data, offset)
        end = offset + 8 + size
        require(
            end + 4 <= len(data)
            and tag in (b"IHDR", b"IDAT", b"IEND", b"sRGB", b"gAMA", b"cHRM"),
            "Unexpected preview data",
        )
        require(
            zlib.crc32(data[offset + 4 : end])
            == int.from_bytes(data[end : end + 4], "big"),
            "Invalid PNG chunk",
        )
        if offset == 8 or tag == b"IHDR":
            require(offset == 8 and tag == b"IHDR" and size == 13, "Invalid PNG header")
            w, h = struct.unpack_from(">II", data, offset + 8)
            require(0 < w <= 4096 and 0 < h <= 4096, "Oversized preview")
        if tag == b"IDAT":
            seen = True
        offset = end + 4
        if tag == b"IEND":
            require(offset == len(data) and not size and seen, "Invalid preview end")
            return
    raise ValueError("Incomplete PNG")


def exact(folder, names):
    require(
        not folder.is_symlink() and folder.is_dir(), "Invalid publication directory"
    )
    require(
        {p.name for p in folder.iterdir()} == set(names), "Unexpected publication files"
    )


def image(path):
    require(
        not path.is_symlink() and path.is_file() and path.stat().st_size <= 8_000_000,
        "Invalid preview file",
    )
    data = path.read_bytes()
    validate_png(data)
    return data


def check(root=Path("."), base=None):
    folder = root / "synced"
    require(folder.is_dir() and not folder.is_symlink(), "Missing synced directory")
    index = diagrams.read(folder / "index.json", 5_000_000)
    require(type(index) is dict, "Invalid sync index")
    tree = {}
    for key in index:
        check_key(key)
        team, slug = key.split("/")
        tree.setdefault(team, []).append(slug)
    exact(folder, ["index.json", *tree])
    for team, slugs in tree.items():
        exact(folder / team, slugs)
    for key, row in index.items():
        parent = folder / key
        exact(parent, ["preview.png", "v"])
        versions = parent / "v"
        require(not versions.is_symlink() and versions.is_dir(), "Invalid versions")
        latest = image(parent / "preview.png")
        require(
            type(row) is dict
            and isinstance(row.get("revision"), str)
            and REV.fullmatch(row["revision"]),
            "Invalid revision",
        )
        require((versions / row["revision"]).is_dir(), "Unknown current revision")
        for dest in versions.iterdir():
            exact(dest, ["diagram.json", "meta.json", "preview.png"])
            doc = diagrams.read(dest / "diagram.json")
            meta = diagrams.read(dest / "meta.json", 4096)
            diagrams.validate_entry(key.split("/")[1], meta, doc)
            require(dest.name == revision(meta, doc), "Incorrect content revision")
            png = image(dest / "preview.png")
            if dest.name == row["revision"]:
                require(
                    row == dict(meta, revision=dest.name) and png == latest,
                    "Stale publication index or preview",
                )
    if base:
        files = subprocess.check_output(
            ["git", "diff", "--no-renames", "--name-only", "-z", base, "HEAD"]
        ).split(b"\0")
        changed = [p for p in files if p]
        if any(p.lower().startswith(b"synced/") for p in changed):
            require(
                all(p.startswith(b"synced/") for p in changed),
                "Submit sync data separately",
            )
            removed = subprocess.check_output(
                [
                    "git",
                    "diff",
                    "--no-renames",
                    "--name-only",
                    "--diff-filter=MDT",
                    base,
                    "HEAD",
                    "--",
                    "synced/*/*/v/**",
                ]
            )
            require(not removed, "Published revisions are immutable")
    return index
