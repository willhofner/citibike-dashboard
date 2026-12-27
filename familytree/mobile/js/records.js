// Records: the church pages and portraits up close, the page reader, and the list of everything we used.
(()=>{
const{el,icon}=FT,D=FT.d,IMG='/familytree/sources/img/',NS='http://www.w3.org/2000/svg';
const ORDER=['christopher','gertrud','wedding-1771','johann-1772','wedding-1797','christopher-1811','bernard-1775','christina-1778','george-1814','martin-1802','anna-1805','hermann-1808','johann-hermann-1811','johann-gerhard-1813'];
const at=r=>{const i=ORDER.indexOf(r.id);return i<0?99:i},RECS=[...D.records].sort((a,b)=>at(a)-at(b));
const maybe=r=>r.g==='san',what=r=>r.photo||!r.poly?'photo':/wedding/i.test(r.t)?'wedding':'baptism';
const famOf=r=>maybe(r)?'san':r.g!=='eil'?'boe':/^christina/.test(r.id)?'hol':'eil';
const kin=r=>maybe(r)?r.kin.replace(/\.?\s*(Not confirmed as ours|Probably not ours)\.?/i,''):r.kin.replace(/^Will’s/,'Your');
const tag=r=>maybe(r)?el('span','tag','Probably not ours'):r.sure?null:el('span','tag','Likely');
const kind=r=>what(r)==='photo'?'Portrait photo':/typed/i.test(r.kind)?'Typed copy of the church book':'The original handwriting';
const town=n=>Object.keys(D.places).find(k=>D.places[k].n===n.split(',')[0]);
const inStory=(p,r)=>(FT.story(p)?.steps||[]).some(s=>s.rec===r.id||s.img===r.id+'.webp');
// whose page it is (both people for a wedding), then the rest of the family whose story uses it
const whose=r=>{const all=FT.people.filter(p=>inStory(p,r)),m=all.filter(p=>p.key===r.p);if(what(r)==='wedding'&&m.length===1)m.push(...all.filter(p=>m[0].sp.includes(p.id)));return[m,all.filter(p=>!m.includes(p))]};
const row=p=>FT.personRow(p);
const box4=r=>{const X=r.poly.map(q=>q[0]*r.w/100),Y=r.poly.map(q=>q[1]*r.h/100);return[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]};
// cap says where the image file sits around the visible page, so the outline lands on the right line and stray edges stay hidden
function slip(r,ratio){const s=FT.slip(r,{ratio}),m=s.querySelector('img'),[x,y,w,h]=s.querySelector('svg').getAttribute('viewBox').split(' ').map(Number),c=r.cap||[0,0,100,100];
 Object.assign(m.style,{left:(c[0]/100*r.w-x)/w*100+'%',top:(c[1]/100*r.h-y)/h*100+'%',width:c[2]/100*r.w/w*100+'%',height:c[3]/100*r.h/h*100+'%'});return s}
const outside=(t,u)=>{const a=el('a','',t);a.href=u;a.target='_blank';a.rel='noopener';return a};

// ---------- gallery ----------
const st={f:'all',q:'',fam:'',ty:'',more:false};
const CH=[['all','All'],['baptism','Baptisms'],['wedding','Weddings'],['photo','Photos'],['boe','Boerger'],['eil','Eilerman'],['hol','Holscher'],['san','Other Sanders']];
const hit=r=>st.f==='all'||what(r)===st.f||famOf(r)===st.f;
const GR=[['The Boergers of Damme','Two faces, and four pages that go back to 1771.',r=>famOf(r)==='boe'],['The Eilermans and Holschers of Ostbevern','The real pages, in the original handwriting.',r=>/eil|hol/.test(famOf(r))],['Probably not our Sanders after all','We once thought these five kids might be Fred Sanders’s family. They had the same parents in Alfhausen, Germany, and one of them, Hermann, left for America in 1837. But Fred was born in Cincinnati, and a well-researched family tree names his parents as Theodore Sanders and Mary Ann Broerman. So these five aren’t on the tree.',maybe]];
function card(r){const a=el('a','card records-card'+(maybe(r)?' records-maybe':''));a.href='#/records/'+r.id;
 if(what(r)==='photo'){const m=el('img','records-face');m.src=IMG+r.id+'.webp';m.alt='Portrait of '+r.t;m.width=r.w;m.height=r.h;m.loading='lazy';a.classList.add('records-photo');a.append(m)}
 else{const[x0,y0,x1,y1]=box4(r),w=Math.min(r.w,x1+40)-Math.max(0,x0-40),k=Math.max(358/w,Math.min(.62,54/(y1-y0))),W=Math.round(w*k),h=Math.min(r.h,Math.max((y1-y0)+90,215/k)),s=slip(r,w/h),strip=el('span','records-strip',s);s.style.width=`max(100%,${W}px)`;a.append(strip);
  if(W>Math.min(640,innerWidth)-20){const c=el('span','records-cue','Swipe to read across');strip.addEventListener('scroll',()=>c.classList.add('off'),{once:true,passive:true});a.append(el('span','records-wrap',strip,c))}}
 a.append(el('span','records-tx',el('span','records-yr',r.yr),el('b','',r.t),kin(r)&&el('span','',kin(r)),tag(r),what(r)!=='photo'&&el('small','',kind(r)+'. '+r.pl+'.')));return a}
function chipRow(items,get,set,label){const c=el('div','chips');c.setAttribute('role','group');c.setAttribute('aria-label',label);items.forEach(([v,t,col])=>{const b=el('button','chip',t);if(col)b.style.setProperty('--c',col);b.setAttribute('aria-pressed',get()===v);b.onclick=()=>{set(v);[...c.children].forEach(z=>z.setAttribute('aria-pressed',z===b));b.scrollIntoView({block:'nearest',inline:'center'})};c.append(b)});return c}
function gallery(box){
 const used=el('section','records-used'),jump=el('button','btn on-dk','See everything we used');jump.onclick=()=>used.scrollIntoView();
 const g=el('div'),draw=()=>g.replaceChildren(...GR.map(([t,d,f])=>{const l=RECS.filter(r=>f(r)&&hit(r));return l.length?el('section','records-grp',el('h2','',t),el('p','records-sub',d),el('div','records-cards',...l.map(card))):null}).filter(Boolean));
 if(FTG.G.pics.length)box.append(el('h2','','Photos and records'),el('p','records-sub','Old photos, census pages, clippings and ship lists with our family in them. Tap one to see it up close.'),FTG.wall(),el('h2','','Church books'));
 box.append(el('p','records-lead','Old church books and faces from our family. The red outlines show the entries we found. Tap a page to read it up close.'),chipRow(CH,()=>st.f,v=>{st.f=v;draw()},'Show'),g,used);draw();
 box.querySelector('.records-lead').after(jump);sources(used)}

// ---------- everything we used ----------
const FA=[['','All families'],['S','Sanders',FT.HEX.R],['W','Winner',FT.HEX.W],['A','Albers',FT.HEX.W],['H','Hofner',FT.HEX.H]],TY=[['','All types'],['Church record','Church records'],['Photo','Photos'],['Government or ship list','Government and ship lists'],['Cemetery','Cemeteries'],['Obituary','Obituaries'],['Family website','Family websites'],['Book or article','Books and articles']];
const norm=s=>s.toLowerCase().replace(/oe/g,'o').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'');
const src=s=>{const r=RECS.find(r=>r.url===s.u),a=outside('',s.u);a.className='records-src';a.append(el('span','',el('b','',s.t),el('span','records-d',s.d),el('small','',s.y+(s.c?', typed copy':'')+'. Opens in a new tab.')),el('i','','↗'));a.lastChild.setAttribute('aria-hidden','true');const li=el('li','',a);if(r){const b=el('a','records-here',what(r)==='photo'?'See the photos here':'Read the page here');b.href='#/records/'+r.id;li.append(b)}return li};
function sources(box){
 const q=el('input','records-q');Object.assign(q,{type:'search',placeholder:'Search a name or place',value:st.q,autocomplete:'off'});q.setAttribute('aria-label','Search everything we used');
 const n=el('p','records-n'),out=el('div');n.setAttribute('role','status');
 const draw=()=>{const w=norm(st.q).split(/\s+/).filter(Boolean),on=w.length||st.fam||st.ty,l=D.sources.filter(s=>(!st.fam||s.f.includes(st.fam))&&(!st.ty||s.y===st.ty)&&w.every(x=>norm([s.t,s.d,s.w,s.y].join(' ')).includes(x)));
  n.textContent=l.length?l.length+(l.length===1?' source':' sources'):'Nothing matches. Try fewer letters, or all families.';out.replaceChildren();
  for(const[t,d,p]of[['Originals','Photos and scans of the real thing.',1],['Written down later','Lists, obituaries and websites other people made.',0]]){const a=l.filter(s=>!!s.p===!!p);if(!a.length)continue;const cut=!p&&!on&&!st.more?6:a.length,ul=el('ul','records-list',...a.slice(0,cut).map(src));out.append(el('h3','',t),el('p','records-sub',d),ul);
   if(cut<a.length){const b=el('button','btn on-dk records-more',`Show ${a.length-cut} more`);b.onclick=()=>{st.more=true;draw();out.lastChild.children[cut]?.querySelector('a').focus({preventScroll:true})};out.append(b)}}};
 q.oninput=()=>{st.q=q.value;draw()};
 box.append(el('h2','','Everything we used'),el('p','records-sub','Every place we looked, with links so you can check for yourself.'),q,chipRow(FA,()=>st.fam,v=>{st.fam=v;draw()},'Family'),chipRow(TY,()=>st.ty,v=>{st.ty=v;draw()},'Type'),n,out);draw()}

// ---------- reader ----------
const title=id=>{const r=FT.record(id);return!r?'Records':what(r)==='photo'?'Portrait':r.yr+' '+what(r)};
function reader(box,id){
 box.style.animation='none';
 let list=RECS.filter(hit);if(!list.some(r=>r.id===id))list=RECS;
 let i=list.findIndex(r=>r.id===id),r,k=1,x=0,y=0,mode='entry',open=false,raf=0;
 const pg=el('div','records-pg'),stage=el('div','records-stage',pg),count=el('span','records-count');count.setAttribute('role','status');
 const rb=(c,l,f,t)=>{const b=el('button',c,t);b.setAttribute('aria-label',l);b.onclick=f;return b};
 const zoomer=el('div','records-zoom',rb('','Zoom in',()=>glide(()=>zoom(1.5)),'+'),rb('','Zoom out',()=>glide(()=>zoom(1/1.5)),'−')),hint=el('span','records-hint','Drag to read across');
 const bw=el('button','','Whole page'),be=el('button','','The entry'),seg=el('div','records-seg',bw,be);bw.onclick=()=>glide(whole);be.onclick=()=>glide(entry);
 const pv=rb('records-pn','Previous page',()=>show(i-1)),nx=rb('records-pn','Next page',()=>show(i+1));pv.append(icon('back'));nx.append(icon('next'));
 const ht=el('b'),hk=el('span','records-hk'),cue=el('span','records-cue2'),head=el('button','records-head',el('i'),ht,hk,cue),body=el('div','records-body'),sheet=el('section','records-sheet',head,body),dock=el('div','records-dock',el('div','records-ctl',pv,seg,nx),sheet);
 const rd=el('div','records-rd',stage,count,zoomer,hint,dock);box.append(rd);
 const peek=()=>head.offsetHeight,full=()=>Math.min(peek()+body.scrollHeight,Math.round((rd.clientHeight-60)*.6));
 let sh=0;const size=()=>[rd.clientWidth,rd.clientHeight-60-sh];
 const setSheet=(h,anim)=>{sheet.style.transition=anim?'':'none';sheet.style.height=h+'px'};
 const sheetTo=(o,anim=true)=>{open=o;sh=o?full():peek();rd.classList.toggle('open',o);body.inert=!o;head.setAttribute('aria-expanded',o);cue.textContent=o?'Tap to close':what(r)==='photo'?'Tap to read more':'Tap to read what it says';setSheet(sh,anim);refit(anim)};
 // page position: k = screen pixels per page unit
 const fitK=()=>{const[w,h]=size();return Math.min(w/r.w,(h-72)/r.h)};
 const put=()=>{const[w,h]=size(),W=r.w*k,H=r.h*k,m=40;x=W<=w?(w-W)/2:Math.min(m,Math.max(w-W-m,x));y=H<=h?Math.max((h-H)/2,Math.min(64,h-H-8)):Math.min(open?m:124,Math.max(h-H-m,y));Object.assign(pg.style,{width:W+'px',height:H+'px',transform:`translate(${x}px,${y}px)`})};
 const setMode=m=>{mode=m;bw.setAttribute('aria-pressed',m==='whole');be.setAttribute('aria-pressed',m==='entry');if(m)hint.hidden=true};
 const zoom=(f,cx,cy)=>{const[w,h]=size();cx??=w/2;cy??=h/2;const n=Math.max(fitK(),Math.min(2,k*f)),q=n/k;x=cx-(cx-x)*q;y=cy-(cy-y)*q;k=n;setMode('');put()};
 const whole=()=>{setMode('whole');k=fitK();put()};
 // fill the width with the entry; a long thin one is made tall enough to read and starts at its left end
 const entry=()=>{if(!r.poly)return whole();setMode('entry');const[w,h]=size(),[a,c,b,d]=box4(r);k=Math.max(fitK(),Math.min(1,Math.max(Math.min(w*.94/(b-a),h*.8/(d-c)),Math.min(84,h*.5)/(d-c))));const long=(b-a)*k>w;x=long?14-a*k:w/2-(a+b)/2*k;y=h/2-(c+d)/2*k;put();hint.hidden=!long;hint.style.top=Math.min(h-44,Math.max(8,y+d*k+14))+'px'};
 let gt=0;const glide=f=>{cancelAnimationFrame(raf);pg.classList.add('glide');clearTimeout(gt);gt=setTimeout(()=>pg.classList.remove('glide'),280);f()};
 const still=()=>{cancelAnimationFrame(raf);clearTimeout(gt);pg.classList.remove('glide')};
 const refit=a=>{const f=mode==='entry'?entry:mode==='whole'?whole:()=>{k=Math.max(k,fitK());put()};a?glide(f):f()};
 function show(n){i=(n+list.length)%list.length;r=list[i];still();const ph=what(r)==='photo';
  const im=el('img');im.alt=r.t+', '+r.yr;im.draggable=false;if(!ph)im.style.backgroundImage=`url(${IMG+r.id}-small.webp)`;im.onerror=()=>pg.classList.add('bad');pg.classList.remove('bad');im.src=IMG+r.id+'.webp';(r.cap||[0,0,100,100]).forEach((v,j)=>im.style[['left','top','width','height'][j]]=v+'%');pg.replaceChildren(im);
  if(r.poly){const s=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'polygon');s.setAttribute('viewBox','0 0 100 100');s.setAttribute('preserveAspectRatio','none');p.setAttribute('points',r.poly.join(' '));s.append(p);pg.append(s)}
  seg.style.visibility=ph?'hidden':'';count.textContent=i+1+' of '+list.length;
  ht.textContent=r.t+(ph?'':', '+r.yr);hk.replaceChildren(...[tag(r),kin(r)&&el('span','',kin(r))].filter(Boolean));fill(ph);body.scrollTop=0;
  history.replaceState(history.state,'','#/records/'+r.id);document.getElementById('ttl').textContent=title(r.id);document.title=title(r.id)+' · Hofner Sanders family';
  mode=ph?'whole':'entry';sheetTo(open,false)}
 function fill(ph){const h=t=>el('h3','',t),[m,rest]=whose(r);
  body.replaceChildren(...[h(ph?'About '+(r.id==='gertrud'?'her':'him'):'What it says'),el('p','',r.say),h(maybe(r)?'Is this our family?':'How we know it’s ours'),maybe(r)&&el('p','','Probably not. Fred Sanders was born in Cincinnati, and a well-researched family tree gives him other parents.'),el('p','',r.how)].filter(Boolean));
  if(m.length)body.append(h(m.length>1?'Whose page it is':'Who it is'),el('div','list',...m.map(row)));
  if(rest.length)body.append(h('Their family'),el('div','list',...rest.map(row)));
  const p=ph?m[0]:null,key=ph?p?.pk:town(r.pl),nm=ph?p?.bp||'Birthplace not known yet':r.pl;
  body.append(h(ph?'Where '+(r.id==='gertrud'?'she':'he')+' was born':what(r)==='wedding'?'Where they married':'Where the baptism was'));
  if(key&&D.places[key]){const a=el('a','records-place',icon('born'),el('span','',el('b','',nm),el('small','','See the town and who was born there')),icon('next'));a.href='#/born/'+key;body.append(a)}else body.append(el('p','',nm));
  body.append(h('Where this comes from'),el('p','',r.kind));if(ph)body.append(el('small','cr','From the ',outside(r.ch,r.url),'.'));else body.append(FT.credit(r))}
 // fingers: one drags, two pinch, a quick double tap zooms in or back out
 const pt=new Map;let down=null,last=null,vx=0,vy=0,tm=0,multi=false;const off=e=>{const b=stage.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
 stage.addEventListener('pointerdown',e=>{if(e.button)return;still();try{stage.setPointerCapture(e.pointerId)}catch{}pt.set(e.pointerId,off(e));if(pt.size===1){down=[...off(e),e.timeStamp];multi=false}else multi=true;vx=vy=0;tm=e.timeStamp});
 stage.addEventListener('pointermove',e=>{if(!pt.has(e.pointerId))return;const o=[...pt.values()];pt.set(e.pointerId,off(e));const n=[...pt.values()],mid=a=>a.length>1?[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2]:a[0],A=mid(o),B=mid(n),dx=B[0]-A[0],dy=B[1]-A[1];
  if(n.length===1&&!multi&&Math.hypot(n[0][0]-down[0],n[0][1]-down[1])<6)return;x+=dx;y+=dy;
  if(n.length>1){const d=a=>Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])||1;zoom(d(n)/d(o),B[0],B[1])}else{const t=Math.max(1,e.timeStamp-tm);vx=vx*.6+dx/t*.4;vy=vy*.6+dy/t*.4;tm=e.timeStamp;hint.hidden=true;if(mode!=='whole')setMode('');put()}});
 const up=e=>{if(!pt.delete(e.pointerId)||pt.size)return;const p=off(e),tap=e.type==='pointerup'&&!multi&&e.timeStamp-down[2]<300&&Math.hypot(p[0]-down[0],p[1]-down[1])<10;
  if(tap){if(last&&e.timeStamp-last[2]<350&&Math.hypot(p[0]-last[0],p[1]-last[1])<40){last=null;const big=fitK()*2.4;glide(()=>k>=big*.98?whole():zoom(Math.max(big,k*1.8)/k,p[0],p[1]))}else last=[...p,e.timeStamp];return}
  last=null;if(multi||e.timeStamp-tm>60||matchMedia('(prefers-reduced-motion:reduce)').matches)return;let t0=performance.now();const run=t=>{const dt=Math.min(32,Math.max(0,t-t0));t0=t;x+=vx*dt;y+=vy*dt;const f=Math.pow(.995,dt);vx*=f;vy*=f;put();if(Math.hypot(vx,vy)>.03)raf=requestAnimationFrame(run)};raf=requestAnimationFrame(run)};
 stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
 stage.addEventListener('wheel',e=>{e.preventDefault();still();const[a,b]=off(e);zoom(Math.exp(-Math.max(-80,Math.min(80,e.deltaY))*(e.ctrlKey?.01:.003)),a,b)},{passive:false});
 // sheet: tap the top to open or close it, or drag it
 let sd=null,dragged=false;head.addEventListener('pointerdown',e=>{sd=[e.clientY,sheet.offsetHeight,e.clientY];dragged=false;try{head.setPointerCapture(e.pointerId)}catch{}});
 head.addEventListener('pointermove',e=>{if(!sd)return;const d=sd[0]-e.clientY;if(!dragged&&Math.abs(d)<8)return;dragged=true;setSheet(Math.max(peek(),Math.min(full(),sd[1]+d)))});
 const sup=()=>{if(sd&&dragged){const d=sheet.offsetHeight-sd[1];sheetTo(Math.abs(d)<30?open:d>0)}sd=null};head.addEventListener('pointerup',sup);head.addEventListener('pointercancel',sup);
 head.onclick=e=>{if(dragged&&e.detail){dragged=false;return}sheetTo(!open)};
 const key=e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const f={ArrowRight:()=>show(i+1),ArrowLeft:()=>show(i-1),'+':()=>zoom(1.4),'=':()=>zoom(1.4),'-':()=>zoom(1/1.4),0:whole,Escape:()=>open?sheetTo(false):document.getElementById('back').click()}[e.key];if(f){e.preventDefault();f()}};
 const ro=new ResizeObserver(()=>sheetTo(open,false));
 addEventListener('keydown',key);show(i);ro.observe(rd);document.fonts?.ready.then(()=>rd.isConnected&&sheetTo(open,false));
 return()=>{still();ro.disconnect();removeEventListener('keydown',key)}}
FT.screen('records',{title,tab:'records',render:(box,id)=>FT.record(id)?reader(box,id):gallery(box)});
})();
