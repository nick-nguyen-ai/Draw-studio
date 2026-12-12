function fillTiles(){
let term=$('search').value.trim().toLowerCase(),group=$('category').value;
$('tiles').replaceChildren();
let list=catalog.filter(o=>term?[o.k===14?'LLM':'',o.k===5?'database':'',o.t,o.group,families[o.k]].join(' ').toLowerCase().includes(term):o.group===group);
$('count').textContent=term?list.length+' matches across all groups':list.length+' of '+catalog.length+' presets';
for(let item of list)tile(item)
}
Object.keys(groups).forEach(g=>$('category').add(new Option(g)))
$('category').onchange=()=>{$('search').value='';fillTiles()}
$('search').oninput=fillTiles;fillTiles()
families.forEach((v,i)=>{$('kind').add(new Option(v,i));$('role').add(new Option(v,i))})
$('role').value=8
connectors.forEach(([v],i)=>$('relation').add(new Option(v,i)))
$('relation').onchange=()=>{if(sel?.a==null)return;let old=snap();sel.rel=+$('relation').value;commit(old)}
function spec(){return {k:+$('role').value,t:$('customName').value.trim(),d:$('customDesc').value.trim()}}
function live(){$('sample').innerHTML=card({...spec(),id:-1,x:0,y:0},false);$('place').disabled=preview||!spec().t}
$('custom').onclick=$('system').onclick=()=>{live();$('designer').showModal()}
$('exitDialog').onclick=()=>$('designer').close()
$('designer').oninput=live
$('place').onclick=()=>{let o=spec();$('designer').close();add(o.k,cx,cy,o)}
$('spec').onclick=()=>download(new Blob([JSON.stringify({nodes:[{...spec(),id:0,x:0,y:0}],edges:[]},null,2)]),'component.json')
$('downloadSystem').onclick=()=>download(new Blob([JSON.stringify({version:'0.2',tokens,roles:families.map((name,k)=>({name,k,shape:shapes[k],svg:shapeArt(k,false)})),connectors:connectors.map(([name,dash,animate],rel)=>({rel,name,dash,animate})),catalog,example:spec(),rules:['Select an existing role by behaviour. Never provide raw HTML, CSS, colour or an icon URL.','Use a short noun phrase as the title. State purpose in the description.','Do not animate ownership, hosting, monitoring or dependency references.','Require design review for a new role or token. Preserve numeric IDs.']},null,2)]),'system.json')
for(let name of ['accent','ink','soft','paper'])$('styles').innerHTML+='<span><i style="background:'+tokens[name]+'"></i>'+tokens[name].toUpperCase()+'</span>'
$('face').textContent='Arial with a system sans-serif fallback.'
for(let [v,dash] of connectors)$('motion').innerHTML+='<div><svg viewBox="0 0 100 32"><path d="M4 16H90" stroke="#333" stroke-width="2" stroke-dasharray="'+(dash||'none')+'"/><path d="M84 11L94 16L84 21Z"/></svg><small style="display:block;text-align:center">'+v+'</small></div>'
$('player').onclick=()=>{playing=!playing;$('player').textContent=playing?'Ⅱ Pause':'▷ Play';$('player').classList.toggle('on',playing);draw();if(playing)msg('Illustrative flows · all active links run together')}
families.forEach((role,k)=>{
 const button=document.createElement('button')
 button.innerHTML='<svg viewBox="-132 -64 264 128" aria-hidden="true">'+shapeArt(k,false,true)+'</svg>'+role
 button.onclick=()=>{$('role').value=k;live();$('designer').scrollTop=0}
 $('gallery').append(button)
})
