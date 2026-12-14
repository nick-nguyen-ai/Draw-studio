// Browser acceptance tests for native editable technical symbols.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({
    executablePath: await (
      await import("@sparticuz/chromium")
    ).default.executablePath(),
    args: ["--no-sandbox"],
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 1360, height: 800 },
      acceptDownloads: true,
    });
    const page = await context.newPage(),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(10000);
    await page.goto("http://127.0.0.1:8123/blank.html?new=1");
    await page.waitForFunction(
      () => !document.body.inert && typeof TechnicalSketch !== "undefined",
    );
    const stats = await page.evaluate(() => {
      const es = TechnicalSketch.entries,
        s = SketchDiscovery;
      const check = (ok, msg) => {
        if (!ok) throw Error(msg);
      };
      const seen = new Set();
      check(s.search(es, "zzzzinvalid").length === 0, "False positive");
      const source = TechnicalSketch.build(es[0], 340, -200);
      const frame = make("Rectangle", 340, -200, 1400, 800, "Container");
      const obstacle = make("Rectangle", 600, -200, 240, 200, "Busy");
      doc.nodes = [frame, ...source, obstacle];
      const candidate = TechnicalSketch.build(es[1], 0, 0);
      placeSymbols(candidate, source);
      const [a, b, r, h] = box(candidate);
      for (const [u, v, w, t] of [box(source), bounds(obstacle)])
        check(a >= w || r <= u || b >= t || h <= v, "Occupied neighbour");
      check(
        a > -360 && r < 1040 && b > -600 && h < 200,
        "Frame excluded its own contents",
      );
      fit();
      for (let day = 20000; day < 20365; day++)
        for (const e of s.explore(es, {}, day)) seen.add(e.id);
      check(seen.size === es.length, "Daily rotation missed a concept");
      for (const p of s.patterns)
        check(
          s
            .search(es, p.name)
            .map((e) => e.id)
            .join() === p.ids.join(),
          p.name,
        );
      for (const [q, id] of Object.entries({
        "vector database": "vector-store",
        "store knowledge": "vector-store",
        "check ai safety": "guardrail",
        "run multiple tasks": "parallel",
        HITL: "human-approval",
        "monitor performance": "metrics",
      }))
        check(s.search(es, q)[0]?.id === id, q);
      check(
        es.reduce((n, e) => n + s.related(e.id, 100).length, 0) === 168,
        "Relationship coverage",
      );
      let pairs = 0;
      for (const e of es) {
        check(s.search(es, e.name)[0]?.id === e.id, e.name);
        function launch() {
          doc.nodes = TechnicalSketch.build(e, cx, cy);
          selected = doc.nodes.map((n) => n.id);
          refresh();
        }
        launch();
        const selector = ".sketchRelated [aria-label]";
        const size = document.querySelectorAll(selector).length;
        check(size > 0 && size <= 3, e.name + " suggestion count");
        for (let i = 0; i < size; i++) {
          launch();
          const group = doc.nodes[0].group,
            [l, t, r, b] = box(doc.nodes);
          document.querySelectorAll(selector)[i].click();
          const [u, v, w, h] = box(chosen());
          check(
            chosen()[0].group !== group &&
              (u >= r || w <= l || v >= b || h <= t),
            e.name + " collision",
          );
          pairs++;
        }
        if (doc.nodes.filter((o) => o.preset === e.id).length > 1) {
          doc.nodes = [doc.nodes[0]];
          selected = [doc.nodes[0].id];
          refresh();
          check(
            !document.querySelector(selector),
            "Fragment suggested " + e.name,
          );
        }
      }
      return pairs;
    });
    assert.equal(stats, 127);
    const go = async (editor) => {
      await page.goto("http://127.0.0.1:8123/" + editor + ".html?new=1");
      await page.waitForFunction(() => !document.body.inert);
    };
    for (const editor of ["blank", "components"]) {
      await go(editor);
      const search = page.locator(
        editor === "blank" ? "#quickFind" : "#search",
      );
      const tiles = page.locator("#tiles");
      for (const [q, names] of Object.entries({
        "human in the loop": ["Human approval", "Manual review"],
        "vector database": [
          "Vector store",
          "Vector index",
          "Pinecone",
          "Qdrant",
          "Weaviate",
        ],
        "AWS S3": ["S3"],
        "monitor performance": ["Metrics / telemetry"],
        LLM: ["Language model"],
        "agentic workflow": ["Agentic workflow"],
      })) {
        await search.fill(q);
        const content = await tiles.innerText();
        for (const name of names)
          assert.ok(
            content.includes(name),
            editor + " missing " + name + " for " + q + " " + content,
          );
        if (q === "vector database")
          await page.screenshot({
            path: "/tmp/technical-sketch-unified-" + editor + ".png",
          });
      }
      await search.fill("rag");
      assert.ok(
        !(await tiles.innerText()).includes("S3"),
        "rag matched storage",
      );
      await search.fill("Bedrock");
      await tiles.getByRole("button", { name: "Bedrock", exact: true }).click();
      const panel = page.locator(".sketchRelated");
      await panel.waitFor();
      assert.ok((await panel.innerText()).includes("AI agent"));
      await panel.getByRole("button", { name: "Explore related" }).click();
      assert.ok((await panel.innerText()).includes("OpenSearch"));
      await panel
        .getByRole("button", { name: "+ AI agent", exact: true })
        .click();
      if (editor === "components") {
        assert.equal(await page.evaluate(() => model.nodes.length), 2);
        await search.fill("HITL");
        const next = context.waitForEvent("page");
        await tiles.locator("a").first().click();
        const other = await next;
        await other
          .locator("#technicalSketchPicker[open]")
          .waitFor({ timeout: 4000 });
        assert.ok(
          (await other.locator(".sketchTiles").innerText()).includes(
            "Human approval",
          ),
        );
        await other.close();
        assert.equal(await page.evaluate(() => model.nodes.length), 2);
      } else {
        assert.equal(await page.evaluate(() => chosen()[0].preset), "agent");
        await page.getByText("Explore related", { exact: true }).click();
        await page.locator(".discoveryChips button").first().click();
        assert.equal(await page.evaluate(() => chosen()[0].kind), "Component");
      }
    }
    await go("blank");
    await page.setViewportSize({ width: 390, height: 800 });
    await page.click("#library");
    await page.getByText("Design libraries…", { exact: true }).click();
    assert.ok(await page.locator(".discoveryChips strong").first().isVisible());
    assert.deepEqual(errors, []);
    console.log(
      stats +
        " suggestion pairs, rotation, search, mobile headings and cross-editor insertion passed",
    );
  } finally {
    await browser.close();
  }
})();
