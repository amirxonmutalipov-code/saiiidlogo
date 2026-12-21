/* ---------- Xotira ---------- */
const KEY='saaiid.v2';let memOK=true,store={lang:null,cur:null,projects:[]};
try{localStorage.setItem(KEY+'.t','1');localStorage.removeItem(KEY+'.t');const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&Array.isArray(s.projects))store=s}catch(e){memOK=false}
const slim=v=>{const o={};for(const k of['name','tagline','style','layout','font','bg','c1','c2','c3','seed','idea','fav','icon','demo','gen','gseed','effect','fx'])if(v[k]!==undefined)o[k]=v[k];if(!v.icon)o.symbol=v.symbol;return o};
let memFull=false;
function persist(){
  if(!memOK)return;
  try{localStorage.setItem(KEY,JSON.stringify({...store,projects:store.projects.map(p=>({...p,vars:p.vars.map(slim)}))}));memFull=false}catch(e){memFull=true;note(t.full)}
}

/* ---------- Til ---------- */
const guess=()=>{const l=(navigator.language||'').slice(0,2);return l==='ru'||l==='en'?l:'uz'};
// Eski multfilm uslubidagi logolar olib tashlanadi (yurakcha qo'yilganlari qoladi), o'rniga yangilari chiziladi
for(const p of store.projects){
  if(!p.q){p.vars=p.vars||[];continue}
  if(p.q.style==='3d')p.q.style='street';
  if(p.look===4)continue;
  p.vars=p.vars.filter(v=>v.fav||v.symbol);p.look=4;p.round=1;
  const q={...p.q,like:null};for(const part of[2,1,0])p.vars.unshift(...demo(q,part,0).map(v=>Object.assign(v,{name:q.name,tagline:q.tagline,style:q.style})));
}
let lang=TXT[store.lang]?store.lang:guess(),t=TXT[lang];
const STY=['street','minimal','modern','luxury'],TYP=['symbol','emblem'],COLM=['ai','own'];
const FIELD_EN=TXT.en.fields;
const val=(n,d)=>{const e=document.querySelector(`input[name="${n}"]:checked`);return e?e.value:d};
const radios=(box,name,vals,labels,cur)=>{$(box).innerHTML=vals.map((v,i)=>`<label><input type="radio" name="${name}" value="${v}"${String(v)===String(cur)?' checked':''}><span>${labels[i]}</span></label>`).join('')};
function setLang(l){
  lang=l;t=TXT[l];document.documentElement.lang=l;document.title=t.title;
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);
  document.querySelectorAll('[data-ph]').forEach(e=>e.placeholder=t[e.dataset.ph]);
  $('#tagline').setAttribute('aria-label',t.tagPh);$('#other').setAttribute('aria-label',t.field);
  radios('#fields','field',FIELD_EN.map((_,i)=>i),t.fields,val('field',3));
  radios('#styles','style',STY,t.styles,val('style','street'));
  radios('#types','type',TYP,t.types,val('type','symbol'));
  radios('#colmode','colmode',COLM,t.colm,val('colmode','ai'));
  document.querySelectorAll('#cols input').forEach((e,i)=>e.setAttribute('aria-label',(i+1)+t.colN));
  [...$('#bg').options].forEach((o,i)=>o.textContent=t.bgs[i]);
  document.querySelectorAll('#lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l));
  $('#go').textContent=busy?t.busy:t.go;$('#nameErr').hidden=true;
  if(lastNote)note(...lastNote);
  count();render();if($('#dlg').open)list();
}

