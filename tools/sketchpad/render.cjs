// Load only the reviewed local editor. The board is passed as data over stdin.
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const fs = require("node:fs");
(async () => {
  const doc = JSON.parse(fs.readFileSync(0, "utf8"));
  const browser = await chromium.launch({
    executablePath: process.env.SKETCHPAD_BROWSER || undefined,
    channel: process.env.SKETCHPAD_BROWSER
      ? undefined
      : process.env.SKETCHPAD_CHANNEL || "chrome",
    chromiumSandbox: process.platform === "linux",
  });
  try {
    const page = await browser.newPage({ offline: true });
    await page.route(/^https?:/, (route) => route.abort());
    const file = doc.edges ? "components.html" : "blank.html";
    await page.goto(
      pathToFileURL(path.resolve(__dirname, "../..", file)).href +
        "?new=1&render=1",
    );
    await page.waitForFunction(
      () => window.publicationArtwork && !document.body.inert,
    );
    const scene = await page.evaluate(
      (board) => window.publicationArtwork(board),
      doc,
    );
    const [, , w, h] = scene.box;
    const scale = Math.min(2, 3072 / Math.max(w, h));
    await page.setViewportSize({
      width: Math.max(1, Math.ceil(w * scale)),
      height: Math.max(1, Math.ceil(h * scale)),
    });
    await page.setContent(
      '<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
        scene.box.join(" ") +
        '">' +
        scene.html +
        "</svg>",
    );
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.querySelectorAll("image")].map((el) => {
          const img = new Image();
          img.src = el.getAttribute("href");
          return img.decode();
        }),
      );
    });
    process.stdout.write(await page.screenshot({ type: "png" }));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
