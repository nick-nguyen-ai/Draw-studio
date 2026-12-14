/* Original native-vector technical illustration pack, inspired by the visual
 vocabulary of https://github.com/langchain-ai/rag-from-scratch .
 No copied image assets; no external dependencies or new diagram schema. */
const TechnicalSketch = (() => {
  const ink="#282934", colors={blue:"#dceeff",green:"#c6efd0",pink:"#f8c9d0",purple:"#dfd2fa",orange:"#ffe0b8",yellow:"#fff0ad",white:"#ffffff"};
  const entries=[];
  function item(name,category,draw){entries.push({name,category,draw});}
  function build(entry,x=0,y=0) {
    const nodes=[], group=id();
    function base(kind,a,b,w,h,t="",props={}) {
      const o={...make(kind,x+a,y+b,w,h,t),ink,font:"Hand",group,preset:entry.id,...props};
      nodes.push(o);return o;
    }
    const rect=(a,b,w,h,fill="none",dash=false,rounded=false,strokeColor=ink)=>base(rounded?"Rounded":"Rectangle",a,b,w,h,"",{fill,dash,ink:strokeColor});
    const circle=(a,b,w,h=w,fill="none")=>base("Ellipse",a,b,w,h,"",{fill});
    const path=(pts,color=ink,width=2)=>{const o=base("Pen",0,0,1,1,"",{ink:color,fill:"none",width});pen(o,pts.map(([a,b])=>[x+a,y+b]));return o;};
    const text=(a,b,t,w=144,h=25,size=16,font="Hand",color=ink)=>base("Text",a,b,w,h,t,{size,font,ink:color,fill:"none"});
    const arrow=(a,b,c,d)=>base("Arrow",a,b,c-a,d-b,"",{fill:"none"});
    const label=(t=entry.name)=>text(0,55,t,220,28,16);
    // Smooth editable freehand strokes by sampling Catmull–Rom curves.
    function curve(pts,color=ink,width=2,closed=false){
      const p=closed?pts.slice(0,-1):pts, out=[];
      const at=i=>p[closed?(i+p.length)%p.length:Math.max(0,Math.min(p.length-1,i))];
      for(let i=0;i<p.length-(closed?0:1);i++){
        const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)];
        for(let j=0;j<6;j++){const t=j/6,t2=t*t,t3=t2*t;
          out.push(b.map((v,k)=>.5*((2*v)+(-a[k]+c[k])*t+(2*a[k]-5*v+4*c[k]-d[k])*t2+(-a[k]+3*v-3*c[k]+d[k])*t3)));
        }
      }
      out.push(closed?p[0]:p.at(-1));
      return path(out,color,width);
    }
    const api={rect,circle,path,curve,text,arrow,label,base,colors};
    entry.draw(api);return nodes;
  }
  function store(a,kind,color){
    const {circle,path,curve,text,label}=a;
    const body=path([[-32,-33],[32,-33],[32,25],[28,30],[16,33],[0,34],[-16,33],[-28,30],[-32,25],[-32,-33]]);
    body.fill=color;
    // A fine, sparse hatch inside the body; one editable pen stroke.
    // Kept away from the central glyph so the symbol stays readable.
    const hatchColor=kind==="vector"?"#a3c8eb":kind==="graph"?"#e4b77e":"#a7c9b6";
    for(const x of [-25,23])for(let y=-19;y<=17;y+=9)path([[x,y+5],[x+5,y]],hatchColor,1);
    circle(0,-33,64,16,color);
    if(kind==="vector")text(0,-3,"{ }",50,32,24,"Mono");
    if(kind==="relational"){for(const yy of [-13,7])curve([[-32,yy],[ -15,yy+5],[15,yy+5],[32,yy]]);for(const yy of [-20,0,18])circle(0,yy,7,7,"#ffffff");}
    if(kind==="graph"){path([[0,-23],[-19,-1],[17,12],[18,-15],[0,-23],[17,12],[-19,-1],[18,-15]]);for(const [u,v] of [[0,-23],[-19,-1],[17,12],[18,-15]])circle(u,v,7,7,"#ffffff");}
    label();
  }
  function brain(a,fill){const {curve,label}=a;
    // Closed native pen paths deliberately stay editable as separate strokes.
    const outline=[[-39,-8],[-44,-21],[-35,-30],[-24,-31],[-18,-43],[-4,-40],[5,-47],[18,-39],[31,-41],[40,-30],[39,-21],[48,-12],[45,2],[35,9],[33,22],[20,29],[8,25],[-3,33],[-17,27],[-27,28],[-38,18],[-45,10],[-39,-8]];
    const o=curve(outline,ink,2,true);o.fill=fill;
    for(const pts of [[[-4,-40],[-10,-27],[1,-17],[-5,-6],[4,6],[-3,18],[-3,33]],[[-35,-30],[-21,-22],[-25,-10],[-13,-6],[-20,7],[-14,22]],[[-39,-8],[-29,-2],[-34,10],[-27,18]],[[18,-39],[10,-27],[20,-19],[33,-24]],[[39,-21],[29,-12],[35,-3],[45,2]],[[4,6],[15,-6],[23,1],[20,15],[33,22]],[[8,25],[9,15],[20,15]]])curve(pts);
    label();
  }
  function doc(a,stack=true,chunk=false){const {rect,path,label,colors}=a;
    if(stack){rect(12,-15,52,66,colors.green,false,false,"#37945d");rect(6,-9,52,66,colors.blue,false,false,"#407fc1");}
    rect(0,-3,52,66,colors.white,false,false,stack?"#c94b4b":ink);
    for(const yy of [-16,-5,6,17])path([[-17,yy],[15,yy+1]],chunk?"#c94b4b":ink);
    label();
  }
  item("Language model","AI & agents",a=>brain(a,colors.pink));
  item("AI agent","AI & agents",a=>brain(a,colors.purple));
  item("Classifier","AI & agents",a=>brain(a,colors.orange));
  item("Embedding model","AI & agents",a=>brain(a,colors.blue));
  item("Vector store","Data & retrieval",a=>store(a,"vector",colors.blue));
  item("Graph database","Data & retrieval",a=>store(a,"graph",colors.orange));
  item("Relational database","Data & retrieval",a=>store(a,"relational",colors.green));
  item("Document store","Data & retrieval",a=>store(a,"relational",colors.blue));
  item("Document","Data & retrieval",a=>doc(a,false));
  item("Document stack","Data & retrieval",a=>doc(a));
  item("Relevant document","Data & retrieval",a=>doc(a,false,true));
  item("Document chunks","Data & retrieval",a=>{a.rect(12,-25,60,28,colors.green,false,true,"#37945d");a.rect(5,-9,60,28,colors.blue,false,true,"#407fc1");a.rect(-4,7,60,28,colors.pink,false,true,"#c94b4b");a.text(-4,7,"Chunk",56,20,12);a.label();});
  item("Embedding vector","Data & retrieval",a=>{a.path([[-35,-39],[-45,-39],[-45,30],[-35,30]],"#407fc1");a.path([[35,-39],[45,-39],[45,30],[35,30]],"#407fc1");a.text(0,-5,"0.12\n−0.45\n0.83",68,65,14,"Mono");a.label();});
  item("Similarity space","Data & retrieval",a=>{a.path([[-25,25],[-25,-40]]);a.path([[-25,25],[38,25]]);a.path([[-25,25],[-47,39]]);for(const [x,y,c] of [[-8,-10,colors.orange],[2,-19,colors.pink],[20,3,colors.blue],[24,-30,colors.green]])a.circle(x,y,9,9,c);a.label();});
  item("Knowledge graph","Data & retrieval",a=>{a.path([[0,-34],[-35,0],[0,26],[36,0],[0,-34],[0,26],[-35,0],[36,0]]);for(const [x,y] of [[0,-34],[-35,0],[0,26],[36,0]])a.circle(x,y,13,13,colors.blue);a.label();});
  item("Filter / reranker","AI & agents",a=>{let o=a.path([[-35,-28],[35,-28],[8,3],[8,31],[-8,22],[-8,3],[-35,-28]]);o.fill=colors.green;a.label();});
  item("Prompt template","AI & agents",a=>{a.rect(0,-4,132,83,colors.yellow,true,true);a.text(0,-21,"{Context}",115,22,15,"Mono");a.text(0,12,"{Question}",115,22,15,"Mono");a.label();});
  item("Context window","AI & agents",a=>{a.rect(0,-4,132,83,colors.purple,true,true);a.text(0,-22,"System",110,20,15);a.text(0,12,"Messages",110,20,15);a.label();});
  item("Memory","AI & agents",a=>store(a,"relational",colors.purple));
  item("Structured output","AI & agents",a=>{a.rect(0,-4,128,80,colors.white,true,true);a.text(0,-4,"{ key: value }",120,45,14,"Mono");a.label();});
  item("Tool / function","AI & agents",a=>{a.rect(0,-5,92,62,colors.orange,false,true);a.text(0,-5,"ƒ(x)",80,44,26,"Mono");a.label();});
  item("Decision","Flow & systems",a=>{a.base("Diamond",0,-5,86,72,"?",{fill:colors.orange,size:25});a.label();});
  item("Router","Flow & systems",a=>{a.circle(-25,-5,22,22,colors.orange);a.path([[-14,-5],[3,-5],[30,-30]]);a.path([[3,-5],[36,-5]]);a.path([[3,-5],[30,22]]);for(const [x,y] of [[30,-30],[36,-5],[30,22]])a.circle(x,y,12,12,colors.yellow);a.label();});
  item("Parallel branches","Flow & systems",a=>{a.path([[-45,-5],[-22,-5],[-22,-28],[35,-28]]);a.path([[-22,-5],[35,-5]]);a.path([[-22,-5],[-22,18],[35,18]]);for(const y of [-28,-5,18])a.path([[26,y-5],[35,y],[26,y+5]]);a.label();});
  item("Feedback loop","Flow & systems",a=>{a.path([[-34,-14],[-34,-31],[34,-31],[34,22],[-34,22],[-34,5]]);a.path([[-42,14],[-34,5],[-26,14]]);a.label();});
  item("API / service","Flow & systems",a=>{a.rect(0,-5,96,62,colors.blue,false,true);a.text(0,-5,"API",80,40,24,"Mono");a.label();});
  item("Queue","Flow & systems",a=>{a.rect(0,-5,110,40,colors.white,false,true);for(const x of [-32,0,32])a.rect(x,-5,22,24,colors.blue);a.label();});
  item("User","Flow & systems",a=>{a.circle(0,-27,28,28,colors.yellow);a.path([[-32,29],[-29,8],[-17,-1],[17,-1],[29,8],[32,29]]);a.label();});
  item("Guardrail","Flow & systems",a=>{let o=a.path([[0,-39],[34,-25],[28,8],[0,32],[-28,8],[-34,-25],[0,-39]]);o.fill=colors.green;a.path([[-13,-3],[-3,8],[15,-12]]);a.label();});
  item("Orchestration","Flow & systems",a=>{a.rect(0,-29,40,24,colors.purple,false,true);a.path([[0,-17],[0,-6],[-38,-6],[-38,5]]);a.path([[0,-6],[38,-6],[38,5]]);a.path([[0,-6],[0,5]]);for(const x of [-38,0,38])a.rect(x,17,28,24,colors.blue,false,true);a.label();});
  for(const [name,color] of [["Indexing boundary",colors.blue],["Retrieval boundary",colors.green],["Generation boundary",colors.purple],["Routing boundary",colors.orange],["Query boundary",colors.pink],["Construction boundary",colors.yellow]])item(name,"Boundaries",a=>{a.rect(0,0,160,86,color,true,true);a.text(0,-27,name,150,24,15);});
  item("Question","Annotations",a=>a.text(0,0,"Question",150,45,25,"Hand","#c94b4b"));
  item("Answer","Annotations",a=>a.text(0,0,"Answer",150,45,25));
  item("Code annotation","Annotations",a=>a.text(0,0,"{ key: value }",170,45,19,"Mono"));
  item("Step marker","Annotations",a=>a.base("Ellipse",0,0,48,48,"1",{fill:colors.yellow,size:22}));
  item("Ranking","Data & retrieval",a=>{for(const [i,y] of [-30,-5,20].entries()){a.rect(-16,y,36,19,colors.white,false,true);a.text(-16,y,String(i+1),30,18,13,"Mono");a.path([[5,y],[30-i*8,y]],"#37945d",4);}a.label();});
  item("Search / retrieval","Data & retrieval",a=>{a.circle(-8,-13,48,48,colors.blue);a.path([[10,5],[34,29]],ink,4);a.path([[-20,-14],[-9,-14],[2,-14]]);a.label();});
  item("Evaluation","AI & agents",a=>{a.rect(0,-7,82,75,colors.white,false,true);for(const y of [-28,-7,14]){a.path([[-29,y],[-23,y+6],[-14,y-5]],"#37945d",2);a.path([[-6,y],[28,y]]);}a.label();});
  item("Human approval","Flow & systems",a=>{a.circle(-20,-24,28,28,colors.yellow);a.path([[-43,24],[-39,4],[-25,-3],[-15,-3],[-1,4],[3,24]]);a.circle(24,4,38,38,colors.green);a.path([[13,4],[21,12],[35,-5]],"#37945d",4);a.label();});
  item("Event / trigger","Flow & systems",a=>{const o=a.path([[5,-39],[-30,1],[-6,1],[-13,36],[32,-10],[7,-10],[5,-39]]);o.fill=colors.yellow;a.label();});
  item("Metrics / telemetry","Flow & systems",a=>{a.rect(0,-5,102,72,colors.white,false,true);a.path([[-39,20],[-39,-28]]);a.path([[-39,20],[39,20]]);a.path([[-31,9],[-17,-5],[-4,3],[12,-20],[24,-8],[37,-27]],"#37945d",4);a.label();});
  item("Policy / rules","AI & agents",a=>{a.rect(0,-5,85,74,colors.yellow,false,true);a.text(0,-26,"RULES",75,20,13,"Mono");for(const y of [-8,5,18])a.path([[-27,y],[27,y]]);a.label();});
  item("Cache","Data & retrieval",a=>{store(a,"vector",colors.orange);});
  item("Message","Annotations",a=>{a.rect(0,-5,90,58,colors.blue,false,true);a.path([[-45,-34],[0,-3],[45,-34]]);a.label();});
  item("Exception","Flow & systems",a=>{a.base("Triangle",0,-7,88,76,"!",{fill:colors.pink,size:26});a.label();});
  item("Table","Data & retrieval",a=>{a.rect(0,-6,100,70,colors.white);a.rect(0,-31,100,20,colors.blue);for(const x of [-17,17])a.path([[x,-41],[x,29]]);for(const y of [-7,10])a.path([[-50,y],[50,y]]);a.label();});
  item("Image / media","Data & retrieval",a=>{a.rect(0,-5,100,72,colors.blue,false,true);a.circle(24,-24,14,14,colors.yellow);a.path([[-46,25],[-14,-8],[4,11],[22,-3],[47,25]]);a.label();});
  return {entries:SketchDiscovery.prepare(entries),build};
})();
(() => {
  if(!document.body.classList.contains("blank"))return;
  const picker=document.createElement("dialog");
  picker.id="technicalSketchPicker";
  picker.style.cssText="width:min(960px,94vw);max-height:85vh;padding:18px;overflow:auto";
  picker.innerHTML='<div class="discoveryHeading"><h2>Design libraries</h2><button aria-label="Close">×</button></div><p>Discover technical concepts or browse visual styles. All symbols remain editable.</p><div class="discoveryControls"><select aria-label="Design library"><option value="sketch">Technical Sketch</option><option value="classic">Classic</option><option value="technology">Technology</option></select><input type="search" placeholder="Search names, synonyms or purpose…" aria-label="Search library"><select aria-label="Sketch category"><option value="">All categories</option></select></div><section class="discoveryExplore" aria-label="Discover components"></section><div class="discoveryStatus" role="status"></div><div class="sketchTiles"></div>';
  document.body.append(picker);
  const [library,category]=picker.querySelectorAll("select"),input=picker.querySelector("input"),grid=picker.querySelector(".sketchTiles"),
    explore=picker.querySelector(".discoveryExplore"),status=picker.querySelector(".discoveryStatus");
  const entries=TechnicalSketch.entries, byId=new Map(entries.map(e=>[e.id,e]));
  let filter=null, counts={}, recent=[];
  const storageKey="draw2.discovery.v1:"+location.pathname+":"+DS.cfg.scope;
  try {
    if(DS.cfg.local){
      const data=JSON.parse(localStorage.getItem(storageKey)||"{}");
      for(const e of entries) if(Number.isFinite(data.counts?.[e.id]))counts[e.id]=Math.max(0,Math.min(100000,data.counts[e.id]));
      recent=Array.isArray(data.recent)?data.recent.filter(id=>byId.has(id)).slice(0,5):[];
    }
  }catch{}
  function record(entry){
    counts[entry.id]=Math.min(100000,(counts[entry.id]||0)+1);
    recent=[entry.id,...recent.filter(id=>id!==entry.id)].slice(0,5);
    try{if(DS.cfg.local)localStorage.setItem(storageKey,JSON.stringify({counts,recent}));}catch{}
  }
  function categories(){
    category.replaceChildren(new Option("All categories",""));
    const names=library.value==="sketch"?new Set(entries.map(e=>e.category)):Object.keys(groups);
    for(const c of names)category.add(new Option(c,c));
  }
  categories();
  function add(entry,x,y,source=[],direction) {
    const nodes=TechnicalSketch.build(entry,x??cx,y??cy);
    if(objects().length+nodes.length>1000){if(picker.open)picker.close();say("Board object limit reached");return;}
    if(x==null)placeSymbols(nodes,source,direction)
    change(()=>{objects().push(...nodes);selected=nodes.map(n=>n.id);tool="Select";});
    record(entry);
    if(picker.open)picker.close();hide();
  }
  function button(label,action,title){
    const b=document.createElement("button");b.type="button";b.textContent=label;
    if(title)b.title=title;b.onclick=action;return b;
  }
  function preview(entry){
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("width","126");svg.setAttribute("height","90");svg.setAttribute("viewBox","-115 -65 230 145");
    svg.setAttribute("aria-hidden","true");
    svg.innerHTML=TechnicalSketch.build(entry).map(render).join("").replaceAll(' filter="url(#rough)"',"");
    return svg;
  }
  function tile(e,isSketch,reason){
    const b=button("",()=>{if(isSketch)add(e,undefined,undefined,filter?.source,filter?.directions?.get(e.id));else{picker.close();addCard(e);}});
    b.setAttribute("aria-label",e.name||e.t);
    b.title=isSketch?e.description:e.t;
    const svg=isSketch?preview(e):document.createElementNS("http://www.w3.org/2000/svg","svg");
    if(!isSketch){
      svg.setAttribute("width","126");svg.setAttribute("height","90");svg.setAttribute("viewBox","-132 -64 264 128");svg.innerHTML=shapeArt(e.k,false,true);
    }
    const title=document.createElement("strong");title.textContent=e.name||e.t;
    b.append(svg,title);
    if(isSketch){const sub=document.createElement("span");sub.className="discoveryDescription";sub.textContent=reason||e.description;b.append(sub);}
    return b;
  }
  function showFilter(label,ids,reasons=new Map(),source=[],directions=new Map()){
    library.value="sketch";categories();input.value="";category.value="";
    filter={label,ids,reasons,source,directions};paint();picker.scrollTop=0;
  }
  function section(label,items){
    const row=document.createElement("div");row.className="discoveryChips";
    const h=document.createElement("strong");h.textContent=label;
    row.append(h,...items);explore.append(row);
  }
  // Native grouping alone cannot distinguish a fragment from an illustration.
  const signature=ns=>ns.map(o=>o.kind).sort().join("|")
  const signatures=new Map(entries.map(e=>[e.id,signature(TechnicalSketch.build(e))]))
  function recognised(){
    const groups=new Map()
    for(const o of objects())if(o.group){
      if(!groups.has(o.group))groups.set(o.group,[])
      groups.get(o.group).push(o)
    }
    const matches=new Map()
    for(const [group,ns] of groups){
      const id=ns[0].preset
      if(signatures.has(id)&&ns.every(n=>n.preset===id)&&signature(ns)===signatures.get(id))matches.set(group,id)
    }
    return matches
  }
  function present(){return new Set(recognised().values())}
  function paint(){
    grid.replaceChildren();explore.replaceChildren();status.replaceChildren();
    const sketch=library.value==="sketch",tech=library.value==="technology";
    category.hidden=tech;input.hidden=tech;
    if(tech){grid.append(button("Browse technology icons",()=>{picker.close();Tech.open(addCard,input.value);}));return;}
    const q=input.value.trim();
    if(sketch&&!q&&!category.value&&!filter){
      section("Explore by purpose",SketchDiscovery.patterns.map(p=>button(p.name,()=>showFilter(p.name,p.ids),p.ids.map(id=>byId.get(id).name).join(", "))));
      section("Discover something new",SketchDiscovery.explore(entries,counts).map(e=>button(e.name,()=>showFilter(e.name,[e.id,...SketchDiscovery.related(e.id,6).map(r=>r.id)]),e.description)));
      if(recent.length)section("Recently used",recent.map(id=>button(byId.get(id).name,()=>add(byId.get(id)),byId.get(id).description)));
    }
    if(sketch&&q&&!filter){
      const matches=SketchDiscovery.collections(q)
      if(matches.length)section("Collections",matches.map(p=>button(p.name,()=>showFilter(p.name,p.ids))))
    }
    const results=sketch?(filter?filter.ids.map(id=>byId.get(id)).filter(Boolean):SketchDiscovery.search(entries,q,category.value)):(q?findPresets(q.toLowerCase(),""):catalog).filter(e=>!category.value||e.group===category.value);
    status.append(document.createTextNode((filter?filter.label+" · ":"")+results.length+" components"));
    if(filter)status.append(button("Show all",()=>{filter=null;paint();}));
    for(const e of results)grid.append(tile(e,sketch,filter?.reasons.get(e.id)));
    if(filter?.source.length)DiscoveryUI.alternatives(filter.source,explore,()=>picker.close());
    if(!results.length){
      grid.textContent="No matching components. Try a broader purpose or synonym.";
      status.append(button("Clear filters",()=>{category.value=input.value="";filter=null;paint()}))
    }
  }
  function openRelated(id){
    const e=byId.get(id);if(!e)return;
    const links=SketchDiscovery.related(id,100,present());
    showFilter("Related to "+e.name,links.map(x=>x.id),new Map(links.map(x=>[x.id,x.reason])),chosen(),new Map(links.map(x=>[x.id,x.direction])));
    if(!picker.open)picker.showModal();
  }
  // Only a complete, recognisable native group gets contextual suggestions.
  // Identity survives label edits, duplicate, resize, JSON export and reload.
  window.refreshSketchSuggestions=()=>{
    const props=$("props");
    props.querySelector(".sketchRelated")?.remove();
    const os=chosen(), first=os[0];
    if(os.length===1&&first.kind==="Component")return window.DiscoveryUI?.suggest(first,props)
    if(!first?.preset||!first.group||recognised().get(first.group)!==first.preset||
       !os.every(n=>n.preset===first.preset&&n.group===first.group)||
       objects().filter(n=>n.group===first.group).length!==os.length)return;
    const links=SketchDiscovery.related(first.preset,3,present());
    if(!links.length)return;
    const panel=document.createElement("section");panel.className="sketchRelated";
    const h=document.createElement("strong");h.textContent="Suggested components";
    panel.append(h);
    for(const link of links){
      const e=byId.get(link.id), b=button("+ "+e.name,()=>add(e,undefined,undefined,os,link.direction),link.reason);
      b.setAttribute("aria-label","Add related "+e.name);
      const reason=document.createElement("small");reason.textContent=link.reason;
      const row=document.createElement("div");row.append(b,reason);panel.append(row);
    }
    panel.append(button("Explore related",()=>openRelated(first.preset)));
    props.insertBefore(panel,props.children[1]||null);
  };
  picker.querySelector("button").onclick=()=>picker.close();
  library.onchange=()=>{filter=null;categories();paint();};
  category.onchange=input.oninput=()=>{filter=null;paint();};
  const open=()=>{filter=null;paint();if(!picker.open)picker.showModal();picker.scrollTop=0;};
  const btn=document.createElement("button");btn.textContent="Libraries";btn.title="Design libraries";btn.setAttribute("aria-label","Design libraries");btn.id="designLibraries";btn.onclick=open;
  $("library").after(btn);
  const shortcut=button("Design libraries…",()=>{hide();open();});$("catalog").append(shortcut);
  window.SketchPicker={add,preview,present,openRelated,showCollection(p){
    showFilter(p.name,p.ids);if(!picker.open)picker.showModal()
  }}
  const key=new URLSearchParams(location.search).get("discover");
  const collection=SketchDiscovery.patterns.find(p=>p.name===key)
  if(collection)SketchPicker.showCollection(collection)
  else if(byId.has(key)){
    showFilter(byId.get(key).name,[key]);picker.showModal()
  }
  window.refreshSketchSuggestions();
})();
