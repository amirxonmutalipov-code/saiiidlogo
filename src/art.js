/* ---------- Shriftlar va matn ---------- */
const fonts={};
function font(k){
  if(!fonts[k]){const b=atob(FONT_DATA[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);fonts[k]=opentype.parse(u.buffer)}
  return fonts[k];
}
// oʻ va gʻ belgisi turlicha teriladi: shriftda borini topamiz
const APOS='\u02BB\u02BC\u2018\u2019\u0060\u00B4\'';
function fit(text,key){
  const f=font(key);let ok=true,s='';
  for(const ch of text){
    if(f.charToGlyphIndex(ch)>0||ch===' '){s+=ch;continue}
    const alt=APOS.includes(ch)?[...'\u2018\u2019\'\u02BB'].find(a=>f.charToGlyphIndex(a)>0):null;
    if(alt)s+=alt;else{ok=false;s+=ch}
  }
  return{f,s,ok};
}
const FALLBACK={anton:'oswald',orbitron:'exo2',blackops:'russo',dela:'unbounded',forum:'cormorant',yeseva:'playfair',pacifico:'lobster',archivo:'unblack',syne:'unblack',krona:'unblack',michroma:'exo2',fraktur:'yeseva',pirata:'yeseva',zen:'russo',syncopate:'unblack'};
function pick(text,key){for(const k of[key,FALLBACK[key],'montserrat'])if(k){const r=fit(text,k);if(r.ok)return r}return fit(text,key)}
function line(text,key,size,sp=0){
  const{f,s}=pick(text,key),p=f.getPath(s,0,0,size,{letterSpacing:sp}),b=p.getBoundingBox();
  return{d:p.toPathData(2),x:b.x1,y:b.y1,w:Math.max(1,b.x2-b.x1),h:Math.max(1,b.y2-b.y1)};
}
function split(t,min=13){
  const w=t.split(/\s+/);if(w.length<2||t.length<min)return[t];
  let best=null;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),m=Math.max(a.length,b.length);if(!best||m<best.m)best={m,l:[a,b]}}
  return best.l;
}
// Matnni o'lchamga sig'diradi, qiyshaytiradi va egadi. Natija markazi (0,0) da.
function T(text,key,o={}){
  const{f,s}=pick(text,key),raw=f.getPath(s,0,0,200,{letterSpacing:o.sp||0}).commands,cmds=[];
  let X=0,Y=0,SX=0,SY=0;
  for(const c of raw){
    if(c.type==='L'||c.type==='Z'){const tx=c.type==='Z'?SX:c.x,ty=c.type==='Z'?SY:c.y,n=o.warp?Math.max(1,Math.min(10,Math.ceil(Math.abs(tx-X)/22))):1;
      if(c.type==='L'||n>1)for(let i=1;i<=n;i++)cmds.push({type:'L',x:X+(tx-X)*i/n,y:Y+(ty-Y)*i/n});if(c.type==='Z')cmds.push({type:'Z'});X=tx;Y=ty;continue}
    cmds.push({...c});X=c.x;Y=c.y;if(c.type==='M'){SX=X;SY=Y}
  }
  const each=fn=>{for(const c of cmds)for(const k of['','1','2'])if(c['x'+k]!==undefined){const p=fn(c['x'+k],c['y'+k]);c['x'+k]=p[0];c['y'+k]=p[1]}};
  const box=()=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;each((x,y)=>{a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y);return[x,y]});return[a,b,c,d]};
  if(!cmds.length)return{d:'M0 0',w:1,h:1};
  if(o.skew)each((x,y)=>[x-y*o.skew,y]);
  let b=box();const k=Math.min((o.w||600)/(b[2]-b[0]),(o.h||120)/(b[3]-b[1])),cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;
  // tor harflar biroz cho'zilsa, plakatdagidek salobatli chiqadi
  const ky=Math.min((o.h||120)/(b[3]-b[1]),k*(o.tall||1));
  each((x,y)=>[(x-cx)*k,(y-cy)*ky]);
  const w=(b[2]-b[0])*k,h=(b[3]-b[1])*ky,A=o.amt||0;
  if(o.warp==='arch')each((x,y)=>[x,y-A*(1-(2*x/w)**2)]);
  if(o.warp==='bulge')each((x,y)=>{const u=1-(2*x/w)**2,t=(h/2-y)/h;return[x,y-A*u*t]});
  if(o.warp==='wave')each((x,y)=>[x,y-A*Math.sin(x/w*2*Math.PI)]);
  if(o.warp==='fish')each((x,y)=>[x,y*(.62+A*(1-(2*x/w)**2))]);
  if(o.warp==='pinch')each((x,y)=>[x,y*(.55+A*(2*x/w)**2)]);
  if(o.warp==='rise')each((x,y)=>[x,y-A*(x/w)*2]);
  b=box();
  const n=v=>+v.toFixed(1);
  return{d:cmds.map(c=>c.type==='Z'?'Z':c.type+(c.type==='C'?[n(c.x1),n(c.y1),n(c.x2),n(c.y2),n(c.x),n(c.y)]:c.type==='Q'?[n(c.x1),n(c.y1),n(c.x),n(c.y)]:[n(c.x),n(c.y)]).join(' ')).join(''),w:b[2]-b[0],h:b[3]-b[1],top:b[1],bot:b[3]};
}

