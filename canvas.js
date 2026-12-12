const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function txt(t, x, y, size, bold, max) {
  return (
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-family="' +
    tokens.font.replaceAll('"', "&quot;") +
    '"  font-size="' +
    size +
    '" font-weight="' +
    (bold ? 700 : 400) +
    '" fill="' +
    (bold ? tokens.ink : tokens.muted) +
    '" ' +
    (t.length * size * 0.54 > max
      ? 'textLength="' + max + '" lengthAdjust="spacingAndGlyphs"'
      : "") +
    ">" +
    esc(t) +
    "</text>"
  );
}
const $ = (id) => document.getElementById(id),
  paper = $("paper");
const icons = {
  Select: "M5 3l15 9-7 1-3 7Z",
  Hand: "M7 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7q0 7-7 7-4 0-6-4l-3-5q0-3 4 0Z",
  Rectangle: "M4 5h16v14H4Z",
  Rounded: "M7 5h10q4 0 4 4v6q0 4-4 4H7q-4 0-4-4V9q0-4 4-4Z",
  Ellipse: "M21 12a9 8 0 1 1-18 0 9 8 0 1 1 18 0",
  Diamond: "M12 2l10 10-10 10L2 12Z",
  Triangle: "M12 3l10 17H2Z",
  Hexagon: "M7 4h10l5 8-5 8H7l-5-8Z",
  Arrow: "M4 19L20 5m-9 0h9v9",
  Line: "M4 20L20 4",
  Pen: "M3 21l1-6L17 2l5 5L9 20ZM14 5l5 5M4 15l5 5",
  Text: "M4 7V4h16v3m-8-3v16m-4 0h8",
  Note: "M4 4h16v11l-5 5H4ZM14 20v-6h6",
  undo: "M9 5l-6 6 6 6M3 11h11q7 0 7 8",
  redo: "M15 5l6 6-6 6m6-6H10q-7 0-7 8",
  fit: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",
  grid: "M6 6h.1M12 6h.1M18 6h.1M6 12h.1M12 12h.1M18 12h.1M6 18h.1M12 18h.1M18 18h.1",
  snap: "M4 4h5v10a3 3 0 0 0 6 0V4h5v10a8 8 0 0 1-16 0ZM4 9h5m6 0h5",
  library: "M3 3h7v7H3ZM3 14h7v7H3ZM14 14h7v7h-7ZM18 2l4 4-4 4-4-4Z",
  export: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  clean: "M4 5h16v14H4Z",
  sketch: "M3 17Q12 1 8 14T14 10Q14 21 22 11",
  sample: "M4 5h6v5H4ZM14 14h6v5h-6ZM7 10v6h7",
};
const ico = (k, w = 19) =>
  `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k === "grid" ? 3.5 : 1.8}" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[k]}"/></svg>`;
for (const k of [
  "undo",
  "redo",
  "fit",
  "grid",
  "snap",
  "library",
  "export",
  "clean",
  "sketch",
  "sticky",
  "sample",
]) {
  let b = $(k);
  b.setAttribute("aria-label", b.title || b.textContent);
  b.innerHTML =
    ico(k === "sticky" ? "Note" : k) +
    (b.textContent ? "<span>" + b.textContent + "</span>" : "");
}
const kinds = Object.keys(icons).slice(0, 13),
  keys = "vhroedtgalpxn".split("");
const empty = () => ({ name: "Untitled board", sketch: false, nodes: [] });
let doc = empty(),
  selected = [],
  past = [],
  future = [],
  z = 1,
  cx = 0,
  cy = 0,
  tool = "Select",
  gesture,
  space = false,
  grid = true,
  snap = false,
  timeout;
const key = "draw-studio-blank-v2",
  objects = () => doc.nodes,
  chosen = () => objects().filter((o) => selected.includes(o.id)),
  single = () => chosen()[0],
  get = (id) => objects().find((o) => o.id === id);
const stroke = (o) => ["Pen", "Line", "Arrow"].includes(o.kind),
  wire = (o) => ["Line", "Arrow"].includes(o.kind);
const snapshot = () => JSON.stringify(doc),
  id = () => Math.random().toString(36).slice(2),
  round = (n) => (snap ? Math.round(n / 20) * 20 : n);
function say(s) {
  clearTimeout(timeout);
  $("toast").textContent = s;
  $("toast").hidden = false;
  timeout = setTimeout(() => ($("toast").hidden = true), 2600);
}
function save() {
  try {
    localStorage.setItem(key, snapshot());
    $("status").textContent = "✓ Saved locally";
  } catch {
    $("status").textContent = "Session only";
    say("Export JSON to keep your work");
  }
}
function commit(old) {
  if (old !== snapshot()) {
    past.push(old);
    if (past.length > 60) past.shift();
    future = [];
    save();
  }
  refresh();
}
function change(fn) {
  let old = snapshot();
  fn();
  commit(old);
}
function moveHistory(from, to) {
  if (!from.length) return;
  to.push(snapshot());
  doc = JSON.parse(from.pop());
  selected = [];
  save();
  refresh();
}
$("undo").onclick = () => moveHistory(past, future);
$("redo").onclick = () => moveHistory(future, past);
$("name").onchange = (e) =>
  change(() => (doc.name = e.target.value.trim() || "Untitled board"));
