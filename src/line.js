/* ---------- Matematik chiziqli shakllar: har bir urug' (seed) boshqa shakl beradi ---------- */
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0};
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const P1=v=>+v.toFixed(1),TAU=Math.PI*2;
const poly=(pts,close)=>pts.map((p,i)=>(i?'L':'M')+P1(p[0])+' '+P1(p[1])).join('')+(close?'Z':'');
const ln=(d,w=1.5)=>`<path fill="none" stroke="M" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" d="${d}"/>`;
const el=(cx,cy,rx,ry,rot,w=1.5)=>`<ellipse fill="none" stroke="M" stroke-width="${w}" cx="${P1(cx)}" cy="${P1(cy)}" rx="${P1(rx)}" ry="${P1(Math.max(.3,ry))}" transform="rotate(${P1(rot)} ${P1(cx)} ${P1(cy)})"/>`;
const rot3=(a,b,c)=>([x,y,z])=>{let t=y*Math.cos(a)-z*Math.sin(a);z=y*Math.sin(a)+z*Math.cos(a);y=t;t=x*Math.cos(b)+z*Math.sin(b);z=-x*Math.sin(b)+z*Math.cos(b);x=t;return[x*Math.cos(c)-y*Math.sin(c),x*Math.sin(c)+y*Math.cos(c),z]};
// Sfera ustidagi aylana proyeksiyasi aniq ellips bo'ladi
const ring3=(n,h,R,w)=>{const r=Math.sqrt(Math.max(0,1-h*h))*R;return el(n[0]*h*R,n[1]*h*R,r,r*Math.abs(n[2]),Math.atan2(n[1],n[0])*180/Math.PI+90,w)};
function globe(r,R=97,w=1.5,M,PR){
  const q=rot3(.5+r()*.75,r()*.5-.25,(r()<.5?-1:1)*(.35+r()*.55)),m=M||5+Math.floor(r()*4),p=PR||2+Math.floor(r()*3);let s=`<circle fill="none" stroke="M" stroke-width="${w*1.7}" r="${R}"/>`;
  for(let i=0;i<m;i++){const a=Math.PI*i/m;s+=ring3(q([Math.cos(a),0,Math.sin(a)]),0,R,w)}
  const ax=q([0,1,0]);for(let i=1;i<=p;i++){const h=Math.sin(Math.PI/2*i/(p+.55));s+=ring3(ax,h,R,w)+ring3(ax,-h,R,w)}return s+ring3(ax,0,R,w);
}
const GEN={
globe:r=>globe(r),
saturn(r){const a=-18-r()*20;let s=globe(r,56,1.4,5,2);for(let i=0;i<5;i++)s+=el(0,0,74+i*6,17+i*2.6,a,i===2?3:1.5);return s},
torus(r){const q=rot3(.75+r()*.45,0,(r()-.5)*1.2),A=66,B=31,n=22+Math.floor(r()*8),k=7;let d='';
  for(let i=0;i<n;i++){const u=TAU*i/n,pt=[];for(let j=0;j<=26;j++){const v=TAU*j/26;pt.push(q([(A+B*Math.cos(v))*Math.cos(u),(A+B*Math.cos(v))*Math.sin(u),B*Math.sin(v)]))}d+=poly(pt)}
  for(let j=0;j<k;j++){const v=TAU*j/k,pt=[];for(let i=0;i<=54;i++){const u=TAU*i/54;pt.push(q([(A+B*Math.cos(v))*Math.cos(u),(A+B*Math.cos(v))*Math.sin(u),B*Math.sin(v)]))}d+=poly(pt)}return ln(d,1.15)},
rosette(r){const n=7+Math.floor(r()*8),b=22+r()*32;let s='';for(let i=0;i<n;i++)s+=el(0,0,96,b,180*i/n,1.6);return s+(r()<.5?`<circle fill="M" r="6"/>`:'')},
tunnel(r){const n=16+Math.floor(r()*7),k=[3,4,5,6][Math.floor(r()*4)],tw=(.05+r()*.07)*(r()<.5?-1:1);let d='';for(let i=0;i<n;i++){const R=98*Math.pow(.86,i);d+=poly([...Array(k)].map((_,j)=>{const a=TAU*j/k-Math.PI/2+tw*i*1.5;return[Math.cos(a)*R,Math.sin(a)*R]}),true)}return ln(d,1.7)},
heart(r){const H=t=>[16*Math.sin(t)**3*5.6,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*5.6-12];const c=[...Array(73)].map((_,i)=>H(TAU*i/72));let s=ln(poly(c),3),d='';
  for(const k of[.8,.55,.28,0])d+=poly(c.map(p=>[p[0]*k,p[1]*(1-(1-k)*.04)]));
  const half=c.slice(0,37);for(let y=-62;y<=70;y+=13+Math.floor(r()*2)){let xs=[];for(let i=0;i<36;i++){const[a,b]=[half[i],half[i+1]];if((a[1]-y)*(b[1]-y)<=0&&a[1]!==b[1])xs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))}const x=Math.max(...xs,0),n=Math.min(...xs);if(x>3){const sag=10;if(xs.length>1&&n>4)d+=`M${P1(-x)} ${y}Q${P1(-(x+n)/2)} ${y+sag} ${P1(-n)} ${y}M${P1(n)} ${y}Q${P1((x+n)/2)} ${y+sag} ${P1(x)} ${y}`;else d+=`M${P1(-x)} ${y}Q0 ${y+sag*1.6} ${P1(x)} ${y}`}}
  return s+ln(d,1.4)},
