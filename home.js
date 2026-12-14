const $ = (k) => document.getElementById(k),
  { esc, on, cfg } = DS;
const icons = {
  Templates: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  Boards: "M2 6h8l3 3h9v11H2z",
  Favourites: "M12 2l3 7 7 .5-5 5 1 7-6-3-6 3 1-7-5-5L9 9Z",
  Community:
    "M9 12a4 4 0 1 0-.1 0M2 21v-2q0-5 7-5t7 5v2M16 5q7 3 0 7m2 3q4 1 4 6",
  Libraries: "M3 4h4v16H3zM10 4h3v16h-3zM16 5l3-1 4 15-3 1Z",
};
let section = "Templates",
  filter = "All",
  rows = [],
  favs = DS.read("favourites", []),
  failed = false,
  timer;
function message(t) {
  clearTimeout(timer);
  $("message").textContent = t;
  $("message").hidden = false;
  timer = setTimeout(() => ($("message").hidden = true), 3400);
}
function modal(title, body) {
  $("sheet").innerHTML =
    '<button class="x" aria-label="Close">×</button><h2>' +
    esc(title) +
    "</h2>" +
    body +
    '<div class="error" role="alert"></div>';
  $("sheet").querySelector(".x").onclick = () => $("sheet").close();
  if (!$("sheet").open) $("sheet").showModal();
}
function error(e) {
  if ($("sheet").open)
    $("sheet").querySelector(".error").textContent = e.message;
  else message(e.message);
}
window.addEventListener("unhandledrejection", (e) => error(e.reason));
function action(label, fn, cls = "") {
  let b = document.createElement("button");
  b.textContent = label;
  b.className = cls;
  b.onclick = async () => {
    try {
      await fn();
    } catch (e) {
      error(e);
    }
  };
  return b;
}
const palette = [
  "#f1effe",
  "#fff5da",
  "#e5f5f0",
  "#fcefea",
  "#edf3fc",
  "#f3f2ec",
];
function paint() {
  $("heading").textContent = section === "Boards" ? "My boards" : section;
  $("hero").hidden = section !== "Templates";
  $("query").placeholder = "Search " + section.toLowerCase();
  let q = $("query").value.trim().toLowerCase();
  let items = rows.filter((o) =>
    section === "Favourites"
      ? favs.includes(o.key)
      : section === "Community"
        ? o.key.startsWith("shared-draws/") || o.key.startsWith("synced/")
        : o.key.startsWith("templates/"),
  );
  if (section === "Boards")
    items = DS.list().map((o) => ({
      ...o,
      category: o.editor,
      summary: new Date(o.updated).toLocaleString(),
    }));
  if (section === "Libraries")
    items = Object.keys(groups).map((name) => ({
      title: name,
      category: name.startsWith("My library") ? "Personal" : "Built-in",
      items: catalog.filter((o) => o.group === name),
    }));
  let tabs = $("tabs");
  tabs.replaceChildren();
  for (let tag of ["All", ...new Set(items.map((o) => o.category))]) {
    tabs.append(
      action(
        tag[0].toUpperCase() + tag.slice(1),
        () => {
          filter = tag;
          paint();
        },
        filter === tag ? "chosen" : "",
      ),
    );
  }
  let cards = $("cards");
  cards.replaceChildren();
  observer.disconnect();
  if (section === "Libraries" && cfg.local)
    tabs.append(action("+ Create", () => packEditor()));
  const list = items.filter(
    (o) =>
      (filter === "All" || o.category === filter) &&
      [
        o.title,
        o.summary,
        o.key,
        o.editor,
        o.category,
        ...(o.items || []).map((i) => i.t),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q),
  );
  list.forEach((o, i) => {
    let a = document.createElement("article");
    a.className = "card";
    a.style.setProperty("--wash", palette[i % palette.length]);
    let face = action("", () => inspect(o), "face");
    face.ariaLabel = "Preview " + o.title;
    a.append(face);
    if (o.items) {
      face.innerHTML =
        '<svg viewBox="-280 -132 560 264">' +
        o.items
          .slice(0, 4)
          .map(
            (v, j) =>
              '<g transform="translate(' +
              (j % 2 ? 132 : -132) +
              " " +
              (j < 2 ? -62 : 62) +
              ')">' +
              shapeArt(v.k, false) +
              "</g>",
          )
          .join("") +
        "</svg>";
    } else if (o.key) {
      face._entry = o;
      observer.observe(face);
      if (cfg.local) {
        let marked = favs.includes(o.key);
        let fav = action(
          marked ? "★" : "☆",
          () => {
            let next = marked
              ? favs.filter((k) => k !== o.key)
              : [...favs, o.key];
            DS.put("favourites", next);
            favs = next;
            paint();
          },
          "star" + (marked ? " mark" : ""),
        );
        fav.ariaLabel = (marked ? "Remove favourite " : "Favourite ") + o.title;
        a.append(fav);
      }
    } else {
      try {
        face.innerHTML = DS.mini(DS.validate(o.data, o.editor));
      } catch {
        face.textContent = "Preview unavailable";
      }
    }
    let cap = document.createElement("div");
    cap.className = "caption";
    let info = o.items
      ? o.items.length + " presets"
      : o.id
        ? o.summary
        : (o.key.startsWith("shared")
            ? o.key.split("/")[2]
            : o.category[0].toUpperCase() + o.category.slice(1)) +
          " · " +
          (o.editor === "blank" ? "Canvas" : "Components");
    cap.innerHTML =
      "<div><h3>" +
      esc(o.title) +
      "</h3><small>" +
      esc(info) +
      "</small></div>";
    let go = action("↗", () => (o.items ? inspect(o) : openBoard(o)));
    go.title = go.ariaLabel =
      (o.id ? "Open " : o.items ? "Browse " : "Use a copy of ") + o.title;
    cap.append(go);
    a.append(cap);
    cards.append(a);
  });
  if (!list.length)
    cards.innerHTML =
      '<div class="empty">' +
      (failed && !["Boards", "Libraries"].includes(section)
        ? "Catalogue unavailable. Start a blank board above."
        : q
          ? "No matches. Try another term."
          : section === "Boards"
            ? "Create a board or use a template to start."
            : "Star a template to find it here.") +
      "</div>";
}
const observer = new IntersectionObserver((entries) =>
  entries.forEach(async (e) => {
    if (!e.isIntersecting) return;
    let b = e.target;
    observer.unobserve(b);
    try {
      b.innerHTML = DS.mini(await DS.template(b._entry));
    } catch {
      b.textContent = "Preview unavailable";
    }
  }),
);
function openBoard(o) {
  location.href = DS.link(
    o.editor,
    o.id ? { board: o.id } : { template: o.key },
  );
}
async function inspect(o) {
  if (o.items) {
    modal(
      o.title,
      '<p>Choose a preset to start a new component board.</p><div id="presets" class="list"></div><div id="ops" class="actions"></div>',
    );
    for (let item of o.items) {
      let b = action(
        "",
        () =>
          (location.href = DS.link("component", {
            preset: catalog.indexOf(item),
          })),
      );
      b.innerHTML =
        '<svg viewBox="-132 -64 264 128">' +
        shapeArt(item.k, false, true) +
        "</svg>" +
        esc(item.t);
      $("presets").append(b);
    }
    if (cfg.files)
      $("ops").append(
        action("Export library", () => {
          let name = o.title.replace(/^My library · /, "");
          DS.saveFile(
            name + ".library.json",
            new Blob(
              [
                JSON.stringify(
                  {
                    library: 1,
                    name,
                    items: o.items.map(({ k, t, d }) => ({ k, t, d: d || "" })),
                  },
                  null,
                  2,
                ),
              ],
              { type: "application/json" },
            ),
          );
        }),
      );
    if (o.category === "Personal")
      $("ops").append(
        action("Edit library", () =>
          packEditor(
            DS.packs().find((p) => "My library · " + p.name === o.title),
          ),
        ),
      );
    return;
  }
  let data = o.id ? DS.validate(o.data, o.editor) : await DS.template(o);
  const community = o.key?.startsWith("shared");
  modal(
    o.title,
    "<p>" +
      esc(o.summary) +
      '</p><div class="large">' +
      DS.mini(data) +
      "</div><small>" +
      esc(
        o.id
          ? "Local board"
          : community
            ? "Community example · " + o.key.split("/")[2]
            : "SketchPad example",
      ) +
      " · " +
      esc(o.editor) +
      ' editor · Layout preview</small><div id="ops" class="actions"></div>',
  );
  let ops = $("ops");
  ops.append(
    action(o.id ? "Open board" : "Use a copy", () => openBoard(o), "sun"),
  );
  if (o.id) {
    ops.append(
      action("Duplicate", () => {
        let t = ("Copy of " + o.title).slice(0, 60);
        let copy = structuredClone(data);
        if (o.editor === "blank") copy.name = t;
        let record = DS.newBoard(o.editor, t, copy, o.source);
        record.stories = o.stories;
        DS.put("board." + record.id, record);
        $("sheet").close();
        paint();
      }),
      action(
        "Delete",
        () => {
          if (confirm("Delete this local board and its checkpoints?")) {
            DS.drop("board." + o.id);
            DS.drop("history." + o.id);
            $("sheet").close();
            paint();
          }
        },
        "remove",
      ),
    );
  } else {
    ops.append(
      action("Copy template link", async () => {
        let url = new URL(DS.link(o.editor, { template: o.key }), location.href)
          .href;
        try {
          await navigator.clipboard.writeText(url);
          $("sheet").close();
          message("Template link copied");
        } catch {
          prompt("Copy this template link", url);
        }
      }),
    );
  }
  if (cfg.files)
    ops.append(
      action("Download JSON", () =>
        DS.saveFile(
          o.title + ".json",
          new Blob([JSON.stringify(data, null, 2)], {
            type: "application/json",
          }),
        ),
      ),
    );
}
function packEditor(edit) {
  modal(
    edit ? "Edit library" : "Create a library",
    '<label>Library name<input id="packname" maxlength="48"></label><p>One preset per line. Use the role number, title and optional purpose separated by |.</p><small>' +
      families.map((v, i) => i + " " + v).join(" · ") +
      '</small><textarea id="entries" rows="6" aria-label="Presets"></textarea><div id="ops" class="actions"></div>',
  );
  $("packname").value = edit?.name || "";
  $("entries").value = edit
    ? edit.items.map((i) => [i.k, i.t, i.d].join(" | ")).join("\n")
    : "6 | Review team | Assess requests\n8 | Quality check | Verify totals";
  const rest = DS.packs().filter((p) => p.name !== edit?.name);
  function store(v) {
    DS.put("packs", v);
    location.reload();
  }
  $("ops").append(
    action(
      "Save library",
      () => {
        let name = $("packname").value.trim();
        if (
          !name ||
          rest.some((p) => p.name.toLowerCase() === name.toLowerCase())
        )
          throw Error("Use a unique library name");
        let items = $("entries")
          .value.trim()
          .split("\n")
          .map((line, j) => {
            let [k, t, d = "", extra] = line.split("|").map((s) => s.trim());
            if (
              !/^\d+$/.test(k) ||
              !families[+k] ||
              !t ||
              t.length > 24 ||
              d.length > 26 ||
              extra != null
            )
              throw Error(
                "Check line " +
                  (j + 1) +
                  ". Titles up to 24 characters, purpose up to 26.",
              );
            return { k: +k, t, d };
          });
        store([...rest, { name, items }]);
      },
      "sun",
    ),
  );
  if (edit)
    $("ops").append(
      action(
        "Delete library",
        () => {
          if (
            confirm("Delete this library? Existing boards keep their labels.")
          )
            store(rest);
        },
        "remove",
      ),
    );
}
function navigate() {
  section = location.hash.slice(1) || "Templates";
  if (!document.getElementById("nav" + section)) section = "Templates";
  document
    .querySelectorAll("#links button")
    .forEach((b) => b.classList.toggle("active", b.id === "nav" + section));
  filter = "All";
  $("query").value = "";
  paint();
}
for (let [k, path] of Object.entries(icons)) {
  if (
    (!cfg.local && ["Boards", "Favourites"].includes(k)) ||
    (["Community", "Libraries"].includes(k) && !on(k.toLowerCase()))
  )
    continue;
  let b = action("", () => {
    location.hash = k;
  });
  b.id = "nav" + k;
  b.innerHTML =
    '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><path d="' +
    path +
    '"/></svg>' +
    (k === "Boards" ? "My boards" : k);
  $("links").append(b);
}
const techHome = action("Technologies", () =>
  Tech.open(
    ({ tech, display }) =>
      (location.href = DS.link("component", { tech, display })),
  ),
);
techHome.id = "techHome";
techHome.insertAdjacentHTML(
  "afterbegin",
  '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M8 3h8v5H8zM2 16h7v5H2zM15 16h7v5h-7zM12 8v4M5.5 16v-4h13v4"/></svg>',
);
$("links").insertBefore(techHome, $("navLibraries"));
$("query").oninput = paint;
onhashchange = navigate;
onkeydown = (e) => {
  if (
    e.key === "/" &&
    !$("sheet").open &&
    document.activeElement !== $("query")
  ) {
    e.preventDefault();
    $("query").focus();
  }
};
$("help").onclick = () =>
  modal(
    "SketchPad 2",
    "<p>Pick a template to preview it. The arrow opens an independent copy. Edit a label by double-clicking a shape, or select a component and change its properties.</p><p>In either editor, open <b>Tools</b> for tools, presentation, code and sharing. Ctrl / ⌘ + K opens the command search. Press / here to search.</p><p>" +
      (cfg.local
        ? "Boards, libraries and favourites stay in this browser. Clearing site data removes them. Save JSON for a portable copy."
        : "Session only. Leaving the page loses unsaved work.") +
      " Use sample data only.</p>",
  );
