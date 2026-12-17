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
    await p.goto("http://127.0.0.1:8123/blank.html?new=1");
    await p.waitForFunction(() => !document.body.inert);
    const drag = async (x, y, u, v) => {
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(u, v, { steps: 6 });
      await p.mouse.up();
    };
    const rect = async (...coords) => {
      await p.click("[aria-label=Rectangle]");
      await drag(...coords);
    };
    const nodes = () => p.evaluate(() => doc.nodes);
    await rect(340, 170, 990, 650);
    await p.keyboard.press("Enter");
    await p.fill("#editor textarea", "Parent");
    await p.keyboard.press("Enter");
    await drag(665, 410, 450, 210);
    let parent = (await nodes())[0];
    assert.ok(parent.labelPos[0] < -0.25 && parent.labelPos[1] < -0.3);
    await p.click("#undo");
    assert.equal((await nodes())[0].labelPos, undefined);
    await p.click("#redo");
    await rect(460, 290, 820, 550);
    await rect(530, 350, 700, 470);
    await p.click('[aria-label="Box Select"]');
    await drag(870, 580, 420, 258);
    assert.deepEqual(
      await p.evaluate(() => chosen().map((n) => n.w)),
      [360, 170],
    );
    await drag(600, 410, 635, 430);
    let moved = await nodes();
    assert.deepEqual(
      moved.map((n) => [n.x, n.y]),
      [
        [-15, 10],
        [-5, 40],
        [-30, 30],
      ],
    );
    await p.keyboard.press("Control+g");
    await p.keyboard.press("Escape");
    await drag(640, 410, 660, 430);
    assert.deepEqual(
      (await nodes()).map((n) => n.x),
      [-15, 15, -10],
    );
    await p.keyboard.press("m");
    await drag(300, 150, 1040, 682);
    assert.equal(await p.evaluate(() => selected.length), 3);
    await drag(435, 207, 455, 227);
    assert.deepEqual(
      (await nodes()).map((n) => n.x),
      [5, 35, 10],
    );
    await p.keyboard.press("Escape");
    await p.mouse.click(385, 295);
    await p.getByRole("button", { name: "Select with contents" }).click();
    assert.equal(await p.evaluate(() => selected.length), 3);
    await p.keyboard.press("Escape");
    await p.keyboard.press("/");
    await p.keyboard.type("database");
    assert.ok((await p.locator("#tiles button").count()) > 0);
    await p.screenshot({ path: "/tmp/blankedit.png" });
    await p.keyboard.press("Enter");
    assert.equal((await nodes()).at(-1).kind, "Component");
    await p.reload();
    await p.waitForFunction(() => !document.body.inert);
    assert.deepEqual((await nodes())[0].labelPos, parent.labelPos);
    await p.mouse.click(400, 325);
    await p.getByRole("button", { name: "Centre label" }).click();
    assert.ok(!("labelPos" in (await nodes())[0]));
    const center = await p.locator("#paper [data-label]").first().boundingBox();
    await drag(
      center.x + center.width / 2,
      center.y + center.height / 2,
      // Reload fits the entire board, including newly placed cards.
      center.x + center.width / 2 - 240 * (await p.evaluate(() => z)),
      center.y + center.height / 2 - 160 * (await p.evaluate(() => z)),
    );
    assert.ok((await nodes())[0].labelPos[0] < -0.3);
    await p.evaluate(() => {
      for (const kind of [
        "Rectangle",
        "Rounded",
        "Note",
        "Ellipse",
        "Triangle",
        "Hexagon",
        "Diamond",
      ]) {
        const node = make(kind, 0, 0, 240, 150, "Heading");
        for (const [x, y] of [
          [250, 200],
          [-150, 120],
          [100, -100],
          [-50, -140],
          [0, 0],
        ]) {
          let { x: u, y: v, scale: s } = placeLabel(node, 76, 28, x, y);
          for (let xx of [u - 38 * s, u + 38 * s])
            for (let yy of [v - 14 * s, v + 14 * s]) {
              let a = Math.abs(xx / 120),
                b = Math.abs(yy / 75);
              if (
                a > 1.00001 ||
                b > 1.00001 ||
                (kind === "Ellipse" && a * a + b * b > 1.00001) ||
                (kind === "Diamond" && a + b > 1.00001) ||
                (kind === "Triangle" && 2 * a > 1.00001 + yy / 75) ||
                (kind === "Hexagon" && a + b / 2 > 1.00001)
              )
                throw Error(kind);
            }
        }
      }
      for (const labelPos of [[0, 1], [], [0, null]]) {
        let failed = false;
        try {
          DS.validate(
            { ...doc, nodes: [{ ...doc.nodes[0], labelPos }] },
            "blank",
          );
        } catch {
          failed = true;
        }
        if (!failed) throw Error("Invalid label accepted");
      }
    });
    await p.keyboard.press("Escape");
    const downloading = p.waitForEvent("download");
    await p.click("#export");
    await p.click('[data-format="svg"]');
    const svg = require("node:fs").readFileSync(
      await (await downloading).path(),
      "utf8",
    );
    assert.ok(svg.includes('data-label="true"') && svg.includes("Parent"));
    await p.evaluate(() => {
      const rotated = make("Ellipse", cx, cy, 260, 150, "Rotated");
      rotated.angle = 90;
      insert(rotated);
    });
    await drag(680, 400, 680, 446);
    const rotated = (await nodes()).at(-1);
    assert.ok(rotated.labelPos[0] > 0 && Math.abs(rotated.labelPos[1]) < 0.01);
    await p.keyboard.press("Escape");
    await p.setViewportSize({ width: 390, height: 800 });
    await p.click("#library");
    await p.fill("#search", "LLM");
    await p.locator("#tiles button").first().click();
    assert.equal((await nodes()).length, 6);
    // A child inside a filled lane inside a larger, dashed frame.
    await p.setViewportSize({ width: 1360, height: 800 });
    await p.goto("http://127.0.0.1:8123/blank.html?new=1");
    await p.waitForFunction(() => !document.body.inert);
    await rect(300, 350, 1000, 680);
    await rect(400, 400, 940, 570);
    await rect(510, 460, 610, 500);
    await rect(460, 150, 660, 250);
    await p.evaluate(() => {
      doc.nodes[0].dash = true;
      doc.nodes[0].lock = true;
      doc.nodes[3].t = "Level 1";
      refresh();
    });
    const connect = async (...coords) => {
      await p.click("[aria-label=Arrow]");
      await drag(...coords);
    };
    await connect(560, 480, 560, 200);
    const [, , child, target, arrow] = await nodes();
    assert.equal(arrow.a, child.id);
    assert.equal(arrow.b, target.id);
    const topAt = (x, y) =>
      p.evaluate(
        ([a, b]) =>
          document.elementFromPoint(a, b)?.closest("[data-key]")?.dataset.key,
        [x, y],
      );
    await p.mouse.click(1060, 320);
    assert.equal(await topAt(560, 433), arrow.id, "Arrow hidden inside lane");
    assert.equal(await topAt(560, 380), arrow.id, "Arrow hidden inside frame");
    await drag(560, 480, 640, 480);
    assert.equal(
      await p.evaluate(() => ends(doc.nodes[4])[0][0] > doc.nodes[3].x),
      true,
    );
    await connect(560, 200, 640, 480);
    const reverse = (await nodes()).at(-1);
    assert.equal(reverse.b, child.id);
    assert.equal(reverse.a, target.id);
    await drag(480, 165, 520, 165);
    assert.equal((await nodes())[3].x, target.x + 40);
    assert.deepEqual(
      await p.evaluate(() => ends(doc.nodes[4])),
      await p.evaluate(() => ends(doc.nodes[5]).reverse()),
    );
    await p.evaluate(() => {
      const text = make(
        "Text",
        cx + (830 - innerWidth / 2) / z,
        cy - 200 / z,
        120,
        44,
        "Level 1",
      );
      insert(text);
    });
    await connect(640, 480, 830, 200);
    let board = await nodes();
    assert.equal(board.at(-1).b, board.at(-2).id);
    assert.equal(board.at(-1).a, child.id);
    // Free endpoints inside a filled lane should remain visible and selectable.
    await p.click("[aria-label=Arrow]");
    await p.keyboard.down("Alt");
    await drag(740, 510, 850, 510);
    await p.keyboard.up("Alt");
    const free = (await nodes()).at(-1);
    assert.equal(free.a, undefined);
    assert.equal(free.b, undefined);
    await p.mouse.click(1060, 320);
    assert.equal(await topAt(800, 510), free.id);
    await p.mouse.click(800, 510);
    await drag(740, 510, 640, 480);
    assert.equal((await nodes()).at(-1).a, child.id);
    assert.equal(
      await p.evaluate(() => {
        const svg = art();
        return svg.indexOf(doc.nodes[1].id) < svg.indexOf(doc.nodes[4].id);
      }),
      true,
    );
    await p.goto("http://127.0.0.1:8123/blank.html?new=1");
    await p.waitForFunction(() => !document.body.inert);
    await p.click('[aria-label="Text"]');
    await p.mouse.click(550, 300);
    const alignText = async (selector, name) =>
      p.locator(selector).getByRole("button", { name, exact: true }).click();
    await p.fill("#editor textarea", "A long first line\nShort");
    await alignText("#textAlignment", "Left");
    assert.equal(
      await p
        .locator("#editor textarea")
        .evaluate((t) => getComputedStyle(t).textAlign),
      "left",
    );
    await p.keyboard.press("Enter");
    const checkLines = async (id, alignment) => {
      const points = await p
        .locator(`#paper [data-key="${id}"] text`)
        .evaluateAll(
          (lines, anchor) =>
            lines.map((line) => {
              const r = line.getBoundingClientRect();
              return anchor === "left"
                ? r.left
                : anchor === "right"
                  ? r.right
                  : r.x + r.width / 2;
            }),
          alignment,
        );
      assert.equal(points.length, 2);
      assert.ok(Math.abs(points[0] - points[1]) < 1, points);
    };
    const textNode = (await nodes())[0];
    await checkLines(textNode.id, "left");
    await alignText("#props", "Right");
    await checkLines(textNode.id, "right");
    await p.keyboard.press("Enter");
    await alignText("#textAlignment", "Centre");
    await p.click("#editor .close");
    assert.equal((await nodes())[0].textAlign, "right");
    await alignText("#props", "Centre");
    await checkLines(textNode.id, "center");
    await p.click("#undo");
    await checkLines(textNode.id, "right");
    await rect(380, 400, 800, 590);
    await p.keyboard.press("Enter");
    await p.fill("#editor textarea", "First line\nSecond");
    await alignText("#textAlignment", "Left");
    await p.click("#editor .gold");
    const shape = (await nodes())[1];
    await checkLines(shape.id, "left");
    const block = await p.locator("#paper [data-label]").boundingBox();
    assert.ok(block.x >= 380 && block.x < 390);
    await drag(block.x + 12, block.y + 10, block.x + 112, block.y + 30);
    const pos = (await nodes())[1].labelPos;
    assert.ok(pos);
    await alignText("#props", "Right");
    assert.deepEqual((await nodes())[1].labelPos, pos);
    await checkLines(shape.id, "right");
    await p.reload();
    await p.waitForFunction(() => !document.body.inert);
    assert.equal((await nodes())[0].textAlign, "right");
    assert.equal((await nodes())[1].textAlign, "right");
    assert.equal(
      await p.evaluate(() => art().includes('text-anchor="end"')),
      true,
    );
    assert.equal(
      await p.evaluate(() => {
        try {
          DS.validate(
            { ...doc, nodes: [{ ...doc.nodes[0], textAlign: "bad" }] },
            "blank",
          );
          return false;
        } catch {
          return true;
        }
      }),
      true,
    );
    // A first, B second, then C inside B. Drag upwards from C across B.
    await p.goto("http://127.0.0.1:8123/blank.html?new=1");
    await p.waitForFunction(() => !document.body.inert);
    await rect(430, 150, 670, 240);
    await rect(300, 350, 960, 650);
    await rect(500, 475, 600, 525);
    const [a, b, c] = await nodes();
    await p.click("[aria-label=Arrow]");
    await p.mouse.move(550, 500);
    await p.mouse.down();
    await p.mouse.move(550, 405);
    const crossing = (await nodes()).at(-1);
    assert.equal(await p.locator("#paper [data-connection-target]").count(), 1);
    await p.mouse.move(550, 350);
    assert.equal((await nodes()).at(-1).b, undefined);
    await p.mouse.move(550, 190);
    await p.mouse.up();
    const exact = (await nodes()).at(-1);
    assert.equal(exact.a, c.id);
    assert.equal(exact.b, a.id);
    await p.mouse.click(1040, 320);
    assert.equal(await topAt(550, 410), exact.id);
    await p.click("#undo");
    await connect(550, 500, 550, 350);
    assert.equal((await nodes()).at(-1).b, b.id);
    assert.equal(await p.evaluate(() => ends(doc.nodes.at(-1))[1][1]), -50);
    await p.click("#undo");
    await connect(550, 472, 550, 243);
    const edge = (await nodes()).at(-1);
    assert.equal(crossing.b, undefined, "B stole the drag from C");
    assert.equal(edge.a, c.id);
    assert.equal(edge.b, a.id);
    const route = (name) =>
      p.locator("#props").getByRole("button", { name, exact: true }).click();
    await route("Curved");
    const path = () =>
      p
        .locator(`#paper [data-key="${edge.id}"] g path`)
        .first()
        .getAttribute("d");
    assert.match(await path(), /Q/);
    const handle = p.locator('#paper [data-h="curve"]');
    const knob = await handle.boundingBox();
    await drag(knob.x + knob.width / 2, knob.y + knob.height / 2, 420, 358);
    const curved = (await nodes()).at(-1);
    assert.ok(Math.abs(curved.curve + 130) < 1);
    assert.equal(curved.a, c.id);
    assert.equal(curved.b, a.id);
    assert.equal(await p.evaluate(() => bounds(doc.nodes.at(-1))[0]), -260);
    const angle = await p
      .locator(`#paper [data-key="${edge.id}"] g path`)
      .last()
      .getAttribute("transform");
    assert.ok(
      Math.abs(
        Number(angle.match(/rotate\(([^)]+)/)[1]) -
          (Math.atan2(-117.5, 260) * 180) / Math.PI,
      ) < 0.01,
    );
    await route("Elbow");
    assert.equal((await nodes()).at(-1).elbow, true);
    assert.equal((await nodes()).at(-1).curve, undefined);
    await route("Straight");
    assert.match(await path(), /L/);
    await p.click("#undo");
    await p.click("#undo");
    assert.equal((await nodes()).at(-1).curve, curved.curve);
    await drag(550, 500, 610, 540);
    const movedArrow = (await nodes()).at(-1);
    assert.equal(movedArrow.a, c.id);
    assert.equal(movedArrow.b, a.id);
    assert.match(await path(), /Q/);
    const exported = p.waitForEvent("download");
    await p.click("#export");
    await p.click('[data-format="svg"]');
    const curveSvg = require("node:fs").readFileSync(
      await (await exported).path(),
      "utf8",
    );
    assert.ok(curveSvg.includes(await path()));
    await p.reload();
    await p.waitForFunction(() => !document.body.inert);
    assert.equal((await nodes()).at(-1).curve, curved.curve);
    assert.match(await path(), /Q/);
    assert.equal(
      await p.evaluate(() => {
        const o = doc.nodes.at(-1);
        try {
          DS.validate(
            {
              ...doc,
              nodes: [...doc.nodes.slice(0, -1), { ...o, curve: "bad" }],
            },
            "blank",
          );
          return false;
        } catch {
          return true;
        }
      }),
      true,
    );
    assert.deepEqual(errors, []);
    console.log(
      "Blank canvas editing, nested connectors, alignment and curved arrows passed",
    );
  } finally {
    await browser.close();
  }
})();
