// Browser acceptance tests for native editable technical symbols.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
(async () => {
  const browser = await chromium.launch({
    executablePath: await (await import("@sparticuz/chromium")).default.executablePath(),
    args: ["--no-sandbox"],
  });
  try {
    const context = await browser.newContext({viewport:{width:1360,height:800},acceptDownloads:true});
    const page = await context.newPage(), errors=[];
    page.on("pageerror", e=>errors.push(e.message));
    page.setDefaultTimeout(10000);
    await page.goto("http://127.0.0.1:8123/blank.html?new=1");
    await page.waitForFunction(()=>!document.body.inert && typeof TechnicalSketch!=="undefined");
    // Exhaustively validate every preset, including unique IDs and Python-compatible field values.
    const count=await page.evaluate(()=>{
      const names=new Set();
      for(const e of TechnicalSketch.entries){
        if(names.has(e.name)) throw Error("Duplicate entry: "+e.name);
        names.add(e.name);
        const ns=TechnicalSketch.build(e,130,150);
        DS.validate({name:"Library test",sketch:false,nodes:ns},"blank");
        if(!ns.length||new Set(ns.map(n=>n.group)).size!==1||!ns[0].group) throw Error("Invalid group: "+e.name);
        if(ns.some(n=>n.kind==="Component"||n.width===0||!render(n))) throw Error("Invalid primitive: "+e.name);
      }
      return names.size;
    });
    assert.equal(count,52);
    await page.evaluate(()=>{
      const es=TechnicalSketch.entries, ids=new Set(es.map(e=>e.id));
      if(ids.size!==52)throw Error("Duplicate concept ID");
      for(const e of es){
        if(!e.description||!e.aliases.length)throw Error("Missing searchable metadata");
        const rs=SketchDiscovery.related(e.id,100);
        if(!rs.length||new Set(rs.map(r=>r.id)).size!==rs.length||rs.some(r=>!ids.has(r.id)||r.id===e.id||!r.reason))throw Error("Invalid relationship: "+e.id);
      }
      for(const [q,expected] of [["llm","llm"],["store knowledge","vector-store"],["check ai safety","guardrail"],["human in the loop","human-approval"],["run multiple tasks","parallel"],["monitor performance","metrics"]]){
        if(!SketchDiscovery.search(es,q).some(e=>e.id===expected))throw Error("Missed intent: "+q);
      }
      if(SketchDiscovery.search(es,"llm")[0].id!=="llm")throw Error("Exact alias ranking");
      if(SketchDiscovery.search(es,"vector store")[0].id!=="vector-store")throw Error("Exact name ranking");
      if(SketchDiscovery.search(es,"zzzzinvalid").length)throw Error("False match");
      const fresh=SketchDiscovery.explore(es,{},20000);
      if(fresh.length!==4||new Set(fresh.map(e=>e.category)).size!==4)throw Error("Undiverse discovery");
      if(SketchDiscovery.explore(es,{[fresh[0].id]:100},20000)[0].id===fresh[0].id)throw Error("Popularity bias");
      const rs=SketchDiscovery.related("vector-store",3,new Set(["retrieval","similarity-space","relevant-document"]));
      if(!rs.some(r=>!["retrieval","similarity-space","relevant-document"].includes(r.id)))throw Error("No novelty in recommendations");
    });
    // Produce a standalone native board for the contribution validator.
    const fixture=await page.evaluate(()=>{
      const nodes=TechnicalSketch.entries.flatMap((e,i)=>TechnicalSketch.build(e,(i%6)*245,Math.floor(i/6)*155));
      return {name:"Technical Sketch gallery",sketch:false,nodes};
    });
    fs.writeFileSync("/tmp/technical-sketch-gallery.json",JSON.stringify(fixture));
    await page.click("#designLibraries");
    assert.equal(await page.locator(".sketchTiles button").count(),count);
    await page.screenshot({path:"/tmp/technical-sketch-picker.png"});
    await page.getByRole("button",{name:"RAG retrieval",exact:true}).click();
    assert.equal(await page.locator(".sketchTiles button").count(),8);
    await page.getByRole("button",{name:"Show all",exact:true}).click();
    assert.equal(await page.locator(".sketchTiles button").count(),52);
    await page.getByRole("searchbox",{name:"Search library"}).fill("human in the loop");
    assert.ok(await page.locator(".sketchTiles").getByRole("button",{name:"Human approval",exact:true}).count());
    await page.getByRole("searchbox",{name:"Search library"}).fill("");
    await page.getByRole("combobox",{name:"Design library"}).selectOption("classic");
    assert.ok(await page.locator(".sketchTiles button").count()>0);
    await page.getByRole("combobox",{name:"Design library"}).selectOption("technology");
    await page.getByRole("button",{name:"Browse technology icons"}).click();
    await page.locator("#techPicker").waitFor();
    await page.locator("#techPicker button").first().click();
    await page.click("#designLibraries");
    await page.getByRole("combobox",{name:"Design library"}).selectOption("sketch");
    await page.getByRole("searchbox",{name:"Search library"}).fill("language model");
    await page.locator(".sketchTiles").getByRole("button",{name:"Language model",exact:true}).click();
    const nodes=()=>page.evaluate(()=>structuredClone(doc.nodes));
    const original=await nodes();
    assert.ok(original.length>4);
    assert.equal(new Set(original.map(n=>n.group)).size,1);
    assert.ok(original.every(n=>n.preset==="llm"));
    assert.equal(await page.locator(".sketchRelated [aria-label^='Add related']").count(),3);
    await page.screenshot({path:"/tmp/technical-sketch-related.png"});
    await page.getByRole("button",{name:"Explore related",exact:true}).click();
    assert.ok((await page.locator(".sketchTiles button").count())>=3);
    assert.ok((await page.locator(".discoveryStatus").textContent()).includes("Related to Language model"));
    await page.locator("#technicalSketchPicker").getByRole("button",{name:"Close",exact:true}).click();
    // Add from the recommendation panel, then undo to preserve the editing baseline.
    await page.locator(".sketchRelated [aria-label^='Add related']").first().click();
    assert.ok((await nodes()).length>original.length);
    await page.click("#undo");
    assert.deepEqual(await nodes(),original);
    await page.evaluate(()=>{selected=doc.nodes.map(n=>n.id);refresh();});
    assert.equal(await page.locator(".sketchRelated [aria-label^='Add related']").count(),3);
    const handle=await page.locator('#paper [data-h="group-size"]').boundingBox();
    assert.ok(handle);
    await page.mouse.move(handle.x+handle.width/2,handle.y+handle.height/2);
    await page.mouse.down();
    await page.mouse.move(handle.x+handle.width/2+45,handle.y+handle.height/2+45,{steps:6});
    await page.mouse.up();
    const resized=await nodes();
    assert.ok(resized[0].w>original[0].w);
    assert.ok(Math.abs(resized[1].w/original[1].w-resized[0].w/original[0].w)<1e-6);
    await page.click("#undo");
    assert.deepEqual(await nodes(),original);
    await page.click("#redo");
    assert.deepEqual(await nodes(),resized);
    await page.keyboard.press("Escape");
    const target=await page.locator('#paper [data-key="'+resized[0].id+'"]').boundingBox();
    // Click on the filled brain outline and move the entire group.
    await page.mouse.move(target.x+target.width/2,target.y+target.height/2);
    await page.mouse.down();
    await page.mouse.move(target.x+target.width/2+75,target.y+target.height/2+40,{steps:6});
    await page.mouse.up();
    const moved=await nodes();
    assert.ok(moved.every((n,i)=>Math.abs(n.x-resized[i].x-75)<1));
    await page.keyboard.press("Control+d");
    assert.equal((await nodes()).length,2*original.length);
    await page.keyboard.press("Control+Shift+g");
    assert.ok((await nodes()).slice(original.length).every(n=>!n.group));
    // Export each format through the UI and verify actual file bytes.
    for(const format of ["json","svg","png"]){
      const event=page.waitForEvent("download");
      await page.click("#export");
      await page.click('[data-format="'+format+'"]');
      const dl=await event, data=fs.readFileSync(await dl.path());
      if(format==="json"){
        const d=JSON.parse(data.toString());assert.deepEqual(d.nodes,await nodes());
        await page.evaluate(d=>DS.validate(d,"blank"),d);
        fs.writeFileSync("/tmp/technical-sketch-edit.json",data);
      }else if(format==="svg"){
        assert.ok(data.toString().includes("<svg")&&data.toString().includes("Language model"));
        assert.ok(!data.toString().includes("data-h="));
        fs.writeFileSync("/tmp/technical-sketch-edit.svg",data);
      }else{
        assert.deepEqual([...data.subarray(0,8)],[137,80,78,71,13,10,26,10]);
        fs.writeFileSync("/tmp/technical-sketch-edit.png",data);
      }
    }
    const before=await nodes();
    // Import exported native JSON back into a fresh tab, not just via direct validation.
    const roundtrip=await context.newPage();
    await roundtrip.goto("http://127.0.0.1:8123/blank.html?new=1");
    await roundtrip.waitForFunction(()=>!document.body.inert);
    await roundtrip.locator("#file").setInputFiles("/tmp/technical-sketch-edit.json");
    await roundtrip.waitForFunction(n=>doc.nodes.length===n,before.length);
    assert.deepEqual(await roundtrip.evaluate(()=>doc.nodes),before);
    await roundtrip.evaluate(()=>{selected=doc.nodes.filter(n=>n.group===doc.nodes[0].group).map(n=>n.id);refresh();});
    assert.equal(await roundtrip.locator(".sketchRelated [aria-label^=\"Add related\"]").count(),3);
    // Verify a narrow layout can still access the library.
    await page.setViewportSize({width:390,height:800});
    await page.click("#library");
    await page.getByRole("button",{name:"Design libraries…",exact:true}).click();
    await page.locator("#technicalSketchPicker").waitFor();
    await page.getByRole("combobox",{name:"Design library"}).selectOption("sketch");
    await page.getByRole("searchbox",{name:"Search library"}).fill("vector store");
    assert.ok(await page.locator(".sketchTiles").getByRole("button",{name:"Vector store",exact:true}).count());
    await page.screenshot({path:"/tmp/technical-sketch-mobile.png"});
    assert.deepEqual(errors,[]);
    console.log("52 native symbols, picker switching, grouped resize/move/duplicate/ungroup, export/import and mobile access passed");
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