spark(r){const q=.1+r()*.05,st=(R,k)=>`M0 ${-R}Q${P1(R*k)} ${P1(-R*k)} ${R} 0Q${P1(R*k)} ${P1(R*k)} 0 ${R}Q${P1(-R*k)} ${P1(R*k)} ${-R} 0Q${P1(-R*k)} ${P1(-R*k)} 0 ${-R}Z`;const a=20+r()*30;let s=`<path fill="M" d="${st(99,q)}"/>`;const m=1+Math.floor(r()*3);for(let i=0;i<=m;i++)s+=el(0,0,80-i*5,26-i*4,-a,1.6)+(r()<.6?el(0,0,80-i*5,26-i*4,a,1.6):'');return s+`<g transform="translate(62 -62)"><path fill="M" d="${st(20,q)}"/></g>`},
sun(r){const n=8+Math.floor(r()*3),up=r()<.5;let d='';for(let i=0;i<n;i++){const a=-98+196*i/n,g=(up?n-i:i+1)/n*.62*196/n,b=a+196/n-g,x=y=>Math.sqrt(Math.max(0,98*98-y*y));d+=`M${P1(-x(a))} ${P1(a)}A98 98 0 0 1 ${P1(x(a))} ${P1(a)}`.replace(/A98 98 0 0 1 [\d.-]+ [\d.-]+/,m=>i===0?m:`L${P1(x(a))} ${P1(a)}`)+`A98 98 0 0 ${1} ${P1(x(b))} ${P1(b)}L${P1(-x(b))} ${P1(b)}A98 98 0 0 1 ${P1(-x(a))} ${P1(a)}Z`}return`<path fill="M" d="${d}"/>`},
halftone(r){const n=15,a=r()*TAU,lx=Math.cos(a)*.55,ly=Math.sin(a)*.55,lz=Math.sqrt(1-.3025);let d='';for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const x=(i+(j&1)*.5)/n,y=j*.87/n;const q=x*x+y*y;if(q>.94)continue;const l=x*lx+y*ly+Math.sqrt(1-q)*lz,R=3.3*Math.pow(Math.max(0,(l+.25)/1.25),.8);if(R>.5)d+=`M${P1(x*98-R)} ${P1(y*98)}a${P1(R)} ${P1(R)} 0 1 0 ${P1(2*R)} 0a${P1(R)} ${P1(R)} 0 1 0 ${P1(-2*R)} 0`}return`<path fill="M" d="${d}"/>`},
crystal(r){const g=(1+Math.sqrt(5))/2,V=[];for(const a of[-1,1])for(const b of[-g,g])V.push([0,a,b],[a,b,0],[b,0,a]);const q=rot3(r()*3,r()*3,r()*3),k=98/Math.hypot(1,g),W=V.map(q).map(v=>v.map(c=>c*k));let f='',b='';const D=(p,s)=>Math.hypot(p[0]-s[0],p[1]-s[1],p[2]-s[2]);
  for(let i=0;i<12;i++)for(let j=i+1;j<12;j++){const l=D(W[i],W[j]);if(l<2.1*k){const e=poly([W[i],W[j]]);(W[i][2]+W[j][2]>0?f+=e:b+=e)}}
  const m=W.map(v=>v.map(c=>c*.5));for(let i=0;i<12;i++){b+=poly([W[i],m[i]]);for(let j=i+1;j<12;j++)if(D(m[i],m[j])<1.05*k)b+=poly([m[i],m[j]])}return ln(b,1.1)+ln(f,3)},
