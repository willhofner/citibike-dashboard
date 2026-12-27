// Find: one search box over people, places, church records and sources, plus filters and an A to Z list.
(()=>{
const {el,icon,d:D}=FT,KEY='ftfind',NEW=()=>({q:'',traits:[],fams:[],gens:[],open:[],panel:false});
const load=()=>{try{return Object.assign(NEW(),JSON.parse(sessionStorage.getItem(KEY))||{})}catch{return mem||NEW()}};
let mem=null;const save=s=>{mem=s;try{sessionStorage.setItem(KEY,JSON.stringify(s))}catch{}};
// ---- matching. Accents never matter; "Börger", "Borger" and "Boerger" are the same name.
const flat=s=>s.toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’‘]/g,'');
const wide=s=>s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue');
const split=s=>s.split(/[^a-z0-9]+/).filter(Boolean);
const forms=t=>{const a=split(flat(t)),b=split(flat(wide(t)));return a.map((w,i)=>[...new Set([w,b[i]||w,w.replace(/([aou])e/g,'$1')])])};
const SAME={mom:'mother',mum:'mother',mommy:'mother',dad:'father',grandma:'grandmother',grandpa:'grandfather',granddad:'grandfather'},SKIP=new Set(['the','and','of','in','your','from','a','born']);
const terms=q=>{const t=split(flat(q)).map(w=>SAME[w]||w),k=t.filter(w=>!SKIP.has(w));return(k.length?k:t)};
// letters that differ, counting a swap as one, allowing the word to run on past what was typed
function off(q,w,max){let a=null,b=[...Array(w.length+1).keys()];
 for(let i=1;i<=q.length;i++){const c=[i];for(let j=1;j<=w.length;j++){c[j]=Math.min(b[j]+1,c[j-1]+1,b[j-1]+(q[i-1]!==w[j-1]));if(a&&j>1&&q[i-1]===w[j-2]&&q[i-2]===w[j-1])c[j]=Math.min(c[j],a[j-2]+1)}a=b;b=c;if(Math.min(...b)>max)return 9}
 return Math.min(b[w.length],...b.slice(Math.max(1,q.length-1)).map(x=>x+.5))}
const hit=(q,fs,loose)=>{let s=99;for(const f of fs){if(f===q)return 0;if(f.startsWith(q))s=Math.min(s,1);else if(loose&&q.length>3&&!/\d/.test(q)&&f.length>2){const m=q.length>6?2:1,d=off(q,f,m);if(d<=m+.5)s=Math.min(s,2+d)}}return s};
// fields: [text, how much less this counts than the name, note to show when it is why we matched]
const entry=(o,...fields)=>({o,w:fields.filter(f=>f[0]).flatMap(([t,c,note,exact])=>forms(t).map(fs=>({fs,c,note,exact})))});
const find=(list,q,loose)=>{const T=terms(q),out=[];if(!T.length)return out;
 for(const e of list){let sum=0,ok=true;const why=new Set;for(const t of T){let best=99,b=null;for(const w of e.w){const s=hit(t,w.fs,loose&&!w.exact)+w.c;if(s<best){best=s;b=w}}if(best>=90){ok=false;break}sum+=best;if(b.note)why.add(b.note)}if(ok)out.push({o:e.o,s:sum,why:[...why]})}
 return out.sort((a,b)=>a.s-b.s)};
