/* A local, deterministic concept index. IDs are stable; names and aliases may evolve.
   No usage data leaves the browser. No LLM, embedding service or graph database. */
const SketchDiscovery = (() => {
  const records=[
    ["llm","Language model","llm|gpt|foundation model|chat model|reasoning|ai thinking|generate answer","Generate or reason over a prompt and produce a response."],
    ["agent","AI agent","assistant|agentic|autonomous agent|plan|act|ai thinking","Plan tasks, call tools, use memory and coordinate actions."],
    ["classifier","Classifier","classify|intent detection|categorise|categorize|label|classification","Assign a class or detect intent for routing."],
    ["embedding-model","Embedding model","embed|encoder|vectorise|vectorize|semantic encoding","Convert text or other inputs to numeric vector representations."],
    ["vector-store","Vector store","vector database|vectordb|embeddings db|semantic search|store knowledge|similarity index","Store knowledge as embeddings and retrieve similar items."],
    ["graph-db","Graph database","graphdb|neo4j|cypher|network storage|relationship database|store knowledge","Store and query nodes, edges and their relationships."],
    ["relational-db","Relational database","sql|rdbms|postgres|structured database|rows|tables","Store structured records in relational tables."],
    ["document-store","Document store","docstore|nosql|repository|object storage|store knowledge","Persist full documents or unstructured source records."],
    ["document","Document","file|pdf|page|text|source|record","Represent one source file or text document."],
    ["document-stack","Document stack","documents|files|corpus|collection|knowledge sources","Represent a collection of source documents."],
    ["relevant-document","Relevant document","retrieved document|search result|evidence|reference|citation","Represent evidence retrieved for a query."],
    ["chunks","Document chunks","chunking|split|splitter|segments|passages|text chunks","Break a document into smaller searchable passages."],
    ["embedding-vector","Embedding vector","embedding|vector|array|features|numeric representation","Represent text or media as a vector of numbers."],
    ["similarity-space","Similarity space","hnsw|nearest neighbor|nearest neighbour|cosine|cluster|vector space","Illustrate distance, neighbours and clustering of embeddings."],
    ["knowledge-graph","Knowledge graph","kg|entities|relationships|ontology|network|store knowledge","Represent connected knowledge entities and relationships."],
    ["reranker","Filter / reranker","filter|rerank|reranking|funnel|relevance|rankgpt|fusion","Filter or reorder candidate results by relevance."],
    ["prompt","Prompt template","system prompt|instruction|prompt engineering|question context|template","Combine instructions, context and a question into a model prompt."],
    ["context","Context window","token window|history|system messages|conversation context|tokens","Show the input context and message history available to a model."],
    ["memory","Memory","conversation memory|state|session|long term memory|recall","Persist and recall useful agent or conversation state."],
    ["structured-output","Structured output","json|schema|pydantic|parser|typed response|dictionary","Produce validated, machine-readable fields."],
    ["tool","Tool / function","function calling|skill|mcp|tool call|action|execute","Invoke a tool, function or external action."],
    ["decision","Decision","if else|branch|condition|gate|choice","Branch based on a condition or decision."],
    ["router","Router","routing|dispatch|route|select tool|logical routing|semantic routing","Choose a destination, model, tool or workflow."],
    ["parallel","Parallel branches","fan out|concurrent|parallel execution|run multiple tasks|multi query","Run multiple tasks or queries concurrently."],
    ["feedback","Feedback loop","iteration|retry|refinement|self correction|self rag|reflect","Return an outcome to an earlier step for refinement."],
    ["api","API / service","endpoint|rest|integration|backend|microservice|http","Call a service or application interface."],
    ["queue","Queue","message broker|buffer|async|sqs|kafka|work queue","Buffer events or work for asynchronous processing."],
    ["user","User","person|customer|human|actor|operator","Represent a human who interacts with the system."],
    ["guardrail","Guardrail","safety|security|moderation|pii|compliance|check ai safety|validation","Check AI safety, security and allowed behaviour."],
    ["orchestration","Orchestration","orchestrator|workflow|coordinator|pipeline|run multiple tasks|durable execution","Coordinate tasks, dependencies and execution order."],
    ["question","Question","query|input|request|user intent","Represent the question or request entering a workflow."],
    ["answer","Answer","response|result|output|completion","Represent the final result returned to a user."],
    ["code","Code annotation","snippet|json|code|expression|technical note","Label a diagram with a short code-like expression."],
    ["step","Step marker","number|sequence|stage|milestone","Mark the order of a step."],
    ["ranking","Ranking","rank|score|relevance|priority|top k","Represent an ordered list of scored results."],
    ["retrieval","Search / retrieval","search|retrieve|rag|lookup|find knowledge|semantic search","Semantic search locates relevant documents or knowledge for a query."],
    ["evaluation","Evaluation","eval|testing|quality|accuracy|assessment|benchmark|check ai safety","Measure quality and safety against evaluation criteria."],
    ["human-approval","Human approval","human in the loop|hitl|review|approval|sign off|escalation","Request human review or approval before continuing."],
    ["event","Event / trigger","event|trigger|webhook|schedule|start|notification","Start or notify a workflow when something occurs."],
    ["metrics","Metrics / telemetry","monitor|observability|logs|traces|performance|monitor performance|latency","Observe performance, latency and system behaviour."],
    ["policy","Policy / rules","policy|rules|governance|permission|control|check ai safety","Define constraints and decision rules."],
    ["cache","Cache","redis|cached|memoization|fast lookup|latency","Reuse stored results to reduce repeated work."],
    ["message","Message","chat|email|notification|payload|event message","Represent a message exchanged between parties."],
    ["exception","Exception","error|failure|incident|fault|fallback","Represent an error or exceptional outcome."],
    ["table","Table","spreadsheet|dataset|csv|rows|columns|tabular","Represent structured tabular data."],
    ["image","Image / media","picture|multimodal|vision|photo|media","Represent an image or other media input."],
    ["index-boundary","Indexing boundary","indexing|ingestion|data preparation|embedding pipeline","Group indexing and preparation steps."],
    ["retrieval-boundary","Retrieval boundary","retrieval stage|search boundary|rag retrieval","Group search and retrieval steps."],
    ["generation-boundary","Generation boundary","generation stage|llm boundary|answer generation","Group model generation steps."],
    ["routing-boundary","Routing boundary","routing stage|dispatch boundary|decision boundary","Group routing and dispatch steps."],
    ["query-boundary","Query boundary","query translation|query rewriting|decomposition|hyde","Group query transformation steps."],
    ["construction-boundary","Construction boundary","query construction|text to sql|text to cypher|structured query","Group structured query construction steps."]
  ];
  // Curated directed links. The same factual relationship is discoverable from either endpoint.
  // Specific workflow relations take priority over generic category membership.
  const edges=[
    ["document-stack","chunks","is split into"],["document","chunks","is split into"],
    ["chunks","embedding-model","are encoded by"],["image","embedding-model","can be encoded by"],
    ["embedding-model","embedding-vector","produces"],["embedding-vector","vector-store","is stored in"],
    ["vector-store","retrieval","supports"],["vector-store","similarity-space","uses similarity in"],
    ["vector-store","relevant-document","returns"],["retrieval","relevant-document","finds"],
    ["retrieval","reranker","passes candidates to"],["reranker","ranking","produces"],
    ["reranker","relevant-document","selects"],["ranking","relevant-document","prioritises"],
    ["relevant-document","prompt","provides context to"],["question","prompt","is inserted into"],
    ["question","retrieval","initiates"],["question","classifier","is classified by"],
    ["prompt","llm","instructs"],["context","llm","provides history to"],
    ["llm","answer","generates"],["llm","structured-output","can generate"],
    ["llm","evaluation","is assessed by"],["agent","llm","uses"],
    ["agent","tool","invokes"],["agent","memory","recalls from"],
    ["agent","orchestration","participates in"],["agent","guardrail","is checked by"],
    ["tool","api","calls"],["tool","structured-output","can return"],
    ["guardrail","policy","enforces"],["guardrail","human-approval","can escalate to"],
    ["guardrail","evaluation","is tested by"],["policy","decision","guides"],
    ["decision","human-approval","can request"],["decision","router","informs"],
    ["classifier","router","selects intent for"],["router","tool","dispatches to"],
    ["router","parallel","can fan out to"],["router","relational-db","may select"],
    ["router","graph-db","may select"],["router","vector-store","may select"],
    ["orchestration","parallel","coordinates"],["orchestration","queue","schedules through"],
    ["orchestration","event","is started by"],["orchestration","metrics","is observed by"],
    ["orchestration","exception","handles"],["orchestration","human-approval","may pause for"],
    ["exception","feedback","may trigger"],["evaluation","feedback","informs"],
    ["feedback","prompt","may refine"],["feedback","retrieval","may repeat"],
    ["event","queue","can publish to"],["queue","message","buffers"],
    ["user","question","asks"],["answer","user","is delivered to"],
    ["user","human-approval","provides"],["message","user","can be sent to"],
    ["document-store","document","contains"],["document-store","relevant-document","can supply"],
    ["graph-db","knowledge-graph","stores"],["knowledge-graph","retrieval","supports"],
    ["relational-db","table","stores"],["table","document","may be represented by"],
    ["memory","document-store","may persist in"],["memory","context","enriches"],
    ["cache","api","can reduce calls to"],["cache","retrieval","can accelerate"],
    ["metrics","evaluation","provides evidence for"],["structured-output","code","can be illustrated with"],
    ["step","orchestration","marks stages in"],
    ["index-boundary","chunks","groups"],["index-boundary","embedding-model","groups"],["index-boundary","vector-store","groups"],
    ["retrieval-boundary","retrieval","groups"],["retrieval-boundary","reranker","groups"],
    ["generation-boundary","prompt","groups"],["generation-boundary","llm","groups"],
    ["routing-boundary","router","groups"],["routing-boundary","classifier","groups"],
    ["query-boundary","question","transforms"],["query-boundary","parallel","may use"],
    ["construction-boundary","structured-output","groups"],["construction-boundary","relational-db","targets"]
  ];
  const patterns=[
    {name:"RAG retrieval",ids:["document-stack","chunks","embedding-model","vector-store","retrieval","reranker","prompt","llm"]},
    {name:"Agentic workflow",ids:["user","agent","llm","tool","api","memory","orchestration"]},
    {name:"Safety & approval",ids:["guardrail","policy","evaluation","decision","human-approval","exception","metrics"]},
    {name:"Async operations",ids:["event","queue","message","orchestration","parallel","feedback","cache"]},
    {name:"Knowledge systems",ids:["graph-db","knowledge-graph","document-store","relational-db","table","similarity-space"]}
  ];
  const normal=s=>String(s).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
  const stop=new Set(["a","an","the","to","for","of","in","on","with","and","some","how","can","i","want"]);
  const terms=s=>normal(s).split(/\s+/).filter(w=>w&&!stop.has(w));
  const byId=new Map(),byName=new Map(),adj=new Map();
  for(const [id,name,aliases,description] of records){
    const r={id,name,aliases:aliases.split("|"),description};
    if(byId.has(id)||byName.has(name))throw Error("Duplicate sketch concept: "+id);
    byId.set(id,r);byName.set(name,r);adj.set(id,[]);
  }
  for(const [a,b,relation] of edges){
    if(!byId.has(a)||!byId.has(b)||a===b||adj.get(a).some(r=>r.id===b))throw Error("Unknown relationship: "+a+" / "+b);
    const reason=byId.get(a).name+" "+relation+" "+byId.get(b).name;
    adj.get(a).push({id:b,reason,direction:"out",relation});
    adj.get(b).push({id:a,reason,direction:"in",relation});
  }
  for(const p of patterns){
    if(new Set(p.ids).size!==p.ids.length||p.ids.some(id=>!byId.has(id)))throw Error("Invalid collection "+p.name);
  }
  function collections(query){
    const q=normal(query);
    return q?patterns.filter(p=>normal(p.name).includes(q)):[];
  }
  function prepare(entries){
    if(entries.length!==records.length||new Set(entries.map(e=>e.name)).size!==entries.length)throw Error("Sketch discovery coverage mismatch");
    return entries.map(e=>{
      const r=byName.get(e.name);
      if(!r)throw Error("Missing discovery metadata: "+e.name);
      return {...e,...r,fields:[terms(r.name),terms(r.aliases.join(" ")),terms(r.description),terms(e.category)]};
    });
  }
  function search(entries,query,category=""){
    const list=entries.filter(e=>!category||e.category===category), q=normal(query), ts=terms(q);
    if(!q)return list;
    if(!ts.length)return [];
    const pattern=patterns.find(p=>normal(p.name)===q);
    if(pattern)return pattern.ids.map(id=>list.find(e=>e.id===id)).filter(Boolean);
    // A leading purpose phrase distinguishes concepts sharing an alias.
    return list.map(e=>{
      const name=normal(e.name), aliases=e.aliases.map(normal);
      const exact=name===q?1000:aliases.includes(q)?800:0;
      let score=(normal(e.description).startsWith(q)?100:0)+exact+(name.startsWith(q)?140:0);
      for(const token of ts){
        let best=0;
        e.fields.forEach((words,i)=>{
          const weight=[40,24,10,5][i];
          if(words.includes(token))best=Math.max(best,weight);
          else if(token.length>=3&&words.some(w=>w.startsWith(token)))best=Math.max(best,weight/2);
        });
        if(!best&&!exact)return {e,score:0};
        score+=best;
      }
      return {e,score};
    }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.e.name.localeCompare(b.e.name)).map(x=>x.e);
  }
  function related(id,limit=4,present=new Set()){
    const seen=new Set();
    return (adj.get(id)||[]).filter(e=>!seen.has(e.id)&&seen.add(e.id))
      .map((e,i)=>({...e,index:i,score:(e.direction==="out"?3:2)+(e.relation==="groups"?-2:0)-(present.has(e.id)?4:0)}))
      .sort((a,b)=>b.score-a.score||a.index-b.index)
      .slice(0,limit).map(({id,reason,direction})=>({id,reason,direction}));
  }
  // Explore one little-used concept per category; rotate ties by UTC date.
  function explore(entries,counts={},day=Math.floor(Date.now()/86400000),limit=4){
    const groups=[...new Set(entries.map(e=>e.category))];
    const rotated=groups.slice(day%groups.length).concat(groups.slice(0,day%groups.length));
    return rotated.slice(0,limit).map((g,i)=>{
      const candidates=entries.filter(e=>e.category===g);
      const min=Math.min(...candidates.map(e=>Number(counts[e.id])||0));
      const least=candidates.filter(e=>(Number(counts[e.id])||0)===min);
      // Advance each category once per full cycle, independently of its slot.
      return least[(Math.floor(day/groups.length)+i)%least.length];
    });
  }
  return {collections,normal,prepare,search,related,explore,patterns,byId,byName};
})();
if(typeof module!=="undefined")module.exports=SketchDiscovery;