/* ---------- So'rov ---------- */
async function ask(q,part,round){
  const local=x=>({demo:true,variants:demo(q,part,round),...x});
  if(location.protocol==='file:')return local({noServer:true});
  for(let n=0;;n++){
    let code='ai';
    try{
      const{fieldIndex,...rest}=q;if(rest.like&&!rest.like.symbol)rest.like=null;
      const r=await fetch('api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...rest,lang,part}),signal:AbortSignal.timeout(115000)});
      const j=await r.json().catch(()=>({}));
      if(r.ok){const v=(j.variants||[]).filter(x=>x.sym=cleanSymbol(x.symbol));if(v.length)return{variants:v};code='bad_svg'}
      else if(j.error==='no_key')return local();
      else if(r.status===404||r.status===405&&!j.error)return local({noServer:true});
      else code=j.error||'ai';
    }catch(e){
      // Internet bor, lekin server yo'q (masalan, oldindan ko'rish oynasi)
      if(e.name!=='TimeoutError'&&navigator.onLine!==false)return local({noServer:true});
      code=e.name==='TimeoutError'?'timeout':'offline';
    }
    if(n>0||!['ai','bad_svg'].includes(code))return{error:t[code]?code:'ai'};
  }
}

/* ---------- Loyiha va natijalar ---------- */
let busy=false,cards=[],lastNote=null;
const cur=()=>store.projects.find(p=>p.id===store.cur);
function ready(v){if(!v.sym){if(v.gen){if(!GEN[v.gen])return false;v.sym=genSymbol(v.gen,v.gseed)}else if(v.icon){if(!ICONS.icon[v.icon])return false;Object.assign(v,iconVariant(v.icon));if(LINE_LAYOUTS.has(v.layout)&&v.mono)v.sym=v.mono}else v.sym=cleanSymbol(v.symbol||'')}return!!v.sym}
function read(){
  const fi=+val('field',3);
  return{name:$('#name').value.trim().replace(/\s+/g,' '),tagline:$('#tagline').value.trim().replace(/\s+/g,' '),fieldIndex:fi,field:fi===9?$('#other').value.trim():FIELD_EN[fi],
    style:val('style'),type:val('type'),wish:$('#wish').value.trim(),colors:val('colmode')==='own'?[...document.querySelectorAll('#cols input')].map(i=>i.value):[]};
}
function fill(q){
  $('#name').value=q.name;$('#tagline').value=q.tagline;$('#wish').value=q.wish;$('#other').value=q.fieldIndex===9?q.field:'';$('#other').hidden=q.fieldIndex!==9;
  for(const[n,v]of[['field',q.fieldIndex],['style',q.style],['type',q.type],['colmode',q.colors.length?'own':'ai']]){const e=document.querySelector(`input[name="${n}"][value="${v}"]`);if(e)e.checked=true}
  $('#cols').hidden=!q.colors.length;q.colors.forEach((c,i)=>document.querySelectorAll('#cols input')[i].value=c);sign();
}
function note(key,n){lastNote=key?[key,n]:null;const e=$('#note');e.hidden=!key;e.textContent=key?(n?t.part(n):'')+(t[key]||key):''}
function draw(c){c.board.innerHTML=build(c.v,{bg:$('#bg').value,ratio:4/3}).svg;const s=c.board.firstChild;s.setAttribute('role','img');s.setAttribute('aria-label',t.logoOf(c.v.name))}
const HEART='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 20.5C5 15.5 2.5 12 2.5 8.3A5 5 0 0 1 12 6.2A5 5 0 0 1 21.5 8.3C21.5 12 19 15.5 12 20.5Z"/></svg>';
function card(v){
  const el=document.createElement('article');
  el.innerHTML=`<div class="board"></div><p class="idea"></p><div class="acts"><button class="btn main" type="button">PNG</button><button class="btn" type="button">SVG</button><button class="btn like" type="button"></button><button class="btn heart" type="button">${HEART}</button></div>`;
  const c={el,v,board:el.firstChild},[png,svg,like,heart]=el.querySelectorAll('button');
  el.querySelector('.idea').textContent=v.demo?t.layouts[v.layout]:v.idea;
  png.onclick=()=>savePNG(c,png);svg.onclick=()=>saveSVG(c);
  like.textContent=t.like;like.disabled=busy;like.onclick=()=>run({...cur().q,name:v.name,tagline:v.tagline,style:v.style,like:{idea:v.idea,symbol:v.symbol,icon:v.icon,layout:v.layout,gen:v.gen,gseed:v.gseed,pal:v.demo?[v.bg,v.c1,v.c2,v.fx]:null}},[0]);
  const paintHeart=()=>{heart.setAttribute('aria-pressed',!!v.fav);heart.setAttribute('aria-label',t.fav);heart.title=t.fav};paintHeart();
  heart.onclick=()=>{v.fav=!v.fav;paintHeart();persist();if($('#onlyFav').checked)render()};
  draw(c);cards.push(c);return el;
}
function render(){
  const p=cur();if(busy)return;
  $('#out').hidden=!p&&!lastNote;cards=[];const g=$('#grid');g.innerHTML='';if(!p)return;
  $('#outTitle').textContent=p.name;
  const only=$('#onlyFav').checked,vs=p.vars.filter(v=>!only||v.fav);
  for(const v of vs)try{if(ready(v))g.append(card(v))}catch(e){console.error(e)}
  if(only&&!vs.length){const e=document.createElement('p');e.className='idea';e.textContent=t.noFav;g.append(e)}
}
async function run(q,parts){
  if(busy)return;
  let p=cur();const base={...q,like:null};
  if(!p||p.name!==q.name){p={id:Date.now().toString(36),name:q.name,round:0,look:4,vars:[],t:Date.now()};store.projects.unshift(p);store.cur=p.id;$('#onlyFav').checked=false}
  if(!q.like)p.q=base;else p.q=p.q||base;p.t=Date.now();
  $('#onlyFav').checked=false;render();busy=true;
  const state=on=>{$('#go').disabled=$('#more').disabled=$('#newP').disabled=$('#openP').disabled=$('#onlyFav').disabled=on;$('#go').textContent=on?t.busy:t.go;$('#tube').classList.toggle('work',on);document.querySelectorAll('.like').forEach(b=>b.disabled=on)};
  state(true);note('');$('#out').hidden=false;
  const grid=$('#grid'),slots=[];
  for(const _ of parts)for(let j=0;j<2;j++){const d=document.createElement('div');d.innerHTML='<div class="board wait"></div>';d.firstChild.textContent=t.busy;slots.push(d)}
  grid.prepend(...slots);
  $('#out').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  let how='',err=null;const made=[],round=p.round||0;
  await Promise.all(parts.map(async(part,i)=>{
    const r=await ask(q,part,round),two=slots.slice(i*2,i*2+2);
    if(r.error)err=r.error;if(r.demo)how=r.noServer?'noServer':'noKey';
    two.forEach((d,j)=>{const v=r.variants&&r.variants[j];
      try{if(!v)throw 0;Object.assign(v,{name:q.name,tagline:q.tagline,style:q.style,seed:v.seed??i*2+j,fx:v.fx??({luxury:'metal',modern:'duo'}[q.style]||'')});if(!ready(v))throw 0;d.replaceWith(card(v));made[i*2+j]=v}catch(e){if(e)console.error(e);d.remove()}});
  }));
  const ok=made.filter(Boolean);p.vars.unshift(...ok);p.round=round+1;
  while(p.vars.length>60){let i=p.vars.length-1;while(i>0&&p.vars[i].fav)i--;p.vars.splice(i,1)}
  if(!p.vars.length){store.projects=store.projects.filter(x=>x!==p);store.cur=null}
  busy=false;state(false);
  if(err)note(err,ok.length);else if(how)note(how);
  persist();count();
}

/* ---------- Loyihalar oynasi ---------- */
function count(){$('#openP').textContent=t.projects+(store.projects.length?` (${store.projects.length})`:'')}
function list(){
  const box=$('#plist');box.innerHTML='';$('#mem').textContent=memOK?t.memo:t.noMem;$('#mem').classList.toggle('bad',!memOK);
  if(!store.projects.length){const e=document.createElement('p');e.textContent=t.empty;box.append(e)}
  for(const p of[...store.projects].sort((a,b)=>b.t-a.t)){
    const el=document.createElement('div');el.className='proj'+(p.id===store.cur?' on':'');
    el.innerHTML='<div class="thumb"></div><div class="pinfo"><b></b><span></span></div><button class="btn main" type="button"></button><button class="btn" type="button"></button>';
    const v=p.vars.find(x=>x.fav)||p.vars[0];try{if(v&&ready(v))el.firstChild.innerHTML=build(v,{ratio:4/3}).svg}catch(e){}
    el.querySelector('b').textContent=p.name;el.querySelector('span').textContent=t.count(p.vars.length)+', '+new Date(p.t).toLocaleDateString('ru-RU');
    const[o,d]=el.querySelectorAll('button');o.textContent=t.open;d.textContent=t.del;
    o.onclick=()=>{store.cur=p.id;note('');$('#onlyFav').checked=false;fill(p.q);persist();render();$('#dlg').close();$('#out').scrollIntoView()};
    d.onclick=()=>{if(!d.dataset.ask){d.dataset.ask=1;d.textContent=t.sure;d.classList.add('danger');return}
      store.projects=store.projects.filter(x=>x!==p);if(store.cur===p.id){store.cur=null;note('')}persist();count();render();list()};
    box.append(el);
  }
}
$('#openP').onclick=()=>{list();$('#dlg').showModal()};
$('#closeP').onclick=()=>$('#dlg').close();
$('#dlg').addEventListener('click',e=>{if(e.target===$('#dlg'))$('#dlg').close()});
$('#newP').onclick=()=>{store.cur=null;note('');for(const i of['name','tagline','wish'])$('#'+i).value='';persist();render();sign();$('#dlg').close();window.scrollTo(0,0);$('#name').focus()};

/* ---------- Yuklab olish ---------- */
const fname=v=>(v.name.replace(/[\u02BB\u02BC\u2018\u2019'`]/g,'').replace(/[^\p{L}\p{N}]+/gu,'_').replace(/^_+|_+$/g,'')||'logo')+'_logo';
const outOpt=()=>({bg:$('#bg').value,clear:$('#clear').checked,pad:$('#clear').checked?16:undefined});
function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}
function saveSVG(c){save(new Blob([build(c.v,outOpt()).svg],{type:'image/svg+xml'}),fname(c.v)+'.svg')}
async function savePNG(c,b){
  b.disabled=true;
  try{
    const o=build(c.v,outOpt()),k=+$('#size').value/Math.max(o.w,o.h),w=Math.round(o.w*k),h=Math.round(o.h*k);
    const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(o.svg.replace(/width="\d+" height="\d+">/,`width="${w}" height="${h}">`));await im.decode();
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,0,0,w,h);
    const blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob)throw 0;
    save(blob,`${fname(c.v)}_${$('#size').value}.png`);
  }catch(e){note('pngErr')}
  b.disabled=false;
}

/* ---------- Neon lavha va forma ---------- */
function sign(){
  const raw=$('#name').value.trim(),rows=split(raw||'Saaiid').map(x=>line(x,'unbounded',100));
  const W=Math.max(...rows.map(r=>r.w),420),gap=30,H=rows.reduce((a,r)=>a+r.h,0)+gap*(rows.length-1);let y=0,d='';
  for(const r of rows){d+=`<path d="${r.d}" transform="translate(${((W-r.w)/2-r.x).toFixed(1)} ${(y-r.y).toFixed(1)})" vector-effect="non-scaling-stroke"/>`;y+=r.h+gap}
  const e=$('#tube');e.setAttribute('viewBox',`-30 -30 ${W+60} ${H+60}`);
  e.innerHTML=['halo','glow','core'].map(c=>d.replace(/<path/g,`<path class="${c}"`)).join('');
}
$('#name').addEventListener('input',()=>{$('#nameErr').hidden=true;$('#name').removeAttribute('aria-invalid');sign()});
$('#form').addEventListener('change',e=>{if(e.target.name==='field'){const o=$('#other');o.hidden=e.target.value!=='9';if(!o.hidden)o.focus()}if(e.target.name==='colmode')$('#cols').hidden=e.target.value!=='own'});
$('#form').addEventListener('submit',e=>{
  e.preventDefault();const q=read();
  if(!q.name){$('#nameErr').textContent=t.needName;$('#nameErr').hidden=false;$('#name').setAttribute('aria-invalid','true');$('#name').focus();return}
  if(!q.field){$('#other').focus();return}
  run(q,[0,1,2]);
});
$('#more').onclick=()=>{const p=cur();p?run(p.q,[0,1,2]):$('#form').requestSubmit()};
$('#bg').onchange=()=>cards.forEach(draw);
$('#onlyFav').onchange=render;
document.querySelectorAll('#lang button').forEach(b=>b.onclick=()=>{setLang(b.dataset.l);store.lang=lang;persist()});
persist();setLang(lang);if(cur())fill(cur().q);else sign();
