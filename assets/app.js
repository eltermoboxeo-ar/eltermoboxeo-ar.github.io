const U=h=>!h?'/':h=='mundialistas'?'/argentinos-que-pelearon-por-el-titulo-mundial/':h.startsWith('b-')?'/boxeador/'+h.slice(2)+'/':h.startsWith('c-')?'/categoria/'+h.slice(2)+'/':'/'+h.replace(/-/g,'/')+'/';
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
// Cada nivel de título es una pestaña y un filtro de la línea de tiempo. "chal": tiene retadores (peleas por el título).
const TIERS=[{id:'mundial',label:'Mundiales',sfx:'',chal:1},{id:'int',label:'Interinos (INT)',sfx:'-int',chal:1},{id:'fab',label:'Argentino (FAB)',sfx:'-fab'},{id:'sud',label:'Sudamericano',sfx:'-sud'}];
const WC={'Minimumweight':['Mínimo',105],'Light Flyweight':['Minimosca',108],'Flyweight':['Mosca',112],'Super Flyweight':['Supermosca',115],'Bantamweight':['Gallo',118],'Super Bantamweight':['Supergallo',122],'Featherweight':['Pluma',126],'Super Featherweight':['Superpluma',130],'Lightweight':['Ligero',135],'Super Lightweight':['Superligero',140],'Welterweight':['Welter',147],'Super Welterweight':['Superwelter',154],'Middleweight':['Mediano',160],'Super Middleweight':['Supermediano',168],'Light Heavyweight':['Semipesado',175],'Cruiserweight':['Crucero',200],'Heavyweight':['Pesado','200+']};
const ORD=Object.keys(WC),wn=k=>WC[k]?WC[k][0]:k,wl=k=>wn(k)+' ('+WC[k][1]+' lb)';
const cs=k=>'c-'+wn(k).toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');
const RL={G:'Ganó',P:'Perdió',E:'Empató',SD:'Sin decisión'};
const END={vacated:'Dejó vacante el título',stripped:'Le quitaron el título',recess:'En receso',died:'Falleció',elevated:'Ascendido a campeón',discontinued:'Título discontinuado',retired:'Se retiró',lost:'Perdió el título',unknown:'Sin dato'};
const LORD=['WBA','WBA Regular','WBA Super','WBC','IBF','WBO'];
const lk=l=>l=='Cara a cara'?40:l=='FAB'?30:l.startsWith('SUD')?(l.endsWith('INT')?32:31):(l.endsWith('INT')?10:0)+(LORD.indexOf(l.replace(' INT',''))+1||9);
const fd=s=>{const[a,m,d]=s.split('-');return +d+' '+MES[m-1]+' '+a};
const fr=(s,r)=>r&&r.approx?s.slice(0,4):fd(s);
const e=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const na=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const P=D.filter(b=>!b.foreign);
const R=D.flatMap(b=>b.reigns.filter(r=>!r.absorbed).map(r=>({...r,b}))).sort((x,y)=>x.begins<y.begins?-1:1);
const by=n=>P.find(x=>x.name==n);
const lnk=b=>b.foreign?e(b.name):`<a href="${U('b-'+b.slug)}">${e(b.name)}</a>`;
const who=b=>lnk(b)+(b.foreign?`<br><small class="muted">${e(b.country)}</small>`:'');
const res=x=>`<span class="tag ${x}">${RL[x]}</span>`;
const fx=(b,t)=>b.fights.filter(f=>f.tier==t.id),hasR=(b,t)=>b.reigns.some(r=>r.tier==t.id&&!r.absorbed);
const rec=fs=>{const n=k=>fs.filter(f=>f.res==k).length;return `${n('G')}-${n('P')}-${n('E')}`+(n('SD')?` (${n('SD')} s/d)`:'')};
const yr=r=>r.begins.slice(0,4)+(r.ends&&r.ends.slice(0,4)!=r.begins.slice(0,4)?'–'+r.ends.slice(0,4):(r.open_end?(r.current?'–actualidad':'–'):''));
const tierOf=id=>TIERS.find(t=>t.id==id)||TIERS[0];
const fkey=(b,f)=>f.date+[na(b.name),na(f.rival)].sort().join('|');
const nF=new Set(P.flatMap(b=>b.fights.map(f=>fkey(b,f)))).size;
const endTxt=r=>r.ends?fr(r.ends,r)+(END[r.end_reason]?`<br><small class="muted">${END[r.end_reason]}</small>`:''):(r.current?'En curso':(r.derived||r.open_end)?'<span class="muted">Sin dato</span>':'En curso');
// ---- filtro de títulos de la línea de tiempo
const ALL=TIERS.map(t=>t.id);let TF=[...ALL,'h2h'],TLB=null;
const PRE=[['Todos',ALL],['Solo mundiales',['mundial','int']],['FAB y Sudamericano juntos',['fab','sud']],['Solo FAB',['fab']],['Solo Sudamericano',['sud']]];
const tfBar=h=>`<div class="tf" role="group" aria-label="Títulos a mostrar">${TIERS.map(t=>`<button type="button" data-tf="${t.id}" aria-pressed="${TF.includes(t.id)}">${t.id=='mundial'?'Mundiales':t.label}</button>`).join('')}${h?`<button type="button" data-tf="h2h" aria-pressed="${TF.includes('h2h')}">Cara a cara</button>`:''}<span class="muted">Atajos:</span>${PRE.map((p,i)=>`<button type="button" data-pre="${i}">${p[0]}</button>`).join('')}</div>`;
const tlMount=(fn,h)=>{TLB=fn;return tfBar(h)+`<div id="tlh">${fn()}</div>`};
// ---- línea de tiempo (carriles por título, barras = reinados, puntos = peleas)
const TS={};
function tlSvg(id){
 const s=TS[id],ppy=s.ppy,T0=Date.UTC(s.from,0,1),x=d=>(Date.parse(d)-T0)/31557600000*ppy,W=Math.ceil((s.to-s.from+1)*ppy)+20,H=24+s.rows.reduce((a,r)=>a+(r.h?24:36),0);
 const step=[1,2,5,10,20].find(k=>k*ppy>=56)||20;let g='';
 for(let y=Math.ceil(s.from/step)*step;y<=s.to+1;y+=step){const X=x(y+'-01-01');g+=`<line class="gl" x1="${X}" x2="${X}" y1="20" y2="${H}"/><text class="ax" x="${X+3}" y="14">${y}</text>`}
 s.rows.forEach(r=>{const y=r.y;
  if(r.h){g+=`<rect class="gb" x="0" y="${y}" width="${W}" height="24"/><text class="gt" x="8" y="${y+16}">${e(r.h)}</text>`;return}
  const l=r.l;g+=`<line class="ln" x1="0" x2="${W}" y1="${y+36}" y2="${y+36}"/>`;
  l.bars.forEach(b=>{const x1=x(b.s),w=Math.max(x(b.e)-x1,7),i2=`<rect class="bar ${b.cls}" x="${x1}" y="${y+8}" width="${w}" height="20" rx="3" data-t="${e(b.txt)}"/>${w>70?`<text x="${x1+5}" y="${y+22}">${e(b.name.slice(0,Math.floor((w-8)/6)))}</text>`:''}`;g+=b.href?`<a href="${b.href}">${i2}</a>`:`<g>${i2}</g>`});
  l.dots.forEach(p=>{const X=x(p.d),Y=y+18;g+=`<a href="${p.href}">${p.c=='H'?`<polygon class="dH" points="${X},${Y-7} ${X+7},${Y} ${X},${Y+7} ${X-7},${Y}" data-t="${e(p.t)}"/>`:`<circle class="d${p.c}" cx="${X}" cy="${Y}" r="5.5" data-t="${e(p.t)}"/>`}</a>`})});
 return `<svg class="tsv" width="${W}" height="${H}" role="img" aria-label="Línea de tiempo">${g}</svg>`}