const real=FT.people.filter(p=>!p.stub),churchOf=p=>FT.recordsOf(p).filter(r=>r.poly),aunt=/^Married|^Connected/;
const fullName=p=>p.real?(p.l&&!flat(p.real).endsWith(flat(p.l))?p.real+' '+p.l:p.real):'';
const PEOPLE=real.map(p=>entry(p,[p.n,0],[p.nee,.4,'nee'],[p.aka,.4,'aka'],[p.real,.6,'real'],[p.yr+' '+p.bd,3,'',true],[aunt.test(p.rel)?'':p.rel,3,'',true]));
const bornAt={};real.forEach(p=>{if(p.pk)(bornAt[p.pk]=bornAt[p.pk]||[]).push(p)});
const placeName=k=>D.places[k].full||D.places[k].n;
const PLACES=Object.keys(D.places).filter((k,i,a)=>!D.places[k].stop||!a.some(j=>!D.places[j].stop&&D.places[j].n===D.places[k].n)).map(k=>entry(k,[D.places[k].n,0],[placeName(k),1],[FT.placeLand(k),1]));
const RECS=D.records.map(r=>entry(r,[r.t,0],[r.pl,1],[r.yr,1,'',true],[[].concat(r.p||[]).join(' '),1],[r.kin+' '+(r.say||''),4,'',true]));
const YARDS=[...FT.cemeteries().values()].map(c=>entry('g:'+c.k,[c.n,.5],[c.t,1.5],['cemetery',2]));PLACES.push(...YARDS);
const recUrls=new Set(D.records.map(r=>r.url)),SRCS=D.sources.filter(s=>!recUrls.has(s.u)).map(s=>entry(s,[s.t,0],[s.w,.5],[s.y,1],[s.d,3,'',true]));
// ---- filters: "show only" chips all have to be true; families and generations widen within their own row
const TRAIT=[['rec','Has a church record',p=>churchOf(p).length>0],['photo','Has a photo',p=>!!FT.portraitOf(p)],['came','Came over',p=>!!p.came],['grave','Grave known',p=>!!FT.graveOf(p)],['eu','From Europe',p=>!!p.eu],['unsure','Not confirmed yet',p=>!p.sure]];
const GENS=[...new Set(real.map(p=>p.row))].sort((a,b)=>b-a),pass=(p,s)=>s.traits.every(k=>TRAIT.find(t=>t[0]===k)[2](p))&&(!s.fams.length||s.fams.some(f=>p.fam.includes(f)))&&(!s.gens.length||s.gens.includes(p.row));
const picked=s=>s.traits.length+s.fams.length+s.gens.length;
// ---- telling people with the same name apart
const names={};real.forEach(p=>{const k=flat(p.n);names[k]=(names[k]||0)+1});
const year=p=>+((p.yr||p.bd).match(/\d{4}/)||[9999])[0],join=a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a.at(-1):a[0];
const who=p=>{const pa=FT.parents(p),sp=FT.spouses(p),k=FT.kids(p).filter(x=>!x.stub);
 if(pa.length)return({m:'Son',f:'Daughter'}[p.g]||'Child')+' of '+join(pa.map(x=>/^Mrs/.test(x.f)?x.n:x.f));
 if(sp.length&&!/^Married/.test(p.rel))return'Married to '+join(sp.map(x=>x.n));if(k.length)return'Parent of '+join(k.slice(0,2).map(x=>x.n));return''};
const line=t=>el('span','find-ln',t);
function row(p,why=[]){const twin=names[flat(p.n)]>1,sub=el('span','',line(p.yr?p.rel+' · ':p.rel));
 if(p.yr)sub.firstChild.append(el('span','find-yr',p.yr));if(twin&&who(p))sub.append(line(who(p)));if(p.nee)sub.append(line('Maiden name '+p.nee));
 if(why.includes('aka'))sub.append(line('Also called '+p.aka));if(why.includes('real'))sub.append(line('Full name '+fullName(p)));
 if(!p.sure)sub.append(el('span','tag find-un','Not confirmed yet'));return FT.personRow(p,sub)}
const linkRow=(href,pic,title,...lines)=>{const a=el('a','prow',pic,el('span','tx',el('b','',title),el('small','',...lines)));a.href=href;return a};
const placeRow=k=>{if(k.startsWith('g:'))return FT.graveRow(FT.cemeteries().get(k.slice(2)));const p=D.places[k],n=(bornAt[k]||[]).length,pic=el('span','av find-pin'+(FT.EURO.has(FT.placeLand(k))?' eu':''),icon('born'));
 return linkRow('#/born/'+k,pic,placeName(k),line(p.stop?'A stop on the trip over':n?n+(n===1?' person':' people')+' born here':'Part of the family story'))};
const recRow=r=>{let pic;if(r.poly){pic=el('span','find-rec',FT.slip(r,{small:true,ratio:1.15}))}else{pic=el('span','find-rec');const i=el('img');i.src='/familytree/sources/img/'+r.id+'.webp';i.alt='';i.loading='lazy';pic.append(i)}
 return linkRow('#/records/'+r.id,pic,r.t,line(r.yr+' · '+r.pl),line(FT.kinOf(r)))};
const srcRow=s=>{const a=linkRow(s.u,el('span','av find-src',icon('records')),s.t,line(s.y+' · '+s.w),line('Opens in a new tab'));a.target='_blank';a.rel='noopener';return a};
const letter=p=>(flat(p.l||p.nee)[0]||'').toUpperCase(),NONE='No last name yet';
const cmp=(a,b)=>flat(a.l||a.nee).localeCompare(flat(b.l||b.nee))||flat(a.f).localeCompare(flat(b.f))||year(a)-year(b);

