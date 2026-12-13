const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: await (
      await import("@sparticuz/chromium")
    ).default.executablePath(),
    args: ["--no-sandbox"],
  });
  try {
    const ctx = await browser.newContext({
        viewport: { width: 1360, height: 800 },
      }),
      p = await ctx.newPage(),
      errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e.message.slice(0, 120));
    });
    p.setDefaultTimeout(5000);
    p.on("dialog", (d) =>
      d.accept(d.type() === "prompt" ? "Test title" : undefined),
    );
    const base = process.env.BASE_URL || "http://127.0.0.1:8123/";
    const go = async (url) => {
      await p.goto(base + url);
      await p.waitForFunction(() => !document.body.inert);
    };
    const click = (t) =>
      p.getByRole("button", { name: t, exact: true }).first().click();
    const tool = async (t) => {
      await p.click("#studioBtn");
      await p
        .locator("#studioBox")
        .getByRole("button", { name: t, exact: true })
        .click();
    };
    await go("");
    await p.waitForSelector(".face");
    assert.equal(await p.locator(".face").count(), 10);
    await click("Favourite Exception handoff");
    await click("Favourites");
    await p.waitForSelector("#navFavourites.active");
    assert.equal(await p.locator(".face").count(), 1);
    const rows = await p.evaluate(() => DS.gallery());
    assert.equal(rows.length, 12);
    for (let o of rows) {
      await go(
        (o.editor === "blank" ? "blank" : "components") +
          ".html?template=" +
          encodeURIComponent(o.key),
      );
      assert.ok(p.url().includes("board="), o.title);
      assert.equal(await p.locator("dialog[open]").count(), 0);
    }
    console.log("Templates OK");
    await go("#Boards");
    await p.waitForSelector(".face");
    assert.equal(await p.locator(".face").count(), 12);
    await click("Libraries");
    await click("+ Create");
    await p.fill("#packname", "Example");
    await click("Save library");
    await click("Preview My library · Example");
    const pending = p.waitForEvent("download");
    await click("Export library");
    const pack = await pending;
    await p.keyboard.press("Escape");
    await p.setInputFiles("#file", await pack.path());
    await p.waitForSelector("#entries");
    assert.match(await p.inputValue("#entries"), /Assess requests/);
    await p.keyboard.press("Escape");
    await click("Preview My library · Example");
    await p.locator("#presets button").first().click();
    await p.waitForURL(/board=/);
    assert.equal(await p.evaluate(() => model.nodes[0].d), "Assess requests");
    console.log("Libraries OK");
    for (let [editor, url] of [
      ["blank", "blank.html?template=templates/retro"],
      ["component", "components.html?template=templates/exceptions"],
    ]) {
      await go(url);
      let first = p.url();
      await go(url);
      assert.notEqual(p.url(), first);
      await tool("Rename");
      await p.reload();
      await p.waitForFunction(() => !document.body.inert);
      await tool("Checkpoints");
      await click("Save checkpoint");
      await p.click("#versions button");
      await tool("Show minimap");
      await p.waitForSelector("#mapbox svg");
      await tool("Auto layout");
      await tool("Presentation");
      await click("Add current view");
      await click("Present");
      await click("Next →");
      await click("Exit");
      for (let item of ["Save SVG", "Board backup", "Save JSON"]) {
        console.log(item);
        let wait = p.waitForEvent("download");
        await tool(item);
        let f = await wait;
        let bytes = require("node:fs").readFileSync(await f.path(), "utf8");
        if (item === "Save SVG") assert.ok(bytes.includes("<svg"));
        else if (item === "Board backup") {
          assert.equal(JSON.parse(bytes).stories.length, 1);
          await p.setInputFiles("#file", await f.path());
          await p.waitForSelector("#studioBox", { state: "hidden" });
          await tool("Presentation");
          assert.equal(await p.locator("#slides p").count(), 1);
        } else assert.ok(JSON.parse(bytes).nodes.length);
        await p.keyboard.press("Escape");
      }
      await tool("Code & handoff");
      await click("Mermaid");
      await click("Preview");
      assert.equal(await p.innerText("#studioBox .error"), "");
      await p.fill("#sourceText", "flowchart TD\nA[Start] -->|Check| B[End]");
      await click("Open as new");
      await p.waitForSelector("#studioBox", { state: "hidden" });
      await tool("Find & replace");
      await p.fill("#needle", "Start");
      await p.fill("#sub", "Begin");
      await click("Replace all");
      await tool("Code & handoff");
      assert.ok((await p.inputValue("#sourceText")).includes("Begin"));
      await p.fill("#sourceText", "{}");
      await click("Open as new");
      assert.ok(await p.innerText("#studioBox .error"));
      await p.keyboard.press("Escape");
      await tool("Contribute a template");
      await p.fill("#ownerId", "author");
      await p.fill("#slug", "example");
      await p.fill("#summary", "A fictional example");
      await click("meta.json");
      assert.ok(
        (await p.innerText("#target")).includes("individuals/author/example"),
      );
      await p.keyboard.press("Escape");
      console.log(editor, "tools OK");
    }
    await go("blank.html?template=templates/retro");
    const old = p.url(),
      other = await p.context().newPage();
    await other.goto(old);
    await tool("Rename");
    await other.evaluate(() => change(() => (doc.name = "Other tab")));
    assert.notEqual(other.url(), old);
    await other.close();
    await tool("Add swimlanes");
    await tool("Layers");
    await p.locator("#layers button").first().click();
    await tool("Copy style");
    await tool("Paste style");
    await tool("Linked pages");
    await click("+ component page");
    await p.waitForURL(/components.html\?board=/);
    await tool("Linked pages");
    await p.locator("#related button").first().click();
    await p.waitForURL(old);
    let q = await browser.newPage();
    await q.addInitScript(() => {
      Storage.prototype.setItem = function () {
        throw Error("quota");
      };
    });
    await q.goto(base + "blank.html?template=templates/retro");
    await q.waitForFunction(() => !document.body.inert);
    assert.match(await q.innerText("#status"), /Unsaved/);
    await q.close();
    console.log("Pages, layers, quota and stale tab checks OK");
    await p.setViewportSize({ width: 390, height: 844 });
    for (let path of ["", "components.html?new=1", "blank.html?new=1"]) {
      await go(path);
      if (path) {
        await p.click("#studioBtn");
        await p.waitForSelector("#searchTools");
      } else await p.waitForSelector(".face");
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path,
      );
    }
    assert.deepEqual(errors, []);
    console.log("Mobile + smoke OK");
  } finally {
    await browser.close();
  }
})();
