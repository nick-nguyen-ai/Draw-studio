// Run with the workspace test dependencies and a loopback server serving dist.
const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os"),
  { execFileSync } = require("node:child_process");
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sketchpad-"));
  const browser = await chromium.launch({
    executablePath: await (
      await import("@sparticuz/chromium")
    ).default.executablePath(),
    args: ["--no-sandbox"],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1100, height: 500 } });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.setContent(
      '<style>body{margin:0}svg{display:block}</style><svg width="1100" height="500" xmlns="http://www.w3.org/2000/svg"><g stroke="black" fill="white" stroke-width="3"><rect x="30" y="170" width="340" height="160"/><rect x="680" y="170" width="340" height="160"/><path d="M370 250H680"/></g><path d="M680 250L656 242V258Z"/><g font-family="Arial" font-size="42" text-anchor="middle"><text x="200" y="265">Portal</text><text x="850" y="265">Database</text></g></svg>',
    );
    await p.screenshot({ path: path.join(dir, "screen.png") });
    fs.writeFileSync(
      path.join(dir, "flow.mmd"),
      "flowchart LR\nA[Portal] -->|Start| B[AI agent]",
    );
    for (let [name, mode, page] of [
      ["screen.png", "faithful", "blank"],
      ["flow.mmd", "standardised", "components"],
    ]) {
      let output = path.join(dir, page);
      execFileSync("python3", [
        "tools/sketchpad/cli.py",
        path.join(dir, name),
        output,
        "--mode",
        mode,
      ]);
      let json = path.join(output, "diagram.json");
      let report = JSON.parse(
        fs.readFileSync(path.join(output, "report.json")),
      );
      console.log(name, report.nodes, report.edges, report.review);
      assert.equal(report.nodes, 2);
      assert.equal(report.edges, 1);
      await p.goto("http://127.0.0.1:8123/");
      await p.setInputFiles("#file", json);
      await p.waitForURL(new RegExp(page + "[.]html[?]board="));
      await p.reload();
      await p.locator("#studioBtn").click();
      await p.getByRole("button", { name: "Code & handoff" }).click();
      let actual = JSON.parse(await p.inputValue("#sourceText"));
      assert.deepEqual(actual, JSON.parse(fs.readFileSync(json)));
      assert.equal(actual.nodes[0].t, "Portal");
      assert.equal(
        actual.nodes[1].t,
        page === "blank" ? "Database" : "AI agent",
      );
      console.log("Native editor round trip OK", page);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
})();
