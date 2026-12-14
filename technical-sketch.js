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
      const o={...make(kind,x+a,y+b,w,h,t),ink,font:"Hand",group,...props};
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
  return {entries,build};
})();
(() => {
  const picker=document.createElement("dialog");
  picker.id="technicalSketchPicker";
  picker.style.cssText="width:min(760px,94vw);max-height:82vh;padding:18px;overflow:auto";
  picker.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">Design libraries</h2><button aria-label="Close">×</button></div><p>Choose a library. Technical symbols are grouped editable vector shapes.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><select aria-label="Design library"><option value="sketch">Technical Sketch</option><option value="classic">Classic</option><option value="technology">Technology</option></select><input type="search" placeholder="Find a component…" aria-label="Search library"><select aria-label="Sketch category"><option value="">All categories</option></select></div><div class="sketchTiles" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:8px;margin-top:12px"></div>';
  document.body.append(picker);
  const [library,category]=picker.querySelectorAll("select"),input=picker.querySelector("input"),grid=picker.querySelector(".sketchTiles");
  function categories(){
    category.replaceChildren(new Option("All categories",""));
    const names=library.value==="sketch"?new Set(TechnicalSketch.entries.map(e=>e.category)):Object.keys(groups);
    for(const c of names)category.add(new Option(c,c));
  }
  categories();
  function add(entry,x=cx,y=cy) {
    let nodes=TechnicalSketch.build(entry,x,y);
    while(nodes.some(n=>objects().some(o=>Math.abs(o.x-n.x)<2&&Math.abs(o.y-n.y)<2))){x+=32;y+=32;nodes=TechnicalSketch.build(entry,x,y);}
    if(objects().length+nodes.length>1000){say("Board object limit reached");return;}
    change(()=>{objects().push(...nodes);selected=nodes.map(n=>n.id);tool="Select";});
    picker.close();hide();
  }
  function paint(){
    grid.replaceChildren();category.hidden=library.value==="technology";input.hidden=library.value==="technology";
    if(library.value==="technology"){const b=document.createElement("button");b.textContent="Browse technology icons";b.onclick=()=>{picker.close();Tech.open(addCard);};grid.append(b);return;}
    const q=input.value.toLowerCase().trim();
    const entries=library.value==="sketch"?TechnicalSketch.entries.filter(e=>(!category.value||e.category===category.value)&&(e.name+" "+e.category).toLowerCase().includes(q)):(q?findPresets(q,""):catalog).filter(e=>!category.value||e.group===category.value);
    for(const e of entries){
      const b=document.createElement("button");b.style.cssText="border:1px solid #dededd;display:flex;flex-direction:column;white-space:normal;min-height:108px";
      const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("width","126");svg.setAttribute("height","90");svg.setAttribute("viewBox",library.value==="sketch"?"-115 -65 230 145":"-132 -64 264 128");
      svg.innerHTML=library.value==="sketch"?TechnicalSketch.build(e).map(render).join("").replaceAll(' filter="url(#rough)"',""):shapeArt(e.k,false,true);
      b.append(svg,document.createTextNode(e.name||e.t));b.onclick=()=>{if(library.value==="sketch")add(e);else{picker.close();addCard(e);}};
      grid.append(b);
    }
    if(!entries.length)grid.textContent="No matching components";
  }
  picker.querySelector("button").onclick=()=>picker.close();
  library.onchange=()=>{categories();input.value="";paint();};category.onchange=input.oninput=paint;
  const open=()=>{paint();picker.showModal();};
  const btn=document.createElement("button");btn.textContent="Libraries";btn.title="Design libraries";btn.setAttribute("aria-label","Design libraries");btn.id="designLibraries";btn.onclick=open;
  $("library").after(btn);
  const shortcut=document.createElement("button");shortcut.textContent="Design libraries…";shortcut.onclick=()=>{hide();open();};$("catalog").append(shortcut);
})();