const HG='Contra argentinos mundialistas';
function timeline(id,lanes,pxw){
 const ds=lanes.flatMap(l=>[...l.bars.flatMap(b=>[b.s,b.e]),...l.dots.map(p=>p.d)]);
 if(!ds.length)return '<p class="muted">No hay datos para esa selección de títulos.</p>';
 let from=+ds.reduce((a,c)=>a<c?a:c).slice(0,4)-1,to=+ds.reduce((a,c)=>a>c?a:c).slice(0,4)+1;if(to-from<3)to=from+3;
 const gm={};lanes.forEach(l=>{if(l.g){const m=[...l.bars.map(b=>b.s),...l.dots.map(p=>p.d)].reduce((a,c)=>a<c?a:c);if(!gm[l.g]||m<gm[l.g])gm[l.g]=m}});
 lanes.sort((a,c)=>(a.g==c.g?0:a.g==HG?1:c.g==HG?-1:gm[a.g]<gm[c.g]?-1:1)||lk(a.label)-lk(c.label));
 const rows=[];let pg=null,y=24;lanes.forEach(l=>{if(l.g&&l.g!=pg){rows.push({h:l.g,y});y+=24;pg=l.g}rows.push({l,y});y+=36});
 TS[id]={from,to,rows,ppy:Math.min(160,Math.max(10,Math.floor(pxw/(to-from+1))))};
 return `<div class="tl" id="${id}"><div class="tlbar"><button type="button" data-z="0.7" aria-label="Alejar">−</button><button type="button" data-z="1.4" aria-label="Acercar">+</button><span class="muted">Deslizá para moverte. Tocá un punto o una barra para ver el perfil.</span></div>
 <div class="tlw"><div class="tll">${rows.map(r=>r.h?`<div class="gh" title="Categoría ${e(r.h)}">${e(r.h)}</div>`:`<div>${e(r.l.label)}</div>`).join('')}</div><div class="tls">${tlSvg(id)}</div></div>
 <div class="leg"><span><i class="dG"></i>Ganó</span><span><i class="dP"></i>Perdió</span><span><i class="dE"></i>Empató</span><span><i class="dSD"></i>Sin decisión</span><span><i class="dA"></i>Título mundial entre argentinos</span>${lanes.some(l=>l.dots.some(p=>p.c=='H'))?'<span><i class="dH"></i>Cara a cara con otro argentino mundialista (rombo)</span>':''}<span><i class="sq m"></i>Reinado mundial</span><span><i class="sq f"></i>FAB</span><span><i class="sq s"></i>Sudamericano</span><span>Punteada: interino</span></div></div>`}
