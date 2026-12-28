// Buried: a map of the cemeteries (#/graves), then each one with who rests there (#/graves/<key>).
(()=>{
const{el,icon,HEX,FAM}=FT,plural=(n,a,b)=>n+' '+(n===1?a:b),ext=(h,c,...k)=>{const a=el('a',c,...k);a.href=h;a.target='_blank';a.rel='noopener';return a},link=(h,c,...k)=>{const a=el('a',c,...k);a.href=h;return a};
const all=()=>[...FT.cemeteries().values()].filter(c=>c.who.length).sort((a,b)=>b.who.length-a.who.length||a.n.localeCompare(b.n));
// town names for a map that zooms in this close
const towns=()=>Object.values(FT.d.places).filter(p=>!p.stop&&!FT.EURO.has((p.full||'').split(', ').at(-1))).map(p=>[p.n,p.lat,p.lon,24,900]);
const map=(host,o)=>{try{return FT.minimap?.(host,{refs:towns(),max:900,...o})||null}catch(e){console.error(e);return null}};
const pin=(c,n,on,color)=>({k:c.k,lat:c.lat,lon:c.lon,label:FT.curl(c.n).replace(/ (Catholic )?Cemetery$/,''),n,on,color});
const years=p=>p.yr||(p.dd?'d. '+p.dd:'Dates not known yet');
const row=p=>FT.personRow(p,el('span','',el('span','born-l',years(p)),el('span','born-l',FT.relOf(p))));
const goTo=(c,k)=>ext(FT.directions(c),'btn '+(k||''),c.lat?'Directions':'Look it up on a map',el('i','graves-out','↗'));
// one line for a cemetery, used on town pages too
FT.graveRow=c=>{const a=link('#/graves/'+c.k,'graves-row',el('span','graves-n',String(c.who.length)),el('span','tx',el('b','',FT.curl(c.n)),el('small','',c.t||'Town not known yet')),icon('next'));a.setAttribute('aria-label',c.n+', '+(c.t||'town not known yet')+', '+plural(c.who.length,'person','people'));return a};
const st={fam:'',view:'home'};
const within=(a,b)=>Math.hypot((a.lat-b.lat)*69,(a.lon-b.lon)*53);

function overview(box){
 const list=all(),pinned=list.filter(c=>c.lat),big=pinned[0],near=pinned.filter(c=>big&&within(c,big)<10),far=pinned.filter(c=>!near.includes(c));
 // one button per area: the cluster around the biggest cemetery, then each far-off town
 const views=[['home',(big?.t||'').split(',')[0],near.slice(0,5).map(c=>c.k)],...[...new Set(far.map(c=>c.t))].map(t=>[t,far.filter(c=>c.t===t).reduce((n,c)=>n+c.who.length,0)]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([t])=>t).map(t=>[t,t.split(',')[0],far.filter(c=>c.t===t).map(c=>c.k)]),['all','All',pinned.map(c=>c.k)]];
 let m=null;const mb=el('div','born-map'),vb=el('div','born-views'),wrap=el('div','born-mapwrap',mb,vb),chips=el('div','chips'),body=el('div');
 vb.setAttribute('role','group');vb.setAttribute('aria-label','Move the map');chips.setAttribute('role','group');chips.setAttribute('aria-label','Family');
 const focus=()=>m?.focus?.((views.find(v=>v[0]===st.view)||views[0])[2]);
 views.forEach(([v,t])=>{const b=el('button','born-view',t);b.type='button';b.setAttribute('aria-pressed',st.view===v);b.onclick=()=>{st.view=v;[...vb.children].forEach(x=>x.setAttribute('aria-pressed',x===b));focus()};vb.append(b)});
 [['','All families'],...Object.entries(FAM)].forEach(([f,t])=>{const b=el('button','chip',t);b.type='button';if(f)b.style.setProperty('--c',HEX[f]);b.setAttribute('aria-pressed',st.fam===f);b.onclick=()=>{st.fam=f;[...chips.children].forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};chips.append(b)});
 box.append(FT.placeTabs(1),views2(0),wrap,chips,body);
 function draw(){const mine=c=>c.who.filter(p=>!st.fam||p.fam.includes(st.fam)),L=list.map(c=>[c,mine(c)]).filter(x=>x[1].length).sort((a,b)=>b[1].length-a[1].length),on=L.filter(x=>x[0].lat),off=L.filter(x=>!x[0].lat),n=L.reduce((s,x)=>s+x[1].length,0);
  m?.destroy?.();mb.replaceChildren();wrap.hidden=!on.length;
  m=on.length?map(mb,{pins:on.map(([c,w])=>pin(c,w.length,false,st.fam?HEX[st.fam]:undefined)),height:Math.round(Math.min(400,Math.max(240,innerHeight*.42))),focus:(views.find(v=>v[0]===st.view)||views[0])[2],onPin:k=>FT.go('graves',k)}):null;if(!m)wrap.hidden=true;
  body.replaceChildren(el('p','born-sum',n?el('b','','We know the grave of '+plural(n,'person','people')):'We don’t know any graves for this family yet',n?`, in ${plural(L.length,'cemetery','cemeteries')}. Tap a pin or a name.`:'.'));
  const cards=on.map(([c,w])=>card(c,w));body.append(el('div','graves-cards',...cards));
  if(off.length)body.append(el('section','born-sec',el('div','born-h',el('h2','','Not on the map yet'),el('span','born-n',off.length)),el('div','list',...off.map(([c,w])=>FT.graveRow({...c,who:w})))))}
 draw();return()=>m?.destroy?.()}
// By cemetery | By person
const views2=on=>{const n=el('nav','graves-seg',...[['By cemetery','#/graves'],['By person','#/graves/list']].map(([t,h],i)=>{const a=link(h,'',t);if(i===on)a.setAttribute('aria-current','page');return a}));n.setAttribute('aria-label','How to list the graves');return n};
// everyone with a known grave in one list, oldest first (#/graves/list)
const NOTE={274:'She was the very first person buried in this cemetery, two years before it officially opened, says the Fort Loramie Historical Association.'},ls={fam:'',sort:'old'};
function people(box){const yr=p=>+((p.dd||'').match(/\d{4}/)||[0])[0],t=p=>Date.parse(p.dd)||Date.UTC(yr(p),0,1),byT=(a,b)=>yr(a)-yr(b)||t(a)-t(b),at=new Map;all().forEach(c=>c.who.forEach(p=>at.set(p,c)));
 const chips=el('div','chips'),sorts=el('div','graves-seg'),body=el('div'),where=p=>{const c=at.get(p);return FT.curl(c.n)+(c.t?', '+c.t:'')},line=(p,sub)=>{const r=FT.personRow(p,el('span','',el('span','born-l',sub)));r.classList.add('graves-pr');r.append(el('b','graves-y',String(yr(p)||'')));return r};
 const group=(host,o,k,set)=>o.forEach(([v,x])=>{const b=el('button',host===chips?'chip':'',x);b.type='button';if(host===chips&&v)b.style.setProperty('--c',HEX[v]);b.setAttribute('aria-pressed',ls[k]===v);b.onclick=()=>{ls[k]=v;[...host.children].forEach(q=>q.setAttribute('aria-pressed',q===b));draw()};host.append(b)});
 chips.setAttribute('role','group');chips.setAttribute('aria-label','Family');sorts.setAttribute('role','group');sorts.setAttribute('aria-label','Sort by');
 group(chips,[['','All families'],...Object.entries(FAM)],'fam');group(sorts,[['old','Oldest'],['new','Newest'],['az','Name']],'sort');box.append(FT.placeTabs(1),views2(1),chips,sorts,body);
 const sec=(h,l,f)=>el('section','born-sec',el('div','born-h',el('h2','',h),el('span','born-n',l.length)),el('div','list',...l.map(f)));
 function draw(){const mine=p=>!ls.fam||p.fam.includes(ls.fam),w=[...at.keys()].filter(mine),dated=w.filter(yr).sort(byT),none=w.filter(p=>!yr(p)),L=ls.sort==='new'?[...dated].reverse():ls.sort==='az'?[...w].sort((a,b)=>a.l.localeCompare(b.l)||a.f.localeCompare(b.f)):dated,key=p=>ls.sort==='az'?p.l[0]||'?':Math.floor(yr(p)/10)*10+'s',g=new Map,first=dated[0];
  L.forEach(p=>{const k=key(p);if(!g.has(k))g.set(k,[]);g.get(k).push(p)});const un=FT.d.people.filter(p=>!p.stub&&p.id!==126&&mine(p)&&yr(p)&&!at.has(p)).sort(byT);
  body.replaceChildren(el('p','born-sum',first?`The oldest grave we know is ${first.n}’s, from ${first.dd}, at ${where(first)}.`:'We don’t know any dated graves for this family yet.'));if(first&&NOTE[first.id])body.append(el('p','graves-near',NOTE[first.id]));
  g.forEach((l,k)=>body.append(sec(k,l,p=>line(p,where(p)))));if(ls.sort!=='az'&&none.length)body.append(sec('Year not known',none,p=>line(p,where(p))));
  if(un.length){const d=el('details','graves-more',el('summary','','Graves still to find ('+un.length+')'),el('p','','We know when they died, but not where they’re buried.'));d.ontoggle=()=>{if(d.open&&!d.querySelector('.list'))d.append(el('div','list',...un.map(p=>line(p,p.dp?'Died in '+p.dp.replace(/^Buried in /,''):'Place not known'))))};body.append(d)}}
 draw()}
function card(c,w){
 // faces first, so there's someone to look at
 const show=[...w].sort((a,b)=>!!FT.portraitOf(b)-!!FT.portraitOf(a)||b.direct-a.direct).slice(0,5),names=[...w].sort((a,b)=>b.direct-a.direct).slice(0,3).map(p=>p.n),more=w.length-names.length;
 return el('article','card graves-card',link('#/graves/'+c.k,'graves-main',el('span','graves-hd',el('span','tx',el('h3','',FT.curl(c.n)),el('span','',c.t)),el('span','graves-n',String(w.length))),el('span','graves-avs',...show.map(FT.avatar)),el('span','graves-who',names.join(', ')+(more>0?' and '+more+' more':'')),c.note&&el('span','graves-note',FT.curl(c.note))),
  el('div','graves-go',link('#/graves/'+c.k,'btn','See who’s here'),goTo(c,'lt')))}

function one(box,k){const c=FT.cemeteries().get(k);
 if(!c){box.append(el('p','','We don’t have that cemetery.'),link('#/graves','btn on-dk born-all','See all cemeteries'));return}
 let m=null;box.append(el('div','born-top',el('h2','',FT.curl(c.n)),el('span','born-us',c.t||'Town not known yet')));if(c.note)box.append(el('p','born-note',FT.curl(c.note)));
 if(c.lat){const mb=el('div','born-map'),wrap=el('div','born-mapwrap',mb),L=all().filter(x=>x.lat);box.append(wrap);m=map(mb,{pins:L.map(x=>pin(x,x.who.length,x===c)),focus:[[c.lat+.025,c.lon-.035],[c.lat-.025,c.lon+.035]],height:Math.round(Math.min(300,Math.max(200,innerHeight*.3))),onPin:q=>q!==k&&FT.go('graves',q)});if(!m)wrap.hidden=true}
 if(c.approx)box.append(el('p','graves-near','The pin is close by, not exact.'));
 box.append(el('div','graves-dir',goTo(c,'on-dk')));
 const sec=(t,l)=>l.length&&box.append(el('section','born-sec',el('div','born-h',el('h2','',t),el('span','born-n',l.length)),FT.long(l,row)));
 const own=c.who.filter(p=>p.direct),rest=c.who.filter(p=>!p.direct);sec('Your ancestors here',own);sec(own.length?'Other family here':'Family here',rest);
 box.append(link('#/graves','btn on-dk born-all','See all cemeteries'));return()=>m?.destroy?.()}

// the Buried part of a person's page
FT.gravePart=(p,clean)=>{const g=FT.graveOf(p);if(!g)return null;const c=FT.cemeteries().get(FT.graveKey(g));if(!c)return null;const s=el('section','card person-born'),b=el('div','pad'),n=c.who.length-1;
 if(c.lat){const mb=el('div','person-map');s.append(mb);let m,off=false;const id=requestAnimationFrame(()=>{if(off)return;m=map(mb,{pins:[{...pin(c,0,true),color:HEX[p.fam[0]]}],focus:[[c.lat+.035,c.lon-.045],[c.lat-.035,c.lon+.045]],height:190,onPin:()=>FT.go('graves',c.k)});if(!m)mb.remove()});clean.push(()=>{off=true;cancelAnimationFrame(id);m?.destroy?.()})}
 b.append(el('p','person-where',FT.curl(c.n)));if(c.t)b.append(el('p','person-when',c.t));if(c.approx)b.append(el('p','person-small','The pin is close by, not exact.'));
 b.append(link('#/graves/'+c.k,'btn lt person-more',n>0?plural(n,'other in the family is','others in the family are')+' here':'See this cemetery',icon('next')),goTo(c,'graves-pgo'));s.append(b);return s};
FT.screen('graves',{title:k=>k&&k!=='list'?FT.curl(FT.cemeteries().get(k)?.n)||'Cemetery':'Where they’re buried',tab:'born',root:1,render:(box,k)=>k==='list'?people(box):k?one(box,k):overview(box)});
})();