/* ---------- Ranglar ---------- */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const toHex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return toHex(x.map((v,i)=>v+(y[i]-v)*t))};
const lum=h=>{const[r,g,b]=rgb(h).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const inkOn=bg=>contrast('#ffffff',bg)>=contrast('#101014',bg)?'#ffffff':'#101014';
function readable(c,bg,min){const t=inkOn(bg);let r=c;for(let i=1;i<=10&&contrast(r,bg)<min;i++)r=mix(c,t,i/10);return r}

/* ---------- AI belgisini tozalash: faqat ruxsat berilgan shakllar ---------- */
const TAGS=new Set(['g','path','circle','ellipse','rect','line','polyline','polygon']);
const ATTRS=new Set(['d','cx','cy','r','rx','ry','x','y','width','height','x1','y1','x2','y2','points','fill','stroke','stroke-width','stroke-linecap','stroke-linejoin','stroke-miterlimit','stroke-dasharray','fill-rule','clip-rule','transform','opacity','fill-opacity','stroke-opacity']);
const COLOR=/^(none|BG|K|W|M|F[123]-\d{1,2}|C[123][LD]?|#[0-9a-f]{3}|#[0-9a-f]{6})$/i;
function cleanSymbol(src){
  const doc=new DOMParser().parseFromString(`<svg xmlns="${NS}">${src}</svg>`,'image/svg+xml');
  if(doc.querySelector('parsererror'))return null;
  let n=0;
  const inherits=e=>{for(let p=e.parentElement;p&&p!==doc.documentElement;p=p.parentElement)if(p.localName==='g')return true;return false};
  const copy=(from,to)=>{for(const e of from.children){
    if(!TAGS.has(e.localName)||++n>160)continue;
    const c=document.createElementNS(NS,e.localName);
    for(const a of e.attributes){
      if(!ATTRS.has(a.name)||/url|script|[<>&]/i.test(a.value))continue;
      if((a.name==='fill'||a.name==='stroke')&&!COLOR.test(a.value))continue;
      c.setAttribute(a.name,/^(fill|stroke)$/.test(a.name)&&!/^(none|#)/i.test(a.value)?a.value.toUpperCase():a.value);
    }
    if(!c.hasAttribute('fill')&&!inherits(e))c.setAttribute('fill',c.hasAttribute('stroke')?'none':'C1');
    copy(e,c);to.append(c);
  }};
  const g=document.createElementNS(NS,'g');copy(doc.documentElement,g);
  if(!g.children.length)return null;
  // Haqiqiy o'lchamni o'lchab, belgini doim bir xil kattalikka keltiramiz
  const s=document.createElementNS(NS,'svg');s.setAttribute('style','position:absolute;width:200px;height:200px;left:-999px;visibility:hidden');
  s.append(g);document.body.append(s);let b;try{b=g.getBBox()}catch(e){b=null}s.remove();
  if(!b||!(b.width>3)||!(b.height>3)||b.width>1200||b.height>1200)return null;
  let sw=0;g.querySelectorAll('[stroke-width]').forEach(e=>sw=Math.max(sw,Math.min(24,+e.getAttribute('stroke-width')||0)));
  return{html:g.innerHTML.replace(/ xmlns="[^"]*"/g,''),box:[b.x-sw/2,b.y-sw/2,b.width+sw,b.height+sw]};
}

/* ---------- Kompozitsiya qismlari ---------- */
let uid=0;
const N=v=>+v.toFixed(2);
const shade=(c,t,k)=>t>=60?mix(c,'#ffffff',(t-60)/40*.86):mix(c,k,(60-t)/60*.9);
function star(cx,cy,r,fill,n=5,q=.42){let d='';for(let i=0;i<n*2;i++){const a=Math.PI*i/n-Math.PI/2,R=i%2?r*q:r;d+=(i?'L':'M')+N(cx+Math.cos(a)*R)+' '+N(cy+Math.sin(a)*R)}return`<path fill="${fill}" d="${d}Z"/>`}
function rays(cx,cy,R,n,fill,from=0,to=2*Math.PI){let d='';const s=(to-from)/n;for(let i=0;i<n;i++){const a=from+s*i,b=a+s/2;d+=`M${cx} ${cy}L${N(cx+Math.cos(a)*R)} ${N(cy+Math.sin(a)*R)}L${N(cx+Math.cos(b)*R)} ${N(cy+Math.sin(b)*R)}Z`}return`<path fill="${fill}" d="${d}"/>`}
function scallop(R,n,depth){let d='';const s=2*Math.PI/n;for(let i=0;i<n;i++){const a=s*i,b=a+s,m=a+s/2,p=(t,r)=>N(Math.cos(t)*r)+' '+N(Math.sin(t)*r);d+=(i?'':'M'+p(a,R))+`Q${p(m,R+depth*2)} ${p(b,R)}`}return d+'Z'}
function laurel(R,fill,vein){let s='';for(const m of[1,-1]){const p=a=>N(Math.cos(a*Math.PI/180)*R*m)+' '+N(Math.sin(a*Math.PI/180)*R);s+=`<path fill="none" stroke="${vein}" stroke-width="4" stroke-linecap="round" d="M${p(96)}A${R} ${R} 0 0 ${m>0?1:0} ${p(232)}"/>`}for(const m of[1,-1])for(let i=0;i<10;i++){const a=(100+i*14.5)*Math.PI/180,sc=1-.045*Math.max(0,i-3);
  for(const q of[0,1]){const r=R+(q?9:-9),x=Math.cos(a)*r*m,y=Math.sin(a)*r,rot=(a*180/Math.PI+(q?52:128))*1;
    s+=`<path fill="${q?fill:vein}" transform="translate(${N(x)} ${N(y)}) ${m<0?'scale(-1 1) ':''}rotate(${N(rot)}) scale(${N(sc)})" d="M0 0C10 -15 34 -15 50 0C34 13 12 12 0 0Z"/>`}}return s}

/* ---------- Logoni yig'ish ---------- */
function build(v,opt={}){
  if(LINE_LAYOUTS.has(v.layout))return buildLine(v,opt);
  let bg=opt.bg&&opt.bg!=='own'?opt.bg:v.bg;
  const id='s'+(++uid),lux=v.style==='luxury',flat=v.style==='minimal',deep3=v.style==='3d';
  const dark=lum(bg)<.2,K=mix(v.c1,'#0c0a16',.86),W=lux?'#fff7e6':'#ffffff',defs=[];
  const C={C1:v.c1,C2:v.c2,C3:v.c3};let di=0;
  const grad=(stops,x2=0,y2=1)=>{const g=id+'g'+(di++);defs.push(`<linearGradient id="${g}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`);return`url(#${g})`};
  const metal=c=>grad([[0,mix(c,'#ffffff',.62)],[.32,c],[.5,mix(c,'#ffffff',.5)],[.62,mix(c,'#2a1600',.22)],[1,mix(c,'#ffffff',.25)]],.25,1);
  const sheen=(c,a=.34,b=.2)=>flat?c:lux?metal(c):grad([[0,mix(c,'#ffffff',a)],[.55,c],[1,mix(c,K,b)]]);

  // Belgini bo'yash: P = {C1,C2,C3} shu joy uchun ranglar
  const paint=(html,P,on)=>{
    const one=t=>{t=t.toUpperCase();if(t==='BG')return on;if(P===nat.P&&nat.m&&nat.m[t])return nat.m[t];if(t==='K')return K;if(t==='W')return W;if(t==='M')return P.M||P.C1;
      if(t[0]==='F')return shade(P['C'+t[1]],+t.slice(3),K);const a=P[t.slice(0,2)];return t[2]==='L'?mix(a,'#ffffff',.42):t[2]==='D'?mix(a,K,.42):a};
    return html.replace(/(fill|stroke)="(BG|K|W|M|F[123]-\d+|C[123][LD]?)"/gi,(m,at,t)=>`${at}="${one(t)}"`);
  };
  // Belgi atrofidagi stiker kontur
  const halo=(html,color,w)=>`<g fill="${color}" stroke="${color}" stroke-width="${N(w)}" stroke-linejoin="round" stroke-linecap="round">`+html.replace(/<(g|path|circle|ellipse|rect|line|polyline|polygon)\b([^>]*)>/g,(m,t,a)=>{
    const no=/fill="none"/.test(a),sw=/stroke="(?!none)/.test(a)?+(/stroke-width="([\d.]+)"/.exec(a)||[0,1])[1]:0;
    a=a.replace(/ (fill|stroke|stroke-width|stroke-linejoin|stroke-linecap|opacity|fill-opacity|stroke-opacity)="[^"]*"/g,'');
    return`<${t}${a}${no?' fill="none"':''}${sw?` stroke-width="${N(sw+w)}"`:''}>`})+'</g>';
  const nat={P:null,m:null};
  const place=(s,x,y,size,P,on,rims=[],maxW)=>{nat.P=v.nat&&s===v.sym?P:null;nat.m=v.nat;
    const[bx,by,bw,bh]=s.box,k=Math.min(size/bh,(maxW||size*1.15)/bw),tr=`translate(${N(x-(bx+bw/2)*k)} ${N(y-(by+bh/2)*k)}) scale(${k.toFixed(4)})`;
    let o='',w=rims.reduce((a,r)=>a+r[1],0);for(const[c,r]of rims){o+=halo(s.html,c,2*w/k);w-=r}
    return`<g transform="${tr}">${o}${paint(s.html,P,on)}</g>`;
  };
  // Hajmli harflar: kontur, chuqurlik, yuz, yaltirash
  const letters=(t,x,y,o)=>{
    const p=id+'t'+(di++),n=flat?0:Math.round((o.ext||0)/2),dx=o.dx||0,use=(ox,oy,a)=>`<use href="#${p}" x="${N(ox)}" y="${N(oy)}" ${a}/>`;
    defs.push(`<path id="${p}" d="${t.d}"/>`);let s='';
    const run=(c,w)=>{for(let i=n;i>=0;i--)s+=use(i*dx,i*2,`fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`)};
    const ow=o.outW||0;if(o.rim)run(o.rim,2*(ow+o.rimW));if(ow)run(o.out,2*ow);
    for(let i=n;i>0;i--)s+=use(i*dx,i*2,`fill="${o.side||K}"`);
    s+=use(0,0,`fill="${o.face}"`);
    if(o.shine&&!flat){const c=id+'c'+(di++);defs.push(`<clipPath id="${c}"><use href="#${p}"/></clipPath>`);const w=t.w/2+10;
      s+=`<g clip-path="url(#${c})"><path fill="#ffffff" fill-opacity=".26" d="M${-w} ${t.top-5}H${w}V${N(t.top+t.h*.36)}Q0 ${N(t.top+t.h*.62)} ${-w} ${N(t.top+t.h*.44)}Z"/></g>`}
    return`<g transform="translate(${N(x)} ${N(y)})">${s}</g>`;
  };
  const plain=(t,x,y,fill)=>`<path fill="${fill}" transform="translate(${N(x)} ${N(y)})" d="${t.d}"/>`;
  const arc=(text,key,size,r,max,up,fill,sp)=>{
    const{f,s}=pick(text,key),gs=f.stringToGlyphs(s),k=size/f.unitsPerEm;
    const adv=gs.map((g,i)=>(g.advanceWidth+(gs[i+1]?f.getKerningValue(g,gs[i+1]):0))*k+sp),total=adv.reduce((a,b)=>a+b,0)-sp,z=Math.min(1,max*r/total);
    const cap=(f.tables.os2&&f.tables.os2.sCapHeight||f.unitsPerEm*.7)*k*z,R=up?r-cap/2:r+cap/2;let a=-total*z/2/R,out='';
    gs.forEach((g,i)=>{const w=g.advanceWidth*k*z,m=a+w/2/R,d=g.getPath(-w/2,0,size*z).toPathData(1),t=up?m:-m;
      if(d)out+=`<path fill="${fill}" d="${d}" transform="translate(${N(Math.sin(m)*R)} ${N(up?-Math.cos(m)*R:Math.cos(m)*R)}) rotate(${N(t*180/Math.PI)})"/>`;a+=adv[i]*z/R});
    return{svg:out,span:total*z/2/R};
  };
  // Egilgan lenta va ustidagi nom
  const ribbon=(y,half,h,rise,color,name,ink)=>{
    const top=x=>y-h/2-rise*(1-(x/half)**2),q=(yy,a,b)=>`Q0 ${N(yy-2*rise)} ${b} ${yy}`,dk=mix(color,K,.55),md=mix(color,K,.3),e=half*.2,dy=h*.36;
    let s='';
    for(const m of[1,-1])s+=`<g transform="scale(${m} 1)"><path fill="${md}" stroke="${K}" stroke-width="${flat?0:9}" stroke-linejoin="round" d="M${-half+e} ${y-h/2+dy-6}L${-half-e*.75} ${y-h/2+dy+8}L${-half-e*.35} ${y+dy+4}L${-half-e*.75} ${y+h/2+dy+4}L${-half+e} ${y+h/2+dy-8}Z"/><path fill="${dk}" d="M${-half} ${y+h/2}L${-half+e} ${y+h/2+dy-8}V${y+h/2-12}Z"/></g>`;
    const d=`M${-half} ${y-h/2}${q(y-h/2,-half,half)}V${y+h/2}Q0 ${N(y+h/2-2*rise)} ${-half} ${y+h/2}Z`;
    s+=`<path d="${d}" fill="${sheen(color,.22,.18)}" stroke="${K}" stroke-width="${flat?0:9}" stroke-linejoin="round"/>`;
    const l=w=>`M${-half+14} ${y+w}Q0 ${N(y+w-2*rise)} ${half-14} ${y+w}`;
    s+=`<path fill="none" stroke="${ink}" stroke-opacity=".55" stroke-width="3" d="${l(-h/2+12)}${l(h/2-12)}"/>`;
    const t=T(name,v.font,{w:half*1.74,h:h*.5,tall:1.3}),A=rise*(t.w/2/half)**2,t2=T(name,v.font,{w:half*1.74,h:h*.5,tall:1.3,warp:'arch',amt:A});
    return s+plain(t2,0,y-rise+A,ink);
  };

  const nm=v.name,tg=v.tagline,rows=split(nm),ink=inkOn(bg),sub=mix(ink,bg,.25),body=[];
  const P={C1:readable(v.c1,bg,2.5),C2:readable(v.c2,bg,1.8),C3:readable(v.c3,bg,1.5)};
  const add=s=>body.push(s);let box;
  const L=v.layout;

  const EF={pacifico:'russo',lobster:'russo',cormorant:'yeseva',forum:'yeseva'};if(['circle','shield','hexagon','banner'].includes(L)&&EF[v.font])v={...v,font:EF[v.font]};
  const script=v.font==='pacifico'||v.font==='lobster';
  if(L==='mascot'||L==='arch'){
    const up=L==='arch',face=sheen(v.c2,.5,.12),R1=dark?W:K,f={out:K,outW:flat?0:11,rim:dark?mix(v.c1,'#ffffff',.08):v.c1,rimW:flat?0:9,ext:deep3?26:14,side:mix(v.c1,K,.45),face:flat?ink:face,shine:true};
    const S=up?390:430,rim=flat?[]:[[f.rim,9],[K,10]];
    if(!flat&&up)add(`<circle r="205" cy="70" fill="${mix(v.c1,bg,.55)}" fill-opacity=".55"/>`+`<g clip-path="none">${rays(0,70,285,18,mix(v.c1,bg,.35)).replace('<path','<path fill-opacity=".55"')}</g>`);
    if(up){
      const two=rows.length>1&&nm.length>15,rs=two?rows:[nm];
      add(place(v.sym,0,two?125:85,S,P,bg,rim));
      const ts=rs.map((r,i)=>T(r,v.font,{w:i?620:740,h:two?112:165,tall:1.35,warp:'arch',amt:two?70:95}));
      let y=two?-205:-150;const st=two?128:0;ts.forEach((t,i)=>add(letters(t,0,y+i*st,f)));
      const by=two?345:305;
      if(tg){const t=T(tg,'montserrat',{w:430,h:30,sp:.06});const w=t.w/2+38;add(`<path fill="${flat?v.c1:K}" stroke="${f.rim}" stroke-width="${flat?0:6}" stroke-linejoin="round" d="M${-w} ${by-30}H${w}L${w-16} ${by}L${w} ${by+30}H${-w}L${-w+16} ${by}Z"/>`+plain(t,0,by,flat?inkOn(v.c1):W))}
      else add(star(0,by,24,P.C2)+star(-58,by-4,15,P.C1)+star(58,by-4,15,P.C1));
      const top=y-(two?56:82)-(two?70:95);box=[-400,top-16,800,by+34-top+16];
    }else{
      add(place(v.sym,0,-135,S,P,bg,rim));
      const rs=rows,h=rs.length>1?125:165;let y=rs.length>1?95:125;
      rs.forEach((r,i)=>{const t=T(r,v.font,{w:760,h,tall:1.3,skew:flat?0:.16,warp:'bulge',amt:i?0:34});add(letters(t,0,y,{...f,dx:0}));y+=h+26});
      y-=h/2-(flat?14:46);
      if(tg){const t=T(tg,'montserrat',{w:520,h:30,sp:.06,skew:.16}),w=t.w/2+34;add(`<path fill="${flat?v.c1:f.rim}" d="M${-w+12} ${y-4}H${w+12}L${w-10} ${y+54}H${-w-10}Z"/>`+plain(t,0,y+25,inkOn(flat?v.c1:f.rim)));y+=58}
      box=[-405,-135-S/2-22,810,y+135+S/2+30];
    }
  }else if(L==='tile'){
    const s=178,q=s*.9,sq=`M0 ${-s}C${q} ${-s} ${s} ${-q} ${s} 0C${s} ${q} ${q} ${s} 0 ${s}C${-q} ${s} ${-s} ${q} ${-s} 0C${-s} ${-q} ${-q} ${-s} 0 ${-s}Z`,c=id+'q';
    defs.push(`<clipPath id="${c}"><path d="${sq}"/></clipPath>`);
    const a=lux?metal(v.c1):flat?v.c1:grad([[0,mix(v.c1,'#ffffff',.16)],[.5,v.c1],[1,v.c2]],1,1);
    const base=flat||lux?v.c1:mix(v.c1,v.c2,.4);
    let t=`<path d="${sq}" fill="${a}"/>`;
    if(!flat)t+=`<g clip-path="url(#${c})"><circle cx="-70" cy="-120" r="230" fill="#ffffff" fill-opacity=".10"/><circle cx="-110" cy="-170" r="200" fill="#ffffff" fill-opacity=".12"/><path d="M-180 180L180 -60V180Z" fill="${K}" fill-opacity=".14"/></g><path d="${sq}" transform="scale(.94)" fill="none" stroke="#ffffff" stroke-opacity=".4" stroke-width="3"/>`;
    if(v.mono&&(flat||lux))t+=place(v.mono,0,0,218,{M:lux?K:inkOn(base)},base);
    else t+=place(v.sym,0,4,236,{C1:v.c3,C2:v.c2,C3:W},base,flat?[]:[[W,9]]);
    const two=rows,h=two.length>1?92:120,wmax=620,ts=two.map(r=>T(r,v.font,{w:wmax,h,tall:1.15}));
    const wide=Math.max(...ts.map(x=>x.w)),x0=s+46;let H=ts.length*h+(ts.length-1)*24+(tg?62:0),y=-H/2+h/2;
    ts.forEach((x,i)=>{add(plain(x,x0+x.w/2,y,i&&!lux?P.C1:lux?sheen(P.C1):ink));y+=h+24});
    if(tg){const g=T(tg,'manrope',{w:Math.max(wide,300),h:34,sp:.04});add(plain(g,x0+g.w/2,H/2-17,sub))}
    body.unshift(t);box=[-s,-s,s*2+46+Math.max(wide,tg?300:0),s*2];
  }else if(L==='stack'){
    const line2=(y,w)=>`<path stroke="${P.C1}" stroke-width="5" stroke-linecap="round" d="M${-w} ${y}H-112M112 ${y}H${w}M${-w+46} ${y+15}H-112M112 ${y+15}H${w-46}"/>`+star(-w-22,y,11,P.C2)+star(w+22,y,11,P.C2);
    add(v.mono?place(v.mono,0,-165,168,{M:lux?sheen(P.C1):P.C1},bg):place(v.sym,0,-165,180,P,bg));
    const two=rows.length>1,h=two?118:170;let y=two?10:35;const c=id+'k',g=lux?sheen(P.C1):flat?ink:script?sheen(P.C1):grad([[0,mix(ink,P.C1,.12)],[.5,mix(ink,P.C1,.12)],[.5,P.C1],[1,mix(P.C1,P.C2,.55)]]);
    let maxw=0;const ts=rows.map(r=>T(r,v.font,{w:720,h,tall:1.35}));maxw=Math.max(...ts.map(t=>t.w));
    add(line2(-172,Math.max(230,Math.min(360,maxw/2))));
    ts.forEach(t=>{add(plain(t,0,y,g));y+=h+24});y-=h/2+24;
    if(!lux&&!flat&&!script)for(let i=0;i<ts.length;i++){const yy=(two?10:35)+i*(h+24);if(!opt.clear)add(`<rect x="${-maxw/2-8}" y="${yy-3}" width="${maxw+16}" height="6" fill="${bg}"/>`)}
    if(tg){const t=T(tg,'montserrat',{w:Math.max(360,maxw*.8),h:30,sp:.12});y+=52;add(plain(t,0,y,sub));y+=18}
    const w=Math.max(maxw/2,360)+20;box=[-w,-258,2*w,y+268];
  }else if(L==='neon'){
    bg=lum(bg)<.03||opt.bg&&opt.bg!=='own'?bg:mix(v.c1,'#07060f',.93);
    const tube=(d,c,tr='',k=1)=>[[30,.07],[19,.12],[11,.26],[5.5,1]].map(([w,o])=>`<path fill="none" stroke="${o===1?mix(c,'#ffffff',.25):c}" stroke-opacity="${o}" stroke-width="${N(w/k)}" stroke-linejoin="round" stroke-linecap="round" d="${d}" ${tr}/>`).join('')+`<path fill="none" stroke="${lum(bg)>.4?c:'#ffffff'}" stroke-width="${N(1.8/k)}" stroke-linejoin="round" d="${d}" ${tr}/>`;
    const c1=readable(v.c1,bg,3),c2=readable(v.c2,bg,3),two=rows.length>1;
    const ts=rows.map(r=>T(r,v.font,{w:640,h:two?110:140,tall:1.2})),w=Math.max(300,...ts.map(t=>t.w/2))+56;
    const yb=two?330:260;
    add(tube(`M-130 -170H${-w+40}Q${-w} -170 ${-w} -130V${yb-40}Q${-w} ${yb} ${-w+40} ${yb}H${tg?-w*.72:w-40}M130 -170H${w-40}Q${w} -170 ${w} -130V${yb-40}Q${w} ${yb} ${w-40} ${yb}${tg?`H${w*.72}`:''}`,c2));
    const s=v.mono||v.sym;add(place(s,0,-150,v.mono?215:230,v.mono?{M:mix(c2,'#ffffff',.2)}:P,bg,v.mono?[]:[[c2,5]]));
    if(v.mono){const[bx,by,bw,bh]=s.box,k=215/bh;body.splice(body.length-1,0,`<g opacity=".16" transform="translate(${N(-(bx+bw/2)*k)} ${N(-150-(by+bh/2)*k)}) scale(${N(k)})">${halo(s.html,c2,20/k)}</g>`)}
    let y=two?70:90;ts.forEach(t=>{add(tube(t.d,c1,`transform="translate(0 ${y})"`));y+=140});
    if(tg){const t=T(tg,'montserrat',{w:w*1.3,h:30,sp:.05});add(plain(t,0,yb,mix(c2,'#ffffff',.45)))}
    box=[-w-20,-275,2*w+40,yb+300];
  }else if(L==='crest'){
    const g=sheen(P.C1),g2=lux?metal(mix(P.C1,K,.12)):mix(P.C1,bg,.25);
    add(laurel(222,g,g2));
    add(`<circle r="172" fill="none" stroke="${g}" stroke-width="9"/><circle r="156" fill="none" stroke="${g}" stroke-width="2.5"/>`);
    const m=v.mono||v.sym,letter=[...nm].find(c=>/\p{L}|\p{N}/u.test(c))||nm[0];
    if(v.seed%2){const t=T(letter.toLocaleUpperCase(),v.font,{w:190,h:185});add(lux?letters(t,0,8,{face:g,side:mix(v.c1,K,.6),ext:8}):plain(t,0,8,ink))}
    else add(place(m,0,0,196,v.mono?{M:g}:P,bg));
    add(`<g transform="translate(0 -214)">${CROWN.replace(/G1/g,g).replace(/G2/g,g2)}</g>`);
    const two=rows.length>1&&nm.length>16,rs=two?rows:[nm],h=two?74:92;let y=two?312:322,mw=0;
    const ts=rs.map(r=>T(r,v.font,{w:720,h,sp:lux?.05:.01}));mw=Math.max(300,...ts.map(t=>t.w));
    ts.forEach(t=>{add(plain(t,0,y,g));y+=h+20});y-=h/2-12;
    add(`<path stroke="${g===P.C1?g:P.C1}" stroke-width="3" d="M${-mw/2} ${y}H-26M26 ${y}H${mw/2}"/><path fill="${g}" d="M0 ${y-13}L15 ${y}L0 ${y+13}L-15 ${y}Z"/>`);
    if(tg){const t=T(tg,'montserrat',{w:mw,h:27,sp:.12});y+=44;add(plain(t,0,y,sub))}
    const w=Math.max(mw/2,290)+10;box=[-w,-290,2*w,y+310];
  }else if(L==='circle'){
    const pan=mix(v.c1,K,.8),disc=v.c1,D={C1:v.c2,C2:v.c3,C3:W},tilt=lux?.06:0;
    add(`<path d="${scallop(292,flat?1:40,flat?0:9)}" fill="${flat?pan:sheen(v.c2,.35,.15)}"/>`.replace(/d="M[^"]*"/,flat?'d="M-300 0A300 300 0 1 1 300 0A300 300 0 1 1 -300 0Z"':'$&'));
    add(`<circle r="284" fill="${pan}"/><circle r="274" fill="none" stroke="${mix(v.c2,'#ffffff',.2)}" stroke-width="3.5"/><circle r="200" fill="${v.c2}"/><circle r="190" fill="${disc}"/>`);
    if(!flat){add(rays(0,0,190,20,mix(disc,'#ffffff',.14)));add(`<circle r="205" fill="none" stroke="${W}" stroke-width="7" stroke-dasharray=".1 15.1" stroke-linecap="round"/>`)}
    const a=arc(nm,v.font,78,236,tg?3.3:4.5,true,W,4);
    add(a.svg);
    if(tg)add(arc(tg,'montserrat',38,237,1.9,false,readable(mix(v.c2,'#ffffff',.3),pan,4.5),3).svg);
    const an=tg?Math.PI-(Math.PI-Math.min(1.75,a.span+.24)):0;
    if(tg)for(const m of[-1,1])add(star(Math.sin(Math.min(1.98,a.span+.2))*237*m,-Math.cos(Math.min(1.98,a.span+.2))*237,17,v.c2));
    else{const sc=readable(v.c2,pan,3);add(star(0,238,20,sc)+star(-46,233,12,sc)+star(46,233,12,sc))};
    add(place(v.sym,0,0,flat?270:318,D,disc,flat?[]:[[W,8],[K,8]],330));
    box=[-306,-306,612,612];
  }else{
    const hex=L==='hexagon',ban=L==='banner',D={C1:v.c2,C2:v.c3,C3:W},pan=mix(v.c1,K,.8),rib=ban?v.c1:v.c2;
    const sh=k=>hex?`M0 ${-330*k}L${290*k} ${-165*k}V${165*k}L0 ${330*k}L${-290*k} ${165*k}V${-165*k}Z`:`M0 ${-330*k}C${85*k} ${-272*k} ${175*k} ${-262*k} ${272*k} ${-268*k}V${20*k}C${272*k} ${190*k} ${160*k} ${290*k} 0 ${355*k}C${-160*k} ${290*k} ${-272*k} ${190*k} ${-272*k} ${20*k}V${-268*k}C${-175*k} ${-262*k} ${-85*k} ${-272*k} 0 ${-330*k}Z`;
    const ry=95;
    if(ban){
      add(rays(0,ry-20,350,13,sheen(P.C2,.3,.1),Math.PI+.02,2*Math.PI+.12));
      add(`<path d="M-228 ${ry}A228 228 0 0 1 228 ${ry}Z" fill="${flat?v.c2:grad([[0,mix(v.c2,'#ffffff',.45)],[1,v.c2]])}" stroke="${bg}" stroke-width="12"/>`);
      add(place(v.sym,0,-78,350,{C1:v.c1,C2:v.c3,C3:W},v.c2,flat?[]:[[W,8],[K,8]]));
    }else{
      const c=id+'h';defs.push(`<clipPath id="${c}"><path d="${sh(.87)}"/></clipPath>`);
      add(`<path d="${sh(1)}" fill="${pan}"/><path d="${sh(.965)}" fill="${flat?v.c2:sheen(v.c2,.4,.15)}"/><path d="${sh(.9)}" fill="${pan}"/><path d="${sh(.87)}" fill="${flat?v.c1:grad([[0,mix(v.c1,'#ffffff',.18)],[1,mix(v.c1,K,.35)]])}"/>`);
      if(!flat)add(`<g clip-path="url(#${c})">${rays(0,-60,480,22,'#ffffff').replace('<path','<path fill-opacity=".11"')}<path fill="${pan}" fill-opacity=".55" d="M-300 170H300V400H-300Z"/></g>`);
      add(place(v.sym,0,-105,flat?280:330,D,v.c1,flat?[]:[[W,8],[K,8]],390));
    }
    const y2=ry+(ban?6:0),long=nm.length>17;add(ribbon(y2,340,long?96:112,24,rib,nm,inkOn(rib)));
    let yb=355;
    if(tg){const t=T(tg,'montserrat',{w:ban?460:hex?235:300,h:ban?32:27,sp:.05});add(plain(t,0,ban?218:192,ban?ink:flat?inkOn(v.c1):W))}
    if(ban){const y=tg?266:212;add(star(0,y,18,P.C1)+star(-46,y,11,P.C2)+star(46,y,11,P.C2));yb=y+18}
    else{const y=tg?248:222,sc=flat?readable(v.c2,v.c1,2):v.c2;add(star(0,y,22,sc)+(hex&&tg?'':star(-50,y-8,14,sc)+star(50,y-8,14,sc)));if(hex)yb=330}
    const t0=ban?-290:-330;box=[-395,t0,790,yb-t0];
  }
  const[X,Y,W0,H0]=box,pad=opt.pad??Math.max(W0,H0)*.1;let x=X-pad,y=Y-pad,w=W0+2*pad,h=H0+2*pad;
  if(opt.ratio){const need=w/h;if(need<opt.ratio){const n=h*opt.ratio;x-=(n-w)/2;w=n}else{const n=w/opt.ratio;y-=(n-h)/2;h=n}}
  const back=opt.clear?'':`<rect x="${N(x)}" y="${N(y)}" width="${N(w)}" height="${N(h)}" fill="${bg}"/>`;
  return{w,h,bg,svg:`<svg xmlns="${NS}" viewBox="${[x,y,w,h].map(N).join(' ')}" width="${Math.round(w)}" height="${Math.round(h)}">${defs.length?`<defs>${defs.join('')}</defs>`:''}${back}${body.join('')}</svg>`};
}
const CROWN='<path fill="G1" d="M-52 22L-62 -22L-32 0L0 -42L32 0L62 -22L52 22Z"/><path fill="G2" d="M-52 28H52V38H-52Z"/><circle fill="G1" cx="0" cy="-48" r="8"/><circle fill="G1" cx="-64" cy="-28" r="7"/><circle fill="G1" cx="64" cy="-28" r="7"/>';

/* ---------- Tayyor belgilar bilan ishlash (AI ulanmaganda) ---------- */
const WORDS=[['boxing-glove',/boks|box|бокс|qo.?lqop/],['wolf',/bo.ri\b|wolf|волк/],['lion',/sher|arslon|lion|лев\b/],['tiger-face',/yo.?lbars|tiger|тигр/],['eagle',/burgut|lochin|eagle|falcon|ор[её]л|сокол/],['dragon-face',/ajdar|ajdaho|dragon|дракон/],['bear',/ayiq|bear|медвед/],['horse-face',/\bot\b|horse|лошад|конь/],['fox',/tulki|fox|лис/],['crown',/toj|podsho|king|queen|crown|корон/],['fire',/olov|fire|flame|огонь|пламя/],['hot-beverage',/kofe|qahva|coffee|choy|tea|кофе|чай/],['pizza',/pitsa|pizza|пицц/],['hamburger',/burger|бургер/],['steaming-bowl',/lag.?mon|osh\b|ramen|noodle|лапш|плов/],['bread',/\bnon\b|bread|хлеб|пекарн/],['rocket',/raketa|rocket|ракет/],['skull',/bosh suyag|skull|череп/],['ninja',/nindz|ninja|ниндз/],['soccer-ball',/futbol|football|soccer|футбол/],['basketball',/basket|баскет/],['automobile',/mashina|avto|\bcar|auto|машин|авто/],['motorcycle',/moto|байк|мото/],['camera',/foto|photo|camera|фото/],['studio-microphone',/podkast|podcast|mikrofon|подкаст/],['open-book',/kitob|book|книг/],['rose',/atirgul|rose|роз/],['gem-stone',/olmos|diamond|алмаз|брилл/],['house',/\buy\b|house|home|дом\b/],['mountain',/tog.|mountain|гор[аы]/],['cat-face',/mushuk|\bcat\b|кот\b|кошк/],['dog-face',/\bit\b(?! )|dog|собак/],['airplane',/samolyot|sayohat|travel|самол|путеше/],['trophy',/kubok|chempion|champion|кубок|чемпион/],['butterfly',/kapalak|butterfly|бабоч/],['star',/yulduz|\bstar|звезд/],['owl',/boyo.?g.?li|boyqush|owl|сов[аы]/],['shark',/akula|shark|акул/],['snake',/ilon|snake|зме/]];
const PAL={
minimal:[['#ffffff','#e4312b','#15151f','#ffffff'],['#101820','#ffc72c','#ffffff','#101820'],['#f3f6ff','#2447f0','#0b1440','#ffffff'],['#0b3d2e','#c8f169','#ffffff','#0b3d2e'],['#ff5a36','#ffffff','#1c0f0a','#ff5a36'],['#efe9ff','#5b21d6','#20104a','#ffffff']],
'3d':[['#150f35','#6d3bff','#ffc02e','#ff4d7e'],['#eaf6ff','#0b62f5','#ffb81c','#ff3d3d'],['#0c2b2a','#0fb39a','#ffd84a','#ff6b4a'],['#fff3df','#e8322c','#ffb400','#2b3a8c'],['#1a1020','#ff3b6b','#ffd166','#3ddbd9'],['#0a1a33','#ff6a00','#ffe08a','#2ea8ff']],
modern:[['#0b0b16','#ff2e63','#25e8d8','#ffd23f'],['#ffffff','#4a25ff','#ff9e1b','#ff4778'],['#101b34','#ff8a00','#ffe9b8','#19c3e6'],['#f2f0ea','#0f7a5c','#ffb627','#e6392f'],['#1b0f33','#a33bff','#4deeea','#ff5fa2'],['#e9f7ff','#e3263a','#ffc93c','#123a7a']],
luxury:[['#0d0c0f','#d8ab4e','#f3dfae','#8e6b2a'],['#0c2a22','#dcb86a','#f4e6c4','#7aa08e'],['#33091a','#e4bd77','#f8e6c8','#b8566f'],['#f8f3e8','#96702a','#3a2a10','#c9a55c'],['#0c1733','#d6b679','#f0e4c8','#6d86b8'],['#1c1a20','#d9a79c','#f6dfd8','#8c6a70']]};
const DEMOFONT={minimal:['unbounded','montserrat','oswald','manrope','anton','rubik'],'3d':['blackops','dela','russo','rubik','lobster','anton'],modern:['russo','unbounded','anton','exo2','pacifico','dela'],luxury:['yeseva','forum','cormorant','playfair','yeseva','forum']};
const PLAN={minimal:['tile','stack','circle','tile','crest','stack'],'3d':['mascot','arch','banner','mascot','tile','arch'],modern:['mascot','neon','arch','tile','stack','banner'],luxury:['crest','stack','tile','crest','circle','stack'],emblem:['circle','shield','banner','hexagon','circle','shield']};
function iconVariant(name){const[f,l]=ICONS.icon[name];const s=cleanSymbol(f);return{icon:name,sym:s,mono:l?cleanSymbol(l):null,nat:ICONS.icon[name][2]||null}}
function demo(q,part,round){
  if(q.style!=='3d')return demoLine(q,part,round);
  const text=`${q.wish} ${q.name} ${q.fieldIndex===9?q.field:''}`.toLowerCase();
  const hit=WORDS.filter(([,r])=>r.test(text)).map(w=>w[0]).filter(n=>ICONS.icon[n]);
  const pool=[...new Set([...hit,...ICONS.field[q.fieldIndex]])],plan=q.type==='emblem'?PLAN.emblem:PLAN[q.style];
  return[0,1].map(j=>{const i=part*2+j,n=i+round*6,p=PAL[q.style][(i+round)%6],k=q.like;
    let name=hit.length&&i%2===0?hit[(i/2)%hit.length]:pool[(n+(hit.length?hit.length:0))%pool.length];
    if(k&&k.icon)name=k.icon;
    return{demo:true,seed:n,layout:k?plan[(plan.indexOf(k.layout)+1+j)%6]:plan[i],font:DEMOFONT[q.style][(i+round*5)%6],bg:p[0],c1:q.colors[0]||p[1],c2:q.colors[1]||p[2],c3:q.colors[2]||p[3],icon:name}});
}