const rtxt=(b,f)=>`${fd(f.date)}: ${b.name} vs ${f.rival}, ${RL[f.res].toLowerCase()}`;
function lanesFor(reigns,fights,extra,grp){
 const m={},L=(n,wc)=>{const k=(grp?(wc||'~'):'')+'|'+n;return m[k]||(m[k]={label:n,g:grp?(wc?wn(wc):HG):null,bars:[],dots:[]})};
 reigns.forEach(r=>L(r.lane,r.wc).bars.push({s:r.begins,e:r.ends||r.last||r.begins,name:r.b.name,cls:(r.tier=='mundial'?'':r.tier)+(r.variant=='INT'?' int':''),href:r.b.foreign?'':U('b-'+r.b.slug),
  txt:`${r.b.name}${r.b.foreign?' ('+r.b.country+')':''}, ${r.lane}, ${wn(r.wc)}: ${r.approx?yr(r):fd(r.begins)+(r.ends?' a '+fd(r.ends):'')}`}));
 fights.forEach(o=>o.f.lanes.forEach(l=>L(l,o.f.wc).dots.push({d:o.f.date,c:o.c,t:o.t,href:U('b-'+o.b.slug)})));
 (extra||[]).forEach(p=>L('Cara a cara',null).dots.push(p));
 Object.values(m).forEach(l=>{l.bars.sort((a,c)=>a.s<c.s?-1:1);l.bars.forEach((b,i)=>{const n=l.bars[i+1];if(n&&b.e>n.s)b.e=n.s})});
 return Object.values(m)}
const boxerTL=b=>tlMount(()=>timeline('tl-b',lanesFor(b.reigns.filter(r=>TF.includes(r.tier)&&!r.absorbed).map(r=>({...r,b})),b.fights.filter(f=>TF.includes(f.tier)).map(f=>({b,f,c:f.res,t:rtxt(b,f)+' ('+wn(f.wc)+(f.interim?', interino':'')+')'})),TF.includes('h2h')?b.h2h.map(x=>({d:x.d,c:'H',href:U('b-'+x.rs),t:`${fd(x.d)}: ${b.name} vs ${x.rn}, ${RL[x.res].toLowerCase()}${x.via?' ('+x.via+')':''}`})):[],true),860),b.h2h.length>0);
function catTable(k){const rs=R.filter(r=>r.wc==k&&TF.includes(r.tier));
 return rs.length?`<h2>Reinados</h2><div class="scroll"><table><thead><tr><th>Campeón</th><th>Título</th><th>Desde</th><th>Hasta</th><th>Defensas</th></tr></thead><tbody>${rs.map(r=>reignRow(r,1)).join('')}</tbody></table></div>`:''}
const dd=r=>(Date.parse(r.ends)-Date.parse(r.begins))/864e5;
const lenTxt=r=>{const y=dd(r)/365.25;if(r.approx){const n=Math.max(1,Math.round(y));return '~'+n+(n==1?' año':' años')}return y>=1?y.toFixed(1).replace('.',',')+' años':Math.max(1,Math.round(y*12))+' meses'};
const dnTxt=n=>n+(n==1?' defensa':' defensas');
function recRows(a,f){return a.map((r,i)=>`<tr><td>${i+1}</td><td>${who(r.b)}</td><td>${r.lane}</td><td>${yr(r)}</td><td>${f(r)}</td></tr>`).join('')}
function catRecords(k){const rs=R.filter(r=>r.wc==k&&TF.includes(r.tier));
 const L=rs.filter(r=>r.ends).sort((a,c)=>dd(c)-dd(a)).slice(0,10),M=rs.filter(r=>r.dn>0).sort((a,c)=>c.dn-a.dn||(c.ends&&a.ends?dd(c)-dd(a):0)).slice(0,10);
 if(!L.length&&!M.length)return '';
 const tb=(t,a,f,c)=>a.length?`<div><h3>${t}</h3><div class="scroll"><table class="rk"><thead><tr><th>#</th><th>Campeón</th><th>Título</th><th>Años</th><th>${c}</th></tr></thead><tbody>${recRows(a,f)}</tbody></table></div></div>`:'';
 return `<h2>Récords</h2><div class="two">${tb('Reinados más largos',L,r=>lenTxt(r)+' · '+dnTxt(r.dn),'Duración · defensas')}${tb('Más defensas',M,r=>dnTxt(r.dn)+(r.ends?' · '+lenTxt(r):''),'Defensas · duración')}</div>${rs.some(r=>r.approx)?'<p class="note">Los reinados FAB y sudamericanos se miden por años y no por días, así que su duración es aproximada (~). Los que no tienen año final no entran en el ranking de duración.</p>':''}`}
