// Stable identifiers. Only these primitives control appearance.
const tokens={accent:'#ffcc00',ink:'#1b1b1b',muted:'#515151',surface:'#ffffff',line:'#bcbcbc',paper:'#f6f6f4',soft:'#fff4bf',font:'Arial, sans-serif',radius:12,step:4,title:16,detail:14,icon:24};
for(let [k,v] of Object.entries(tokens))document.documentElement.style.setProperty('--'+k,typeof v==='number'?v+'px':v)
const families=['Surface','Workflow','Agent','Knowledge','Service','Store','Actor','Annotation','Control','Cloud','Delivery','Telemetry','Event','Decision','Model','Identity'];
const paths=[
'M12 2L3 6v6q1 7 9 10 8-3 9-10V6ZM8 12l3 3 5-6',
'M6 19a5 5 0 0 1-1-10 7 7 0 0 1 14 1 4.5 4.5 0 0 1 0 9Z',
'M5 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6M5 8v8m0 0a3 3 0 1 0 .1 0M5 9q0 5 7 5h6V8m0 0a3 3 0 1 0 .1 0',
'M2 12h5l3-8 4 16 3-8h5',
'M2 5h20v14H2ZM2 6l10 8 10-8',
'M12 2l10 10-10 10L2 12ZM10 10q2-4 4-1t-2 4m0 3v.3',
'M12 2l9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10',
'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3M12 14v3'];
const groups={
'Essentials':['0 Portal','1 Workflow','2 AI agent','3 Knowledge','4 Service','5 Data','6 Team','7 Note'],
'People & operations':['6 Customer','6 Operator','6 Case owner','6 Approver','6 Product owner','6 Support team','1 Case intake','1 Manual review','1 Escalation','13 Eligibility decision','1 Exception handling','1 Customer notification'],
'Experience & frontend':['0 Web application','0 Mobile app','0 Staff workbench','0 Case queue','0 Chat panel','0 Form','0 File upload','0 Review screen','0 Dashboard','0 Accessibility layer','0 Design system','4 Frontend API','4 Session service','12 UI event'],
'Orchestration':['1 Durable workflow','1 Activity','1 Worker','12 Task queue','12 Signal','1 Child workflow','1 Timer','13 Rules engine','13 AI router','1 Parallel tasks','1 Join','1 Retry','1 Timeout','1 Compensation','1 Human handoff','1 Fallback'],
'Backend & integration':['4 API gateway','4 REST endpoint','4 GraphQL resolver','4 gRPC service','4 AI adapter','4 Service contract','4 Microservice','4 Batch processor','4 External system','4 Webhook','4 Rate limiter','4 Circuit breaker','4 Notification API','4 Schema registry','4 Tool gateway'],
'Events & streaming':['12 Event bus','12 Topic','12 Queue','12 Event producer','12 Event consumer','12 Dead letter queue','12 Change capture','12 Audit event','12 Stream processor','5 Outbox'],
'AI agents & tools':['2 Assistant','2 Coordinator','2 Planner','2 Executor','2 Specialist agent','2 Evaluator','2 Agent runtime','4 Agent interface','4 Tool','4 MCP client','4 MCP server','3 Skill','3 Tool registry','3 Working memory','5 Long-term memory','1 Tool invocation','8 Action permission','8 Step limit','1 Agent handoff'],
'Models & inference':['14 Language model','14 Embedding model','14 Reranker','14 Classifier','14 Vision model','14 Speech model','14 Forecast model','4 Model gateway','4 Inference endpoint','3 Prompt template','3 Model registry','8 Output schema','8 Token budget','13 Model selector'],
'Knowledge & retrieval':['3 Source document','3 Curated wiki','3 Knowledge graph','3 Data catalogue','4 Parser','4 Chunker','4 Indexer','4 Retriever','4 Context builder','4 Search API','5 Vector index','8 Access filter','8 Citation check','3 Source reference','3 Retrieval policy'],
'Data platform':['5 SQL database','5 Document store','5 Object storage','5 Cache','5 Data lake','5 Warehouse','5 Lakehouse','5 Feature store','5 Case record','1 Data pipeline','1 Data migration','8 Quality check','8 Retention rule','8 Data lineage','5 Backup','5 Replica'],
'Cloud & compute':['9 Cloud account','9 Region','9 Availability zone','9 Container cluster','9 Namespace','9 Pod','9 Virtual machine','9 Serverless function','9 Container runtime','9 Autoscaling group','9 Managed service','9 Storage volume','9 Recovery region'],
'Network & identity':['9 Virtual network','9 Private subnet','9 Public subnet','9 Private endpoint','9 Load balancer','9 DNS','9 CDN','9 Service mesh','8 Firewall','15 Identity provider','15 SSO','15 Service identity','15 Role','15 Secrets vault','15 Key manager','15 Certificate','8 Access policy'],
'DevOps & release':['10 Source repository','10 Pull request','10 Build pipeline','10 Unit tests','10 Integration tests','10 Dependency scan','10 Image scan','10 Artifact registry','10 Infrastructure plan','10 Deployment','10 Feature flag','10 Canary release','10 Rollback','8 Release gate','9 Development','9 Test environment','9 Production'],
'Governance & risk':['6 Control owner','6 Model validator','3 Policy register','3 Decision record','3 Model card','3 Risk assessment','3 Evidence pack','8 Approval gate','8 Compliance check','8 Segregation of duties','8 Human oversight','8 Change approval','8 Privacy assessment','5 Audit log','8 Review schedule','8 Exception approval'],
'AI guardrails':['8 Input guard','8 Prompt injection check','8 Sensitive data filter','8 Redaction','8 Tool allowlist','8 Policy evaluator','8 Grounding check','8 Output guard','8 Safety classifier','8 Data loss prevention','8 Cost limit','8 Stop condition','1 Safe fallback','1 Human escalation','13 Risk threshold'],
'Evaluation & monitoring':['3 Golden dataset','10 Evaluation suite','10 Regression test','10 Scenario replay','10 Offline evaluation','11 Online evaluation','11 Human feedback','11 Quality metric','11 Drift monitor','11 Latency','11 Token usage','11 Cost monitor','11 Trace','11 Span','11 Logs','11 Metrics','11 Alert','11 Service objective','1 Incident response','3 Runbook','10 Recovery test'],
'Workshop':['7 Sticky note','7 Question','7 Assumption','7 Risk','7 Dependency','7 Decision','7 Action item','7 Scope boundary','7 Parking lot','7 Opportunity','7 Open issue','7 Milestone','7 Proposed change']};
function findPresets(term,group){
 return catalog.filter(o=>term
  ? [o.k===14?'LLM':'',o.k===5?'database':'',o.t,o.group,families[o.k],o.d].join(' ').toLowerCase().includes(term)
  : o.group===group);
}
const catalog=Object.entries(groups).flatMap(([group,items])=>items.map(s=>{let i=s.indexOf(' ');return {group,k:+s.slice(0,i),t:s.slice(i+1),d:''}}))
const connectors=[['Request','',true],['Response','6 4',true],['Event','2 5',true],['Data transfer','10 4',true],['Approval','5 3 1 3',true],['Exception','8 3 2 3',true],['Observes','2 4',false],['Depends on','6 6',false],['Deployed to','12 4 2 4',false],['Owned by','1 5',false]];
function short(s,n){return s.length>n?s.slice(0,n-1)+'…':s}
// Each reusable silhouette shares its visible bounds with the connector router.
const shapes=[
 ['Browser',112,48,'M-102-48H102Q112-48 112-38V38Q112 48 102 48H-102Q-112 48-112 38V-38Q-112-48-102-48Z',9],
 ['Process',120,42,'M-120-42H94L120 0 94 42H-120L-94 0Z',0],
 ['Agent hexagon',119,52,'M-85-52H85L119 0 85 52H-85L-119 0Z',16],
 ['Open book',112,49,'M0-39Q-50-59-112-43V41Q-52 28 0 49Q52 28 112 41V-43Q50-59 0-39Z',0,39],
 ['Service',112,42,'M-112-26L-96-42H96L112-26V26L96 42H-96L-112 26Z',0],
 ['Cylinder',102,50,'M-102-36A102 14 0 0 1 102-36V36A102 14 0 0 1-102 36Z',8],
 ['Person',110,50,'M-110 0Q-110-25-85-25H-26Q-20-50 0-50Q20-50 26-25H85Q110-25 110 0V18Q110 42 85 42H-85Q-110 42-110 18Z',9,50,42],
 ['Folded note',101,46,'M-101-46H74L101-19V46H-101Z',3],
 ['Shield',108,52,'M0-52Q50-40 108-40V-6Q108 35 0 52Q-108 35-108-6V-40Q-50-40 0-52Z',-1],
 ['Cloud',116,51,'M-80 42C-128 42-128-20-81-21Q-54-54-28-36C-8-64 47-55 58-24Q91-34 94-10C129 0 120 42 80 42Z',6,52,42],
 ['Pipeline',120,42,'M-120 42L-94-42H120L94 42Z',0],
 ['Monitor',114,46,'M-85-46H85Q114-46 114-17V17Q114 46 85 46H-85Q-114 46-114 17V-17Q-114-46-85-46Z',10],
 ['Message',109,43,'M-109-43H109V43H-109Z',6],
 ['Diamond',120,54,'M0-54L120 0 0 54-120 0Z',0],
 ['Model orbit',119,52,'M-119 0A119 52 0 1 0 119 0A119 52 0 1 0-119 0Z',13],
 ['Lock',97,53,'M-97-21H-37C-37-64 37-64 37-21H97V44H-97Z',11,53,44]
].map(([name,w,h,path,offset,top=h,bottom=h])=>({name,w,h,path,offset,top,bottom}))
function port(k,horizontal,direction){
 const s=shapes[k];
 if(!horizontal)return direction<0?s.top:s.bottom;
 if(k===1&&direction<0)return 94;
 return ({8:107,10:107,9:112})[k]??s.w;
}
function shapeArt(k,active,mini=false){
 const {accent,ink,soft}=tokens,s=shapes[k],gold=active?accent:soft;
 let fill=k===14?ink:k===2?accent:k===7?soft:active?'#fff9df':'white';
 let decor=[
 '<path d="M-111-30V-38Q-111-47-102-47H102Q111-47 111-38V-30Z" fill="'+gold+'"/><path d="M-112-30H112"/><path stroke-width="5" stroke-linecap="round" d="M-99-39h.1m10 0h.1m10 0h.1"/>',
 '<path d="M-119-41H-99L-72 0-99 41H-119L-93 0Z" fill="'+accent+'"/>',
 '<g fill="'+ink+'"><rect x="-21" y="-39" width="42" height="24" rx="11"/><path d="M-8-27v2m16-2v2" stroke="white" stroke-linecap="round" stroke-width="5"/></g>',
 '<path d="M-111-32Q-52-48 0-29Q52-48 111-32M0-39V-29M0 33V48"/>',
 '<path d="M-99-21V21M99-21V21" stroke-width="4" stroke="'+accent+'"/>',
 '<ellipse cy="-36" rx="102" ry="14" fill="'+gold+'"/><path d="M-102 25C-102 44 102 44 102 25"/>',
 '<circle cy="-32" r="10" fill="'+accent+'"/>',
 '<path d="M74-46V-19H101Z" fill="'+accent+'"/>',
 '<path d="M-13 28L-4 35L14 22" stroke-width="4" stroke="#ae7800"/>',
 '', '<path d="M-82-35L-103 35M102-35L81 35" stroke="'+accent+'" stroke-width="5"/>',
 '<path d="M-42-23H-14L-8-33L-1-12L5-25L11-23H42" stroke-width="3"/>',
 '<path d="M-108-42L-63-23H63L108-42" fill="'+gold+'"/><path d="M-109 43L-78 24M109 43L78 24"/>',
 '<path d="M0-53L28-41L0-29L-28-41Z" fill="'+accent+'"/>',
 '<path d="M0-41Q2-27 15-26Q2-25 0-11Q-2-25-15-26Q-2-27 0-41M19-42L21-36L27-34L21-32L19-26L17-32L11-34L17-36Z" fill="'+accent+'" stroke="none"/>',
 '<path d="M-26-21C-26-47 26-47 26-21ZM-97-21H97" fill="'+accent+'"/>'
 ][k];
 return '<g stroke="'+ink+'" stroke-width="'+(mini?6:1.7)+'" stroke-linejoin="round" fill="none">'+(active?'<path d="'+s.path+'" stroke="'+accent+'" stroke-width="10"/>':'')+'<path d="'+s.path+'" fill="'+fill+'"/>'+decor+'</g>'
}
function card(o,active){
 if(o.tech)return Tech.card(o,active,esc);
 let k=o.k,s=shapes[k],y=s.offset,w=k===13?140:k===1?146:k===2?165:176;
 let labels=txt(short(o.t,24),0,y+(o.d?-3:6),tokens.title,true,w)+txt(short(o.d,26),0,y+17,tokens.detail,false,k===13?112:w);
 if(k===14)labels=labels.replaceAll(tokens.ink,'#ffffff').replaceAll(tokens.muted,'#eeeeee')
 return '<g data-id="'+o.id+'" transform="translate('+o.x+' '+o.y+')"><title>'+esc(families[k]+' · '+o.t+' · '+o.d)+'</title><path d="'+s.path+'" transform="translate(0 4)" fill="#00000010"/>'+shapeArt(k,active)+'<g text-anchor="middle">'+labels+'</g></g>'
}
