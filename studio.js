// Shared contracts for the launcher and both editors. All board data stays local.
const DS = (() => {
  const cfg = window.STUDIO_CONFIG,
    on = (k) => cfg.features.includes(k),
    prefix =
      "draw2." +
      location.pathname.slice(0, location.pathname.lastIndexOf("/") + 1) +
      cfg.scope +
      ".";
  const str = (s, max) => typeof s === "string" && s.length <= max,
    num = (x) => Number.isFinite(x) && Math.abs(x) < 1e7;
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const uuid = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(10)), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join("");
  const fail = (m) => {
    throw Error(m);
  };
  function validate(d, editor) {
    const component = editor === "component";
    if (!d || !Array.isArray(d.nodes) || d.nodes.length > 5000)
      fail("Expected a SketchPad board");
    if (
      component
        ? !Array.isArray(d.edges) || d.nodes.length + d.edges.length > 1000
        : "edges" in d || !str(d.name, 100) || typeof d.sketch !== "boolean"
    )
      fail("Open this file with its original editor");
    const ids = new Set(),
      targets = new Set(),
      links = [];
    for (let n of d.nodes) {
      if (
        !n ||
        !str(n.t, component ? 100 : 3000) ||
        !str(n.d, component ? 150 : 3000) ||
        !num(n.x) ||
        !num(n.y) ||
        ids.has(n.id)
      )
        fail("Invalid node or duplicate identifier");
      if (
        component
          ? !Number.isInteger(n.id) || Math.abs(n.id) >= 1e9
          : !str(n.id, 24) || !/^([a-z0-9]+)$/.test(n.id)
      )
        fail("Invalid node ID");
      ids.add(n.id);
      if ("preset" in n && (component || n.kind === "Component" || !str(n.preset, 64) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n.preset))) fail("Invalid preset identifier");
      if (
        ("tech" in n || "display" in n) &&
        (!(component || n.kind === "Component") || !Tech.valid(n))
      )
        fail("Unknown technology or display style");
      if (component || n.kind === "Component") {
        if (!Number.isInteger(n.k) || !shapes[n.k]) fail("Unknown role");
      }
      if (component) {
        targets.add(n.id);
        continue;
      }
      if (
        "textAlign" in n &&
        (["Component", "Line", "Arrow", "Pen"].includes(n.kind) ||
          !["left", "center", "right"].includes(n.textAlign))
      )
        fail("Invalid text alignment");
      if (
        "labelPos" in n &&
        (![
          "Rectangle",
          "Rounded",
          "Ellipse",
          "Diamond",
          "Triangle",
          "Hexagon",
          "Note",
        ].includes(n.kind) ||
          !Array.isArray(n.labelPos) ||
          n.labelPos.length !== 2 ||
          !n.labelPos.every((v) => num(v) && Math.abs(v) <= 0.5))
      )
        fail("Invalid shape label position");
      const wire = ["Arrow", "Line"].includes(n.kind);
      if (
        ![
          "Rectangle",
          "Rounded",
          "Ellipse",
          "Diamond",
          "Triangle",
          "Hexagon",
          "Arrow",
          "Line",
          "Pen",
          "Text",
          "Note",
          "Component",
        ].includes(n.kind) ||
        ![n.w, n.h, n.angle, n.size, n.width, n.opacity].every(num) ||
        n.size < 1 ||
        n.size > 100 ||
        n.width < 0 ||
        n.width > 100 ||
        n.opacity < 0 ||
        n.opacity > 1 ||
        (!wire && Math.min(n.w, n.h) <= 0) ||
        ![n.ink, n.fill].every(
          (v) => typeof v === "string" && /^(none|#[0-9a-f]{6})$/i.test(v),
        ) ||
        !Array.isArray(n.points) ||
        n.points.length > 100000 ||
        n.points.some(
          (p) => !Array.isArray(p) || p.length !== 2 || !p.every(num),
        )
      )
        fail("Invalid shape or styling");
      if (
        !["Sans", "Serif", "Mono", "Hand"].includes(n.font) ||
        ["dash", "lock", "elbow"].some(
          (k) => k in n && typeof n[k] !== "boolean",
        )
      )
        fail("Invalid style");
      if ("curve" in n && (!wire || n.elbow || !num(n.curve) || Math.abs(n.curve) > 5000))
        fail("Invalid connector curve");
      if (wire) links.push(n);
      else targets.add(n.id);
    }
    if (component)
      for (let l of d.edges) {
        if (
          !l ||
          !Number.isInteger(l.id) ||
          Math.abs(l.id) >= 1e9 ||
          ids.has(l.id) ||
          !str(l.t, 100) ||
          l.k !== undefined ||
          (l.rel != null && (!Number.isInteger(l.rel) || !connectors[l.rel]))
        )
          fail("Invalid relationship");
        ids.add(l.id);
        links.push(l);
      }
    for (let l of links)
      if ([l.a, l.b].some((x) => (component || x != null) && !targets.has(x)))
        fail("Connection endpoint is missing");
    return d;
  }
  function read(k, alt = null) {
    try {
      if (cfg.local) return JSON.parse(localStorage.getItem(prefix + k)) ?? alt;
    } catch {}
    return alt;
  }
  function put(k, v) {
    if (!cfg.local) fail("Session only");
    localStorage.setItem(prefix + k, JSON.stringify(v));
  }
  function drop(k) {
    if (cfg.local) localStorage.removeItem(prefix + k);
  }
  function list() {
    try {
      return cfg.local
        ? Object.keys(localStorage)
            .filter((k) => k.startsWith(prefix + "board."))
            .map((k) => read(k.slice(prefix.length)))
            .filter(
              (x) =>
                x &&
                /^[a-f0-9]{20}$/.test(x.id) &&
                typeof x.id === "string" &&
                ["blank", "component"].includes(x.editor),
            )
            .sort((a, b) => b.updated - a.updated)
        : [];
    } catch {
      return [];
    }
  }
  function packs() {
    return read("packs", []).filter(
      (p) =>
        str(p.name, 50) &&
        Array.isArray(p.items) &&
        p.items.every(
          (i) =>
            i &&
            Number.isInteger(i.k) &&
            shapes[i.k] &&
            str(i.t, 24) &&
            str(i.d, 26),
        ),
    );
  }
  if (on("libraries"))
    for (let p of packs()) {
      let group = "My library · " + p.name;
      groups[group] = p.items.map((o) => o.k + " " + o.t);
      catalog.push(...p.items.map(({ k, t, d }) => ({ k, t, d, group })));
    }
  const cache = new Map();
  async function json(path) {
    let r = await fetch("./" + path, { credentials: "same-origin" });
    if (!r.ok) fail("Could not load " + path);
    return r.json();
  }
  const publicationId=/^[a-z0-9]+(?:-[a-z0-9]+)*\/[a-z0-9]+(?:-[a-z0-9]+)*$/
  function publishedRow(id,meta,revision){
    if(!on("community")||!publicationId.test(id)||!/^[a-f0-9]{64}$/.test(revision)||!["component","blank"].includes(meta.editor)||!str(meta.title,70)||!str(meta.summary,240))fail("Invalid publication")
    return {...meta,revision,key:"synced/"+id+"/v/"+revision}
  }
  async function publication(id,revision){
    if(!on("community")||!publicationId.test(id))fail("Unknown publication")
    if(revision===null){
      const row=(await json("synced/index.json"))[id]
      return publishedRow(id,row,row?.revision)
    }
    if(!/^[a-f0-9]{64}$/.test(revision))fail("Invalid revision")
    return publishedRow(id,await json("synced/"+id+"/v/"+revision+"/meta.json"),revision)
  }
  async function gallery() {
    const rows = await json("catalog.json");
    if(on("community")){
      try{
        const synced=await json("synced/index.json")
        for(const [id,row] of Object.entries(synced))rows.push(publishedRow(id,row,row.revision))
      }catch{console.warn("Publication index unavailable")}
    }
    return rows.filter(
      (v) =>
        typeof v.key === "string" &&
        /^(synced\/[a-z0-9-]+\/[a-z0-9-]+\/v\/[a-f0-9]{64}$|(?:templates|shared-draws\/(teams|individuals)\/[a-z0-9-]+)\/[a-z0-9-]+)$/.test(
          v.key,
        ) &&
        ["blank", "component"].includes(v.editor) &&
        (on("community") || v.key.startsWith("templates/")),
    );
  }
  async function template(entry) {
    if (!cache.has(entry.key))
      cache.set(
        entry.key,
        json(entry.key + "/diagram.json").then((d) =>
          validate(d, entry.editor),
        ),
      );
    try {
      return structuredClone(await cache.get(entry.key));
    } catch (e) {
      cache.delete(entry.key);
      throw e;
    }
  }
  function link(editor, q = {}) {
    return (
      "./" +
      (editor === "component" ? "components" : "blank") +
      ".html?" +
      new URLSearchParams(q)
    );
  }
  function saveFile(name, blob) {
    if (!cfg.files) return;
    let a = document.createElement("a");
    a.download = name.replace(/[^a-z0-9._ -]/gi, "_");
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  function newBoard(editor, title, data, source = null) {
    validate(data, editor);
    let record = {
      id: uuid(),
      editor,
      title,
      updated: Date.now(),
      revision: uuid(),
      data,
      source,
    };
    put("board." + record.id, record);
    return record;
  }
  function graph(d) {
    let component = Array.isArray(d.edges);
    let nodes = component
      ? d.nodes
      : d.nodes.filter((n) => !["Arrow", "Line", "Pen"].includes(n.kind));
    let edges = component
      ? d.edges
      : d.nodes.filter((n) => ["Arrow", "Line"].includes(n.kind) && n.a && n.b);
    return { nodes, edges };
  }
  function mini(d) {
    let { nodes, edges } = graph(d);
    if (!nodes.length)
      return (
        "<span>" +
        (d.nodes.length ? "Freehand drawing" : "Empty board") +
        "</span>"
      );
    let pos = new Map(nodes.map((o) => [o.id, o])),
      sz = (o) => [o.w || 228, o.h || 100];
    let extremes = (axis, j, sign) =>
      nodes.map((o) => o[axis] + (sign * sz(o)[j]) / 2);
    let x = Math.min(...extremes("x", 0, -1)) - 22,
      y = Math.min(...extremes("y", 1, -1)) - 22,
      w = Math.max(...extremes("x", 0, 1)) - x + 22,
      h = Math.max(...extremes("y", 1, 1)) - y + 22;
    let lines = edges
      .map((e) => {
        let a = pos.get(e.a),
          b = pos.get(e.b);
        return a && b
          ? '<path d="M' +
              a.x +
              " " +
              a.y +
              "L" +
              b.x +
              " " +
              b.y +
              '" stroke="#52535b" stroke-width="3" fill="none"/>'
          : "";
      })
      .join("");
    return (
      '<svg aria-hidden="true" viewBox="' +
      [x, y, w, h].join(" ") +
      '">' +
      lines +
      nodes
        .map((o) => {
          if (o.tech) return Tech.card(o, false, esc);
          let [a, b] = sz(o),
            c = Number.isInteger(o.k) && shapes[o.k],
            shade = c ? (o.k === 14 ? "white" : "#222") : o.ink;
          let style =
            ' fill="' +
            (o.fill === "none" ? "white" : o.fill) +
            '" stroke="#303138" stroke-width="2.5"';
          let shape = c
            ? shapeArt(o.k, false)
            : o.kind === "Ellipse"
              ? '<ellipse rx="' + a / 2 + '" ry="' + b / 2 + '"' + style + "/>"
              : o.kind === "Diamond"
                ? '<path d="M0 ' +
                  -b / 2 +
                  "L" +
                  a / 2 +
                  " 0 0 " +
                  b / 2 +
                  " " +
                  -a / 2 +
                  ' 0Z"' +
                  style +
                  "/>"
                : '<rect x="' +
                  -a / 2 +
                  '" y="' +
                  -b / 2 +
                  '" width="' +
                  a +
                  '" height="' +
                  b +
                  '" rx="' +
                  (o.kind === "Rounded" ? 16 : 4) +
                  '"' +
                  style +
                  "/>";
          return (
            '<g transform="translate(' +
            o.x +
            " " +
            o.y +
            ") rotate(" +
            (d.edges ? 0 : o.angle) +
            ')">' +
            shape +
            '<text text-anchor="middle" y="' +
            ((c ? c.offset : 0) + 7) +
            '" fill="' +
            shade +
            '" font-family="Arial" font-weight="bold" font-size="' +
            Math.min(22, (a - 16) / Math.max(o.t.length * 0.54, 1)) +
            '">' +
            esc(o.t) +
            "</text></g>"
          );
        })
        .join("") +
      "</svg>"
    );
  }
  return {
    cfg,
    on,
    esc,
    uuid,
    validate,
    read,
    put,
    drop,
    list,
    packs,
    gallery,
    publication,
    template,
    link,
    saveFile,
    newBoard,
    graph,
    mini,
    fail,
  };
})();