function catTL(k){const g={};
 P.forEach(b=>b.fights.filter(f=>f.wc==k&&TF.includes(f.tier)).forEach(f=>{const q=fkey(b,f);(g[q]=g[q]||[]).push({b,f})}));
 const fights=Object.values(g).map(a=>a.length>1?{b:a[0].b,f:a[0].f,c:'A',t:`${fd(a[0].f.date)}: ${a[0].b.name} vs ${a[1].b.name}`}:{b:a[0].b,f:a[0].f,c:a[0].f.res,t:rtxt(a[0].b,a[0].f)});
 return timeline('tl-c',lanesFor(R.filter(r=>r.wc==k&&TF.includes(r.tier)),fights),860)+catRecords(k)+catTable(k)}
// ---- vistas
function home(){
 const rows=ORD.filter(k=>D.some(b=>b.fights.some(f=>f.wc==k)||b.reigns.some(r=>r.wc==k))).map(k=>{const rs=R.filter(r=>r.wc==k&&(r.tier=='mundial'||r.tier=='int'));
  return `<div class="rung"><div><a href="${U(cs(k))}">${wn(k)}</a><small>${WC[k][1]} lb</small></div><div class="chips">${rs.length?rs.map(r=>`<span class="chip${r.tier=='int'?' int':''}"><a href="${U('b-'+r.b.slug)}">${e(r.b.name)}</a><i>${r.lane} ${yr(r)}</i></span>`).join(''):'<span class="muted">Sin campeones mundiales argentinos</span>'}</div></div>`}).join('');
 const nw=P.filter(b=>b.fights.length).length,nc=P.filter(b=>hasR(b,TIERS[0])).length,ni=P.filter(b=>hasR(b,TIERS[1])).length,nr=P.filter(b=>b.fights.length&&!hasR(b,TIERS[0])&&!hasR(b,TIERS[1])).length,nf=P.filter(b=>hasR(b,TIERS[2])).length,ns=P.filter(b=>hasR(b,TIERS[3])).length;
 const st=(n,t)=>`<li><b>${n}</b><span>${t}</span></li>`;
 return `<section class="hero"><h1>Argentina en el ring mundial</h1><p class="lead">Todos los argentinos que pelearon por un título del mundo WBA, WBC, IBF o WBO, interinos incluidos, y los campeones argentinos (FAB) y sudamericanos. Reinados, defensas, retadores y líneas de tiempo.</p>
 <ul class="stats">${st(nw,'boxeadores con pelea mundialista')}${st(nc,'campeones mundiales')}${st(ni,'campeones interinos')}${st(nr,'retadores sin título')}${st(nf,'campeones FAB')}${st(ns,'campeones sudamericanos argentinos')}${st(nF,'peleas por título mundial')}${st(new Set(P.flatMap(b=>b.h2h.map(x=>x.k))).size,'peleas entre argentinos')}</ul><p class="lead"><a href="${U('mundialistas')}"><b>Todos los argentinos que pelearon por el título del mundo</b></a>: la lista completa de sus peleas, en orden cronológico.</p></section>
 <h2>Campeones por categoría</h2><p class="muted">Entrá a una categoría para ver su línea de tiempo con todos los títulos.</p><div class="ladder">${rows}</div>`}
function tabs(base,t,f){return `<div class="tabs" role="tablist">${TIERS.filter(f).map(x=>`<a href="${U(base+x.sfx)}" role="tab" aria-selected="${x.id==t.id}" class="${x.id==t.id?'on':''}">${x.label}</a>`).join('')}</div>`}
const INTNOTE=`<p class="note">Open Boxing no registra los títulos interinos. Estos reinados se deducen de la planilla: la primera victoria en una categoría se toma como la conquista del título interino y las siguientes como defensas, hasta una derrota o hasta que el boxeador pasa a campeón pleno. Los interinos que después fueron campeones plenos figuran solo como plenos. Revisá las fechas.</p>`;
const FABNOTE=`<p class="note">Todos los campeones argentinos de la Federación Argentina de Boxeo (FAB): la lista completa de campeones, categoría por categoría, con los años de cada reinado y sus defensas.</p>`;
const YRNOTE=`<p class="note">Por ahora solo hay años, no fechas exactas. Los reinados con signo de duda (?) en la planilla dicen «dato dudoso».</p>`;
function reignRow(r,cat,pais){
 const w=!r.approx&&r.b.fights.find(f=>f.role=='gano'&&f.date==r.begins);
 const def=r.defs.length?`<details><summary>${r.defs.length} ${r.defs.length==1?'defensa':'defensas'}</summary><ul>${r.defs.map(d=>`<li>${fd(d[0])} vs ${e(d[1])} ${res(d[2])}</li>`).join('')}</ul></details>`:(r.dn?`${r.dn} ${r.dn==1?'defensa':'defensas'}`:'<span class="muted">Sin defensas</span>');
 return `<tr><td>${who(r.b)}</td>${pais?`<td>${e(r.b.country||'Argentina')}</td>`:''}<td>${r.lane}</td>${cat?'':`<td>${wn(r.wc)}</td>`}<td>${fr(r.begins,r)}${w?`<br><small class="muted">vs ${e(w.rival)}</small>`:''}${r.dudoso?'<br><small class="muted">dato dudoso</small>':''}</td><td>${endTxt(r)}</td><td>${def}</td></tr>`}
