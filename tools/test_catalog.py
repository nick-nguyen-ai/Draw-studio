"""Integration tests in a disposable repository. No network required."""
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

def run(*args, reject=False):
    result = subprocess.run(args, capture_output=True, text=True)
    if bool(result.returncode) != reject:
        raise RuntimeError(str(args) + result.stderr + result.stdout)

with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    shutil.copytree("templates/request-review", root/"templates/example")
    shutil.copy("tools/diagrams.py", root)
    import os
    os.chdir(root)
    check = (sys.executable, "-I", "diagrams.py")
    prepare = (*check, "prepare", "templates/example/diagram.json", "demo",
               "--title", "Reuse demo", "--summary", "Try this flow.", "--category", "workflow")
    run("git", "init", "-q")
    def commit():
        run("git", "add", ".")
        run("git", "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-qm", "fixture")
    commit()
    for args in [("--owner", "example"), ("--owner", "example", "--team")]:
        run(*prepare, *args)
        run(*prepare, *args, reject=True)
    run(*prepare, "--owner", "../escape", reject=True)
    commit()
    run(*check, "check", "--base", "HEAD~1")
    path = Path("shared-draws/individuals/example/demo")
    shutil.copytree(path, path.parent/"duplicate")
    run(*check, "check", reject=True)
    shutil.rmtree(path.parent/"duplicate")
    (path/"extra").touch()
    run(*check, "check", reject=True)
    (path/"extra").unlink()
    (path.parent/"link").symlink_to(path.resolve(), target_is_directory=True)
    run(*check, "check", reject=True)
    (path.parent/"link").unlink()
    Path("other.txt").touch()
    commit()
    run(*check, "check", "--base", "HEAD~2", reject=True)
    print("Contribution fixtures passed")