$("create").onclick = () =>
  modal(
    "New board",
    '<p>Start from scratch. Your other boards stay untouched.</p><div class="actions"><a class="sun" href="./blank.html?new=1">Blank canvas</a><a href="./components.html?new=1">Component canvas</a></div>',
  );
$("upload").hidden = !cfg.files;
$("upload").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  try {
    let f = e.target.files[0];
    if (!f) return;
    if (f.size > 15000000) throw Error("File exceeds 15 MB");
    let payload = JSON.parse(await f.text()),
      d = payload?.studio === 2 ? payload.data : payload,
      editor = Array.isArray(d.edges) ? "component" : "blank";
    if (payload?.library === 1 && on("libraries")) {
      if (
        typeof payload.name !== "string" ||
        !Array.isArray(payload.items) ||
        !payload.items.length ||
        payload.items.length > 500 ||
        !payload.items.every(
          (i) =>
            i &&
            Number.isInteger(i.k) &&
            families[i.k] &&
            typeof i.t === "string" &&
            typeof i.d === "string" &&
            !/[|\n\r]/.test(i.t + i.d),
        )
      )
        throw Error("Invalid library");
      location.hash = "Libraries";
      packEditor();
      $("packname").value = payload.name.slice(0, 48);
      $("entries").value = payload.items
        .map((i) => [i.k, i.t, i.d].join(" | "))
        .join("\n");
      return;
    }
    DS.validate(d, editor);
    let record = DS.newBoard(
      editor,
      d.name || f.name.replace(/\.json$/i, ""),
      d,
    );
    if (payload.studio === 2) {
      record.stories = payload.stories;
      if (typeof payload.title === "string")
        record.title = payload.title.slice(0, 100);
      DS.put("board." + record.id, record);
    }
    openBoard(record);
  } catch {
    message(
      "Check the native JSON file and browser storage. You can also import from the editor.",
    );
  } finally {
    e.target.value = "";
  }
};
if (!cfg.local) {
  $("place").textContent = "Session only";
  $("upload").hidden = true;
}
DS.gallery()
  .then((data) => {
    let first = [
      "exceptions",
      "retro",
      "retrieval",
      "before-after",
      "pipeline",
      "mind-map",
    ];
    let rank = (o) => {
      let i = first.indexOf(o.key.split("/").pop());
      return i < 0 ? 100 : i;
    };
    rows = data.sort((a, b) => rank(a) - rank(b));
  })
  .catch(() => (failed = true))
  .finally(navigate);
