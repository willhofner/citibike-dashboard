// Trips to America: who came over, when, from which village. Years come from data.js; only the short notes are written here.
(()=>{
const {el,icon,d}=FT,MON='january february march april may june july august september october november december'.split(' ');
const and=a=>a.length<2?a[0]||'':a.slice(0,-1).join(', ')+' and '+a.at(-1);
// a written date becomes a first and last possible day (yyyymmdd). Loose wording ("around", "before", "likely") gives nothing.
const span=t=>{if(!t||/about|around|before|likely|between| or /i.test(t))return null;const y=+(t.match(/\d{4}/)||[0])[0];if(!y)return null;
 const m=MON.findIndex(x=>t.toLowerCase().includes(x))+1,q=t.match(/(\d{1,2}),/);if(m&&q)return[y*1e4+m*100+ +q[1],y*1e4+m*100+ +q[1]];if(m)return[y*1e4+m*100+1,y*1e4+m*100+31];
 return/last three months/i.test(t)?[y*1e4+1001,y*1e4+1231]:/fall/i.test(t)?[y*1e4+901,y*1e4+1231]:/^\d{4}$/.test(t)?[y*1e4+101,y*1e4+1231]:null};
const ageAt=(b,w)=>{b=span(b);w=span(w);if(!b||!w)return null;const lo=Math.floor((w[0]-b[1])/1e4),hi=Math.floor((w[1]-b[0])/1e4);return lo===hi?lo:null};
// the step that says when someone came. "Got land in Ohio" is not a landing, so it doesn't count.
const stepOf=p=>{const s=(FT.story(p)?.steps||[]).filter(x=>['crossed','ship','land'].includes(x.k)&&!/^Got land/.test(x.t));return s.find(x=>x.k==='land')||s.find(x=>x.k==='crossed')||s[0]||null};
const yearOf=p=>{const y=stepOf(p)?.y||'';return/before/i.test(y)?0:+(y.match(/\d{4}/)||[0])[0]};
// Extra words for each trip, looked up by one traveler's id. to: where they settled. rt: only routes that really match. src: title of a source.
const INFO={
 213:{when:'Left for Ohio in 1833',to:['eg'],rt:['al'],say:'The year is on John’s record. We’re going by that for Anna and Herman too. A daughter was born in Ohio in 1835, which fits.',src:['Oldenburg emigrants: John Albers']},
 207:{when:'Landed September 16, 1834',to:['eg'],rt:['ev','inl']},
 205:{when:'Landed in Baltimore in the last three months of 1834',to:['eg'],rt:['co','inl'],say:'A German list says Franz and Catherine left with three kids. Johann was only about one.',src:['Oldenburg emigrants: Franz Winner and Carl Hoyng','Damme emigrant list']},
 247:{t:'The Holscher family',when:'Came to America in 1835',to:['mi'],say:'All three came the same year. We don’t know if they were on the same ship. The Ostbevern list says Christina came to Minster. Henrich may have been her second husband.',src:['Ostbevern emigrant list']},
 251:{when:'Came to Ohio in 1837',say:'They came with a son and the son’s family. Friedrich was a tenant farmer in Germany.'},
 243:{when:'Came to America in 1838',first:'ci',to:['fl'],rt:['bo','no'],say:'He married Gertrud Meyer in Cincinnati the next year. She was born about 5 miles from his hometown.',src:['Oldenburg emigrants: Christopher Boerger']},
 245:{when:'Came to America in 1839',first:'ci',to:['fl'],rt:['ei','no'],say:'He left Germany without official permission. His first stop was a farm job in Cincinnati, and his parents came the next year.',src:['Ostbevern emigrant list']},
 253:{when:'Came to America in 1840',to:['fl'],say:'Their son George had come the year before.',src:['Ostbevern emigrant list']},
 257:{t:'The Bensmann family',when:'Came to America in 1842',to:['mi'],say:'Catharina came the same year as her parents, Herman and Maria. She later married Bernard Holscher.',src:['Ostbevern emigrant list']},
 211:{when:'Came to Ohio around 1845',to:['eg'],say:'Their daughter Mary was born in Ohio on May 13, 1845, so they were here by then.'},
 209:{when:'Here by 1833, most likely',to:['mi'],say:'He got land in Minster in 1833. When he came over isn’t written down.'},
 210:{when:'Here by about 1840',to:['mi'],say:'Her son Herman was born in Minster in January 1840. Some records say 1839. We don’t know if she and Joseph came over together.'},
 244:{when:'Came before 1839',first:'ci',to:['fl'],say:'Her parents came in 1837. We don’t know if she was with them.'},
 246:{when:'Came before November 1841',to:['fl'],say:'She was in America before she married George Eilerman on November 16, 1841.',src:['Oldenburg emigrants: the Sprocks']},
 180:{when:'Came before 1918',to:['au'],rt:['ho'],likely:1,say:'He’s only likely from Nagycenk. That comes from one list of immigrants, and it doesn’t name his wife or kids.',src:['Burials by hometown, Illinois']},
 181:{when:'Came before 1918',to:['au'],rt:['ho'],likely:1,say:'She’s only likely from Nagycenk. She’s probably the Rosalia listed right after Louis. We don’t know if they came over together.',src:['Burials by hometown, Illinois']}};
// family who came in the same year go in one group; people without a year stand alone
const came=FT.people.filter(p=>p.came),trips=[];
{const left=new Set(came);for(const p of came){if(!left.has(p))continue;left.delete(p);const y=yearOf(p),g=[p];if(y)for(const q of g)for(const r of [...FT.parents(q),...FT.spouses(q),...FT.kids(q)])if(left.has(r)&&yearOf(r)===y){left.delete(r);g.push(r)}
 g.sort((a,b)=>a.row-b.row||(a.g==='f')-(b.g==='f'));const i=INFO[g.map(p=>p.id).find(k=>INFO[k])]||{};
 const last=[...new Set(g.map(p=>p.l))];trips.push({y,g,i,ship:g.map(FT.shipOf).find(Boolean)||'',t:i.t||(g.length<2?g[0].n:last.length===1?(g.length===2?and(g.map(p=>p.f))+' '+last[0]:'The '+last[0]+' family'):and(g.map(p=>p.n))),
  ord:Math.max(...g.map(p=>span(stepOf(p)?.y)?.[0]||y*1e4+9999))})}
 const u=Object.keys({209:0,210:0,244:0,246:0}).map(Number).concat(180,181),r=t=>{const k=u.indexOf(t.g[0].id);return k<0?99:k};
 trips.sort((a,b)=>!a.y-!b.y||(a.y?a.ord-b.ord:r(a)-r(b)))}
const place=k=>d.places[k],full=k=>place(k).full;
const vill=(k,likely)=>{const a=el('a','navy trips-v',(likely?'Likely ':'')+place(k).n);a.href='#/born/'+k;a.setAttribute('aria-label',(likely?'Likely from ':'From ')+full(k)+'. See who was born there');a.append(icon('next'));return a};
const fact=(k,...v)=>el('div','trips-f',el('dt','',k),el('dd','',...v));
const link=(href,txt,c='btn lt')=>{const a=el('a',c,txt);a.href=href;if(/^http/.test(href)){a.target='_blank';a.rel='noopener'}return a};
const bornIn=p=>{const w=p.pk?place(p.pk).full:p.bp;return!p.pk?(w?'Born in '+(w==='Germany'?w:'the '+w)+'. Town not known yet':'Birthplace not known yet'):p.sure||p.pk!=='na'?'Born in '+w:'Likely born in '+w};
const row=(p,on)=>{const a=ageAt(p.bd,stepOf(p)?.y),r=FT.personRow(p);r.classList.add('trips-p');r.querySelector('.bg')?.remove();if(on)r.classList.add('on');const x=r.querySelector('.tx');x.append(el('small','',(a!==null?a+' years old when '+(p.g==='f'?'she':'he')+' landed. ':'')+bornIn(p)));if(/likely/i.test(stepOf(p)?.y||''))x.append(el('small','','The year is likely, not certain'));return r};
const map=(box,t,h,only)=>{if(!FT.minimap)return null;const color=t.g[0].fam[0],pk=[...new Set(t.g.map(p=>p.pk).filter(Boolean))],rt=(only||t.i.rt||[]).filter(r=>d.routes[r]),stop=rt.some(r=>r==='ev')?['br','ba']:rt.includes('co')?['ba']:[],ks=only?stop:[...new Set([...pk,...stop,...(t.i.first?[t.i.first]:[]),...(t.i.to||[])])];
 if(!ks.length)return null;const m=el('div','trips-map');box.append(m);
 try{const o=FT.minimap(m,{pins:ks.map(k=>({k,label:(t.i.likely&&pk.includes(k)?'Likely ':'')+place(k).n,color:FT.HEX[color],on:pk.includes(k)})),routes:rt,focus:'all',height:h,onPin:k=>{if(!place(k).stop)FT.go('born',k)}});
  box.append(el('p','trips-n',!rt.length?'No one wrote down the way they came, so there’s no line.':rt[0]==='ev'?'The line is rough. No one wrote down the exact route.':'The line is only a rough guess at the way.'));return o}catch(e){console.error(e);m.remove();return null}};
const SHIP='<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="322" cy="44" r="19" fill="#ffd25e"/><path d="M0 118q25-9 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V150H0z" fill="#2a5a95"/><g><path d="M118 99h132q18-1 30-9-6 32-30 36H140q-17-6-22-27z" fill="#b9793f"/><path d="M119 101h140l-3 6H121z" fill="#eaf6dc"/><g fill="#f6efdc"><path d="M139 95q15-15 6-34h32q11 18-1 34z"/><path d="M147 57q11-12 5-26h21q8 14 0 26z"/><path d="M187 95q17-18 6-40h37q12 21-1 40z"/><path d="M194 51q14-15 6-33h23q10 17 1 33z"/><path d="M239 94q4-28-2-46 18 26 42 41z"/></g><path d="M223 18q9-6 17 0t15-2q-7 9-15 8t-17 0z" fill="#ff9a85"/></g><path d="M0 131q25-9 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V150H0z" fill="#3b76bb"/></svg>';
const sea=()=>{const s=el('div','trips-sea');s.innerHTML=SHIP;return s};
const stats=()=>{const s=el('div','trips-st');[['151','people on board'],['About 11','weeks at sea']].forEach(([a,b])=>s.append(el('div','',el('b','',a),el('span','',b))));return s};

function list(box,arg){
 const n=trips.filter(t=>t.y).flatMap(t=>t.g).length,ys=trips.filter(t=>t.y).map(t=>t.y),want=arg&&FT.get(arg),hit=want&&trips.find(t=>t.g.includes(want));let open=null,m=null;
 box.append(el('p','trips-in',`${came.length} people in your family line came over from Europe. We know the year for ${n} of them, from ${Math.min(...ys)} to about ${Math.max(...ys)}.`),el('p','trips-key',el('i'),'A dashed edge means not confirmed yet'));
 if(arg&&!hit)box.append(el('p','trips-miss',want?`We don’t have a trip to America for ${want.n}. Here’s everyone we do have.`:'We couldn’t find that trip. Here are all of them.'));
 const shut=()=>{if(!open)return;m?.destroy?.();m=null;open.more.replaceChildren();open.more.hidden=true;open.c.classList.remove('on');open.b.setAttribute('aria-expanded','false');open.b.firstChild.data='See the trip';open=null};
 const show=(c,p)=>{shut();const{t,more,b}=c;more.hidden=false;c.c.classList.add('on');b.setAttribute('aria-expanded','true');b.firstChild.data='Close';open=c;
  more.append(el('div','list',...t.g.map(q=>row(q,q===p))));if(t.i.say)more.append(el('p','trips-say',t.i.say));m=map(more,t,230);
  const s=(t.i.src||[]).map(x=>d.sources.find(q=>q.t===x)).filter(Boolean);if(s.length)more.append(el('h4','','Where this comes from'),...s.map(q=>link(q.u,q.t,'trips-src')))};
 const card=t=>{const c=el('article','card trips-c'+(t.ship?' ship':'')),pk=[...new Set(t.g.map(p=>p.pk).filter(Boolean))],o={t,c};c.style.setProperty('--f',FT.HEX[t.g[0].fam[0]]);
  if(t.ship){const h=el('a','trips-hero',sea(),el('div','trips-ht',el('h3','','The Everhard'),el('p','','The one ship we know by name')));h.href='#/trips/'+t.ship;c.append(h)}
  const p=el('div','trips-b'),av=el('div','trips-avs',...t.g.map(FT.avatar)),w=t.g.length>2||t.i.t?and(t.g.map(q=>q.f)):'',from=pk.length?pk.map(k=>vill(k,t.i.likely)):[(t.g.map(q=>q.bp).find(Boolean)||'')?t.g[0].bp+'. Town not known yet':'Birthplace not known yet'];
  p.append(el('div','trips-hd',el('div','',el('h3','',t.t),el('p','',t.i.when||stepOf(t.g[0])?.y||'Year not known')),t.g.length<2&&av));if(t.g.length>1)p.append(av);if(w)p.append(el('p','trips-w',w));
  if(t.ship)p.append(el('p','trips-w','They came with their little boy, Clemens. Carl’s sister Rebecca and her family were on board too.'));
  const to=t.i.to?t.i.to.map(full):['Ohio. Town not known yet'];
  p.append(el('dl','',fact('From',...from),t.i.first&&fact('First stop',full(t.i.first)),fact('Settled in',and(to)),fact('Ship',t.ship?d.ships[t.ship].title.split(',')[0]:'Not known yet')));
  o.more=el('div','trips-m');o.more.hidden=true;o.b=el('button','btn'+(t.ship?' lt':''),'See the trip',icon('down'));o.b.setAttribute('aria-expanded','false');
  o.b.onclick=()=>{if(open===o){shut();history.replaceState(history.state,'','#/trips');return}const y=c.getBoundingClientRect().top;show(o);history.replaceState(history.state,'','#/trips/'+t.g[0].id);scrollBy(0,c.getBoundingClientRect().top-y)};
  p.append(o.more,el('div','trips-go',t.ship&&link('#/trips/'+t.ship,'Story of the ship','btn'),o.b));c.append(p);t.o=o;return c};
 const ol=el('ol','trips-tl');let li,cur=null;for(const t of trips){if(t.y!==cur){cur=t.y;li=el('li',t.y?'':'q',el('h2','',t.y?(/around/i.test(stepOf(t.g[0]).y)?'Around ':'')+t.y:'Year not known'),!t.y&&el('p','trips-un','They came over too, but we haven’t found the year.'));ol.append(li)}li.append(card(t))}
 box.append(ol);
 let raf;if(hit){show(hit.o,want);raf=requestAnimationFrame(()=>{raf=requestAnimationFrame(()=>scrollTo(0,hit.o.c.getBoundingClientRect().top+scrollY-(document.getElementById('top').offsetHeight+14)))})}
 return()=>{cancelAnimationFrame(raf);m?.destroy?.()}}

const KIN={'Clemens Hoyng':'Carl and Margaretha’s little boy','Rebecca Hoyng Gudenkauf':'Carl’s sister','Dominic Gudenkauf':'Rebecca’s husband','Clemens Gudenkauf':'Rebecca and Dominic’s son'};
function ship(box,k){
 const s=d.ships[k],t=trips.find(x=>x.ship===k),src=d.sources.find(x=>/Passenger list of the Everhard/.test(x.t));
 const top=el('div','card trips-page',sea(),el('div','pad',el('h2','',s.title),el('p','trips-sub','Bremen, Germany to Baltimore, Maryland'),stats()));box.append(top);
 box.append(el('h2','sec','Family on board'));const l=el('div','list');
 for(const n of s.family){const p=FT.byKey(n);if(p){l.append(row(p));continue}const a=el('span','av',n[0]+n.split(' ').at(-1)[0]);a.style.background=FT.HEX.W;a.setAttribute('aria-hidden','true');l.append(el('div','prow trips-p',a,el('span','tx',el('b','',n),el('small','',KIN[n]||'Family'))))}
 box.append(l,el('p','trips-after','Carl and Margaretha’s daughter Carolina was born in Ohio. She married Johann Winner.'));
 box.append(el('h2','sec','The way over'));const mb=el('div','');box.append(mb);const m=map(mb,t,300,['ev']);if(!m&&!mb.children.length)mb.append(el('p','','From Bremen, up around Scotland and Ireland, down toward the Azores, and on to Baltimore.'));
 box.append(el('h2','sec','What we know'));box.append(el('ul','trips-facts',...s.facts.map(f=>el('li','',f))));
 box.append(el('h2','sec','See the names'),el('div','trips-links',link('/familytree/map/#everhard','Full passenger list','btn on-dk'),src&&link(src.u,'The ship’s own list, typed up','btn trips-ol'),link('#/trips','All trips to America','btn trips-ol')));
 return()=>m?.destroy?.()}

FT.screen('trips',{title:a=>d.ships[a]?'The Everhard':'Trips to America',tab:'born',render:(box,a)=>d.ships[a]?ship(box,a):list(box,a)});
})();
