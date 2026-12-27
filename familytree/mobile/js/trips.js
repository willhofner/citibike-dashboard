// Trips to America, straight from FTDATA.crossings. #/trips is the list, #/trips/<crossing id> is one trip.
// A person's id or an old ship name (everhard) also opens the right trip.
(()=>{
const{el,icon,d}=FT,C=(d.crossings||[]).map(c=>({...c})),MON='january february march april may june july august september october november december'.split(' ');
const and=a=>a.length<2?a[0]||'':a.slice(0,-1).join(', ')+' and '+a.at(-1),uniq=a=>[...new Set(a)],curl=FT.curl,low=s=>s?s[0].toLowerCase()+s.slice(1):'';
const link=(href,c,...k)=>{const a=el('a',c,...k);a.href=href;if(/^http/.test(href)){a.target='_blank';a.rel='noopener'}return a};
// a written date becomes a first and last possible day (yyyymmdd). Loose wording gives nothing.
const span=t=>{if(!t||/about|around|before|likely|between|spring| or | to /i.test(t))return null;const y=+(t.match(/\d{4}/)||[0])[0];if(!y)return null;
 const m=MON.findIndex(x=>t.toLowerCase().includes(x))+1,q=t.match(/(\d{1,2}),/);if(m&&q)return[y*1e4+m*100+ +q[1],y*1e4+m*100+ +q[1]];if(m)return[y*1e4+m*100+1,y*1e4+m*100+31];return/^\d{4}$/.test(t)?[y*1e4+101,y*1e4+1231]:null};
const ageAt=(b,w)=>{b=span(b);w=span(w);if(!b||!w)return null;const lo=Math.floor((w[0]-b[1])/1e4),hi=Math.floor((w[1]-b[0])/1e4);return lo===hi?lo:null};

// ---- the trips
const tidy=s=>curl(s).replace(/ \(date on the passenger list\)/,''),unknown=s=>!s||/^not known$/i.test(s.trim());
const port=o=>{const p=curl(o.port);if(unknown(p))return{t:'Not known yet',no:1};if(/^Not known, /.test(p))return{t:p.replace(/^Not known, m/,'M'),no:1};const m=p.match(/^(.*?), by way of (\w+)(, .*)?$/);if(m)return{t:m[1]+(m[3]||''),via:m[2]};return{t:p.replace(/, not on record$/,''),no:/not on record/.test(p)}};
const short=o=>{const p=port(o);return p.no&&/^Not/.test(p.t)?'':p.t.replace(/^Most likely /,'').split(',')[0]};
for(const c of C){
 c.go=(c.people||[]).map(FT.get).filter(Boolean);c.likely=new Set(c.people_likely||[]);c.example=c.status==='example'||!c.go.length;
 c.when=tidy(c.to.date)||tidy(c.from.date);c.y=+(c.when.match(/\d{4}/)||[9999])[0];c.known=c.legs.filter(l=>l.known).length;
 const S=/before/i.test(c.when)?'By ':/about|between/i.test(c.when)?'Around ':'';c.head=c.y<9999?S+c.y:'Year not known';c.ord=c.y*1e4+(span(c.when)?.[0]%1e4||(S==='By '?0:S?1300:9999));
 // people who say they were on this ship in their own notes
 c.more=c.ship?FT.people.filter(p=>!C.some(x=>(x.people||[]).includes(p.id))&&new RegExp('\\b(he|she|the family)( \\w+){1,3} on the (ship )?'+c.ship+'\\b|\\bbefore the '+c.ship+' sailed','i').test(p.note)):[];
 const top=c.go[0],l=uniq(c.go.map(p=>p.l));c.t=c.ship?'The '+c.ship:c.example?'By way of '+short(c.to):l.length>1?'The '+top.l+' family':c.go.length>1?and(c.go.map(p=>p.f))+' '+l[0]:top.n;
 c.names=uniq(c.go.map(p=>p.f)).slice(0,6);
 // does it pass this spot? "known" when that leg is on record
 c.near=(a,b)=>{let hit='';for(const g of c.legs)for(const p of[g.pts[0],g.pts.at(-1)])if(p&&Math.abs(p[0]-a)<.1&&Math.abs(p[1]-b)<.13){if(g.known)return'known';hit='usual'}return hit};
 c.row=()=>{const a=link('#/trips/'+c.id,'graves-row',el('span','trips-e','🚢'),el('span','tx',el('b','',c.t),el('small','',c.when||'Date not known')),icon('next'));return a}}
const real=C.filter(c=>!c.example).sort((a,b)=>a.ord-b.ord),examples=C.filter(c=>c.example);
FT.crossings=()=>real;
FT.tripOf=p=>real.find(c=>c.go.includes(p)||c.more.includes(p))||null;
const find=a=>{if(!a)return null;const c=C.find(c=>c.id===a);if(c)return c;if(/^\d+$/.test(a)&&FT.get(a))return FT.tripOf(FT.get(a));return C.find(c=>c.ship&&c.ship.toLowerCase()===a.toLowerCase())||null};
const PROOF={documented:'On record',partly:'Partly on record',typical:'The usual way, not on record',example:'Example, not our family'};
const proof=c=>el('span',c.status==='documented'&&!c.example?'person-ok':'tag',PROOF[c.example?'example':c.status]||PROOF.typical);

// ---- small pieces
const SHIP='<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="322" cy="44" r="19" fill="#ffd25e"/><path d="M0 118q25-9 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V150H0z" fill="#2a5a95"/><g><path d="M118 99h132q18-1 30-9-6 32-30 36H140q-17-6-22-27z" fill="#b9793f"/><path d="M119 101h140l-3 6H121z" fill="#eaf6dc"/><g fill="#f6efdc"><path d="M139 95q15-15 6-34h32q11 18-1 34z"/><path d="M147 57q11-12 5-26h21q8 14 0 26z"/><path d="M187 95q17-18 6-40h37q12 21-1 40z"/><path d="M194 51q14-15 6-33h23q10 17 1 33z"/><path d="M239 94q4-28-2-46 18 26 42 41z"/></g><path d="M223 18q9-6 17 0t15-2q-7 9-15 8t-17 0z" fill="#ff9a85"/></g><path d="M0 131q25-9 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V150H0z" fill="#3b76bb"/></svg>';
const sea=()=>{const s=el('div','trips-sea');s.innerHTML=SHIP;return s};
const age=(p,c)=>ageAt(p.bd,tidy(c.to.date)||tidy(c.from.date));
const row=(p,c,on)=>{const a=age(p,c),b=el('span','');b.append(el('span','born-l',FT.relOf(p)));if(a!==null)b.append(el('span','born-l',a<1?'Not yet 1 year old':a+(a===1?' year':' years')+' old'));if(c.likely.has(p.id))b.append(el('span','born-l','Most likely on board'));const r=FT.personRow(p,b);r.classList.add('trips-p');r.querySelector('.bg').querySelectorAll('span').forEach(x=>x.textContent==='🚢'&&x.remove());if(on)r.classList.add('on');return r};
const ends=c=>{const f=port(c.from),t=port(c.to),box=(k,p,date)=>el('div','trips-end'+(p.no?' no':''),el('span','k',k),el('b','',p.t),p.via&&el('span','',(p.via==='Bremerhaven'?'From the harbor at ':'By way of ')+p.via),date&&el('span','',date));
 return el('div','trips-ends',box(c.example?'Leaves':'Left from',f,tidy(c.from.date)),el('span','trips-arrow',icon('next')),box(c.example?'Reaches':'Reached',t,tidy(c.to.date)))};

// ---- the list
const card=(c,on)=>{const a=link('#/trips/'+c.id,'card trips-c'+(c.ship?' ship':'')+(on?' on':''));if(!c.example)a.style.setProperty('--f',FT.HEX[c.go[0].fam[0]]);
 if(c.ship)a.append(sea());
 a.append(el('span','trips-b',el('h3','',c.t),el('span','trips-w',c.ship?and(uniq(c.go.map(p=>p.l)).slice(0,3))+' families'.replace(/ies$/,uniq(c.go.map(p=>p.l)).length>1?'ies':'y'):uniq(c.go.map(p=>p.l)).length>1?and(c.names):c.example?'Some families from the same area came this way.':'Ship not known yet'),
  !c.example&&el('span','trips-avs',...c.go.slice(0,6).map(FT.avatar)),ends(c),
  el('span','trips-tags',c.days?el('b','',c.days+' days at sea'):null,c.passengers?el('b','',c.passengers+' on board'):null,proof(c)),el('span','btn',c.example?'See this way':'See the trip',icon('next'))));return a};
function list(box,arg){
 const want=arg&&FT.get(arg),came=FT.people.filter(p=>p.came),dir=came.filter(p=>p.direct).length,ships=real.filter(c=>c.ship).sort((a,b)=>b.known-a.known).map(c=>'the '+c.ship);
 if(arg)box.append(el('p','trips-miss',want?`We don’t have the trip for ${want.n} yet. Here are the ones we do have.`:'We couldn’t find that trip. Here are all of them.'));
 box.append(el('p','trips-in',`${came.length} people in the tree came over from Europe, and ${dir} of them are your direct ancestors. We know ${ships.length===1?'one ship':ships.length+' ships'} by name: ${and(ships)}.`));
 const ol=el('ol','trips-tl');let li,cur;for(const c of real){if(c.head!==cur){cur=c.head;li=el('li','',el('h2','',cur));ol.append(li)}li.append(card(c))}box.append(ol);
 const on=new Set(real.flatMap(c=>[...c.go,...c.more])),rest=came.filter(p=>!on.has(p)).sort((a,b)=>b.direct-a.direct||a.row-b.row);
 if(rest.length)box.append(el('section','born-sec',el('div','born-h',el('h2','','They came over too'),el('span','born-n',rest.length)),el('p','born-fine','We don’t have the story of their trip yet.'),FT.long(rest,p=>FT.personRow(p),6)));
 if(examples.length)box.append(el('h2','sec','What about '+short(examples[0].to)+'?'),...examples.map(c=>{const a=card(c);a.classList.add('trips-ex');return a}))}

// ---- one trip
const MODE={wagon:['🐴','By wagon'],walk:['🥾','On foot'],foot:['🥾','On foot'],river:['⛵','By river'],canal:['🛶','By canal boat'],sea:['🚢','By sea'],rail:['🚂','By train']};
const placeNear=(q,r=.06)=>Object.values(d.places).map(p=>[Math.hypot(p.lat-q[0],(p.lon-q[1])*.75),p.n]).filter(x=>x[0]<r).sort((a,b)=>a[0]-b[0])[0]?.[1]||'';
function trip(box,c,want){
 let m=null,raf=0;const color=c.example?'#eaf6dc':FT.HEX[c.go[0].fam[0]];
 const stat=(a,b)=>el('div','',el('b','',a),el('span','',b)),st=el('div','trips-st',!!c.days&&stat((c.id.startsWith('everhard')||c.example?'About ':'')+c.days,'days at sea'),!!c.passengers&&stat(String(c.passengers),'people on board'));
 box.append(el('div','card trips-page',c.ship||c.example?sea():'',el('div','pad',el('h2','',c.t),c.type&&el('p','trips-sub',curl(c.type)+(c.captain?'. Captain '+c.captain:'')),!c.ship&&el('p','trips-sub',c.example?'':'Ship not known yet'),el('p','trips-pf',proof(c)),ends(c),!!st.childNodes.length&&st)));
 if(c.text)box.append(el('p','trips-text',curl(c.text)));
 if(c.go.length){const sure=c.go,s=d.ships&&Object.values(d.ships).find(s=>c.ship&&s.title.includes(c.ship)),l=el('div','list',...sure.map(p=>row(p,c,p===want)));box.append(el('h2','sec',c.ship?'Who was on board':'Who came'),l);
  if(c.more.length)box.append(el('h3','trips-h3','Also on board'),el('div','list',...c.more.map(p=>row(p,c,p===want))))
  // relatives on the ship's list who aren't in the tree
  const names=(s?.family||[]).filter(n=>!FT.byKey(n)&&!c.more.some(p=>n.startsWith(p.f+' ')&&(n.includes(p.l.slice(0,3)))));if(names.length)box.append(el('p','trips-after','On the ship’s list too: '+and(names)+'.'));}
 // the way, leg by leg
 const legs=c.legs,mb=el('div','trips-map'),lab=el('p','trips-lab'),pv=el('button','trips-pn',icon('back')),nx=el('button','trips-pn',icon('next')),all='The whole way',bar=el('div','trips-bar',pv,lab,nx),stick=el('div','trips-stick',mb,bar),ol=el('ol','trips-steps');let at=-1;
 pv.type=nx.type='button';pv.setAttribute('aria-label','Step before');nx.setAttribute('aria-label','Next step');lab.setAttribute('role','status');
 const some=legs.some(l=>l.known)&&legs.some(l=>!l.known),every=legs.every(l=>l.known);
 box.append(el('h2','sec','The way over'),el('p','trips-leg',every?'Every part of this trip was written down.':some?el('span','',el('i','trips-ln'),'Known'):'No one wrote down the way they came. Dashed lines show how most families went.',some?el('span','',el('i','trips-ln d'),'The usual way'):null),stick,ol);
 const pick=(i,scroll)=>{at=i;[...ol.children].forEach((x,j)=>{const b=x.firstChild;x.classList.toggle('on',j===i);b.setAttribute('aria-pressed',j===i)});const L=legs[i];lab.replaceChildren(L?el('b','',`${i+1} of ${legs.length}`):'',L?' '+curl(L.name):all);pv.disabled=i<0;nx.disabled=i>=legs.length-1;
  m?.light(i);m?.focus(L?L.pts:'all');if(L)m?.play();if(scroll&&L){const li=ol.children[i],y=li.getBoundingClientRect().top+scrollY-(60+stick.offsetHeight+16);scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}};
 pv.onclick=()=>pick(at-1,true);nx.onclick=()=>pick(at+1,true);
 legs.forEach((g,i)=>{const[e,t]=MODE[g.mode]||['•',g.mode],b=el('button','',el('span','trips-ic',e),el('span','tx',el('span','trips-mode',t+(g.known?'':some?', the usual way':'')),el('b','',curl(g.name)),g.text&&el('span','trips-tx',curl(g.text))));b.firstChild.setAttribute('aria-hidden','true');b.type='button';b.setAttribute('aria-pressed','false');b.onclick=()=>pick(at===i?-1:i);ol.append(el('li',g.known?'':'d',b))});
 const first=legs[0]?.pts[0],last=legs.at(-1)?.pts.at(-1),pins=[],add=(k,q,label,on)=>{if(q&&q[0]!=null&&label&&!pins.some(p=>Math.hypot(p.lat-q[0],p.lon-q[1])<.04))pins.push({k,lat:q[0],lon:q[1],label,color,on})};
 const cut=(n,i)=>/ to /.test(n)?n.split(' to ')[i]:'';
 // the two ports come first, so their names win when the map is zoomed out
 add('t-port',[c.from.lat,c.from.lon],port(c.from).via||short(c.from),true);add('t-land',[c.to.lat,c.to.lon],short(c.to),true);
 add('t-from',first,placeNear(first)||cut(legs[0].name,0));add('t-to',last,placeNear(last)||cut(legs.at(-1).name,1));
 raf=requestAnimationFrame(()=>{if(!FT.minimap||!legs.length){stick.hidden=true;return}try{m=FT.minimap(mb,{pins,routes:legs.map(g=>({p:g.pts,dash:!g.known,color})),focus:'all',height:innerHeight<700?190:250})}catch(e){console.error(e);stick.hidden=true}});
 pick(-1);
 const s=c.ship&&d.ships&&Object.entries(d.ships).find(([k,s])=>s.title.includes(c.ship));
 if(s)box.append(el('h2','sec','What we know'),el('ul','trips-facts',...s[1].facts.map(f=>el('li','',f))),el('div','trips-links',link('/familytree/map/#'+s[0],'btn on-dk','Full passenger list')));
 if(c.src?.length)box.append(el('h2','sec','Where this comes from'),FT.srcList(c.src));
 box.append(link('#/trips','btn trips-ol trips-all','All trips to America'));
 return()=>{cancelAnimationFrame(raf);m?.destroy?.()}}

// the card on a person's page
FT.tripPart=p=>{const c=FT.tripOf(p);if(!c)return null;const f=short(c.from),t=short(c.to);
 return link('#/trips/'+p.id,'places-trips person-trip',el('span','e','🚢'),el('span','tx',el('b','',c.ship?(c.likely.has(p.id)?'Most likely on the ':'On the ')+c.ship:'Trip to America'),el('span','',[f&&'From '+(port(c.from).no?'most likely ':'')+f,t&&'to '+(port(c.to).no?'most likely ':'')+t].filter(Boolean).join(' ')+(c.when?'. '+c.when:'')+'.')),icon('next'))};
FT.screen('trips',{title:a=>{const c=find(a);return c?c.ship?'The '+c.ship:c.example?c.t:'Trip to America':'Trips to America'},tab:'born',render:(box,a)=>{const c=find(a);return c?trip(box,c,/^\d+$/.test(a)&&FT.get(a)):list(box,a)}});
})();