waves(r){const n=19,f=1.5+r()*2,ph=r()*TAU,A=9+r()*7;let d='';for(let i=0;i<=n;i++){const y=-96+192*i/n,x=Math.sqrt(98*98-y*y),p=[];for(let j=0;j<=36;j++){const t=-1+2*j/36,X=t*x;p.push([X,y+A*Math.sin(f*X/40+ph+i*.16)*(1-t*t)*Math.min(1,(98-Math.abs(y))/26)])}d+=poly(p)}return ln(d,2.6)},
vortex(r){const n=190,dir=r()<.5?1:-1,g=2.39996+(r()-.5)*.004;let d='';for(let i=4;i<n;i++){const q=Math.sqrt(i/n),R=.8+3.9*q,x=Math.cos(i*g*dir)*q*93,y=Math.sin(i*g*dir)*q*93;d+=`M${P1(x-R)} ${P1(y)}a${P1(R)} ${P1(R)} 0 1 0 ${P1(2*R)} 0a${P1(R)} ${P1(R)} 0 1 0 ${P1(-2*R)} 0`}return`<path fill="M" d="${d}"/>`},
knot(r){const q=rot3(r()*.5,r()*.5,r()*TAU),[a,b]=[[2,3],[2,5],[3,4],[3,5]][Math.floor(r()*4)];let d='';for(let s=0;s<5;s++){const p=[];for(let i=0;i<=150;i++){const t=TAU*i/150,o=(s-2)*4.4,R=62+(26+o)*Math.cos(b*t);p.push(q([R*Math.cos(a*t),R*Math.sin(a*t),(26+o)*Math.sin(b*t)]))}d+=poly(p,true)}return ln(d,1.7)},
eye(r){let s='';for(let i=0;i<6;i++){const h=70-i*11;s+=ln(`M-98 0Q0 ${-h*1.5} 98 0Q0 ${h*1.5} -98 0Z`,i?1.5:3)}const n=20+Math.floor(r()*12);let d='';for(let i=0;i<n;i++){const a=TAU*i/n;d+=poly([[Math.cos(a)*13,Math.sin(a)*13],[Math.cos(a)*31,Math.sin(a)*31]])}return s+ln(d,2)+'<circle fill="none" stroke="M" stroke-width="3" r="33"/><circle fill="M" r="11"/>'},
hyper(r){const q=rot3(.45+r()*.3,.5+r()*.4,r()*.3),V=[...Array(8)].map((_,i)=>[i&1?1:-1,i&2?1:-1,i&4?1:-1]);let d='',e='';const L=[1,.72,.5,.33].map(k=>V.map(v=>q(v.map(c=>c*57*k))));L.forEach((W,l)=>{for(let i=0;i<8;i++)for(const b of[1,2,4])if(!(i&b)){const t=poly([W[i],W[i|b]]);l?d+=t:e+=t}});for(let i=0;i<8;i++)d+=poly([L[0][i],L[3][i]]);return ln(d,1.5)+ln(e,3.2)},
planetary(r){let s='<circle fill="M" r="17"/>';const n=3+Math.floor(r()*3),o=r()*180;for(let i=0;i<n;i++){const a=o+180*i/n,t=r()*TAU,R=a*Math.PI/180,x=Math.cos(t)*96,y=Math.sin(t)*30;s+=el(0,0,96,30,a,2)+el(0,0,90,25,a,1.1)+`<circle fill="M" r="6" cx="${P1(x*Math.cos(R)-y*Math.sin(R))}" cy="${P1(x*Math.sin(R)+y*Math.cos(R))}"/>`}return s}
};
const GENS=Object.keys(GEN);
function genSymbol(k,seed){return{html:GEN[k](rng(seed)),box:[-100,-100,200,200]}}

