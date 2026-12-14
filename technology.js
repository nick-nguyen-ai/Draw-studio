const technologyImages = Object.create(null);
const Tech = (() => {
  const entries = new Map(technologyEntries.map((e) => [e.id, e]));
  const styles = {
    card: "Component card",
    label: "Logo + name",
    icon: "Logo only",
    hidden: "Text only",
    generic: "Generic role",
  };
  const pinned = [
    "Bedrock",
    "Bedrock AgentCore",
    "Lambda",
    "S3",
    "API Gateway",
    "EC2",
    "EKS",
    "VPC",
    "RDS",
    "DynamoDB",
    "Step Functions",
    "SQS",
    "SageMaker",
    "CloudWatch",
    "IAM",
    "OpenAI",
    "Anthropic",
    "PostgreSQL",
    "Redis",
    "AWS",
  ];
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  function search(q, type = "", group = "") {
    const words = q.trim().toLowerCase().split(/\s+/);
    const matches = [];
    for (const e of technologyEntries) {
      if (
        (type && !type.split(" ").includes(e.type)) ||
        (group && group !== e.group)
      )
        continue;
      const aws = e.type !== "Brand";
      const terms = norm(aws ? q.replace(/^(aws|amazon)\s+/i, "") : q);
      const hay = norm(
        [
          aws ? "AWS Amazon" : "",
          e.t,
          e.full,
          e.group,
          e.parent,
          e.aliases,
          e.id,
        ].join(" "),
      );
      if (
        ["vector database", "vector db", "vector store"].includes(
          q.trim().toLowerCase(),
        ) &&
        ["Pinecone", "Weaviate", "Qdrant", "Milvus", "Chroma"].includes(e.t)
      ) {
        matches.push({ e, score: 400 });
        continue;
      }
      if (!words.every((w) => hay.includes(norm(w)))) continue;
      const name = norm(e.t);
      const rank = pinned.indexOf(e.t);
      const score =
        (terms &&
        (name === terms ||
          (e.parent && norm(e.parent + e.t) === terms) ||
          (e.type === "Resource" && e.aliases === terms))
          ? 500
          : terms && name.startsWith(terms)
            ? 200
            : 0) +
        (rank >= 0 ? 100 - rank : 0) +
        (e.type === "Service" ? 40 : e.type === "Brand" ? 25 : 0);
      matches.push({ e, score });
    }
    return matches
      .sort((a, b) => b.score - a.score || a.e.t.localeCompare(b.e.t))
      .map((m) => m.e);
  }
  function valid(o) {
    return entries.has(o.tech) && Object.hasOwn(styles, o.display);
  }
  function make(tech, display = "card") {
    const e = entries.get(tech);
    if (!valid({ tech, display }))
      throw Error("Unknown technology or display style");
    return { tech, display, t: e.t, k: e.k, d: "" };
  }
  const src = (id) => "data:image/png;base64," + technologyImages[id];
  function card(o, active, esc) {
    const { display, tech } = o;
    const generic = display === "generic",
      box = generic || display === "card" || display === "hidden",
      icon = display === "icon",
      left = display === "card";
    const title = generic ? families[o.k] : o.t,
      detail = generic ? "" : o.d;
    const size = icon ? 84 : left ? 50 : 58;
    const text = (s, y, px, color, weight) =>
      '<text font-family="Arial, sans-serif" font-weight="' +
      weight +
      '" font-size="' +
      px +
      '" x="' +
      (left ? 27 : 0) +
      '" y="' +
      y +
      '" text-anchor="middle" fill="' +
      color +
      '" ' +
      (s.length * px * 0.58 > (left ? 144 : 202)
        ? 'textLength="' +
          (left ? 144 : 202) +
          '" lengthAdjust="spacingAndGlyphs"'
        : "") +
      ">" +
      esc(s) +
      "</text>";
    return (
      '<g data-id="' +
      o.id +
      '" transform="translate(' +
      o.x +
      " " +
      o.y +
      ')"><title>' +
      esc(title) +
      '</title><rect x="-119" y="-51" width="238" height="102" rx="16" fill="' +
      (box ? "white" : "transparent") +
      '" stroke="' +
      (active ? "#e0a700" : box ? "#c9ced6" : "none") +
      '" stroke-width="' +
      (active ? 3 : 1.5) +
      '"/>' +
      (left || !box
        ? '<image href="' +
          src(tech) +
          '" x="' +
          (left ? -103 : -size / 2) +
          '" y="' +
          (icon ? -42 : left ? -25 : -48) +
          '" width="' +
          size +
          '" height="' +
          size +
          '"/>'
        : "") +
      (icon
        ? ""
        : text(
            title,
            box ? (generic || (!left && !detail) ? 6 : -3) : 32,
            17,
            "#17191e",
            600,
          )) +
      (left || (box && detail)
        ? text(detail || entries.get(tech).group, 19, 13, "#606773", 400)
        : "") +
      "</g>"
    );
  }
  function open(add, query = "") {
    const d = document.createElement("dialog");
    d.id = "techPicker";
    d.setAttribute("aria-labelledby", "techTitle");
    d.innerHTML =
      '<header><h2 id="techTitle">Technologies</h2><button aria-label="Close">×</button></header><div class="techFilters"><input type="search" aria-label="Search technologies" placeholder="Search S3, Lambda, Postgres…"><select aria-label="Icon set"><option value="">All icons</option><option value="Service">AWS services</option><option value="Resource">AWS resources</option><option value="Group Category">AWS groups &amp; categories</option><option value="Brand">Technology brands</option></select><select aria-label="Category"></select></div><div class="techSummary"><span role="status"></span><label>Add as <select aria-label="Add as"></select></label></div><div class="techScroll"><div class="techGrid"></div><button class="techMore">Show more</button></div>';
    document.body.append(d);
    const find = (s) => d.querySelector(s);
    const [type, group, style] = d.querySelectorAll("select"),
      input = find("input"),
      grid = find(".techGrid"),
      more = find(".techMore");
    for (const [v, label] of Object.entries(styles))
      style.add(new Option(label, v));
    function categories() {
      group.replaceChildren(new Option("All categories", ""));
      for (const g of [
        ...new Set(
          technologyEntries
            .filter(
              (e) => !type.value || type.value.split(" ").includes(e.type),
            )
            .map((e) => e.group),
        ),
      ].sort())
        group.add(new Option(g, g));
    }
    let results;
    function next() {
      const offset = grid.children.length;
      for (const e of results.slice(offset, offset + 50)) {
        const b = document.createElement("button"),
          img = new Image(),
          name = document.createElement("strong"),
          sub = document.createElement("small");
        img.src = src(e.id);
        img.alt = "";
        b.title = e.full;
        b.dataset.tech = e.id;
        name.textContent = e.t;
        sub.textContent =
          (e.type === "Brand" ? "" : "AWS · ") + (e.parent || e.group);
        b.append(img, name, sub);
        b.onclick = () => {
          d.close();
          add(make(e.id, style.value));
        };
        grid.append(b);
      }
      more.hidden = grid.children.length >= results.length;
    }
    function paint() {
      results = search(input.value, type.value, group.value);
      grid.replaceChildren();
      find(".techScroll").scrollTop = 0;
      find("[role=status]").textContent = results.length
        ? results.length + " matches"
        : "No matches. Try another name or filter.";
      next();
    }
    find("button").onclick = () => d.close();
    d.onclose = () => d.remove();
    input.oninput = group.onchange = paint;
    type.onchange = () => {
      categories();
      paint();
    };
    input.value = query;
    more.onclick = next;
    categories();
    paint();
    d.showModal();
    input.focus();
  }
  return { valid, make, open, styles, card, search };
})();
