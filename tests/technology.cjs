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
    await p.click("#techHome");
    await p.screenshot({ path: "/tmp/picker.png" });
    const filter = async (q) => p.fill("#techPicker input", q);
    for (const [q, t] of Object.entries({
      "AWS S3": "S3",
      Postgres: "PostgreSQL",
      Anthropic: "Anthropic",
      OpenAI: "OpenAI",
      Redis: "Redis",
      Bedrock: "Bedrock",
      SageMaker: "SageMaker",
      EKS: "EKS",
    })) {
      await filter(q);
      assert.equal(
        await p.locator(".techGrid strong").first().textContent(),
        t,
      );
    }
    await p.selectOption("#techPicker select:first-of-type", "Service");
    await filter("");
    assert.equal(
      await p.locator("#techPicker [role=status]").textContent(),
      "300 matches",
    );
    await filter("Lambda");
    await p.locator(".techGrid button").first().click();
    await p.waitForSelector("svg image");
    for (const page of ["components", "blank"]) {
      await go(page + ".html?new=1");
      if (page === "blank") await p.click("#library");
      await p.click("#techAdd");
      await filter("AWS S3");
      await p.locator(".techGrid button").first().click();
      await p.waitForSelector("svg image");
      await p.waitForURL(/board=/);
      await p.reload();
      await p.waitForSelector("svg image");
      await p.screenshot({ path: "/tmp/" + page + ".png" });
      for (const format of ["svg", "png", "json"]) {
        const wait = p.waitForEvent("download");
        if (page === "blank") {
          await p.click("#export");
          await p.click("[data-format=" + format + "]");
        } else if (format === "png") await p.click("#png");
        else await tool("Save " + format.toUpperCase());
        const bytes = require("node:fs").readFileSync(
          await (await wait).path(),
        );
        if (format === "svg")
          assert.ok(bytes.includes("data:image/png;base64,"));
        if (format === "json") {
          assert.ok(bytes.includes("aws-service-amazonsimplestorageservice"));
          assert.ok(bytes.length < 2000);
        }
        if (format === "png") {
          assert.ok(bytes.length > 1500);
          require("node:fs").writeFileSync(
            "/tmp/" + page + "-export.png",
            bytes,
          );
        }
        await p.keyboard.press("Escape");
      }
      await tool("Logo display");
      await click("Generic role");
      assert.equal(await p.locator("svg image").count(), 0);
      await tool("Logo display");
      await click("Logo + name");
      await p.waitForSelector("svg image");
    }
    await p.setViewportSize({ width: 390, height: 800 });
    await tool("Technologies");
    await p.screenshot({ path: "/tmp/mobile.png" });
    assert.ok(await p.locator(".techGrid strong").first().isVisible());
    assert.ok(
      await p
        .locator("#techPicker")
        .evaluate((d) => d.scrollWidth <= d.clientWidth),
    );
    assert.deepEqual(errors, []);
    console.log(
      "Technology picker, reload, both editors, display styles and exports passed",
    );
  } finally {
    await browser.close();
  }
})();