/* ---------- Streetwear kompozitsiyalari ---------- */
const LINE_SYMBOL=['orbit','under','orbit','ringtext','beside','orbit'],LINE_EMBLEM=['orbit','ringtext','seal','orbit','ringtext','seal'];
const LINE_LAYOUTS=new Set(['orbit','cross','under','ringtext','wave','echo','beside','card','seal','medal']);
const GOTHIC=new Set(['fraktur','pirata']);
function buildLine(v,opt={}){
  if(GOTHIC.has(v.font)&&!['cross','under','echo','card','beside'].includes(v.layout))v={...v,font:v.style==='luxury'?'yeseva':'archivo'};
  const bg=opt.bg&&opt.bg!=='own'?opt.bg:v.bg,id='l'+(++uid),defs=[],body=[],add=s=>body.push(s);let gi=0;
  const ink=readable(v.c1,bg,4),two=v.c2&&v.c2!==v.c1?readable(v.c2,bg,3):ink,K=mix(ink,bg,.55);
  const lin=(st,a)=>{const g=id+'g'+(gi++);defs.push(`<linearGradient id="${g}" gradientUnits="userSpaceOnUse" ${a}>${st.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`);return`url(#${g})`};
  const metal=c=>[[0,mix(c,'#ffffff',.6)],[.3,c],[.48,mix(c,'#ffffff',.55)],[.62,mix(c,bg,.28)],[1,mix(c,'#ffffff',.3)]];
  const stops=v.fx==='metal'?metal(ink):v.fx==='duo'?[[0,ink],[1,two]]:null;
  const symInk=stops?lin(stops,v.sym.box[2]===200&&v.sym.box[0]===-100?'x1="-90" y1="-90" x2="90" y2="90"':`x1="${v.sym.box[0]}" y1="${v.sym.box[1]}" x2="${v.sym.box[0]+v.sym.box[2]}" y2="${v.sym.box[1]+v.sym.box[3]}"`):ink;
  const txt=v.fx==='metal'?lin(metal(ink),'x1="-350" y1="-90" x2="350" y2="90"'):ink;
  const goth=GOTHIC.has(v.font),up=s=>goth?(s===s.toUpperCase()&&s.length>3?s.toLowerCase().replace(/(^|[\s_.-])\p{L}/gu,c=>c.toUpperCase()):s):s.toUpperCase(),nm=up(v.name),tg=(v.tagline||'').toUpperCase(),small=goth?'archivo':v.font;
  const paint=h=>h.replace(/(fill|stroke)="(BG|K|W|M|F[123]-\d+|C[123][LD]?)"/gi,(m,a,k)=>`${a}="${k==='BG'||k==='W'?bg:/^(C[23]|F[23])/.test(k)&&v.fx!=='metal'?two:symInk}"`);
  const sym=(x,y,size,round)=>{const[bx,by,bw,bh]=v.sym.box,ex=v.effect==='echo'?bh/32*22.6:0,k=v.gen?size/Math.max(bw,bh):round?size*1.16/Math.hypot(bw+ex*.8,bh+ex*.8):size/Math.max(bw+ex,bh+ex),wrap=h=>`<g transform="translate(${N(x-(bx+bw/2)*k)} ${N(y-(by+bh/2)*k)}) scale(${k.toFixed(4)})">${h}</g>`;
    if(v.gen)return wrap(paint(v.sym.html));
    // Belgi effektlari: gorizontal kesmalar yoki aks-sado konturi
    const u=bh/32;if(v.effect==='echo'){const m=id+'e'+(gi++),e=u*13;let s='';for(let i=4;i>0;i--){const w=u*(i*2.6);s+=ring(v.sym.html,'#ffffff',(w+u*.85))+ring(v.sym.html,'#000000',w-u*.25)}
      const q=[N(bx-e),N(by-e),N(bw+2*e),N(bh+2*e)],R=`x="${q[0]}" y="${q[1]}" width="${q[2]}" height="${q[3]}"`;defs.push(`<mask id="${m}" maskUnits="userSpaceOnUse" ${R}>${s}${ring(v.sym.html,'#000000',u*1.2)}${v.sym.html.replace(/"BG"/g,'"#000000"').replace(/"(K|W|M|F[123]-\d+|C[123][LD]?)"/g,'"#ffffff"')}</mask>`);
      return wrap(`<rect ${R} fill="${symInk}" mask="url(#${m})"/>`)}
    if(v.effect==='scan'){const c=id+'c';let r='';const n=17;for(let i=0;i<n;i++)r+=`<rect x="${N(bx-1)}" y="${N(by+bh*i/n)}" width="${N(bw+2)}" height="${N(bh/n*(.86-.42*i/n))}"/>`;defs.push(`<clipPath id="${c}">${r}</clipPath>`);return wrap(`<g clip-path="url(#${c})">${paint(v.sym.html)}</g>`)}
    return wrap(paint(v.sym.html))};
  const ring=(h,c,w)=>`<g fill="${c}" stroke="${c}" stroke-width="${N(w)}" stroke-linejoin="round">${h.replace(/ (fill|stroke|stroke-width|stroke-linejoin|stroke-linecap|opacity)="(?!none)[^"]*"/g,'')}</g>`;
  const put=(t,x,y,f=txt)=>`<path fill="${f}" transform="translate(${N(x)} ${N(y)})" d="${t.d}"/>`;
  const outline=(t,x,y,w=3)=>`<path fill="none" stroke="${txt}" stroke-width="${w}" stroke-linejoin="round" transform="translate(${N(x)} ${N(y)})" d="${t.d}"/>`;
  const arc=(text,key,size,r,max,top,sp)=>{
    const{f,s}=pick(text,key),gs=f.stringToGlyphs(s),k=size/f.unitsPerEm,adv=gs.map((g,i)=>(g.advanceWidth+(gs[i+1]?f.getKerningValue(g,gs[i+1]):0))*k+sp),total=adv.reduce((a,b)=>a+b,0)-sp,z=Math.min(1,max*r/total);
    const cap=(f.tables.os2&&f.tables.os2.sCapHeight||f.unitsPerEm*.7)*k*z,R=top?r:r+cap;let a=-total*z/2/R,o='';
    gs.forEach((g,i)=>{const w=g.advanceWidth*k*z,m=a+w/2/R,d=g.getPath(-w/2,0,size*z).toPathData(1);if(d)o+=`<path fill="${v.fx==='metal'?ink:txt}" d="${d}" transform="translate(${N(Math.sin(m)*R)} ${N(top?-Math.cos(m)*R:Math.cos(m)*R)}) rotate(${N((top?m:-m)*180/Math.PI)})"/>`;a+=adv[i]*z/R});return{svg:o,half:total*z/2/R,cap}};
  const loop=(text,key,size,r)=>{ // matn aylana bo'ylab butun son marta takrorlanadi, orasida yulduzcha
    const{f,s}=pick(text,key),gs=f.stringToGlyphs(s),q0=size/f.unitsPerEm,gap=size*1.5,w=gs.reduce((a,g)=>a+g.advanceWidth*q0,0)+gap,n=Math.max(1,Math.round(TAU*r/w)),k=Math.min(1.15,TAU*r/(w*n)),q=q0*k,sp=(TAU*r/n-w*k)/(gs.length+1);
    const cap=(f.tables.os2&&f.tables.os2.sCapHeight||f.unitsPerEm*.7)*q;let o='',a=-(w*k-gap*k)/2/r;
    for(let i=0;i<n;i++){for(const g of gs){const gw=g.advanceWidth*q,m=a+gw/2/r,d=g.getPath(-gw/2,0,q*f.unitsPerEm).toPathData(1);if(d)o+=`<path fill="${v.fx==='metal'?ink:txt}" d="${d}" transform="translate(${N(Math.sin(m)*r)} ${N(-Math.cos(m)*r)}) rotate(${N(m*180/Math.PI)})"/>`;a+=(gw+sp)/r}
      const m=a+(gap*k-0)/2/r,z=r+cap/2;o+=star(Math.sin(m)*z,-Math.cos(m)*z,size*.27,ink,4,.3);a+=(gap*k+sp)/r}return o};
  const rows=(w,h,gap,min)=>{const l=split(v.name,min).map(up);const ts=l.map(x=>T(x,v.font,{w,h}));return{ts,H:ts.length*h+(ts.length-1)*gap,W:Math.max(...ts.map(t=>t.w))}};
  const sub=(y,w=360,h=24)=>{if(!tg)return 0;const t=T(tg,small,{w,h,sp:goth?.08:.02});add(put(t,0,y,ink));return t.w};
  let box;const L=v.layout;
  if(L==='orbit'){
    add(sym(0,0,400,1));const a=arc(nm,v.font,goth?128:98,226,nm.length>14?4.1:2.75,true,goth?2:3);add(a.svg);sub(262);
    const x=Math.max(210,a.half>1.57?226+a.cap:Math.sin(a.half)*(226+a.cap)+20,tg?185:0);box=[-x,-226-a.cap-6,2*x,(tg?280:Math.max(204,-Math.cos(a.half)*(226+a.cap)+10))+232+a.cap];
  }else if(L==='seal'){
    add(sym(0,0,400,1));const a=arc(nm,v.font,goth?118:88,226,tg?3.1:5.6,true,3);add(a.svg);let R=232+a.cap;if(tg)add(arc(tg,small,46,226,Math.min(2.5,TAU-2*a.half-.5),false,4).svg);
    if(tg)for(const m of[-1,1]){const q=(Math.PI+Math.max(a.half,1.2)-.55)/2+.15,z=226+a.cap/2;add(star(Math.sin(q)*z*m,-Math.cos(q)*z,13,ink,4,.28))}
    box=[-R,-R,2*R,2*R];
  }else if(L==='ringtext'){
    add(sym(0,0,340,1));add(loop(nm,v.font,goth?78:58,204));if(v.seed%2)add(`<circle r="190" fill="none" stroke="${ink}" stroke-width="3"/><circle r="262" fill="none" stroke="${ink}" stroke-width="3"/>`);
    sub(306,400);box=[-266,-266,532,tg?588:532];
  }else if(L==='medal'){
    const n=48,pts=[];for(let i=0;i<n*2;i++){const a=TAU*i/n/2,R=i%2?292:304;pts.push([Math.cos(a)*R,Math.sin(a)*R])}add(`<path fill="${txt}" d="${poly(pts,true)}"/><circle r="198" fill="${bg}"/>`);
    add(sym(0,0,350,1));const a=arc(nm,v.font,goth?96:72,222,tg?3.2:5.4,true,3);add(a.svg.replace(/fill="[^"]*"/g,`fill="${bg}"`));if(tg)add(arc(tg,small,40,226,Math.min(2.3,TAU-2*a.half-.5),false,3).svg.replace(/fill="[^"]*"/g,`fill="${bg}"`));
    box=[-306,-306,612,612];
  }else if(L==='under'){
    add(sym(0,-150,360));const r=rows(700,r0(nm)?100:88,16,15);let y=92+(r.ts.length>1?44:50);for(const t of r.ts){add(put(t,0,y));y+=104}y-=52;y+=tg?28:0;const w=sub(y,Math.max(280,r.W*.6),24);if(tg)y+=18;
    const x=Math.max(r.W/2,182,w/2)+4;box=[-x,-332,2*x,y+332];
  }else if(L==='cross'){
    const l=split(v.name,15).map(up),h=l.length>1?100:goth?170:132,ts=l.map(x=>T(x,v.font,{w:760,h})),m=id+'m',H=l.length*h+(l.length-1)*18;let y=-H/2+h/2,k='';
    const pos=ts.map(t=>{const p=y;y+=h+18;k+=`<path transform="translate(0 ${N(p)})" d="${t.d}"/>`;return p});if(ts.length>1){const w=Math.min(ts[0].w,ts[1].w);k+=`<rect x="${N(-w/2)}" y="-30" width="${N(w)}" height="60"/>`}
    defs.push(`<mask id="${m}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="800" height="800"><rect x="-400" y="-400" width="800" height="800" fill="#fff"/><g fill="#000" stroke="#000" stroke-width="30" stroke-linejoin="round">${k}</g></mask>`);
    add(`<g mask="url(#${m})">${sym(0,0,520)}</g>`);ts.forEach((t,i)=>add(put(t,0,pos[i])));const w=sub(304,420,26),x=Math.max(264,...ts.map(t=>t.w/2+4),w/2);box=[-x,-264,2*x,tg?584:528];
  }else if(L==='wave'){
    const kind=v.seed%3,t=T(nm,v.font,{w:740,h:nm.length>9?190:210,tall:nm.length>9?2.4:1.7,warp:kind===0?'wave':kind===1?'fish':'pinch',amt:kind===0?44:.75});
    add(sym(0,-150,290));const y=30-t.top;add(put(t,0,y));const b=y+t.bot;const w=sub(b+42,Math.max(300,t.w*.55),24);const x=Math.max(t.w/2,150,w/2)+4;box=[-x,-298,2*x,b+(tg?58:6)+298];
  }else if(L==='echo'){
    const t=T(nm,v.font,{w:720,h:nm.length<7?170:120}),g=t.h+18;let y=0;for(const o of[-2,-1,0,1,2])add(o?outline(t,0,o*g,Math.abs(o)===2?2.4:3.6):put(t,0,0));
    const s=Math.min(300,g*5*.8),b=2*g+t.h/2;add(sym(0,-b-s/2-26,s));sub(b+40,Math.max(280,t.w*.5),24);const x=Math.max(t.w/2,s/2)+5,T0=-b-s-26;box=[-x,T0,2*x,b+(tg?56:4)-T0];
  }else if(L==='beside'){
    const S=290;add(sym(0,0,S));const l=split(v.name,9).map(up),h=l.length>1?92:104,ts=l.map(x=>T(x,v.font,{w:580,h})),H=l.length*h+(l.length-1)*18+(tg?52:0),x0=S/2+44;let y=-H/2+h/2,W=Math.max(...ts.map(t=>t.w));
    for(const t of ts){add(put(t,x0+t.w/2,y));y+=h+18}if(tg){const t=T(tg,small,{w:Math.max(W,260),h:23,sp:.02});add(put(t,x0+t.w/2,H/2-12,ink));W=Math.max(W,t.w)}box=[-S/2,-S/2,S/2+x0+W,S];
  }else{
    const W=560,t=T(nm,v.font,{w:W-56,h:96}),top=-360,H=tg||1?760:700;add(`<rect x="${-W/2}" y="${top}" width="${W}" height="${H}" fill="none" stroke="${ink}" stroke-width="5"/>`);
    add(put(t,0,top+36+t.h/2));const ly=top+72+t.h;add(`<path stroke="${ink}" stroke-width="5" d="M${-W/2} ${ly}H${W/2}M${-W/2} ${top+H-96}H${W/2}"/>`);const mid=(ly+top+H-96)/2,s=Math.min(440,top+H-96-ly-44);add(sym(0,mid,s));
    const r=rng(hash(v.name)),by=top+H-74;let x=-W/2+28,b='';while(x<-20){const w=2+Math.floor(r()*4)*2;b+=`<rect x="${x}" y="${by}" width="${w}" height="52" fill="${ink}"/>`;x+=w+3+Math.floor(r()*3)*2}add(b);
    const g=T(tg||nm,small,{w:220,h:26});add(put(g,W/2-28-g.w/2,by+26,ink));for(const[sx,sy]of[[-1,1],[1,1],[-1,-1],[1,-1]])add(`<path stroke="${ink}" stroke-width="3" d="M${sx*(W/2-34)} ${sy>0?ly+20:top+H-116}v24m-12 -12h24"/>`);
    box=[-W/2-3,top-3,W+6,H+6];
  }
  const[X,Y,W0,H0]=box,pad=opt.pad??Math.max(W0,H0)*.13;let x=X-pad,y=Y-pad,w=W0+2*pad,h=H0+2*pad;
  if(opt.ratio){const need=w/h;if(need<opt.ratio){const n=h*opt.ratio;x-=(n-w)/2;w=n}else{const n=w/opt.ratio;y-=(n-h)/2;h=n}}
  const back=opt.clear?'':`<rect x="${N(x)}" y="${N(y)}" width="${N(w)}" height="${N(h)}" fill="${bg}"/>`;
  return{w,h,bg,svg:`<svg xmlns="${NS}" viewBox="${[x,y,w,h].map(N).join(' ')}" width="${Math.round(w)}" height="${Math.round(h)}">${defs.length?`<defs>${defs.join('')}</defs>`:''}${back}${body.join('')}</svg>`};
}
const r0=n=>n.length<12;

