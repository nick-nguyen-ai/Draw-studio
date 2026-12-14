const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.SKETCHPAD_BROWSER || undefined,
    channel: process.env.SKETCHPAD_BROWSER
      ? undefined
      : process.env.SKETCHPAD_CHANNEL || "chrome",
    chromiumSandbox: process.platform === "linux",
  });
  try {
    const page = await browser.newPage(),
      errors = [];
    page.setDefaultTimeout(5000);
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    const url = "http://127.0.0.1:" + process.argv[2] + "/viewer.html?id=demo/";
    for (const [suffix, label, title] of [
      ["flow&v=" + process.argv[3], "Requester", "Initial"],
      ["flow", "Applicant", "Updated"],
      ["ideas", null, "ideas"],
    ]) {
      await page.goto(url + suffix);
      await page.waitForSelector("#picture:visible");
      assert.equal(await page.title(), title);
      const transform = () =>
        page.locator("#picture").evaluate((e) => e.style.transform);
      let t = await transform();
      await page.click("#plus");
      assert.notEqual(t, await transform());
      t = await transform();
      await page.mouse.move(300, 300);
      await page.mouse.down();
      await page.mouse.move(330, 330);
      await page.mouse.up();
      assert.notEqual(t, await transform());
      await page.click("#details");
      if (label) assert((await page.innerText("#info")).includes(label));
      assert.equal(
        await page.evaluate(
          async () =>
            (await DS.gallery()).filter((x) => x.key.startsWith("synced/"))
              .length,
        ),
        2,
      );
      await page.goto(url + suffix + "&edit=1");
      await page.waitForURL(label ? "**/components.html*" : "**/blank.html*");
      await page.waitForFunction(() => !document.body.inert);
      if (label)
        await page.waitForFunction(
          (l) =>
            document.body.innerText.includes(l) ||
            document.querySelector("svg [data-id]")?.textContent.includes(l),
          label,
        );
    }
    assert.deepEqual(errors, []);
    console.log("Viewer, zoom, pan, gallery and edit passed");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
