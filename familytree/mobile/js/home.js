// Home: a real church record and the face that goes with it, then four families, birthplaces, records and stories.
(()=>{
const {el,icon}=FT,yearOf=p=>+((p.yr||'').match(/\d{4}/)||[0])[0];
const link=(href,c,...k)=>{const a=el('a',c,...k);a.href=href;return a};
const plural=(n,one,many)=>n+' '+(n===1?one:many);
const row=(label,items)=>{const r=el('div','home-row',...items);r.setAttribute('role','group');r.setAttribute('aria-label',label);return r};
const photo=(p,c)=>{const m=el('img',c);m.src=FT.portraitOf(p);m.alt='Photo of '+p.n;return m};
// The saved pictures show a little more than the page itself (r.cap says how much), so place the picture by that frame.
const slip=(r,o)=>{const s=FT.slip(r,o),[x,y,w,h]=s.querySelector('svg').getAttribute('viewBox').split(' ').map(Number),c=r.cap||[0,0,100,100];
 Object.assign(s.querySelector('img').style,{width:c[2]*r.w/w+'%',height:c[3]*r.h/h+'%',left:(c[0]*r.w/100-x)/w*100+'%',top:(c[1]*r.h/100-y)/h*100+'%'});return s};
const COUPLES=[['S',128],['H',130],['W',132],['R',134]];
const STORIES=['Gertrud Meyer Boerger','Catherine Bruns Winner','George Eilerman','Carl Hoyng','Anton Winner','Emma Boerger Sanders','Rose Filatz Hofner','Gerd Boerger and Margaretha Wöbkenberg'];

// a great-grandparent couple and everyone above them
const lineOf=id=>{const s=new Set,up=p=>{if(!p||s.has(p))return;s.add(p);FT.parents(p).forEach(up)},p=FT.get(id);up(p);FT.spouses(p).filter(q=>q.direct).forEach(up);return[...s]};
const familyLine=(id)=>{const L=lineOf(id),old=L.filter(yearOf).sort((a,b)=>yearOf(a)-yearOf(b))[0],came=L.filter(p=>p.came).length,eu=L.filter(p=>p.eu).length;
 if(!old&&L.length<=2)return'We don’t have their parents’ names yet.';
 const back=old?(old.sure?'Goes back to ':'Likely goes back to ')+yearOf(old)+'. ':'';
 return back+(came?plural(came,'person','people')+' came over from Europe.':eu?plural(eu,'person was','people were')+' from Europe.':'Nobody from Europe found yet.')};

function hero(){
 const p=FT.byKey('Christopher Boerger'),r=FT.record('christopher-1811');if(!p||!r)return null;
 const W=Math.min(innerWidth,640),H=Math.max(190,Math.min(400,innerHeight-60-64-226)),s=slip(r,{ratio:W/H,pad:70}),im=s.querySelector('img');
 im.loading='eager';im.fetchPriority='high';
 const a=link('#/records/'+r.id,'home-hero',el('span','home-paper',s,photo(p,'home-face')),
  el('span','home-cap',el('span','tx',el('b','',p.n+', born '+yearOf(p)),el('span','','His baptism in '+r.pl+'. '+(p.sure?'':'Likely your ')+(p.sure?p.rel:p.rel.replace(/^Your /,''))+'.')),icon('next')));
 return a}
function familyDoor(){const f=el('span','home-faces',FT.avatar(FT.me));
 return link('#/family','home-door',f,el('span','tx',el('b','','Your family'),el('span','','Start with you and go back')),icon('next'))}
function families(){return el('div','home-fams',...COUPLES.map(([k,id])=>{const p=FT.get(id),q=FT.spouses(p).find(x=>x.direct);
 const a=link('#/family/'+id,'home-fam',el('b','',FT.FAM[k]),el('span','who',p.f+(q?' and '+q.f:'')),el('span','ln',familyLine(id)));a.style.background=FT.HEX[k];return a}))}
function born(){const A=FT.direct().filter(p=>p!==FT.me),n=c=>A.filter(p=>p.ctry===c).length,fromDe=A.filter(p=>!p.ctry&&p.eu==='Germany').length,unk=A.filter(p=>!p.ctry&&!p.eu).length;
 const towns=[...new Set(A.filter(p=>p.ctry==='Germany'&&p.pk).map(p=>p.pk))].map(k=>[FT.d.places[k]?.n,A.filter(p=>p.pk===k).length]).filter(t=>t[0]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(t=>t[0]);
 const t=(c,name,num,sub)=>link('#/born','home-born '+c,el('span','n',String(num)),el('b','',name),sub&&el('span','s',sub));
 return el('div','home-borns',
  t('de','Germany',n('Germany'),(towns.length?'Most often '+towns.slice(0,-1).join(', ')+' and '+towns.at(-1)+'. ':'')+(fromDe?fromDe+' more were from Germany, birthplace not written down.':'')),
  t('us','United States',n('United States')),t('hu','Hungary',n('Hungary')),t('no','Birthplace not known yet',unk))}
function records(){return row('Church records',FT.d.records.filter(r=>r.poly&&r.id!=='christopher-1811').sort((a,b)=>/^Not/.test(a.kin)||/Not confirmed as ours/.test(a.kin)?(/Not confirmed as ours/.test(b.kin)?0:1):(/Not confirmed as ours/.test(b.kin)?-1:0)).map(r=>{
 const kin=FT.kinOf(r);
 return link('#/records/'+r.id,'home-rec',slip(r,{ratio:1.5,pad:30}),el('span','t',el('b','',r.t),el('span','',r.yr+', '+r.pl),el('span','k',kin)))}))}
function stories(){return row('Family stories',STORIES.map(k=>FT.people.find(p=>p.key===k&&p.direct)).filter(p=>p&&FT.story(p)).map(p=>{
 const rec=FT.recordsOf(p).find(r=>r.poly),pic=FT.portraitOf(p),ship=FT.shipOf(p),top=pic?photo(p,'pic'):rec?slip(rec,{ratio:1.7,pad:30}):null;if(pic)top.loading='lazy';
 const a=link('#/person/'+p.id,'home-story'+(top?' has':''),top,el('span','t',el('b','',FT.story(p).hook),el('span','',(ship||p.came?'🚢 ':'')+(p.key.includes(' and ')?p.key:p.n)+(yearOf(p)&&!p.key.includes(' and ')?', '+p.yr:''))));
 a.style.setProperty('--c',FT.HEX[p.fam[0]]);return a}))}
function trips(){const n=FT.direct().filter(p=>p.came).length;return link('#/trips','home-trips',el('span','e','🚢'),el('span','tx',el('b','','Trips to America'),el('span','',n+' of your ancestors crossed the ocean.')),icon('next'))}
const sec=(t,sub)=>el('div','sec',el('h2','',t),sub&&el('p','home-sub',sub));

FT.screen('home',{title:'Hofner Sanders',tab:'home',render(box){
 const r=FT.record('george-1814'),cr=r&&FT.credit(r);
 if(cr){cr.className='home-cr';cr.firstChild.replaceWith('Church pages from ');cr.append(' The two portraits are from the Fort Loramie Historical Association.')}
 box.append(...[hero(),familyDoor(),
  sec('Four families'),families(),el('p','home-note','Many of the oldest names are likely, but not confirmed yet.'),
  sec('Born in','Where your direct ancestors were born.'),born(),
  sec('In the church books','The red line shows where the name is.'),records(),cr,link('#/records','btn on-dk home-all','See all the records'),
  sec('Good stories'),stories(),trips()].filter(Boolean));
}});
})();
