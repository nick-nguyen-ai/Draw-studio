// Shared discovery surface. A concept can have different representations in each editor.
window.DiscoveryUI = (() => {
  const blank = document.body.classList.contains("blank");
  const entries = TechnicalSketch.entries;
  const { normal, related } = SketchDiscovery;
  const byId = new Map(entries.map((e) => [e.id, e]));
  const classic = new Map(catalog.map((e) => [e.t, e]));
  const brands = new Map(
    technologyEntries
      .filter((e) => ["Brand", "Service"].includes(e.type))
      .map((e) => [e.t, e]),
  );
  // Only explicit associations. Search never replaces a generic choice with a vendor.
  const cards = {
    llm: "Language model",
    agent: "AI agent",
    classifier: "Classifier",
    "embedding-model": "Embedding model",
    "vector-store": "Vector index",
    "graph-db": "Knowledge graph",
    "relational-db": "SQL database",
    "document-store": "Document store",
    document: "Source document",
    "knowledge-graph": "Knowledge graph",
    reranker: "Reranker",
    prompt: "Prompt template",
    memory: "Working memory",
    tool: "Tool",
    router: "AI router",
    parallel: "Parallel tasks",
    api: "Service",
    queue: "Queue",
    user: "Customer",
    guardrail: "Input guard",
    orchestration: "Workflow",
    retrieval: "Retriever",
    evaluation: "Evaluator",
    "human-approval": "Manual review",
    event: "Event bus",
    policy: "Rules engine",
    exception: "Exception handling",
    "structured-output": "Output schema",
    decision: "Eligibility decision",
    feedback: "Retry",
    metrics: "Dashboard",
    context: "Token budget",
  };
  const technologies = {
    llm: ["Bedrock", "OpenAI", "Anthropic"],
    agent: ["Bedrock AgentCore"],
    "vector-store": ["Pinecone", "Weaviate", "Qdrant", "Milvus", "Chroma"],
    "relational-db": ["PostgreSQL", "RDS", "MySQL"],
    "document-store": ["S3", "MongoDB"],
    queue: ["SQS", "Apache Kafka"],
    api: ["API Gateway", "Lambda"],
    metrics: ["CloudWatch", "Grafana"],
    cache: ["Redis", "ElastiCache"],
    orchestration: ["Step Functions", "Temporal"],
    event: ["EventBridge"],
    retrieval: ["OpenSearch"],
  };
  function concept(node) {
    if (node.tech)
      return Object.keys(technologies).find((id) =>
        technologies[id].some((name) => brands.get(name)?.id === node.tech),
      );
    return Object.keys(cards).find(
      (id) => cards[id] === node.t && classic.get(node.t)?.k === node.k,
    );
  }
  function button(text, fn) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.onclick = fn;
    return b;
  }
  function route(key) {
    const a = document.createElement("a");
    a.href = DS.link("blank", { new: 1, discover: key });
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = (byId.get(key)?.name || key) + " ↗";
    a.title = "Open in a new Blank canvas";
    return a;
  }
  function addChoice(item, source = [], direction, x, y) {
    if (item.type) item = Tech.make(item.id);
    if (item.draw) return SketchPicker.add(item, x, y, source, direction);
    if (blank) return addCard(item, x, y, source, direction);
    const root = source[0];
    add(
      item.k,
      root ? root.x + (direction === "in" ? -300 : 300) : cx,
      root ? root.y : cy,
      item,
    );
  }
  function drop(key, x, y) {
    const item = byId.get(key) || technologyEntries.find((e) => e.id === key);
    if (item) addChoice(item, [], undefined, x, y);
  }
  function result(item) {
    if (!blank && item.draw) return route(item.id);
    const b = button(item.name || item.t, () => addChoice(item));
    b.title = item.description || item.full || item.group;
    if (item.draw) {
      const svg = SketchPicker.preview(item);
      svg.setAttribute("width", 76);
      svg.setAttribute("height", 44);
      b.prepend(svg);
    } else if (item.type) {
      const img = new Image(36, 36);
      img.alt = "";
      img.src = "data:image/png;base64," + technologyImages[item.id];
      b.prepend(img);
    } else {
      b.insertAdjacentHTML(
        "afterbegin",
        '<svg width="76" height="38" viewBox="-132 -64 264 128">' +
          shapeArt(item.k, false, true) +
          "</svg>",
      );
    }
    if (blank) {
      b.draggable = true;
      b.ondragstart = (e) =>
        item.id
          ? e.dataTransfer.setData("application/x-sketchpad-item", item.id)
          : e.dataTransfer.setData("text/plain", String(catalog.indexOf(item)));
    }
    return b;
  }
  function search(q) {
    const target = $("tiles"),
      key = normal(q);
    const direct = findPresets(q.toLowerCase(), "").filter(
      (item) =>
        key.length > 3 ||
        !key ||
        [
          item.t,
          item.group,
          item.d,
          families[item.k],
          item.k === 14 ? "llm" : "",
        ].some((v) =>
          normal(v || "")
            .split(" ")
            .some((w) => w.startsWith(key)),
        ),
    );
    const sketches = key ? SketchDiscovery.search(entries, q) : [];
    const exact = sketches.filter(
      (e) => normal(e.name) === key || e.aliases.some((a) => normal(a) === key),
    );
    const classicHits = [
      ...new Set([
        ...direct,
        ...exact.map((e) => classic.get(cards[e.id])).filter(Boolean),
      ]),
    ];
    classicHits.sort(
      (a, b) => Number(normal(b.t) === key) - Number(normal(a.t) === key),
    );
    const tech = key
      ? Tech.search(q).filter(
          (e) =>
            key.length > 3 ||
            key === "aws" ||
            [e.t, e.full, e.group, e.aliases, e.parent].some((v) =>
              normal(v || "")
                .split(" ")
                .some((w) => w.startsWith(key)),
            ) ||
            normal(e.t).replaceAll(" ", "") === key,
        )
      : [];
    const collections = SketchDiscovery.collections(q);
    const sections = [
      ["Classic", classicHits],
      ["Technical Sketch", sketches],
      ["Technology", tech],
    ];
    const priority = ([name, list]) => {
      if (!list.length) return -1;
      const hit = list[0];
      if (normal(hit.name || hit.t) === key) return 5;
      if (name === "Classic" && direct.length) return 3;
      if (name === "Technical Sketch" && exact.length) return 2;
      if (
        name === "Technology" &&
        (/^(aws|amazon) /.test(key) || hit.aliases.split(" ").includes(key))
      )
        return 4;
      return 1;
    };
    sections.sort((a, b) => priority(b) - priority(a));
    const count = sections.reduce((sum, [, items]) => sum + items.length, 0);
    if (!blank) $("count").textContent = count + " library results";
    function heading(label) {
      const h = document.createElement("div");
      h.className = "resultHeading";
      h.textContent = label;
      target.append(h);
    }
    if (collections.length) {
      heading(blank ? "Collections" : "Collections · new blank canvas");
      for (const p of collections)
        target.append(
          blank
            ? button(p.name, () => {
                hide();
                SketchPicker.showCollection(p);
              })
            : route(p.name),
        );
    }
    for (const [name, items] of sections) {
      if (!items.length) continue;
      heading(
        name +
          " · " +
          items.length +
          (!blank && name === "Technical Sketch" ? " · new blank canvas" : ""),
      );
      let shown = 0;
      const more = document.createElement("button");
      more.textContent = "More " + name;
      more.className = "moreResults";
      function batch(limit) {
        for (const item of items.slice(shown, shown + limit)) {
          if (!blank && name === "Classic") tile(item);
          else target.append(result(item));
        }
        shown += limit;
        if (shown < items.length) target.append(more);
      }
      // Keep expanded results in their own section.
      more.onclick = () => {
        const rest = [];
        while (more.nextSibling) {
          rest.push(more.nextSibling);
          more.nextSibling.remove();
        }
        more.remove();
        batch(12);
        target.append(...rest);
      };
      batch(name === "Technology" ? 6 : 4);
    }
    if (!count && !collections.length)
      target.textContent = "No matches. Try a shorter term.";
  }
  function suggest(node, panel) {
    panel.querySelector(".sketchRelated")?.remove();
    const id = concept(node);
    if (!id) return;
    const board = blank ? objects() : model.nodes;
    const present = blank ? SketchPicker.present() : new Set();
    const used = new Set();
    for (const item of board) {
      if (item.k == null) continue;
      present.add(concept(item));
      used.add(item.tech || item.t);
    }
    const options = [];
    function offer(item, reason, direction = "out") {
      if (!item) return;
      const key = item.draw ? item.name : item.id || item.t;
      if (used.has(key)) return;
      options.push({ item, reason, direction });
      used.add(key);
    }
    if (node.tech && node.tech === brands.get("Bedrock")?.id) {
      for (const [key, reason] of [
        ["agent", "An agent can call a Bedrock model"],
        ["retrieval", "Retrieve context for the model"],
        ["guardrail", "Check model inputs and outputs"],
      ]) {
        if (!present.has(key))
          offer(blank ? byId.get(key) : classic.get(cards[key]), reason);
      }
      offer(classic.get("Knowledge"), "Supply reference material");
      offer(brands.get("Lambda"), "Run a tool or invoke the model");
      offer(brands.get("OpenSearch"), "Search indexed documents");
    }
    const links = related(id, 100, present);
    for (const link of links) {
      if (!present.has(link.id))
        offer(
          blank ? byId.get(link.id) : classic.get(cards[link.id]),
          link.reason,
          link.direction,
        );
    }
    for (const name of technologies[id] || [])
      offer(brands.get(name), "Technology option for " + byId.get(id).name);
    for (const link of links) {
      offer(classic.get(cards[link.id]), link.reason, link.direction);
      for (const name of technologies[link.id] || [])
        offer(brands.get(name), link.reason, link.direction);
    }
    if (!options.length) return;
    const section = document.createElement("section");
    section.className = "sketchRelated";
    const h = document.createElement("strong");
    h.textContent = "Suggested components";
    section.append(h);
    const rows = options.map(({ item, reason, direction }) => {
      const row = document.createElement("div");
      const b = button("+ " + (item.name || item.t), () =>
        addChoice(item, [node], direction),
      );
      const caption = document.createElement("small");
      caption.textContent =
        (item.draw ? "Sketch" : item.type ? "Technology" : "Classic") +
        " · " +
        reason;
      row.append(b, caption);
      return row;
    });
    section.append(...rows.slice(0, 3));
    if (rows.length > 3) {
      const more = button("Explore related", () =>
        more.replaceWith(...rows.slice(3)),
      );
      section.append(more);
    }
    if (blank) panel.insertBefore(section, panel.children[1] || null);
    else panel.append(section);
  }
  function alternatives(source, container, close) {
    const id = source[0].preset;
    const items = [
      classic.get(cards[id]),
      ...(technologies[id] || []).map((name) => brands.get(name)),
    ].filter(Boolean);
    if (!items.length) return;
    const row = document.createElement("div");
    row.className = "discoveryChips";
    const h = document.createElement("strong");
    h.textContent = "Other representations";
    row.append(h);
    for (const item of items)
      row.append(
        button((item.type ? "Technology" : "Classic") + " · " + item.t, () => {
          close();
          addChoice(item, source);
        }),
      );
    container.append(row);
  }
  return { search, drop, suggest, alternatives };
})();