function champsView(t){
 const rs=R.filter(r=>r.tier==t.id),pais=t.id=='fab'||t.id=='sud',cn=t.id=='sud'?[...new Set(rs.map(r=>r.b.country||'Argentina'))].sort():[];
 return `<section class="hero"><h1>Campeones</h1><p class="lead">Cada reinado, por título y categoría, con sus defensas.</p></section>${tabs('campeones',t,()=>1)}${t.id=='fab'?FABNOTE:''}${t.id=='int'?INTNOTE:pais?YRNOTE:''}
 <div class="tools"><select id="fo" aria-label="Título"><option value="">Todos los títulos</option>${[...new Set(rs.map(r=>r.lane))].sort((a,c)=>lk(a)-lk(c)).map(o=>`<option>${o}</option>`).join('')}</select>
 <select id="fw" aria-label="Categoría"><option value="">Todas las categorías</option>${ORD.filter(k=>rs.some(r=>r.wc==k)).map(k=>`<option value="${k}">${wl(k)}</option>`).join('')}</select>${cn.length?`<select id="fc" aria-label="País"><option value="">Todos los países</option>${cn.map(c=>`<option>${e(c)}</option>`).join('')}</select>`:''}</div>
 <div class="scroll"><table><thead><tr><th>Campeón</th>${pais?'<th>País</th>':''}<th>Título</th><th>Categoría</th><th>${pais?'Desde':'Ganó el título'}</th><th>${pais?'Hasta':'Terminó'}</th><th>Defensas</th></tr></thead><tbody id="rb"></tbody></table></div><p id="rn" class="muted"></p>`}
function fillReigns(t){const o=fo.value,w=fw.value,c=document.getElementById('fc')?document.getElementById('fc').value:'',pais=t.id=='fab'||t.id=='sud';
 const rs=R.filter(r=>r.tier==t.id&&(!o||r.lane==o)&&(!w||r.wc==w)&&(!c||(r.b.country||'Argentina')==c));
 rb.innerHTML=rs.map(r=>reignRow(r,0,pais)).join('');rn.textContent=rs.length?rs.length+' reinados':'No hay reinados con esos filtros.'}
function listView(title,lead,arr,t,tab){
 const provs=[...new Set(arr.map(b=>b.prov).filter(Boolean))].sort();
 return `<section class="hero"><h1>${title}</h1><p class="lead">${lead}</p></section>${tab||''}
 <div class="tools"><input type="search" id="q" placeholder="Buscar por nombre" aria-label="Buscar por nombre"><select id="fp" aria-label="Provincia"><option value="">Todas las provincias</option>${provs.map(p=>`<option>${e(p)}</option>`).join('')}</select>${t?'':`<select id="fy" aria-label="Título"><option value="">Todos los títulos</option>${TIERS.map(x=>`<option value="${x.id}">${x.id=='mundial'?'Mundiales':x.label}</option>`).join('')}</select>`}</div>
 <div class="scroll"><table><thead><tr><th>Boxeador</th><th>Provincia</th><th>Peleas</th><th>G-P-E</th>${t?'':'<th>Condición</th>'}<th>Última pelea por el título mundial</th></tr></thead><tbody id="lb"></tbody></table></div><p id="ln" class="muted"></p>`}
function fillList(arr,t){const qq=q.value.trim(),p=fp.value,ty=t?'':fy.value,tt=ty&&tierOf(ty);
 const xs=arr.filter(b=>(!qq||na(b.name).includes(na(qq)))&&(!p||b.prov==p)&&(!ty||hasR(b,tt)||(tt.chal&&fx(b,tt).length)));
 lb.innerHTML=xs.map(b=>{const fs=t?fx(b,t):b.fights,f=fs[fs.length-1];return `<tr><td>${lnk(b)}</td><td>${e(b.prov||'—')}</td><td>${fs.length||'—'}</td><td>${fs.length?rec(fs):'—'}</td>${t?'':`<td>${tags(b)}</td>`}<td>${f?fd(f.date)+' vs '+e(f.rival)+' '+res(f.res):'—'}</td></tr>`}).join('');
 ln.textContent=xs.length?xs.length+' boxeadores':'Ningún boxeador coincide con la búsqueda.'}
function tags(b){const a=[],L={mundial:'Campeón mundial',int:'Campeón INT',fab:'Campeón FAB',sud:'Campeón sudamericano'};
 TIERS.forEach(t=>{if(hasR(b,t))a.push(`<span class="tag gold">${L[t.id]}</span>`);else if(t.chal&&fx(b,t).length&&!(t.id!='mundial'&&hasR(b,TIERS[0])))a.push(`<span class="tag">Retador${t.id=='mundial'?'':' '+t.id.toUpperCase()}</span>`)});return a.join(' ')}
