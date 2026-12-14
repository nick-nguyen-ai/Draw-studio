(async () => {
  const el = (id) => document.getElementById(id);
  const stage = el("stage"),
    img = el("picture"),
    status = el("status"),
    info = el("info");
  const params = new URLSearchParams(location.search);
  try {
    const key = params.get("id"),
      pinned = params.get("v");
    const entry = await DS.publication(key, pinned);
    const editor = DS.link(entry.editor, { template: entry.key });
    if (params.get("edit") === "1") {
      location.replace(editor);
      return;
    }
    const doc = await DS.template(entry);
    img.src = "./" + entry.key + "/preview.png";
    await img.decode();
    img.hidden = false;
    el("title").textContent = img.alt = document.title = entry.title;
    for (const [id, href] of [
      ["edit", editor],
      ["download", "./" + entry.key + "/diagram.json"],
    ]) {
      el(id).href = href;
      el(id).hidden = false;
    }
    status.textContent =
      (pinned ? "Pinned" : "Published") + " · " + entry.revision.slice(0, 10);
    info.textContent = entry.summary;
    for (const n of doc.nodes) {
      if (!n.t && !n.d) continue;
      const row = document.createElement("p"),
        label = document.createElement("strong");
      label.textContent = n.t;
      row.append(
        label,
        document.createElement("br"),
        document.createTextNode(n.d || n.kind || families[n.k] || ""),
      );
      info.append(row);
    }
    el("details").onclick = () => {
      info.hidden = !info.hidden;
      el("details").setAttribute("aria-expanded", String(!info.hidden));
    };
    let x, y, z, drag, min;
    function paint() {
      img.style.transform =
        "translate(" + x + "px," + y + "px) scale(" + z + ")";
    }
    function fit() {
      z = min = Math.max(
        0.001,
        Math.min(
          (stage.clientWidth - 20) / img.naturalWidth,
          (stage.clientHeight - 20) / img.naturalHeight,
          1,
        ),
      );
      x = (stage.clientWidth - img.naturalWidth * z) / 2;
      y = (stage.clientHeight - img.naturalHeight * z) / 2;
      paint();
    }
    function zoom(f, a = stage.clientWidth / 2, b = stage.clientHeight / 2) {
      const next = Math.min(8, Math.max(min / 2, z * f));
      x = a + ((x - a) * next) / z;
      y = b + ((y - b) * next) / z;
      z = next;
      paint();
    }
    el("fit").onclick = fit;
    el("plus").onclick = () => zoom(1.3);
    el("minus").onclick = () => zoom(1 / 1.3);
    stage.onwheel = (e) => {
      if (e.target !== stage) return;
      e.preventDefault();
      zoom(Math.exp(-e.deltaY * 0.0015), e.offsetX, e.offsetY);
    };
    stage.onpointerdown = (e) => {
      if (e.target === stage) {
        stage.setPointerCapture(e.pointerId);
        drag = [e.clientX - x, e.clientY - y];
      }
    };
    stage.onpointermove = (e) => {
      if (drag) {
        x = e.clientX - drag[0];
        y = e.clientY - drag[1];
        paint();
      }
    };
    stage.onlostpointercapture = () => (drag = null);
    stage.onkeydown = (e) => {
      const d = {
        ArrowLeft: [30, 0],
        ArrowRight: [-30, 0],
        ArrowUp: [0, 30],
        ArrowDown: [0, -30],
      }[e.key];
      if (d) {
        e.preventDefault();
        x += d[0];
        y += d[1];
        paint();
      }
    };
    el("full").hidden = !document.fullscreenEnabled;
    el("full").onclick = () =>
      document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen();
    new ResizeObserver(fit).observe(stage);
    fit();
  } catch {
    status.setAttribute("role", "alert");
    status.textContent =
      "Diagram unavailable. Check publication status, revision and access.";
  }
})();
