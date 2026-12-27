// Born: who was born where. #/born is the overview, #/born/<placeKey> is one town.
(()=>{
const{el,d:D,HEX,FAM,GEN}=FT,P=D.places,REAL=FT.people.filter(p=>!p.stub);
const LAND={de:'Germany',hu:'Hungary',oh:'Ohio',il:'Illinois'},SAME={cr:'ci'},STATE={ba:'Maryland',wh:'West Virginia'};
// ports and stops have no note in the data; these lines only repeat what the events and routes say
const STOPS={ba:'The port where the Hoyngs and the Winners landed in 1834.',br:'The port the Everhard sailed from in 1834.',dy:'A stop on the likely route from Baltimore to Minster. Nothing puts a family member here by name yet.',wh:'A stop on the likely route from Baltimore to Minster. Nothing puts a family member here by name yet.'};
const land=k=>STATE[k]||LAND[P[k].r]||'',plural=(n,a,b)=>n+' '+(n===1?a:b||a+'s'),lower=s=>s?s[0].toLowerCase()+s.slice(1):'';
const names=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l[l.length-1];
const state={scope:'direct',fam:'',map:'all'};

// ---- facts ----
const year=s=>+(/\d{4}/.exec(s||'')||[0])[0];
const birthText=p=>{const s=p.bd||p.yr.split('–')[0].replace(/^b\. /,''),y=year(s);if(!y||/^d\./.test(p.yr)&&!p.bd)return'';return/^(about|c\.)/i.test(s)?'about '+y:/^before/i.test(s)?'before '+y:''+y};
// John Albers Sr. has events under a name his person entry doesn't carry
const loose={'John Albers Sr.':'John Sr. Albers'},evOf=new Map;
for(const k in D.events)for(const p of REAL)if((p.key===k||loose[k]===p.n)){const b=D.events[k].find(e=>/^(Born|Baptized|Likely born)$/.test(e.t)),y=b&&year(b.when),z=year(p.bd||p.yr);
 if(y&&z&&Math.abs(y-z)>5)continue; // two people can share one story name
 evOf.set(p.id,D.events[k])}
const born=p=>birthText(p)||(()=>{const b=(evOf.get(p.id)||[]).find(e=>e.t==='Born'),y=year(b?.when);return y?(/^about/i.test(b.when)?'about ':/^before/i.test(b.when)?'before ':'')+y:''})();
const byAge=(a,b)=>(year(born(a))||9999)-(year(born(b))||9999)||a.row-b.row||a.id-b.id;
// where in the written text the first known town appears ("McLean Township, by Fort Loramie" is McLean Township)
const townIn=t=>Object.keys(P).filter(k=>!P[k].stop).map(k=>[t.indexOf(P[k].n),k]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0])[0]?.[1]||'';
const kindOf=t=>/^(Born|Baptized|Likely born)$/.test(t)?'born':/^Married/.test(t)?'married':/^Died/.test(t)?'died':'other';
const factsOf=p=>{const f=(evOf.get(p.id)||[]).filter(e=>!(kindOf(e.t)==='other'&&/^(?!Daughter|Son)\S+ (born|baptized)$/.test(e.t))).map(e=>({kind:kindOf(e.t),t:e.t,when:e.when,pl:SAME[e.pl]||e.pl})),has=k=>f.some(x=>x.kind===k);
 if(p.pk&&!f.some(x=>x.kind==='born'&&x.pl===p.pk))f.unshift({kind:'born',t:'Born',when:p.bd||born(p),pl:p.pk});
 if(p.md&&!has('married')){const[w,at]=p.md.split(' in ');f.push({kind:'married',t:'Married',when:w,pl:at?townIn(at):''})}
 if(p.dp&&!has('died')&&!f.some(x=>x.t==='Buried'))f.push({kind:/^Buried/.test(p.dp)?'other':'died',t:/^Buried/.test(p.dp)?'Buried':'Died',when:p.dd,pl:townIn(p.dp)});
 if(p.sure||p.came||evOf.has(p.id))for(const s of(evOf.has(p.id)&&FT.story(p)?.steps)||[])if(s.k==='ship'&&/^Bremen/.test(s.place||''))f.splice(f.findIndex(x=>/^Landed/.test(x.t)),0,{kind:'other',t:s.t,when:s.y,pl:'br'});
 return f};
const FACTS=new Map(REAL.map(p=>[p.id,factsOf(p)]));
// group: a town key, or a country with no town, or "from Germany" with no birthplace written down, or nothing
const groupOf=p=>{if(p.pk)return p.pk;const b=(evOf.get(p.id)||[]).find(e=>e.t==='Born'&&!e.pl)?.txt||'',t=p.bp||b;return/Germany$/.test(t)?'de?':/(^|, )Ohio$/.test(t)?'oh?':p.eu==='Germany'?'from':''};
const GROUP=new Map(REAL.map(p=>[p.id,groupOf(p)]));
const side=p=>{const g=GROUP.get(p.id);return!g?'un':g==='from'?'from':g==='de?'?'eu':g==='oh?'?'us':['de','hu'].includes(P[g].r)?'eu':'us'};

// ---- small pieces ----
const relLine=FT.relOf;
const row=(p,first)=>FT.personRow(p,el('span','',el('span','born-l',first),el('span','born-l',relLine(p))));
const map=(box,o)=>{let m=null;if(FT.minimap)try{m=FT.minimap(box,o)}catch(e){console.error(e)}if(!m)box.hidden=true;return m};
const press=(b,on)=>b.setAttribute('aria-pressed',on);
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth';

// ---- overview ----
function overview(box){let m=null,ohio=false;const body=el('div');
 // the Ohio towns are only a few miles apart, so zoom to the middle of them instead of the whole area
 const spot=v=>v==='ohio'&&ohio?'mc':v;
 const mapBox=el('div','born-map'),views=el('div','born-views'),wrap=el('div','born-mapwrap',mapBox,views);
 views.setAttribute('role','group');views.setAttribute('aria-label','Move the map');
 const seg=el('div','born-seg'),fams=el('div','chips');seg.setAttribute('role','group');seg.setAttribute('aria-label','Who to show');fams.setAttribute('role','group');fams.setAttribute('aria-label','Family');
 const buttons=(host,cls,list,key,after)=>list.forEach(([v,t,c])=>{const b=el('button',cls,t);b.type='button';if(c)b.style.setProperty('--c',c);press(b,state[key]===v);b.onclick=()=>{state[key]=v;[...host.children].forEach(x=>press(x,x===b));after(v)};host.append(b)});
 buttons(views,'born-view',[['all','All'],['germany','Germany'],['ohio','Ohio']],'map',v=>m?.focus?.(spot(v)));
 buttons(seg,'',[['direct','Your direct line'],['all','Everyone']],'scope',draw);
 buttons(fams,'chip',[['','All families'],...Object.keys(FAM).map(f=>[f,FAM[f],HEX[f]])],'fam',draw);
 box.append(wrap,seg,fams,body);

 function draw(){const list=REAL.filter(p=>(state.scope==='all'||p.direct&&p!==FT.me)&&(!state.fam||p.fam.includes(state.fam))).sort(byAge),by={};
  list.forEach(p=>{const g=GROUP.get(p.id);(by[g]=by[g]||[]).push(p)});
  const towns=Object.keys(by).filter(k=>P[k]).sort((a,b)=>by[b].length-by[a].length||P[a].n.localeCompare(P[b].n));
  m?.destroy?.();mapBox.replaceChildren();wrap.hidden=false;
  ohio=towns.some(k=>P[k].r==='oh');m=towns.length&&map(mapBox,{pins:towns.map(k=>({k,n:by[k].length,label:P[k].n,color:state.fam?HEX[state.fam]:undefined})),focus:spot(state.map),height:Math.round(Math.min(380,Math.max(230,innerHeight*.4))),onPin:k=>FT.go('born',k)});
  if(!m)wrap.hidden=true;
  body.replaceChildren();
  const known=towns.reduce((n,k)=>n+by[k].length,0),un=by['']||[],who=state.scope==='direct'?'in your direct line':'in the tree',fam=state.fam?FAM[state.fam]+' ':'';
  body.append(el('p','born-sum',el('b','',known?`We know the town for ${known} of ${list.length}`:`No birth towns known yet`),` ${fam?`on the ${fam}side`+(known?' ':''):''}${known||!fam?who:''}.`));
  // one tile per country; tap to jump
  const secs=[];
  const add=(id,title,count,...kids)=>{const h=el('h2','',title),s=el('section','born-sec',el('div','born-h',h,el('span','born-n',count)),...kids);h.tabIndex=-1;s.id='born-'+id;secs.push([title,count,s]);return s};
  for(const r of['de','hu','oh','il']){const ks=towns.filter(k=>P[k].r===r),no=by[r+'?']||[];if(!ks.length&&!no.length)continue;
   add(r,LAND[r],ks.reduce((n,k)=>n+by[k].length,no.length),...ks.map(k=>town(k,by[k])),
    !!no.length&&el('div','born-place',el('div','born-town born-notown',el('span','',el('h3','','Town not known yet'),el('small','',plural(no.length,'person','people')+' born in '+LAND[r]))),rows(no,p=>/Oldenburg/.test(p.bp)?' in the Oldenburg region':' in '+LAND[r])))}
  if(by.from)add('from','From Germany, birthplace not written down',by.from.length,rows(by.from,p=>{const b=FACTS.get(p.id).find(f=>f.t==='Baptized'&&f.pl);return b?{all:`Baptized in ${P[b.pl].n}, ${year(b.when)}`}:''}));
  if(un.length){const u=el('details','born-un'),l=el('div','list'),s=el('summary','',el('span','','Show these '+plural(un.length,'person','people')),FT.icon('down'));u.append(s,l);
   u.addEventListener('toggle',()=>{if(!u.open||l.childElementCount)return;let g=null;[...un].sort((a,b)=>a.row-b.row||byAge(a,b)).forEach(p=>{if(p.row!==g){g=p.row;l.append(el('h3','born-gen',state.scope==='direct'||p.row>2?GEN(g):GEN(g)+' and their generation'))}l.append(FT.personRow(p,el('span','',born(p)?el('span','born-l','Born '+born(p)):null,el('span','born-l',relLine(p)))))})});
   add('un','Birthplace not known yet',un.length,u)}
  const strip=generations(list.filter(p=>p.direct));
  const tiles=el('div','born-tiles');secs.forEach(([t,n,s])=>{const b=el('button','born-tile',el('b','',n),el('span','',t));b.type='button';if(t.length>20)b.classList.add('full');b.onclick=()=>jump(s);tiles.append(b)});
  const g=el('button','born-tile born-wide',el('span','','See it by generation'),FT.icon('down'));g.type='button';g.onclick=()=>jump(strip);tiles.append(g);
  const last=un.length?secs.pop()[2]:null;body.append(tiles,...secs.map(s=>s[2]),strip);if(last)body.append(last)}
 const jump=s=>{s.scrollIntoView({behavior:calm(),block:'start'});s.querySelector('h2')?.focus({preventScroll:true})};
 const rows=(l,where)=>el('div','list',...l.map(p=>{const w=where(p);return row(p,w.all||(w?'Born '+(born(p)||'date not known')+w:born(p)?'Born '+born(p):'Birth year not known yet'))}));
 const town=(k,l)=>{const a=el('a','born-town',el('span','',el('h3','',P[k].n),el('small','',plural(l.length,'person','people')+' born here')),FT.icon('next'));a.href='#/born/'+k;
  const warn=/^Not confirmed/.test(P[k].note)?el('p','born-warn',el('span','tag','Not confirmed yet'),' '+P[k].note.replace(/^Not confirmed\.\s*/,'').split('. ')[0].replace(/\.?$/,'.')):null;
  return el('div','born-place',a,warn,el('div','list',...l.map(p=>row(p,(warn?'Likely born ':'Born ')+(born(p)||'here, date not known')+(p.bp&&!p.bp.startsWith(P[k].n)?', '+lower(p.bp.replace(/, (Germany|Ohio)$/,'')).replace(/^(nellinghof|telbrake)/,x=>x[0].toUpperCase()+x.slice(1)).replace(/^near/,'near'):'')))))};
 draw();return()=>m?.destroy?.()}

// ---- by generation, direct line only ----
function generations(list){const s=el('section','born-sec born-gens',el('div','born-h',el('h2','','By generation')));s.querySelector('h2').tabIndex=-1;const card=el('div','card pad');s.append(card);
 const gens=[...new Set(list.map(p=>p.row))].sort((a,b)=>b-a),C=[['eu','born in Europe'],['from','from Germany, birthplace not written down'],['us','born in America'],['un','not known yet']],tot={};
 const rowsEl=gens.map(g=>{const c={};list.filter(p=>p.row===g).forEach(p=>{const k=side(p);c[k]=(c[k]||0)+1;tot[k]=(tot[k]||0)+1});
  const bar=el('div','born-bar',...C.filter(([k])=>c[k]).map(([k])=>{const i=el('i','born-'+k,el('span','',c[k]));i.style.flexGrow=c[k];return i}));bar.setAttribute('role','img');bar.setAttribute('aria-label',C.filter(([k])=>c[k]).map(([k,t])=>c[k]+' '+t).join(', '));
  return el('div','born-grow',el('span','',g>=3?'Will':GEN(g).replace('great-grandparents',g===0?'great-grandparents':'greats')),bar)});
 const us=gens.filter(g=>list.some(p=>p.row===g&&side(p)==='us')).pop(),eu=gens.find(g=>list.some(p=>p.row===g&&side(p)==='eu'));
 const say=[];if(us!==undefined)say.push(`The first known births in America are among your ${lower(GEN(us))}.`);if(eu!==undefined)say.push(`The last known births in Europe are among your ${lower(GEN(eu))}.`);if(!say.length)say.push('No birthplaces are known for this family yet.');
 card.append(el('p','',say.join(' ')),el('div','born-key',...C.filter(([k])=>tot[k]).map(([k,t])=>el('span','',el('i','born-'+k),t[0].toUpperCase()+t.slice(1)))),...rowsEl,el('p','born-fine','This counts your direct line only, including people who are likely but not confirmed.'));return s}

// ---- one town ----
function place(box,k){k=SAME[k]||k;const o=P[k];if(!o){box.append(el('p','','We don’t have that place.'),(()=>{const a=el('a','btn on-dk','See all places');a.href='#/born';return a})());return}
 const here=REAL.filter(p=>FACTS.get(p.id).some(f=>f.pl===k)).sort(byAge),euro=['de','hu'].includes(o.r);
 const country=STATE[k]?STATE[k]+', United States':euro?LAND[o.r]:LAND[o.r]+', United States';
 box.append(el('div','born-top',el('h2','',o.n),euro?el('span','navy',country):el('span','born-us',country)));
 const bornHere=here.filter(p=>GROUP.get(p.id)===k),note=STOPS[k]||o.note;
 if(/^Not confirmed/.test(note))box.append(el('p','born-note',el('span','tag','Not confirmed yet'),' '+note.replace(/^Not confirmed\.\s*/,'')));else if(note)box.append(el('p','born-note',note));
 const mb=el('div','born-map');box.append(el('div','born-mapwrap',mb));
 const cnt={};REAL.forEach(p=>{const g=GROUP.get(p.id);if(P[g])cnt[g]=(cnt[g]||0)+1});cnt[k]=cnt[k]||0;
 const m=map(mb,{pins:Object.keys(cnt).map(q=>({k:q,n:cnt[q]||undefined,label:P[q].n,on:q===k})),focus:k,height:Math.round(Math.min(300,Math.max(200,innerHeight*.3))),onPin:q=>q!==k&&FT.go('born',q)});if(!m)mb.parentNode.hidden=true;
 // each person appears once, under the first thing that fits, with everything that happened here on their row
 const say=f=>{const w=/^(About|Before|Fall|Last)/.test(f.when||'')?lower(f.when):f.when||'';return w?f.t+(/\s/.test(f.t)&&f.t!=='Likely born'?', ':' ')+w:f.kind==='born'?f.t+' here, date not known':f.t+' here'};
 const full=p=>{const fs=FACTS.get(p.id).filter(f=>f.pl===k),b=el('span','');fs.forEach(f=>b.append(el('span','born-l',say(f))));b.append(el('span','born-l born-dim',relLine(p)));return FT.personRow(p,b)};
 const used=new Set,sec=(t,l)=>{l=l.filter(p=>!used.has(p.id));if(!l.length)return;l.forEach(p=>used.add(p.id));box.append(el('section','born-sec',el('div','born-h',el('h2','',t),el('span','born-n',l.length)),el('div','list',...l.map(full))))};
 const did=(p,x)=>FACTS.get(p.id).some(f=>f.pl===k&&x(f)),again=n=>used.size?'Also '+lower(n):n;
 if(!bornHere.length)box.append(el('p','born-none','Nobody in the tree is known to have been born here.'));
 sec(k==='na'?'Likely born here':'Born here',bornHere);
 sec('Baptized here',here.filter(p=>did(p,f=>f.kind==='born')));
 sec(again('Sailed from here'),here.filter(p=>did(p,f=>/^Sailed/.test(f.t))));
 sec(again('Landed here'),here.filter(p=>did(p,f=>/^Landed/.test(f.t))));
 sec(again('Married here'),here.filter(p=>did(p,f=>f.kind==='married')));
 sec(again('Died here'),here.filter(p=>did(p,f=>f.kind==='died')));
 sec(used.size?'Others with ties here':'People with ties here',here);
 // church pages
 const rs=D.records.filter(r=>r.poly&&townIn(r.pl)===k).sort((a,b)=>year(a.yr)-year(b.yr));
 if(rs.length)box.append(el('section','born-sec',el('div','born-h',el('h2','','Church records from here'),el('span','born-n',rs.length)),el('div','born-recs',...rs.map(r=>{const a=el('a','born-rec',FT.slip(r,{ratio:1.9}),el('span','born-rt',el('b','',r.t),el('span','',r.yr+'. '+FT.kinOf(r)+'.')));a.href='#/records/'+encodeURIComponent(r.id);return el('div','card',a,el('div','born-cr',FT.credit(r)))}))));
 // the next place we can put them, by date. A wedding in the same country isn't a move.
 const to={};(bornHere.length?bornHere:here).forEach(p=>{const f=FACTS.get(p.id),i=f.findIndex(x=>x.pl===k),n=f.slice(i+1).find(x=>x.pl&&x.pl!==k&&!P[x.pl].stop&&!(x.kind==='married'&&P[x.pl].r===o.r));if(n&&f[i].kind!=='died')(to[n.pl]=to[n.pl]||[]).push(p)});
 const ks=Object.keys(to).sort((a,b)=>to[b].length-to[a].length);
 if(ks.length)box.append(el('section','born-sec',el('div','born-h',el('h2','','Where they went next')),el('p','born-fine',"The next town we can place them in. There may have been others in between."),el('div','list',...ks.map(q=>{const a=el('a','born-town born-next',el('span','',el('h3','',P[q].full),el('small','',names(to[q].map(p=>p.n)))),FT.icon('next'));a.href='#/born/'+q;return a}))));
 const all=el('a','btn on-dk born-all','See all places');all.href='#/born';box.append(all);
 return()=>m?.destroy?.()}

FT.screen('born',{title:k=>k?P[SAME[k]||k]?.n||'Place':'Who was born where',tab:'born',render:(box,k)=>k?place(box,k):overview(box)});
FT.bornCheck=()=>({GROUP,FACTS,side}); // used by the count check
})();