const roleT=f=>({gano:'Ganó el título'+(f.tier=='int'?' interino':''),campeon:'Campeón'+(f.tier=='int'?' interino':''),retador:'Retador'}[f.role]||'—');
function reignCard(b,r){
 if(r.approx)return `<div class="reign"><h3>${r.lane=='FAB'?'Campeón argentino (FAB)':'Campeón sudamericano'}${r.variant=='INT'?' interino':''}, ${wn(r.wc)}<small>${yr(r)}</small></h3><p>${r.dn?r.dn+(r.dn==1?' defensa':' defensas'):'Sin defensas registradas'}${r.cat?`. ${r.cat}.ª categoría en la que fue campeón`:''}${r.dudoso?'. Dato dudoso':''}${r.current?'. Reinado en curso':r.open_end?'. No hay dato de cuándo terminó':''}.</p></div>`;
 const w=b.fights.find(f=>f.role=='gano'&&f.date==r.begins);
 return `<div class="reign"><h3>${r.lane}, ${wn(r.wc)}<small>${yr(r)}</small></h3><p>Ganó el título${r.tier=='int'?' interino':''} el ${fd(r.begins)}${w?' contra '+e(w.rival):''}. ${r.ends?(END[r.end_reason]||'Terminó')+' el '+fd(r.ends)+'.':(r.derived?'No hay datos de cómo terminó.':'Reinado en curso.')}</p>
  ${r.defs.length?`<details open><summary>${r.defs.length} ${r.defs.length==1?'defensa':'defensas'}</summary><ul>${r.defs.map(d=>`<li>${fd(d[0])} vs ${e(d[1])} ${res(d[2])}</li>`).join('')}</ul></details>`:'<p class="muted">Sin defensas.</p>'}</div>`}
const hrec=b=>{const n=k=>b.h2h.filter(x=>x.res==k).length;return `${n('G')}-${n('P')}-${n('E')}-${n('SD')}`};
const vid=x=>x.link?`<a href="${e(x.link)}" target="_blank" rel="noopener noreferrer">Ver video</a>`:'<span class="muted">—</span>';
function h2hSec(b){return b.h2h.length?`<h2>Contra otros argentinos mundialistas</h2><p><span class="rec">${hrec(b)}</span> <span class="muted">ganadas, perdidas, empatadas y sin decisión en ${b.h2h.length} ${b.h2h.length==1?'pelea':'peleas'}. <a href="${U('enfrentamientos')}">Ver el ranking completo</a>.</span></p>
 <div class="scroll"><table><thead><tr><th>Fecha</th><th>Rival</th><th>Resultado</th><th>Vía</th><th>Video</th></tr></thead><tbody>${b.h2h.map(x=>`<tr><td>${fd(x.d)}</td><td><a href="${U('b-'+x.rs)}">${e(x.rn)}</a></td><td>${res(x.res)}</td><td>${e(x.via)}</td><td>${vid(x)}</td></tr>`).join('')}</tbody></table></div>`:''}
function profile(b){
 const rs=b.reigns.filter(r=>!r.absorbed),W=rs.some(r=>r.tier=='mundial'),ri=rs.map(r=>reignCard(b,r)).join('');
 const fi=b.fights.map(f=>{const o=f.arg_rival&&by(f.rival);return `<tr><td>${fd(f.date)}</td><td>${o?lnk(o):e(f.rival)}<br><small class="muted">${e(f.rnat)}</small></td><td>${f.lanes.join(', ')}</td><td>${wn(f.wc)}</td><td>${res(f.res)}${f.method?`<br><small class="muted">${e(f.method)}${f.rounds?' '+f.rounds:''}</small>`:''}</td><td>${roleT(f)}</td></tr>`}).join('');
 const bk=b.fights.length&&!W?'retadores':'campeones';
 return `<section class="prof"><p class="muted"><a href="${U(bk)}">${bk=='retadores'?'Retadores':'Campeones'}</a></p><h1>${e(b.name)}</h1>
 <div class="tags">${tags(b)}${b.prov?`<span class="tag">${e(b.prov)}</span>`:''}${b.country&&b.country.includes('/')?`<span class="tag">${e(b.country)}</span>`:''}</div>
 ${b.fights.length?`<p><span class="rec">${rec(b.fights)}</span> <span class="muted">en ${b.fights.length} ${b.fights.length==1?'pelea':'peleas'} por el título mundial (ganadas, perdidas, empatadas). Debut mundialista: ${fd(b.fights[0].date)}.</span></p>`:'<p class="muted">Sin peleas por título mundial en el archivo.</p>'}</section>
 <h2>Línea de tiempo</h2>${boxerTL(b)}${rs.length?`<h2>Reinados</h2>${rs.some(r=>r.derived)?INTNOTE:''}${rs.some(r=>r.approx)?YRNOTE:''}${ri}`:''}
 ${b.fights.length?`<h2>Peleas por el título mundial</h2><div class="scroll"><table><thead><tr><th>Fecha</th><th>Rival</th><th>Título</th><th>Categoría</th><th>Resultado</th><th>Condición</th></tr></thead><tbody>${fi}</tbody></table></div>`:''}
 ${h2hSec(b)}`}
function catView(k){const n=new Set(P.flatMap(b=>b.fights.filter(f=>f.wc==k).map(f=>fkey(b,f)))).size,nr=R.filter(r=>r.wc==k).length;
 return `<section class="prof"><p class="muted"><a href="/">Inicio</a></p><h1>${wn(k)}</h1><p class="lead">${WC[k][1]} lb. ${n} ${n==1?'pelea':'peleas'} por el título mundial de argentinos y ${nr} reinados registrados entre títulos mundiales, FAB y sudamericanos.</p></section>
 <h2>Línea de tiempo</h2>${tlMount(()=>catTL(k))}`}