function hide() {
  for (let k of ["boards", "catalog", "downloads"]) $(k).hidden = true;
}
function toggle(k) {
  let was = $(k).hidden;
  hide();
  $(k).hidden = !was;
}
$("menu").onclick = () => toggle("boards");
$("export").onclick = () => toggle("downloads");
$("library").onclick = () => {
  toggle("catalog");
  if (!$("catalog").hidden) $("search").focus();
};
$("help").onclick = () => $("guide").showModal();
document
  .querySelectorAll(".close")
  .forEach((b) => (b.onclick = () => b.closest("dialog")?.close() || hide()));
function use(t) {
  hide();
  tool = t;
  selected = [];
  refresh();
}
kinds.forEach((t, j) => {
  if ([2, 8, 11].includes(j))
    $("tools").insertAdjacentHTML("beforeend", "<i></i>");
  let b = document.createElement("button");
  b.title = t + " (" + keys[j].toUpperCase() + ")";
  b.setAttribute("aria-label", t);
  b.innerHTML = ico(t, 21) + "<sup>" + keys[j].toUpperCase() + "</sup>";
  b.onclick = () => use(t);
  $("tools").append(b);
});
function make(kind, x, y, w = 150, h = 100, t = "") {
  return {
    id: id(),
    kind,
    x,
    y,
    w,
    h,
    t,
    d: "",
    angle: 0,
    ink: "#282934",
    fill:
      kind === "Note"
        ? "#ffdf75"
        : stroke({ kind }) || kind === "Text"
          ? "none"
          : "#ffffff",
    size: 18,
    width: 2,
    opacity: 1,
    font: "Sans",
    points: [],
  };
}
function insert(o) {
  change(() => {
    objects().push(o);
    selected = [o.id];
    tool = "Select";
    hide();
  });
}
function example() {
  change(() => {
    let a = make("Rounded", -255, 0, 174, 90, "New idea"),
      b = make("Diamond", 0, 0, 190, 144, "Try it?"),
      c = make("Note", 257, 0, 154, 144, "Build a\nprototype");
    a.fill = "#cfc3ff";
    b.fill = "#adedd5";
    c.angle = 5;
    objects().push(
      a,
      b,
      c,
      ...[a, b].map((o, j) =>
        Object.assign(make("Arrow", 0, 0), { a: o.id, b: [b, c][j].id }),
      ),
    );
    selected = [];
    tool = "Select";
  });
  fit();
}
$("sample").onclick = example;
$("sticky").onclick = () => {
  insert(make("Note", cx, cy, 170, 170));
  edit(single());
};
$("fresh").onclick = () => {
  if (
    objects().length &&
    !confirm(
      "Start a new board? Export JSON first to keep a permanent copy. You can undo this change.",
    )
  )
    return;
  change(() => {
    doc = empty();
    use("Select");
    fit();
  });
};
for (let k of ["clean", "sketch"])
  $(k).onclick = () => change(() => (doc.sketch = k === "sketch"));
$("grid").onclick = () => {
  grid = !grid;
  draw();
};
$("snap").onclick = () => {
  snap = !snap;
  draw();
  say(snap ? "Snap to 20 px grid" : "Snapping off");
};
const rad = (a) => (a * Math.PI) / 180;
function rotate([x, y], a) {
  let s = Math.sin(rad(a)),
    c = Math.cos(rad(a));
  return [x * c - y * s, x * s + y * c];
}
function anchor(o, p) {
  let [x, y] = rotate([p[0] - o.x, p[1] - o.y], -o.angle),
    a = (Math.abs(x) * 2) / o.w,
    b = (Math.abs(y) * 2) / o.h;
  let m =
    o.kind === "Ellipse"
      ? Math.hypot(a, b)
      : o.kind === "Diamond"
        ? a + b
        : Math.max(a, b);
  let [u, v] = rotate([x / (m || 1), y / (m || 1)], o.angle);
  return [o.x + u, o.y + v];
}
function ends(o) {
  let a = get(o.a),
    b = get(o.b),
    p = a ? [a.x, a.y] : [o.x, o.y],
    q = b ? [b.x, b.y] : [o.x + o.w, o.y + o.h];
  return [a ? anchor(a, q) : p, b ? anchor(b, p) : q];
}
function bounds(o) {
  if (wire(o)) {
    let [[x, y], [u, v]] = ends(o);
    return [Math.min(x, u), Math.min(y, v), Math.max(x, u), Math.max(y, v)];
  }
  let [w, h] = [o.w, o.h].map((v) => Math.abs(v) / 2),
    c = Math.abs(Math.cos(rad(o.angle))),
    s = Math.abs(Math.sin(rad(o.angle))),
    a = w * c + h * s,
    b = h * c + w * s;
  return [o.x - a, o.y - b, o.x + a, o.y + b];
}
function box(list) {
  let r = list.map(bounds);
  return [0, 1, 2, 3].map((i) =>
    (i < 2 ? Math.min : Math.max)(...r.map((b) => b[i])),
  );
}
function fit() {
  if (!objects().length) {
    cx = cy = 0;
    z = 1;
    draw();
    return;
  } else {
    let [l, t, r, b] = box(objects());
    cx = (l + r) / 2;
    cy = (t + b) / 2;
    z = Math.min(
      1.35,
      (innerWidth - 64) / (r - l + 40),
      Math.max(90, innerHeight - 250) / (b - t + 40),
    );
  }
  cy -= 35 / z;
  draw();
}
function zoom(f, x = 0, y = 0) {
  let next = Math.max(0.025, Math.min(6, z * f));
  cx += x * (1 / z - 1 / next);
  cy += y * (1 / z - 1 / next);
  z = next;
  draw();
}
$("fit").onclick = fit;
$("minus").onclick = () => zoom(0.8);
$("plus").onclick = () => zoom(1.25);
$("zoom").onclick = () => zoom(1 / z);
paper.onwheel = (e) => {
  e.preventDefault();
  zoom(
    Math.exp(-e.deltaY * 0.0015),
    e.clientX - innerWidth / 2,
    e.clientY - innerHeight / 2,
  );
};
const defs =
  '<defs><filter id="rough" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".038" numOctaves="3" seed="8" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';
