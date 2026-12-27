// One person: who they are, the record that proves it, where they were born, their life, their family.
(()=>{
const {el,d:D}=FT,plain=s=>String(s||'').replace(/^https?:\/\/(www\.)?/,'');
const link=(href,c,...k)=>{const a=el('a',c,...k);a.href=href;return a},ext=(href,c,...k)=>{const a=link(href,c,...k);a.target='_blank';a.rel='noopener';return a};
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1),own=n=>n+'’s';
const h=t=>el('h2','sec person-h',t);
// A story shared by a couple is about both. If two other people share a story name, it belongs to the one whose own dates it matches.
const couple=p=>/ and /.test(p.key||'');
function storyOf(p){const s=FT.story(p);if(!s||couple(p))return s;const same=D.people.filter(q=>q.key===p.key);if(same.length<2)return s;const b=s.steps.find(t=>t.k==='born');return b&&b.y===p.bd?s:null}
const first=p=>p.stub?p.n:/^Mrs\.?$/.test(p.f)?p.n:p.f;
const birth=p=>{if(p.bd)return p.bd;const y=p.yr||'',m=y.match(/^b\. (.+)$/)||y.match(/^([^–]+)–/);return m?m[1].replace(/^c\. /,'About '):''};
const death=p=>{if(p.dd)return p.dd;const y=p.yr||'',m=y.match(/^d\. (.+)$/)||y.match(/–(.+)$/);return m?m[1].replace(/^c\. /,'About '):''};
// Which people each entry in the source list is about, or names. Family-wide sources are left out.
let named=null;
function sourcesFor(p){
 if(!named){named=new Map;const find=(n,y='')=>D.people.filter(q=>q.n===n&&(!y||q.yr.startsWith(y))),kids=a=>a.flatMap(FT.kids).filter(q=>!q.stub),withPartners=a=>[...a,...a.flatMap(FT.spouses)];
  const gin=[...find('Ginny Thobe'),...find('Harold Thobe')],don=[...find('Don Ruhenkamp'),...find('Pat Ruhenkamp')],alb=find('Bernard Albers','1873'),fred=find('Fred Sanders'),hb=find('Henry Boerger','1878'),hof=[...find('Louis Hofner'),...find('Rose Hofner')],named4=kids(alb).filter(q=>/named in Hilda’s parents/i.test(q.note)||q.n==='Hilda Winner');
  const T={'Harold Leo Thobe':[...gin,...kids(gin)],'Ginny Thobe’s obituary, 2016':[...gin,...withPartners(kids(gin))],'Barney Thobe’s obituary, 2005':find('Harold Thobe'),'Don Ruhenkamp’s obituary, 2022':[...don,...withPartners(kids(don))],'Pat Ruhenkamp’s obituary, 2026':[...don,...find('Emma Sanders'),...FT.spouses(find('Emma Sanders')[0]||{sp:[]})],
   'Bernard Albers':[...alb,...named4],'Catherine Albers':[...find('Catherine Albers'),...named4],'John Albers Sr.':[...find('John Sr. Albers'),...find('John Jr. Albers')],'Victoria Albers’s obituary, 2007':[...find('Victoria Albers'),...find('John Jr. Albers'),...find('Bucky Albers')],
   'Leona Mescher’s obituary, 2015':[...fred,...find('Mary Sanders','1880'),...kids(fred),...find('Albert Mescher')],'Rudolph Quinter’s obituary, 2012':[...find('Agnes Quinter'),...find('Rudolph Quinter')],'George Boerger':[...hb,...find('Catherine Boerger','1887'),...kids(hb)],
   'Burials by hometown, Illinois':hof,'Helen Fatten’s obituary, 2009':[...hof,...find('Helen Fatten')],'Rose Comer’s obituary, 2013':[...hof,...find('Rose Comer')],'Bernice Hofner’s obituary, 2012':[...find('Bernice Hofner'),...find('Emery Hofner'),...find('Peter Kartheiser'),...find('Alma Kartheiser')],'AncientFaces: Emery Hofner':find('Emery Hofner'),
   'St. Michael parish directory, 1972':[...find('Emma Sanders'),...FT.spouses(find('Emma Sanders')[0]||{sp:[]}),...kids(find('Emma Sanders')).filter(q=>q.f==='Jeanne')],'St. Michael centennial book, 1881 to 1981':find('Emma Sanders'),'Poeppelmann family tree':['Anna','Frank','Emma','William'].flatMap(f=>find(f+' Poeppelman')),
   'Aloysius Winner':[...find('Aloysius Winner'),...find('Hilda Winner')],'MyHeritage: Aloysius Winner':[...find('Aloysius Winner'),...find('Jerome Winner')],'Our Ancestories: Anton Winner':find('Johann Winner','1833'),'Our Ancestories: Herman Bruns':[...find('Herman Bruns'),...find('Mary Bruns')],'Hoying family tree':[...find('Carolina Winner'),...find('Carl Hoyng')],
   'Herman Albers':[...find('Herman Albers'),...find('Josephine Albers','1843')],'John Bernard Albers':find('John Albers','1793'),'Oldenburg emigrants: John Albers':find('John Albers','1793'),'Geni: Johann Bernard Albers':find('John Albers','1793'),'Thieman family tree':find('Anna Albers','1801'),
   'Passenger list of the Everhard, 1834':[...find('Carl Hoyng'),...find('Margaretha Hoyng')],'Damme emigrant list':find('Franz Winner'),'Oldenburg emigrants: Franz Winner and Carl Hoyng':[...find('Franz Winner'),...find('Carl Hoyng')],'Oldenburg emigrants: Christopher Boerger':find('Christopher Boerger'),'Oldenburg emigrants: the Sprocks':find('Tekla Eilerman'),
   'Ostbevern emigrant list':[...find('George Eilerman'),...find('Bernard Eilerman'),...find('Bernard Holscher'),...find('Catharina Holscher'),...find('Henrich Holscher'),...find('Christina Holscher'),...find('Herman Bensmann'),...find('Maria Bensmann')],
   'Boerger photos':[...find('Christopher Boerger'),...find('Gertrud Boerger')],'Fort Loramie burials':['Christopher Boerger','Gertrud Boerger','George Eilerman','Tekla Eilerman'].flatMap(n=>find(n)),'History of Shelby County, 1913: the Eilermans':[...find('Frank Eilerman'),...find('Catherine Eilerman'),...find('Catherine Boerger','1887')]};
  for(const s of D.sources)for(const q of new Set(T[s.t]||[])){if(q.id>268)continue;/* these matches were checked by hand against the first 269 people; everyone newer brings their own links in src */if(!named.has(q.id))named.set(q.id,[]);named.get(q.id).push(s)}}
 const all=new Map,key=u=>plain(u).replace(/\/$/,''),bySrc=new Map(D.sources.map(s=>[key(s.u),s]));
 for(const s of storyOf(p)?.sources||[]){const m=bySrc.get(key(s.h));all.set(key(s.h),{n:s.n,u:s.h,d:m?.d||'',y:m?.y||''})}
 for(const s of named.get(p.id)||[])if(!all.has(key(s.u)))all.set(key(s.u),{n:s.t,u:s.u,d:s.d,y:s.y});
 for(const u of FT.srcOf(p))if(!all.has(key(u)))all.set(key(u),FT.srcInfo(u));
 return[...all.values()].filter(s=>FT.srcOf({id:p.id,src:[s.u]}).length)}

function header(p,s){
 const c=el('header','card person-head'+(p.sure?'':' person-unc')),pic=FT.portraitOf(p),tx=el('div','person-id');c.style.background=FT.fill(p);
 if(pic){const m=el('img','person-pic'),b=el('button','person-picb',m),w=FT.sharing(p);m.onload=()=>{if(m.naturalWidth<300)b.classList.add('small');else if(m.naturalHeight>m.naturalWidth*1.4)b.classList.add('tall')};m.src=pic;m.alt='Photo of '+w.map(q=>q.n).join(' and ');b.type='button';b.setAttribute('aria-label','See the photo of '+p.n+' full screen');b.onclick=()=>FT.viewPhoto(p);c.append(b)}
 tx.append(el('h2','',p.n),el('p','person-rel',p.rel));
 const names=[];
 if(p.real)names.push(['Given name',p.real]);if(p.nee&&!p.stub)names.push(['Last name at birth',p.nee]);if(p.aka)names.push(['Also called',p.aka]);
 names.forEach(([a,b])=>tx.append(el('p','person-nm',a+': ',el('b','',b))));
 const t=el('div','person-tags');if(!p.stub)t.append(el('span',p.sure?'person-ok':'tag',p.sure?'Confirmed':'Not confirmed yet'));
 if(p.eu)t.append(el('span','navy','From '+p.eu));if(p.came)t.append(el('span','navy','🚢 Came over'));
 if(t.childNodes.length)tx.append(t);if(!p.sure)tx.append(el('p','person-still','We’re still looking for proof.'));
 tx.append(link('#/family/'+p.id,'btn person-tree',FT.icon('family'),'See in the family tree'));
 c.append(tx);const out=[c],r=pic&&FT.photoFrom(p),two=pic?FT.sharing(p).filter(q=>q!==p):[];
 if(r)out.push(el('p','person-cr',two.length?'With '+two.map(q=>q.n).join(' and ')+'. ':'','Photo: ',ext(r.u,'',r.c)));
 return out}

// The picture files are wider than the page itself; r.cap says where the picture sits (left, top, width, height in % of the page)
function closeup(r){const s=FT.slip(r,{pad:26}),m=s.querySelector('img'),[x,y,w,h]=s.querySelector('svg').getAttribute('viewBox').split(' ').map(Number),c=r.cap;
 if(c)Object.assign(m.style,{width:c[2]*r.w/w+'%',height:c[3]*r.h/h+'%',left:(c[0]*r.w-100*x)/w+'%',top:(c[1]*r.h-100*y)/h+'%'});return s}
function evidence(p,s){
 const rs=s?FT.recordsOf(p).filter(r=>r.poly):[];if(!rs.length)return[];
 rs.sort((a,b)=>(b.p===p.key)-(a.p===p.key));
 return[h(rs.length>1?'See the church records':'See the church record'),el('p','person-lead',rs.length>1?'The red outlines show the family’s lines. Tap one to see the whole page.':'The red outline shows the family’s lines. Tap to see the whole page.'),
 el('div','person-recs',...rs.map(r=>{const st=s.steps.find(t=>t.rec===r.id),go='#/records/'+encodeURIComponent(r.id),a=link(go,'person-rec',closeup(r),el('span','pad',el('b','person-rt',r.t),el('span','person-rp',r.yr+' · '+r.pl),!r.sure&&el('span','tag','Likely'),st?.x&&el('span','person-rx',st.x),el('span','person-rk',r.kind.split('. ')[0].replace(/\.$/,'')+'.'),el('span','btn','See the whole page'))),c=el('article','card',a);const cr=FT.credit(r);cr.classList.add('person-credit');c.append(cr);return c}))]}

function born(p,s,clean){
 if(p.stub)return[];
 const when=birth(p),place=D.places[p.pk],c=el('section','card person-born'),b=el('div','pad');
 if(!when&&!p.bp&&!s)return[];
 if(when)b.append(el('p','person-when',when));
 b.append(el('p',p.bp?'person-where':'person-where person-dunno',p.bp||(p.eu?'Somewhere in '+p.eu:'Birthplace not known yet')));
 if(p.ctry&&!p.bp.endsWith(p.ctry))b.append(el('p','person-ct',el('span',p.ctry==='United States'?'person-us':'navy',p.ctry)));
 if(p.bp&&!place&&!FT.birthOf(p).town)b.append(el('p','person-small','We don’t know the town yet.'));
 if(place){const others=D.people.filter(q=>q.pk===p.pk&&q.id!==p.id&&!q.stub).length,go='#/born/'+encodeURIComponent(p.pk);
  if(p.bp!==place.full&&!p.bp.includes(place.n))b.append(el('p','person-small','Shown on the map with '+place.full+'.'));
  const m=el('div','person-map');c.append(m);
  // the map starts once the page is in place, so it can measure itself
  let mm,off=false;const id=requestAnimationFrame(()=>{if(off)return;try{mm=FT.minimap?.(m,{pins:[{k:p.pk,n:others+1,label:place.n,color:FT.HEX[p.fam[0]]||'#eaf6dc',on:true}],routes:[],focus:p.pk,height:190,onPin:()=>location.hash=go})}catch(e){console.warn(e)}if(!mm&&!m.childNodes.length)m.remove()});
  clean.push(()=>{off=true;cancelAnimationFrame(id);mm?.destroy?.()});
  b.append(link(go,'btn lt person-more',others?others+(others>1?' others in the family were':' other in the family was')+' born here':'See this place on the map',FT.icon('next')))}
 c.append(b);return[h('Born'),c]}

function steps(p,s){
 if(s)return s.steps;
 const a=[],b=birth(p),x=death(p),[md,mp]=(p.md||'').split(' in '),sp=FT.spouses(p);
 if(b)a.push({y:b.replace(/^Baptized /,''),t:/^Baptized /.test(b)?'Baptized':'Born',place:p.bp});
 if(p.md)a.push({y:md,t:'Married'+(sp.length===1?' '+first(sp[0]):''),place:p.md.slice(md.length+4)});
 if(x)a.push({y:x,t:'Died',place:p.dp});
 return a.length>1||x||p.md?a:[]}
function life(p,s){
 const a=steps(p,s);if(!a.length)return[];
 const ol=el('ol','person-life');
 for(const t of a){const sail=['ship','crossed','land'].includes(t.k),li=el('li',sail?'person-sea':'',el('span','person-dot',sail?'🚢':''));li.firstChild.setAttribute('aria-hidden','true');
  li.append(el('p','person-y',t.y),el('h3','',t.t));if(t.place&&!t.t.endsWith(t.place))li.append(el('p','person-pl',t.place));if(t.x)li.append(el('p','person-x',t.x));
  if(t.ship)li.append(link('#/trips/'+encodeURIComponent(t.ship),'btn on-dk','See the trip',FT.icon('next')));
  else if(t.k==='crossed'&&p.came||t.k==='land'&&p.came&&!a.some(q=>q.ship))li.append(link('#/trips/'+p.id,'btn on-dk','See the trip',FT.icon('next')));
  else if(t.rec&&FT.record(t.rec))li.append(link('#/records/'+encodeURIComponent(t.rec),'btn on-dk','See the record',FT.icon('next')));
  ol.append(li)}
 return[h(couple(p)&&s?'Their life':'Life story'),ol]}

function about(p,s){
 // people with no story get a short, true summary instead
 const c=el('section','card pad person-about'),pa=FT.parents(p).map(first),sp=FT.spouses(p).filter(q=>!q.stub).map(q=>q.n);
 if(p.stub){const one=/^1 /.test(p.n),who=pa.length?own(list(pa))+(one?' child':' kids'):sp.length?'Married to '+list(sp):p.rel;
  c.append(el('p','person-big',who+'.'),el('p','','We don’t have '+(one||p.g?'a name':'their names')+' yet. If you know, tell Will and he can add '+(one||p.g?'it':'them')+'.'));return[c]}
 if(p===FT.me)c.append(el('p','person-big','Everyone in this tree is shown by how they connect to Will.'));
 else{const kid=p.g==='f'?'daughter':p.g==='m'?'son':'child',l=[];if(pa.length)l.push(own(list(pa))+' '+kid+'.');if(sp.length)l.push('Married to '+list(sp)+'.');c.append(el('p','person-big',l.join(' ')||p.rel+'.'))}
 if(p.note)c.append(el('p','',p.note));
 if(p!==FT.me&&!p.bp&&!birth(p)&&!death(p))c.append(el('p','','We don’t have dates or a birthplace for '+first(p)+' yet. If you know, tell Will and he can add them.'));
 return[c]}

function family(p){
 const out=[],grp=(t,a)=>{if(!a.length)return;const l=el('div','list',...a.map(q=>FT.personRow(q)));out.push(el('h3','person-gh',t),l);
  if(a.length>6){const extra=[...l.children].slice(5);extra.forEach(x=>x.hidden=true);const b=el('button','btn on-dk person-all','Show all '+a.length,FT.icon('down'));b.onclick=()=>{extra.forEach(x=>x.hidden=false);b.remove();extra[0].focus({preventScroll:true})};out.push(b)}};
 const pa=FT.parents(p),sp=FT.spouses(p),ki=FT.kids(p);
 grp(pa.length>1?'Parents':'Parent',pa);grp(sp.length>1?'Partners':'Partner',sp);grp('Brothers and sisters',FT.siblings(p));sp.length>1&&ki.some(k=>FT.parents(k).length>1)?sp.forEach(q=>grp('Kids with '+first(q),ki.filter(k=>k.pa.includes(q.id)))):0;const rest=sp.length>1&&ki.some(k=>FT.parents(k).length>1)?ki.filter(k=>!sp.some(q=>k.pa.includes(q.id))):ki;grp('Kids',rest);
 return out.length?[h('Family'),...out]:[]}

function sources(p){
 const a=sourcesFor(p);if(!a.length)return[];
 return[h('How we know'),FT.srcList(a)]}

FT.screen('person',{tab:'family',title:i=>FT.get(i)?.n||'Not found',render(box,i){
 const p=FT.get(i),clean=[];
 if(!p){box.append(el('section','card pad person-about',el('p','person-big','We couldn’t find that person.'),link('#/find','btn','Search the family')));return}
 const s=storyOf(p);box.append(...header(p,s));
 if(s){if(couple(p))box.append(el('p','person-both','This story is about both '+list([p,...FT.spouses(p).filter(q=>q.key===p.key)].sort((a,b)=>a.id-b.id).map(first))+'.'));box.append(el('p','person-hook',s.hook))}else box.append(...about(p));

 // two of their kids are both in Will's line, so he comes from them twice
 const twice=FT.kids(p).filter(q=>q.direct);if(p.direct&&twice.length>1)box.append(el('section','card pad person-note',el('h3','','You come from '+first(p)+' twice'),el('p','','Two of '+({m:'his',f:'her'}[p.g]||'their')+' kids are both your ancestors: '+list(twice.map(q=>q.n))+'.')));
 const grave=FT.gravePart?.(p,clean),trip=FT.tripPart?.(p);
 const gp=p.stub?[]:FTG.of(p.id);if(gp.length)box.append(h('Photos and records'),FTG.grid(gp));
 box.append(...evidence(p,s),...born(p,s,clean),...life(p,s),...(trip?[h('The trip over'),trip]:[]),...(grave?[h('Buried'),grave]:[]));
 if(s&&p.note)box.append(el('section','card pad person-note',el('h3','','Good to know'),el('p','',p.note)));
 box.append(...family(p),...sources(p));
 box.append(link('#/family/'+p.id,'btn person-go',FT.icon('family'),el('span','',p.stub?'See them in the family tree':'See '+first(p)+' in the family tree')));
 return()=>clean.forEach(f=>f())}});
})();