// Kamtar ranglar: asosan qora va oq
const LPAL={
street:[['#000000','#ffffff'],['#000000','#ffffff'],['#000000','#ffffff'],['#f4f3f0','#0a0a0a'],['#000000','#ffffff'],['#000000','#d5d8dd']],
minimal:[['#ffffff','#0b0b0b'],['#ffffff','#0b0b0b'],['#f3f2ee','#14213d'],['#ffffff','#0b0b0b'],['#101010','#f5f5f5'],['#eef0ec','#1d3b2a']],
modern:[['#07090d','#dfe9f5'],['#0b1020','#ffffff'],['#0a0a0a','#bcd4ff'],['#f3f5f8','#0b1f44'],['#0c1211','#d8efe6'],['#0a0a0a','#ffffff']],
luxury:[['#0a0a0b','#d8ae55','','metal'],['#0a0a0b','#dcb96c','','metal'],['#0c1f1a','#dcb96c','','metal'],['#f7f2e6','#7d5a22','','metal'],['#0a0a0b','#d9dce2','','metal'],['#0b132b','#d8b878','','metal']]};
const LFONT={street:['archivo','unblack','archivo','krona','syne','archivo'],minimal:['michroma','syncopate','krona','manrope','archivo','montserrat'],modern:['michroma','archivo','krona','zen','syncopate','unblack'],luxury:['forum','yeseva','cormorant','playfair','forum','yeseva']};
const GWORDS=[['globe',/globus|globe|dunyo|yer\b|world|глобус|мир\b|земл/],['heart',/yurak|heart|sevgi|love|сердц|любов/],['spark',/yulduz|\bstar|звезд/],['eye',/ko.?z\b|\beye|глаз/],['planetary',/atom|атом/],['saturn',/sayyora|planet|kosmos|koinot|space|планет|космос/],['sun',/quyosh|\bsun|солнц/],['waves',/to.?lqin|dengiz|wave|\bsea|волн|море/],['crystal',/kristall|crystal|кристалл/],['hyper',/\bkub|cube|куб\b/],['rosette',/\bgul|flower|цвет/]];
// Yuzli hayvonlar multfilmga o'xshab qoladi, shuning uchun faqat buyum belgilari
const OBJECTS=new Set(['boxing-glove','crown','fire','hot-beverage','rocket','soccer-ball','basketball','camera','studio-microphone','open-book','rose','gem-stone','house','mountain','airplane','trophy','butterfly','motorcycle']);
function shuffled(a,r){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function demoLine(q,part,round){
  const base=hash(q.name+'|'+q.fieldIndex),S=q.style,emb=q.type==='emblem',lay=emb?LINE_EMBLEM:LINE_SYMBOL,k=q.like;
  const text=`${q.wish} ${q.name} ${q.fieldIndex===9?q.field:''}`.toLowerCase();
  const want=[...GWORDS.filter(([,r])=>r.test(text)).map(([g])=>({gen:g})),...WORDS.filter(([n,r])=>OBJECTS.has(n)&&ICONS.icon[n]&&ICONS.icon[n][1]&&r.test(text)).map(([n])=>({icon:n}))];
  const gens=shuffled(GENS.filter(g=>!['globe','halftone','vortex',...want.map(w=>w.gen)].includes(g)),rng(base)),lays=round%2?[...lay.slice(1),lay[0]]:lay,fonts=LFONT[S]||LFONT.street,pal=LPAL[S]||LPAL.street;
  return[0,1].map(j=>{const i=part*2+j,n=round*6+i,p=k&&!j&&k.pal?k.pal:pal[(i+round)%pal.length],seed=(base+n*7919+(k?(k.gseed||0)+round*31+1:0))>>>0;
    let L=k?lay[(Math.max(0,lay.indexOf(k.layout))+1+j*2+round)%lay.length]:lays[i%lays.length];if(L==='seal'&&!q.tagline)L='orbit';
    const v={demo:true,seed:k?round+j:n,gseed:seed,layout:L,font:fonts[(i+round)%fonts.length],bg:p[0],c1:q.colors[0]||p[1],c2:q.colors[1]||p[2]||p[1],c3:q.colors[2]||p[1],fx:q.colors[1]?'duo':q.colors[0]?'':p[3]||''};
    if(k){if(k.gen)v.gen=k.gen;else v.icon=k.icon}
    else if(want.length&&i%2===0)Object.assign(v,want[(i/2)%want.length]);
    else v.gen=i===0?'globe':gens[(round*5+i-1)%gens.length];
    return v});
}