function render(box,only){
 const s=load();if(only==='photo'&&!FT.y){Object.assign(s,NEW(),{traits:['photo']});save(s)}
 const input=el('input','find-in'),clear=el('button','find-x',icon('close')),bar=el('form','find-bar',el('label','find-box',icon('find'),input,clear)),jump=el('div','chips find-jump'),panel=el('div','find-filters'),out=el('div','find-out'),say=el('p','find-say');
 Object.assign(input,{type:'search',value:s.q,placeholder:'Name, place or record',autocomplete:'off',spellcheck:false,enterKeyHint:'search'});input.setAttribute('autocorrect','off');input.setAttribute('aria-label','Search people, places, church records and sources');
 clear.type='button';clear.setAttribute('aria-label','Clear the search');bar.setAttribute('role','search');say.setAttribute('role','status');
 const top=()=>scrollTo(0,0),chips=[];
 const chip=(set,val,label,color)=>{const n=el('span','find-n'),b=el('button','chip',label,' ',n);b.type='button';if(color)b.style.setProperty('--c',color);b.onclick=()=>{s[set]=s[set].includes(val)?s[set].filter(x=>x!==val):[...s[set],val];s.open=[];draw()};chips.push({b,n,set,val});return b};
 const line3=(t,kids,c)=>{const r=el('div','chips '+c,...kids);r.setAttribute('role','group');r.setAttribute('aria-label',t);return el('div','',el('h3','find-h',t),r)};
 panel.append(line3('Show only',TRAIT.map(t=>chip('traits',t[0],t[1])),'find-wrap'),line3('Family',Object.keys(FT.FAM).map(f=>chip('fams',f,FT.FAM[f],FT.HEX[f])),'find-fam'),line3('Generation',GENS.map(r=>chip('gens',r,FT.GEN(r))),'find-gen'));
 const wipe=()=>{s.traits=[];s.fams=[];s.gens=[];s.open=[];draw();top()};
 const clearBtn=t=>{const b=el('button','btn on-dk',t);b.type='button';b.onclick=wipe;return b};
 const group=(id,title,list,make,first)=>{const all=s.open.includes(id),h=el('h2','find-gh',title+' ',el('span','find-n',''+list.length)),g=el('section','find-g',h),ul=el('div','list',...list.slice(0,all?1e3:first).map(make));g.id='find-'+id;g.append(ul);
  if(!all&&list.length>first){const b=el('button','btn on-dk find-all','Show all '+list.length);b.type='button';b.onclick=()=>{s.open.push(id);save(s);ul.append(...list.slice(first).map(make));b.remove();ul.children[first]?.focus({preventScroll:true})};g.append(b)}return g};
 let finish=()=>{},warm=false;
 function atoz(list){const by=new Map;[...list].sort(cmp).forEach(p=>{const l=letter(p)||NONE;by.has(l)||by.set(l,[]);by.get(l).push(p)});const L=[...by.keys()].sort((a,b)=>(a===NONE)-(b===NONE)||a.localeCompare(b)),wrap=el('div','find-az'),grid=el('div','find-letters'),head=el('h2','find-gh','By last name'),long=list.length>60;
  if(long)wrap.append(head,grid);
  let shown=0;const later=[],box2=l=>{const ul=el('div','list'),ps=by.get(l),go=()=>{ul.style.minHeight='';ul.append(...ps.map(p=>row(p)))};if(shown<30||FT.y>200&&!warm)go();else{ul.style.minHeight=ps.length*96+'px';later.push(go)}shown+=ps.length;return ul};
  finish=()=>{while(later.length)later.shift()()};const step=()=>{const t=performance.now();while(later.length&&performance.now()-t<12)later.shift()();if(later.length)setTimeout(step,16)};setTimeout(step,60);
  L.forEach(l=>{const h=el('h3','find-l',el('span','',l)),sec=el('section','',h,box2(l));
   if(long){const up=el('button','find-up','All letters',icon('up'));up.type='button';up.onclick=()=>{scrollTo(0,head.getBoundingClientRect().top+scrollY-150);grid.firstChild.focus({preventScroll:true})};h.append(up);
    const b=el('button','find-lt',l===NONE?'?':l);b.type='button';b.setAttribute('aria-label',l===NONE?NONE:'Last names starting with '+l);b.onclick=()=>{finish();scrollTo(0,sec.getBoundingClientRect().top+scrollY-bar.getBoundingClientRect().bottom)};grid.append(b)}
   wrap.append(sec)});return wrap}
 function draw(){save(s);const q=s.q.trim(),n=picked(s),ok=real.filter(p=>pass(p,s));clear.hidden=!s.q;
  chips.forEach(c=>{const on=s[c.set].includes(c.val),t={...s,[c.set]:c.set==='traits'?[...new Set([...s.traits,c.val])]:[c.val]},k=real.filter(p=>pass(p,t)).length;c.b.setAttribute('aria-pressed',on);c.n.textContent=k;c.b.disabled=!k&&!on});
  panel.hidden=!!q&&!s.panel;finish=()=>{};out.replaceChildren();jump.replaceChildren();jump.hidden=!q;
  if(!q){say.textContent=n?(ok.length===1?'1 person':ok.length+' people'):'';say.hidden=!n;if(n)out.append(el('div','find-sum',say,clearBtn('Clear filters')));
   out.append(ok.length?atoz(ok):el('p','find-none','No one matches all of those together. Try turning one off.'));return}
  // look for a clean match first, and forgive typos only when there is none
  const set=new Set(ok),filt=a=>n?a.filter(r=>set.has(r.o)):a,near=(a,b)=>{const w=o=>o.direct*2+o.sure;return a.s-b.s||w(b.o)-w(a.o)||b.o.row-a.o.row||cmp(a.o,b.o)};
  const all=l=>[PEOPLE,PLACES,RECS,SRCS].map(x=>find(x,q,l));let R=all(false),close=false,like=[];
  if(!R.some(x=>x.length)){R=all(true);close=R.some(x=>x.length)}else if(!R[0].length)like=filt(find(PEOPLE,q,true)).sort(near);
  let[P,pl,rc,sr]=R;P=filt(P);
  P.sort(near);if(n)pl=rc=sr=[];
  const G=[['people','People',P,r=>row(r.o,r.why),8],['places','Places',pl,r=>placeRow(r.o),5],['records','Church records',rc,r=>recRow(r.o),5],['sources','Sources',sr,r=>srcRow(r.o),5],['like','People with a similar name',like,r=>row(r.o,r.why),5]].filter(g=>g[2].length);
  if(G.some(g=>g[0]==='records')&&rc.some(r=>!r.o.poly))G.find(g=>g[0]==='records')[1]=rc.some(r=>r.o.poly)?'Church records and photos':'Photos';
  const fb=el('button','chip find-fb',n?'Filters ('+n+' on)':'Filters',icon(s.panel?'up':'down'));fb.type='button';fb.setAttribute('aria-expanded',!!s.panel);fb.onclick=()=>{s.panel=!s.panel;draw();jump.firstChild.focus({preventScroll:true})};
  jump.append(fb);if(G.length>1)G.forEach(g=>{const b=el('button','chip',g[1]+' ',el('span','find-n',''+g[2].length));b.type='button';b.onclick=()=>{input.blur();const e=document.getElementById('find-'+g[0]);scrollTo(0,e.getBoundingClientRect().top+scrollY-bar.getBoundingClientRect().bottom-4)};jump.append(b)});
  say.hidden=false;const total=G.reduce((a,g)=>a+g[2].length,0);
  say.textContent=!total?'Nothing found for “'+q+'”'+(n?' with these filters.':'.'):close?'No exact match. Here is what comes close.':n?'Showing only people who match your filters.':total===1?'1 result':total+' results';say.classList.toggle('quiet',total>0);
  out.append(say);if(!total)out.append(el('p','find-none',n?'Your filters may be hiding someone.':'Try just a first or last name, a town, or a year.'));
  if(n)out.append(el('div','find-sum',clearBtn('Clear filters')));out.append(...G.map(g=>group(...g)))}
 input.oninput=()=>{s.q=input.value;s.open=[];draw();if(scrollY)top()};
 bar.onsubmit=e=>{e.preventDefault();input.blur()};clear.onclick=()=>{s.q=input.value='';s.open=[];s.panel=false;draw();top();input.focus({preventScroll:true})};
 // scrolling the results puts the keyboard away; until then leave room to scroll past it
 out.addEventListener('touchmove',()=>{if(document.activeElement===input)input.blur()},{passive:true});
 const vv=window.visualViewport,room=()=>{const k=vv?innerHeight-vv.height*vv.scale:0;out.style.paddingBottom=k>120?k+'px':''};vv?.addEventListener('resize',room);
 box.append(bar,jump,panel,out);draw();warm=true;return()=>vv?.removeEventListener('resize',room)}
FT.screen('find',{title:'Find',tab:'find',render});
})();