function label(o) {
  let f =
    o.font === "Mono"
      ? "monospace"
      : o.font === "Serif"
        ? "Georgia,serif"
        : doc.sketch || o.font === "Hand"
          ? "Comic Sans MS,Chalkboard SE,Comic Sans,Arial,sans-serif"
          : "Arial,sans-serif";
  let lines = o.t.split("\n"),
    limit = Math.max(1, Math.floor((o.w - 10) / (o.size * 0.58)));
  lines = lines.flatMap(
    (line) =>
      line.match(
        new RegExp(".{1," + limit + "}(?:\\s|$)|.{1," + limit + "}", "gu"),
      ) || [""],
  );
  let size = Math.max(1, Math.min(o.size, (o.h - 4) / (lines.length * 1.2)));
  return lines
    .map(
      (line, j) =>
        `<text y="${(j - (lines.length - 1) / 2) * size * 1.2 + size * 0.33}" font-size="${size}" text-anchor="middle" fill="${o.ink}" font-family="${f}" font-style="${doc.sketch || o.font === "Hand" ? "italic" : "normal"}" ${line.length * size * 0.62 > o.w - 6 ? 'textLength="' + Math.max(1, o.w - 6) + '" lengthAdjust="spacingAndGlyphs"' : ""}>${esc(line)}</text>`,
    )
    .join("");
}
function render(o) {
  let { kind: k, x, y, w, h, ink, fill } = o,
    a = w / 2,
    b = h / 2;
  let transform = wire(o) ? "" : `translate(${x} ${y}) rotate(${o.angle})`;
  let art = "",
    hit = "",
    text = "";
  if (wire(o)) {
    let [[u, v], [r, s]] = ends(o),
      d = `M${u} ${v}L${r} ${s}`;
    hit = `<path d="${d}" stroke="transparent" stroke-width="16" fill="none"/>`;
    art =
      `<path d="${d}"/>` +
      (k === "Arrow"
        ? `<path transform="translate(${r} ${s}) rotate(${(Math.atan2(s - v, r - u) * 180) / Math.PI})" d="M-12 -6L0 0-12 6" fill="none" stroke-dasharray="none"/>`
        : "");
  } else if (k === "Component")
    return `<g data-key="${o.id}" transform="${transform} scale(${w / 248} ${h / 112})" opacity="${o.opacity}">${card({ ...o, id: 0, x: 0, y: 0 }, false)}</g>`;
  else if (k === "Pen") {
    let d = "M" + o.points.map(([u, v]) => [u * w, v * h].join(" ")).join("L");
    art = `<path d="${d}"/>`;
    hit = `<path d="${d}" stroke="transparent" stroke-width="16" fill="none"/>`;
  } else {
    hit = `<rect x="${-a}" y="${-b}" width="${w}" height="${h}" fill="transparent"/>`;
    art =
      k === "Ellipse"
        ? `<ellipse rx="${a}" ry="${b}"/>`
        : k === "Triangle"
          ? `<path d="M0 ${-b}L${a} ${b}H${-a}Z"/>`
          : k === "Diamond"
            ? `<path d="M0 ${-b}L${a} 0 0 ${b} ${-a} 0Z"/>`
            : k === "Hexagon"
              ? `<path d="M${-a} 0L${-a / 2} ${-b}H${a / 2}L${a} 0 ${a / 2} ${b}H${-a / 2}Z"/>`
              : k === "Text"
                ? ""
                : `<rect x="${-a}" y="${-b}" width="${w}" height="${h}" rx="${k === "Rounded" ? 18 : k === "Note" ? 3 : 0}" ${k === "Note" ? 'stroke="none"' : ""}/>`;
    if (k === "Note")
      art += `<path d="M${a - 18} ${b}l18-18h-18Z" fill="#0002" stroke="none"/>`;
    text = label(o);
  }
  return `<g data-key="${o.id}" transform="${transform}" opacity="${o.opacity}">${hit}<g fill="${fill}" stroke="${ink}" stroke-width="${o.width}" stroke-linejoin="round" stroke-linecap="round" ${o.dash ? 'stroke-dasharray="8 6"' : ""} ${doc.sketch && !wire(o) ? 'filter="url(#rough)"' : ""}>${art}</g>${text}</g>`;
}
function art() {
  return (
    defs +
    objects().filter(wire).map(render).join("") +
    objects()
      .filter((o) => !wire(o))
      .map(render)
      .join("")
  );
}
function outline(o) {
  let [x, y, r, b] = bounds(o),
    p = 5 / z;
  let handle = (u, v, h) =>
    `<circle data-h="${h}" cx="${u}" cy="${v}" r="${6 / z}" fill="white" pointer-events="all" style="cursor:crosshair"/>`;
  let marks = "";
  if (selected.length === 1 && !o.lock) {
    if (wire(o))
      marks = ends(o)
        .map(([u, v], j) => handle(u, v, j ? "end" : "start"))
        .join("");
    else
      marks = handle(r + p, b + p, "size") + handle(o.x, y - 24 / z, "rotate");
  }
  return `<g stroke="${o.lock ? "#d68b00" : "#6654d9"}" stroke-width="${1.6 / z}" fill="none" pointer-events="none"><rect x="${x - p}" y="${y - p}" width="${r - x + p * 2}" height="${b - y + p * 2}" stroke-dasharray="${5 / z} ${3 / z}"/>${marks}</g>`;
}
function draw() {
  let w = innerWidth,
    h = innerHeight;
  paper.setAttribute(
    "viewBox",
    [cx - w / 2 / z, cy - h / 2 / z, w / z, h / z].join(" "),
  );
  paper.style.backgroundSize =
    20 * z * (z < 0.35 ? 5 : 1) + "px " + 20 * z * (z < 0.35 ? 5 : 1) + "px";
  paper.style.backgroundPosition =
    w / 2 -
    cx * z -
    10 * z * (z < 0.35 ? 5 : 1) +
    "px " +
    (h / 2 - cy * z - 10 * z * (z < 0.35 ? 5 : 1)) +
    "px";
  paper.style.backgroundImage = grid ? "" : "none";
  paper.style.cursor =
    space || tool === "Hand"
      ? "grab"
      : tool === "Select"
        ? "default"
        : "crosshair";
  let s = art() + chosen().map(outline).join("");
  if (gesture?.mode === "box" && gesture.rect) {
    let [l, t, r, b] = gesture.rect;
    s += `<rect x="${l}" y="${t}" width="${r - l}" height="${b - t}" stroke="#6654d9" fill="#6654d91a"/>`;
  }
  paper.innerHTML = s;
  $("zoom").textContent = Math.round(z * 100) + "%";
  $("intro").hidden = objects().length > 0 || tool !== "Select" || !!gesture;
  for (let [k, v] of Object.entries({
    grid,
    snap,
    clean: !doc.sketch,
    sketch: doc.sketch,
  }))
    $(k).classList.toggle("on", v);
  $("undo").disabled = !past.length;
  $("redo").disabled = !future.length;
  $("tools")
    .querySelectorAll("button")
    .forEach((b) => b.classList.toggle("on", b.ariaLabel === tool));
}
function refresh() {
  $("name").value = doc.name;
  draw();
  properties();
}
function edit(o) {
  if (!o || stroke(o) || o.lock) return;
  let d = $("editor"),
    t = d.querySelector("textarea");
  t.value = o.t;
  $("detail").hidden = o.kind !== "Component";
  $("detail").value = o.d;
  d.showModal();
  t.focus();
  t.select();
  d.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    d.close();
    change(() => {
      o.t = t.value;
      o.d = $("detail").value;
      if (o.kind === "Text") {
        o.w = Math.max(
          80,
          Math.min(
            460,
            Math.max(...o.t.split("\n").map((l) => l.length)) * o.size * 0.63 +
              18,
          ),
        );
        o.h = Math.max(
          44,
          o.t
            .split("\n")
            .reduce(
              (sum, l) =>
                sum +
                Math.max(1, Math.ceil((l.length * o.size * 0.6) / (o.w - 10))),
              0,
            ) *
            o.size *
            1.4 +
            8,
        );
      }
    });
  };
  t.onkeydown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      d.querySelector("form").requestSubmit();
    }
  };
}
function remove() {
  change(() => {
    let ids = chosen()
      .filter((o) => !o.lock)
      .map((o) => o.id);
    doc.nodes = objects().filter(
      (o) => ![o.id, o.a, o.b].some((k) => ids.includes(k)),
    );
    selected = [];
  });
}
function offset(o, dx, dy) {
  if (o.lock) return;
  if (!wire(o) || (!o.a && !o.b)) {
    o.x += dx;
    o.y += dy;
  }
}
function duplicate() {
  let copies = structuredClone(chosen()),
    ids = new Map(copies.map((o) => [o.id, id()])),
    groups = new Map();
  if (!copies.length) return;
  change(() => {
    for (let o of copies) {
      o.id = ids.get(o.id);
      o.lock = false;
      if (o.group) {
        if (!groups.has(o.group)) groups.set(o.group, id());
        o.group = groups.get(o.group);
      }
      if (wire(o)) {
        let [[x, y], [u, v]] = ends(o);
        Object.assign(o, {
          x: x + 24,
          y: y + 24,
          w: u - x,
          h: v - y,
          a: ids.get(o.a),
          b: ids.get(o.b),
        });
      } else offset(o, 24, 24);
      objects().push(o);
    }
    selected = copies.map((o) => o.id);
  });
}
function setProp(k, v) {
  change(() =>
    chosen().forEach((o) => {
      if ((!o.lock || k === "lock") && (!wire(o) || !["x", "y"].includes(k)))
        o[k] = v;
    }),
  );
}
function align(axis) {
  let os = chosen()
    .filter((o) => !wire(o) && !o.lock)
    .sort((a, b) => a[axis] - b[axis]);
  if (os.length < 2) return;
  let start = os[0][axis],
    step = (os.at(-1)[axis] - start) / (os.length - 1);
  change(() => os.forEach((o, j) => (o[axis] = start + j * step)));
}
function properties() {
  let p = $("props"),
    o = single(),
    n = selected.length;
  p.hidden = !o;
  p.replaceChildren();
  if (!o) return;
  let close = document.createElement("button");
  close.textContent = "×";
  close.title = "Hide properties";
  close.className = "dismiss";
  close.onclick = () => (p.hidden = true);
  p.append(close);
  let row;
  function section(title) {
    let l = document.createElement("label");
    l.textContent = title;
    p.append(l);
    row = document.createElement("div");
    p.append(row);
  }
  function btn(t, fn, on = false) {
    let b = document.createElement("button");
    b.textContent = t;
    b.onclick = fn;
    b.classList.toggle("on", !!on);
    row.append(b);
    return b;
  }
  function colors(k, title, list) {
    section(title);
    for (let c of list) {
      let b = btn(c === "none" ? "∅" : "", () => setProp(k, c), o[k] === c);
      b.classList.add("swatch");
      b.style.background = c === "none" ? "white" : c;
      b.title = title + " " + c;
    }
    let el = document.createElement("input");
    el.type = "color";
    el.title = "Custom " + title;
    el.value = o[k] === "none" ? "#ffffff" : o[k];
    el.onchange = () => setProp(k, el.value);
    row.append(el);
  }
  section(n > 1 ? n + " selected" : o.kind);
  if (n === 1 && !stroke(o) && !o.lock) btn("Edit text", () => edit(o));
  btn(o.lock ? "Unlock" : "Lock", () => setProp("lock", !o.lock));
  btn("Duplicate", duplicate);
  if (o.lock) return;
  if (n > 1) {
    btn("Group", () => setProp("group", id()));
    btn("Ungroup", () => setProp("group", null));
    section("Align centres");
    for (let a of ["x", "y"])
      btn(a === "x" ? "Vertical" : "Horizontal", () =>
        setProp(a, chosen().reduce((s, v) => s + v[a], 0) / n),
      );
    if (n > 2) {
      section("Distribute");
      btn("Across", () => align("x"));
      btn("Down", () => align("y"));
    }
  } else if (o.kind !== "Component") {
    colors("ink", "Ink", [
      "#282934",
      "#626878",
      "#7956ce",
      "#2868ca",
      "#14856b",
      "#dc5347",
      "#ffffff",
    ]);
    if (!stroke(o) && o.kind !== "Text")
      colors("fill", "Fill", [
        "none",
        "#ffffff",
        "#ffdf75",
        "#ffbcb3",
        "#cfc3ff",
        "#bad9ff",
        "#adedd5",
      ]);
    if (!["Text", "Note"].includes(o.kind)) {
      section("Stroke");
      for (let w of [1, 2, 4, 7])
        btn(w + " px", () => setProp("width", w), o.width === w);
      btn("Dash", () => setProp("dash", !o.dash), o.dash);
    }
    if (!stroke(o)) {
      section("Text");
      for (let s of [14, 18, 24, 32])
        btn(s + "", () => setProp("size", s), o.size === s);
      let f = document.createElement("select");
      f.ariaLabel = "Typeface";
      for (let k of ["Sans", "Serif", "Mono", "Hand"]) f.add(new Option(k, k));
      f.value = o.font;
      f.onchange = () => setProp("font", f.value);
      row.append(f);
    }
  }
  section("Opacity");
  let slider = document.createElement("input");
  slider.type = "range";
  slider.min = 10;
  slider.max = 100;
  slider.value = o.opacity * 100;
  slider.ariaLabel = "Opacity";
  slider.onchange = () => setProp("opacity", slider.value / 100);
  row.append(slider);
  section("Arrange");
  for (let front of [true, false])
    btn(front ? "To front" : "To back", () =>
      change(() => {
        let a = chosen(),
          b = objects().filter((v) => !selected.includes(v.id));
        doc.nodes = front ? b.concat(a) : a.concat(b);
      }),
    );
  btn("Delete", remove).style.color = "#b33";
}
function coords(e) {
  return [
    cx + (e.clientX - innerWidth / 2) / z,
    cy + (e.clientY - innerHeight / 2) / z,
  ];
}
function under(x, y) {
  return objects()
    .slice()
    .reverse()
    .find((o) => {
      if (stroke(o)) return false;
      let [u, v] = rotate([x - o.x, y - o.y], -o.angle);
      return Math.abs(u) <= o.w / 2 && Math.abs(v) <= o.h / 2;
    });
}
function team(o) {
  return o.group
    ? objects()
        .filter((v) => v.group === o.group)
        .map((v) => v.id)
    : [o.id];
}
function pen(o, pts) {
  let x = pts.map((p) => p[0]),
    y = pts.map((p) => p[1]),
    l = Math.min(...x),
    t = Math.min(...y);
  o.w = Math.max(1, Math.max(...x) - l);
  o.h = Math.max(1, Math.max(...y) - t);
  o.x = l + o.w / 2;
  o.y = t + o.h / 2;
  o.points = pts.map(([u, v]) => [(u - o.x) / o.w, (v - o.y) / o.h]);
}
paper.onpointerdown = (e) => {
  if (gesture || e.button === 2) return;
  hide();
  paper.setPointerCapture(e.pointerId);
  let [x, y] = coords(e),
    o = get(e.target.closest("[data-key]")?.dataset.key),
    h = e.target.dataset.h;
  let g = (gesture = {
    pid: e.pointerId,
    old: snapshot(),
    x,
    y,
    px: e.clientX,
    py: e.clientY,
    cx,
    cy,
    mode: "pan",
  });
  if (space || tool === "Hand" || e.button === 1) return;
  if (tool !== "Select") {
    let v = make(tool, round(x), round(y));
    g.obj = v;
    g.mode = "create";
    if (wire(v)) {
      v.a = under(x, y)?.id;
      v.w = 0;
      v.h = 0;
    }
    if (tool === "Pen") {
      g.pts = [
        [x, y],
        [x + 0.1, y + 0.1],
      ];
      pen(v, g.pts);
    }
    objects().push(v);
    selected = [];
  } else if (h) {
    g.mode = h;
    g.obj = single();
    g.orig = structuredClone(g.obj);
  } else if (o) {
    let ids = team(o);
    if (e.shiftKey)
      selected = selected.includes(o.id)
        ? selected.filter((i) => !ids.includes(i))
        : [...new Set([...selected, ...ids])];
    else if (!selected.includes(o.id)) selected = ids;
    g.mode = "move";
    g.orig = structuredClone(chosen());
  } else {
    g.mode = "box";
    if (!e.shiftKey) selected = [];
    g.ids = selected;
  }
  $("props").hidden = true;
  draw();
};
paper.onpointermove = (e) => {
  let g = gesture;
  if (!g || g.pid !== e.pointerId) return;
  let [x, y] = coords(e),
    dx = x - g.x,
    dy = y - g.y,
    o = g.obj;
  if (!g.moved && Math.hypot(e.clientX - g.px, e.clientY - g.py) < 3) return;
  g.moved = true;
  switch (g.mode) {
    case "pan":
      cx = g.cx - (e.clientX - g.px) / z;
      cy = g.cy - (e.clientY - g.py) / z;
      break;
    case "box": {
      let l = Math.min(x, g.x),
        t = Math.min(y, g.y),
        r = Math.max(x, g.x),
        b = Math.max(y, g.y);
      g.rect = [l, t, r, b];
      selected = [
        ...new Set([
          ...g.ids,
          ...objects()
            .filter((o) => {
              let [a, c, d, f] = bounds(o);
              return a >= l && c >= t && d <= r && f <= b;
            })
            .flatMap(team),
        ]),
      ];
      break;
    }
    case "move":
      for (let v of g.orig) {
        let n = get(v.id);
        Object.assign(n, v);
        offset(n, round(dx), round(dy));
      }
      break;
    case "rotate":
      o.angle = Math.round((Math.atan2(y - o.y, x - o.x) * 180) / Math.PI + 90);
      break;
    case "size": {
      let u = g.orig;
      o.w = Math.max(12, u.w + 2 * round(dx));
      o.h = Math.max(12, u.h + 2 * round(dy));
      if (e.shiftKey || o.kind === "Component") o.h = (u.h * o.w) / u.w;
      break;
    }
    case "start": {
      let v = g.orig;
      o.x = round(x);
      o.y = round(y);
      o.w = v.w + v.x - o.x;
      o.h = v.h + v.y - o.y;
      o.a = under(x, y)?.id;
      break;
    }
    case "end":
      o.w = round(x) - o.x;
      o.h = round(y) - o.y;
      o.b = under(x, y)?.id;
      break;
    case "create":
      if (o.kind === "Pen") {
        g.pts.push([x, y]);
        pen(o, g.pts);
      } else if (wire(o)) {
        o.w = round(x) - o.x;
        o.h = round(y) - o.y;
        o.b = under(x, y)?.id;
        if (o.a === o.b) o.b = undefined;
      } else {
        dx = round(x) - round(g.x);
        dy = round(y) - round(g.y);
        if (e.shiftKey) dy = (Math.sign(dy) || 1) * Math.abs(dx);
        o.w = Math.max(12, Math.abs(dx));
        o.h = Math.max(12, Math.abs(dy));
        o.x = round(g.x) + dx / 2;
        o.y = round(g.y) + dy / 2;
      }
  }
  draw();
};
let lastTap;
paper.onpointerup = (e) => {
  let g = gesture;
  if (!g || g.pid !== e.pointerId) return;
  gesture = null;
  let o = g.obj;
  if (g.mode === "create") {
    if (!g.moved) {
      if (wire(o)) {
        o.w = 145;
        o.h = 0;
        delete o.a;
      }
      if (o.kind === "Note") o.w = o.h = 160;
      if (o.kind === "Text") o.h = 44;
    }
    if (o.kind !== "Pen") {
      selected = [o.id];
      tool = "Select";
    }
  }
  commit(g.old);
  if (g.mode === "create" && ["Note", "Text"].includes(o.kind)) edit(o);
  if (g.mode === "move" && !g.moved && selected.length === 1) {
    if (lastTap?.id === selected[0] && Date.now() - lastTap.time < 420) {
      edit(single());
      lastTap = null;
    } else lastTap = { id: selected[0], time: Date.now() };
  }
};
function cancel() {
  if (gesture) {
    doc = JSON.parse(gesture.old);
    gesture = null;
  }
  use("Select");
}
paper.onpointercancel = cancel;
function addCard(item, x = cx, y = cy) {
  while (objects().some((o) => o.x === x && o.y === y)) {
    x += 32;
    y += 32;
  }
  insert({ ...make("Component", x, y, 248, 112, item.t), k: item.k });
}
for (let k in groups) $("group").add(new Option(k, k));
function tiles() {
  let q = $("search").value.toLowerCase();
  $("tiles").replaceChildren();
  for (let item of catalog.filter((o) =>
    q
      ? (o.t + " " + o.group).toLowerCase().includes(q)
      : o.group === $("group").value,
  )) {
    let b = document.createElement("button");
    b.innerHTML =
      '<svg width="78" height="38" viewBox="-132 -64 264 128">' +
      shapeArt(item.k, false, true) +
      "</svg>" +
      esc(item.t);
    b.onclick = () => addCard(item);
    b.draggable = true;
    b.ondragstart = (e) =>
      e.dataTransfer.setData("text/plain", String(catalog.indexOf(item)));
    $("tiles").append(b);
  }
  if (!$("tiles").children.length) $("tiles").textContent = "No matches";
}
$("search").oninput = tiles;
$("group").onchange = () => {
  $("search").value = "";
  tiles();
};
tiles();
paper.ondragover = (e) => e.preventDefault();
paper.ondrop = (e) => {
  e.preventDefault();
  let i = e.dataTransfer.getData("text/plain");
  if (/^\d+$/.test(i) && catalog[i]) addCard(catalog[i], ...coords(e));
};
function validate(d) {
  const num = (v) => Number.isFinite(v) && Math.abs(v) < 1e7,
    validId = (v) => typeof v === "string" && /^[a-z0-9]{1,24}$/.test(v),
    color = (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
  if (!Array.isArray(d.nodes) || d.nodes.length > 5000) throw Error();
  if (
    Array.isArray(d.edges) &&
    d.nodes.every((o) => Number.isInteger(o.k) && Number.isSafeInteger(o.id))
  ) {
    let v = empty();
    for (let n of d.nodes)
      v.nodes.push({
        ...make("Component", n.x, n.y, 248, 112, n.t),
        k: n.k,
        d: n.d,
        id: "n" + n.id,
      });
    for (let e of d.edges)
      v.nodes.push({ ...make("Arrow", 0, 0), a: "n" + e.a, b: "n" + e.b });
    d = v;
  }
  let ids = new Set(d.nodes.map((v) => v.id)),
    targets = new Set(d.nodes.filter((o) => !stroke(o)).map((v) => v.id));
  if (
    typeof d.name !== "string" ||
    typeof d.sketch !== "boolean" ||
    ids.size !== d.nodes.length ||
    ids.size > 5000
  )
    throw Error();
  for (let v of d.nodes) {
    if (
      !validId(v.id) ||
      ![...kinds.slice(2), "Component"].includes(v.kind) ||
      ![v.x, v.y, v.w, v.h, v.angle, v.width, v.size, v.opacity].every(num) ||
      v.size < 1 ||
      v.size > 100 ||
      (!wire(v) && (v.w <= 0 || v.h <= 0)) ||
      !color(v.ink) ||
      !(color(v.fill) || v.fill === "none") ||
      typeof v.t !== "string" ||
      v.t.length > 3000 ||
      typeof v.d !== "string" ||
      !Array.isArray(v.points) ||
      v.points.length > 100000 ||
      !v.points.every(
        (p) => Array.isArray(p) && p.length === 2 && p.every(num),
      ) ||
      (v.kind === "Component" && !(Number.isInteger(v.k) && shapes[v.k])) ||
      [v.a, v.b].some((a) => a != null && !targets.has(a))
    )
      throw Error();
  }
  return d;
}
$("open").onclick = () => {
  hide();
  $("file").click();
};
$("file").onchange = async (e) => {
  try {
    let file = e.target.files[0];
    if (!file) return;
    if (file.size > 15000000) throw Error();
    let data = JSON.parse(await file.text()),
      legacy = !!data.edges,
      d = validate(data);
    change(() => {
      doc = d;
      use("Select");
      fit();
    });
    say(
      legacy
        ? "Imported layout. Use Component canvas for flow labels and playback."
        : "Imported · Undo to revert",
    );
  } catch {
    say("Choose a valid Draw Studio JSON file (up to 15 MB)");
  } finally {
    e.target.value = "";
  }
};
function download(blob, ext) {
  if (!blob) return say("Export failed");
  let a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = doc.name.replace(/[^a-z0-9 _-]/gi, "_") + "." + ext;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
$("downloads").onclick = (e) => {
  let f = e.target.dataset.format;
  if (!f) return;
  hide();
  if (f === "json")
    return download(new Blob([snapshot()], { type: "application/json" }), f);
  if (!objects().length) return say("Draw something first");
  let [l, t, r, b] = box(objects()),
    w = r - l + 80,
    h = b - t + 80,
    s = Math.min(2, 5000 / Math.max(w, h)),
    W = Math.max(1, Math.ceil(w * s)),
    H = Math.max(1, Math.ceil(h * s));
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${l - 40} ${t - 40} ${w} ${h}">${art()}</svg>`;
  if (f === "svg")
    return download(new Blob([svg], { type: "image/svg+xml" }), f);
  let c = document.createElement("canvas"),
    im = new Image();
  c.width = W;
  c.height = H;
  im.onload = () => {
    let ctx = c.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(im, 0, 0);
    c.toBlob((b) => download(b, f));
  };
  im.onerror = () => say("PNG export failed");
  im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
};
onkeydown = (e) => {
  if (
    document.querySelector("dialog[open]") ||
    e.target.matches("textarea,input,select")
  )
    return;
  let k = e.key.toLowerCase(),
    mod = e.ctrlKey || e.metaKey;
  if (k === "escape") return cancel();
  if (gesture) return;
  if (mod) {
    if (!["z", "y", "d", "a", "g", "s"].includes(k)) return;
    e.preventDefault();
    if (k === "z" || k === "y")
      $(e.shiftKey || k === "y" ? "redo" : "undo").click();
    if (k === "a") {
      selected = objects().map((o) => o.id);
      refresh();
    }
    if (k === "d") duplicate();
    if (k === "s") $("downloads").querySelector("button").click();
    if (k === "g") setProp("group", e.shiftKey ? null : id());
  } else if (k === " ") {
    e.preventDefault();
    space = true;
    draw();
  } else if (k === "delete" || k === "backspace") remove();
  else if (k === "enter" && selected.length === 1) edit(single());
  else if (k === "f") fit();
  else if (keys.includes(k)) use(kinds[keys.indexOf(k)]);
  else if (k.startsWith("arrow")) {
    let n = e.shiftKey ? 10 : 1;
    change(() =>
      chosen().forEach((o) =>
        offset(
          o,
          k === "arrowleft" ? -n : k === "arrowright" ? n : 0,
          k === "arrowup" ? -n : k === "arrowdown" ? n : 0,
        ),
      ),
    );
  }
};
onkeyup = (e) => {
  if (e.key === " ") {
    space = false;
    draw();
  }
};
onblur = () => {
  space = false;
  if (gesture) cancel();
};
onresize = draw;
try {
  let raw = localStorage.getItem(key);
  if (raw) {
    doc = validate(JSON.parse(raw));
    $("status").textContent = "✓ Saved locally";
  }
} catch {
  say("Could not restore local draft");
}
fit();
refresh();
