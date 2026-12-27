// Shared pieces for the phone view. Each screen lives in its own file and registers itself with FT.screen().
(()=>{
const D=window.FTDATA,by=new Map(D.people.map(p=>[p.id,p])),keyed=new Map;D.people.forEach(p=>{if(p.key&&!keyed.has(p.key))keyed.set(p.key,p)});
// Four people have a birth record that says only "Germany" in their story. Put it on the person so every screen says the same.
D.people.forEach(p=>{if(p.stub||p.bp||!p.eu)return;const b=(D.stories[p.key]?.steps||[]).find(s=>s.k==='born');if(b&&b.y===p.bd&&b.place===p.eu){p.bp=p.eu;p.ctry=p.eu}});
const HEX={S:'#ff9a85',H:'#86cdf5',W:'#ffd25e',R:'#c9a9ff'},FAM={S:'Smith',H:'Hofner',W:'Winner',R:'Sanders'};
const el=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;for(const x of k)if(x!==null&&x!==undefined&&x!==false&&x!=='')e.append(x);return e};
const svg=d=>{const t=document.createElement('template');t.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;return t.content.firstChild};
const ICON={home:'<path d="M3 11l9-8 9 8M5 9.5V21h14V9.5"/>',family:'<rect x="8" y="2.5" width="8" height="6" rx="2"/><rect x="2" y="15.5" width="8" height="6" rx="2"/><rect x="14" y="15.5" width="8" height="6" rx="2"/><path d="M12 8.5V12M6 15.5V12h12v3.5"/>',born:'<path d="M12 21.5s7-6.6 7-12a7 7 0 10-14 0c0 5.4 7 12 7 12z"/><circle cx="12" cy="9.5" r="2.6"/>',records:'<path d="M6 2.5h9l4 4v15H6z"/><path d="M9.5 11h6M9.5 15h6M15 2.5v4h4"/>',find:'<circle cx="10.5" cy="10.5" r="7"/><path d="M16 16l5.5 5.5"/>',back:'<path d="M15 4l-8 8 8 8"/>',next:'<path d="M9 5l7 7-7 7"/>',up:'<path d="M5 15l7-7 7 7"/>',down:'<path d="M5 9l7 7 7-7"/>',close:'<path d="M5 5l14 14M19 5L5 19"/>'};
const icon=n=>svg(ICON[n]);
const fill=p=>p.fam.length?(p.fam.length===1?HEX[p.fam[0]]:`linear-gradient(100deg,${p.fam.map(f=>HEX[f]).join(',')})`):'#eaf6dc';
const recs=new Map(D.records.map(r=>[r.id,r])),story=p=>D.stories[p.key]||null;
// church records (and the two portraits) tied to a person, straight from their story
const recordsOf=p=>[...new Set((story(p)?.steps||[]).map(s=>s.rec).filter(r=>recs.has(r)))].map(r=>recs.get(r));
const portraitOf=p=>{const i=(story(p)?.steps||[]).find(s=>s.img)?.img;return i?'/familytree/sources/img/'+i:''};
const shipOf=p=>(story(p)?.steps||[]).find(s=>s.ship)?.ship||'';
const get=i=>by.get(+i),rels=(p,k)=>p[k].map(get).filter(Boolean);
const avatar=p=>{const a=el('span','av'+(p.sure?'':' unc')),i=portraitOf(p);a.style.background=fill(p);if(i){const m=el('img');m.src=i;m.alt='';m.loading='lazy';a.append(m);a.classList.remove('unc')}else a.textContent=p.stub?'+':((p.f[0]||'')+(p.l[0]||'')).toUpperCase();a.setAttribute('aria-hidden','true');return a};
const badges=p=>{const b=el('span','bg'),add=(e,t)=>{const s=el('span','',e);s.title=t;s.setAttribute('role','img');s.setAttribute('aria-label',t);b.append(s)};if(portraitOf(p))add('📷','Has a photo');if(recordsOf(p).length)add('📜','Has a church record');if(p.came)add('🚢','Came over from Europe');return b};
// one wording everywhere for people and records we aren't sure about
const relOf=p=>p.sure?p.rel:'Likely '+p.rel[0].toLowerCase()+p.rel.slice(1);
const kinOf=r=>r.g==='san'?[r.kin.replace(/\.?\s*Not confirmed as ours/,''),'Not confirmed yet'].filter(Boolean).join('. '):r.kin.replace(/^Will’s /,r.sure?'Your ':'Likely your ');
const personRow=(p,sub)=>{const a=el('a','prow',avatar(p),el('span','tx',el('b','',p.n),el('small','',sub??relOf(p))),badges(p));a.href='#/person/'+p.id;return a};
// close-up of a church record with the family's entry outlined; cuts nothing from the image file
const slip=(r,o={})=>{const X=r.poly.map(q=>q[0]*r.w/100),Y=r.poly.map(q=>q[1]*r.h/100),px=o.pad??40,x0=Math.max(0,Math.min(...X)-px),x1=Math.min(r.w,Math.max(...X)+px),ch=Math.max(...Y)-Math.min(...Y),w=x1-x0,h=o.ratio?w/o.ratio:Math.max(ch+px*2,w*.42),cy=(Math.min(...Y)+Math.max(...Y))/2,y0=Math.min(Math.max(0,cy-h/2),Math.max(0,r.h-h)),s=el('span','slip'),m=el('img');
 s.style.aspectRatio=w+'/'+h;m.src='/familytree/sources/img/'+r.id+(o.small?'-small':'')+'.webp';m.alt=r.t+', '+r.yr+', with the entry outlined in red';m.loading='lazy';const c=r.cap||[0,0,100,100];/* cap: where the saved picture sits around the page itself */Object.assign(m.style,{width:c[2]*r.w/w+'%',height:c[3]*r.h/h+'%',left:(c[0]*r.w/100-x0)/w*100+'%',top:(c[1]*r.h/100-y0)/h*100+'%'});
 const g=svg('');g.setAttribute('viewBox',`${x0} ${y0} ${w} ${h}`);g.setAttribute('fill','none');Object.assign(g.style,{inset:0,width:'100%',height:'100%',overflow:'hidden'});g.innerHTML='<polygon points="'+X.map((x,i)=>x+','+Y[i]).join(' ')+'"/>';s.append(m,g);return s};
const credit=r=>{if(!r.poly){const p=el('small','cr','Photo: '),a=el('a','',r.ch);a.href=r.url;a.target='_blank';a.rel='noopener';p.append(a);return p}const p=el('small','cr',r.ch+', ');const a=el('a','','Matricula Online');a.href=r.url;a.target='_blank';a.rel='noopener';const c=el('a','','CC BY-NC-ND 2.0');c.href='https://creativecommons.org/licenses/by-nc-nd/2.0/';c.target='_blank';c.rel='noopener';p.append(a,', ',c,'. This site added the red outline.');return p};
// screens and moving around: #/name/arg
const S={},TABS=[['home','Home'],['family','Family'],['born','Born'],['records','Records'],['find','Find']],app=document.getElementById('app'),ttl=document.getElementById('ttl'),back=document.getElementById('back');
const screen=(n,o)=>S[n]=o,go=(...a)=>location.hash='#/'+a.map(x=>encodeURIComponent(x)).join('/'),pos=new Map;let cur=-1,depth=0,clean=null;
history.scrollRestoration='manual';addEventListener('scroll',()=>pos.set(cur,scrollY),{passive:true});
// every screen visited gets a number in the browser's history, so Back returns to where you were and a fresh tap starts at the top
function render(){const h=location.hash;if(/^#p=/.test(h)){const k=decodeURIComponent(h.slice(3)),same=D.people.filter(q=>q.n===k),p=keyed.get(k)||same.find(q=>q.direct)||same[0];return location.replace('#/'+(p?'person/'+p.id:'home'))}
 let[n,...a]=h.replace(/^#\/?/,'').split('/').map(decodeURIComponent);if(!S[n])n='home';clean?.();clean=null;app.replaceChildren();const s=S[n],box=el('div','fade scr-'+n);app.append(box);
 let out;try{out=s.render(box,...a)}catch(e){console.error(e);box.append(el('p','','This part didn’t load. Try going back.'))}
 if(typeof out==='function')clean=out;const t=typeof s.title==='function'?s.title(...a):s.title;ttl.textContent=t;document.title=t+' · Hofner Sanders family';
 const root=TABS.some(x=>x[0]===n)&&!a.length;back.hidden=root;document.querySelectorAll('#tabs a').forEach(x=>x.dataset.t===(s.tab||n)?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
 let n0=history.state?.ft;if(n0===undefined){n0=cur+1;history.replaceState({ft:n0},'');pos.delete(n0)}const y=pos.get(n0)||0;cur=n0;scrollTo(0,y);if(depth++)app.focus({preventScroll:true})}
const fullUrl=()=>{const[n,i]=location.hash.replace(/^#\/?/,'').split('/'),p=(n==='person'||n==='family')&&get(i);return'/familytree/'+(p&&p.key?'#p='+encodeURIComponent(p.key):'')};
function start(){back.append(icon('back'));back.onclick=()=>cur>0?history.back():go('home');document.getElementById('full').onclick=()=>{try{localStorage.setItem('ftview','full')}catch{}location.href=fullUrl()};
 TABS.forEach(([k,t])=>{const a=el('a','',icon(k),el('span','',t));a.href='#/'+k;a.dataset.t=k;a.addEventListener('click',()=>{if(a.hash===(location.hash||'#/home'))scrollTo({top:0,behavior:'smooth'})});document.getElementById('tabs').append(a)});addEventListener('hashchange',render);render()}
const ME=D.people.find(p=>p.n==='Will Hofner');
const GEN=r=>r>=3?'Will’s generation':r===2?'Parents':r===1?'Grandparents':r===0?'Great-grandparents':(1-r)+'× great-grandparents';
window.FT={d:D,people:D.people,get,byKey:k=>keyed.get(k),me:ME,parents:p=>rels(p,'pa'),spouses:p=>rels(p,'sp'),kids:p=>rels(p,'ki'),siblings:p=>{const s=new Set;rels(p,'pa').forEach(q=>q.ki.forEach(k=>k!==p.id&&s.add(k)));return[...s].map(get)},direct:()=>D.people.filter(p=>p.direct),
 HEX,FAM,GEN,el,icon,fill,avatar,badges,relOf,kinOf,personRow,story,recordsOf,portraitOf,shipOf,record:i=>recs.get(i),slip,credit,screen,go,start};
})();