function hData(){const rk=P.filter(b=>b.h2h.length).map(b=>{const n=k=>b.h2h.filter(x=>x.res==k).length;return {b,t:b.h2h.length,g:n('G'),p:n('P'),e:n('E'),s:n('SD')}}).sort((a,c)=>c.g-a.g||c.t-a.t||(a.b.name<c.b.name?-1:1));
 const m=new Map();P.forEach(b=>b.h2h.forEach(x=>{if(x.res!='P'&&!m.has(x.k))m.set(x.k,{...x,a:b})}));
 return {rk,fs:[...m.values()].sort((a,c)=>a.d<c.d?-1:1)}}
function hView(){const H=hData();
 return `<section class="hero"><h1>Argentinos contra argentinos</h1><p class="lead">Combates entre boxeadores argentinos que pelearon por un título mundial. ${H.fs.length} peleas y ${H.rk.length} boxeadores. En cada perfil se ven sus peleas marcadas con un rombo violeta en la línea de tiempo.</p></section>
 <h2>Ranking</h2><p class="muted">Se ordena por victorias. Si hay empate, queda más arriba quien tuvo más peleas.</p>
 <div class="scroll"><table class="rk"><thead><tr><th>#</th><th>Boxeador</th><th>Peleas</th><th>Ganó</th><th>Perdió</th><th>Empató</th><th>Sin decisión</th></tr></thead><tbody>${H.rk.map((o,i)=>`<tr><td>${i+1}</td><td>${lnk(o.b)}</td><td>${o.t}</td><td>${o.g}</td><td>${o.p}</td><td>${o.e}</td><td>${o.s}</td></tr>`).join('')}</tbody></table></div>
 <h2>Todos los combates</h2><div class="tools"><input type="search" id="hq" placeholder="Buscar boxeador" aria-label="Buscar boxeador"></div>
 <div class="scroll"><table><thead><tr><th>Fecha</th><th>Pelea</th><th>Resultado</th><th>Vía</th><th>Video</th></tr></thead><tbody id="hb"></tbody></table></div><p id="hn" class="muted"></p>`}
function fillH(){const H=hData(),q=na(document.getElementById('hq').value.trim());
 const xs=H.fs.filter(x=>!q||na(x.a.name).includes(q)||na(x.rn).includes(q));
 document.getElementById('hb').innerHTML=xs.map(x=>`<tr><td>${fd(x.d)}</td><td>${lnk(x.a)} vs <a href="${U('b-'+x.rs)}">${e(x.rn)}</a></td><td>${x.res=='G'?'Ganó '+e(x.a.name):res(x.res)}</td><td>${e(x.via)}</td><td>${vid(x)}</td></tr>`).join('');
 document.getElementById('hn').textContent=xs.length?xs.length+' peleas':'Ninguna pelea coincide con la búsqueda.'}
function mData(){const g=new Map();P.forEach(b=>b.fights.forEach((f,i)=>{const k=fkey(b,f),o=g.get(k);if(!o||(f.res=='G'&&o.f.res!='G'))g.set(k,{b,f,first:i==0})}));
 return [...g.values()].sort((a,c)=>a.f.date<c.f.date?-1:a.f.date>c.f.date?1:(a.b.name<c.b.name?-1:1))}
function mView(){const M=mData(),ys=M[0].f.date.slice(0,4),ye=M[M.length-1].f.date.slice(0,4),lanes=[...new Set(M.flatMap(o=>o.f.lanes))].sort((a,c)=>lk(a)-lk(c)),cats=ORD.filter(k=>M.some(o=>o.f.wc==k));
 const nb=P.filter(b=>b.fights.length).length,nc=P.filter(b=>hasR(b,TIERS[0])).length;
 return `<section class="hero"><h1>Todos los argentinos que pelearon por el título del mundo</h1><p class="lead">Las ${M.length} peleas de boxeadores argentinos por títulos mundiales WBA, WBC, IBF y WBO, interinos incluidos, en orden cronológico, desde ${ys} hasta ${ye}. De cada una: fecha, rival, título, categoría y resultado. Son ${nb} boxeadores: ${nc} fueron campeones mundiales y el resto peleó por el título y no lo ganó.</p></section>
 <div class="tools"><input type="search" id="mq" placeholder="Buscar boxeador o rival" aria-label="Buscar boxeador o rival">
 <select id="mt" aria-label="Título"><option value="">Todos los títulos</option>${lanes.map(l=>`<option>${l}</option>`).join('')}</select>
 <select id="mw" aria-label="Categoría"><option value="">Todas las categorías</option>${cats.map(k=>`<option value="${k}">${wl(k)}</option>`).join('')}</select>
 <select id="mr" aria-label="Resultado"><option value="">Todos los resultados</option>${Object.keys(RL).map(k=>`<option value="${k}">${RL[k]}</option>`).join('')}</select>
 <select id="mo" aria-label="Orden"><option value="asc">Más antiguas primero</option><option value="desc">Más recientes primero</option></select></div>
 <div class="scroll"><table><thead><tr><th>#</th><th>Fecha</th><th>Boxeador argentino</th><th>Rival</th><th>Título</th><th>Categoría</th><th>Resultado</th><th>Condición</th><th>Provincia</th></tr></thead><tbody id="mb"></tbody></table></div><p id="mn" class="muted"></p>`}
function fillM(){const M=mData(),q=na(mq.value.trim()),t=mt.value,w=mw.value,r=mr.value;
 const xs=M.map((o,i)=>({...o,n:i+1})).filter(o=>(!q||na(o.b.name).includes(q)||na(o.f.rival).includes(q))&&(!t||o.f.lanes.includes(t))&&(!w||o.f.wc==w)&&(!r||o.f.res==r));
 if(mo.value=='desc')xs.reverse();
 mb.innerHTML=xs.map(o=>{const rv=o.f.arg_rival&&by(o.f.rival);return `<tr><td>${o.n}</td><td>${fd(o.f.date)}</td><td>${lnk(o.b)}${o.first?'<br><small class="muted">Debut mundialista</small>':''}</td><td>${rv?lnk(rv):e(o.f.rival)}<br><small class="muted">${rv?'Argentino':e(o.f.rnat)}</small></td><td>${o.f.lanes.join(', ')}</td><td>${wn(o.f.wc)}</td><td>${res(o.f.res)}</td><td>${roleT(o.f)}</td><td>${e(o.b.prov||'—')}</td></tr>`}).join('');
 mn.textContent=xs.length?xs.length+' peleas':'Ninguna pelea coincide con los filtros.'}
function route(){
 const h=document.body.dataset.route||'',app=document.getElementById('app'),T='Argentinos por el título mundial';let t=T,m;
 document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',h.split('-')[0]==(a.dataset.v||'#')));
 const k=ORD.find(x=>cs(x)==h),pb=h.startsWith('b-')&&P.find(x=>x.slug==h.slice(2));
 if(pb){app.innerHTML=profile(pb);t=pb.name+' | '+T}
 else if(k){app.innerHTML=catView(k);t=wn(k)+' | '+T}
 else if(m=h.match(/^campeones(-([a-z]+))?$/)){const x=tierOf(m[2]);app.innerHTML=champsView(x);fillReigns(x);fo.onchange=fw.onchange=()=>fillReigns(x);if(document.getElementById('fc'))document.getElementById('fc').onchange=()=>fillReigns(x);t='Campeones | '+T}
 else if(m=h.match(/^retadores(-([a-z]+))?$/)){const x=tierOf(m[2]);if(!x.chal)return location.replace('/retadores/');const arr=P.filter(b=>fx(b,x).length&&!hasR(b,x)&&(x.id=='mundial'||!hasR(b,TIERS[0])));
  app.innerHTML=listView('Retadores',x.id=='mundial'?'Argentinos que pelearon por un título mundial y nunca llegaron a ser campeones.':'Argentinos que pelearon por un título interino y no lo ganaron, y que nunca fueron campeones plenos.',arr,x,tabs('retadores',x,t=>t.chal));
  const f=()=>fillList(arr,x);f();q.oninput=f;fp.onchange=f;t='Retadores | '+T}
 else if(h=='mundialistas'){app.innerHTML=mView();fillM();mq.oninput=fillM;mt.onchange=mw.onchange=mr.onchange=mo.onchange=fillM}
 else if(h=='enfrentamientos'){app.innerHTML=hView();fillH();document.getElementById('hq').oninput=fillH;t='Entre argentinos | '+T}
 else if(h=='boxeadores'){app.innerHTML=listView('Todos los boxeadores','Todos los argentinos del archivo: peleas mundialistas, interinos, FAB y sudamericanos.',P,null);const f=()=>fillList(P,null);f();q.oninput=f;fp.onchange=f;fy.onchange=f;t='Todos | '+T}
 else app.innerHTML=home();
 }
document.addEventListener('click',ev=>{
 const z=ev.target.closest('[data-z]');
 if(z){const w=z.closest('.tl'),s=TS[w.id],sc=w.querySelector('.tls'),c=(sc.scrollLeft+sc.clientWidth/2)/sc.scrollWidth;
  s.ppy=Math.min(240,Math.max(4,s.ppy*+z.dataset.z));sc.innerHTML=tlSvg(w.id);sc.scrollLeft=c*sc.scrollWidth-sc.clientWidth/2;return}
 const f=ev.target.closest('[data-tf]'),p=ev.target.closest('[data-pre]');
 const keep=TF.includes('h2h')?['h2h']:[];
 if(f){const i=f.dataset.tf;TF=TF.includes(i)?TF.filter(x=>x!=i):[...TF,i];if(!TF.some(x=>x!='h2h'))TF=[...ALL,...keep]}else if(p)TF=[...PRE[+p.dataset.pre][1],...keep];else return;
 document.querySelectorAll('[data-tf]').forEach(b=>b.setAttribute('aria-pressed',TF.includes(b.dataset.tf)));document.getElementById('tlh').innerHTML=TLB()});
const tip=document.getElementById('tip');
document.addEventListener('pointermove',ev=>{const t=ev.target.closest&&ev.target.closest('[data-t]');if(!t){tip.style.display='none';return}tip.textContent=t.dataset.t;tip.style.display='block';tip.style.left=Math.min(ev.clientX+12,innerWidth-280)+'px';tip.style.top=(ev.clientY+14)+'px'});
route();

