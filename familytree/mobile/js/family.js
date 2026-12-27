// Walk the tree one person at a time (#/family/<id>), or see Will's line by generation (#/family/generations).
(()=>{
const {el,get,me,fill,avatar,icon,HEX,FAM,GEN}=FT,GENS='generations';
let last=me.id,shown=null,fam='',open=new Set([2,1]);
const pos=n=>n+'’s',link=(p,c,...k)=>{const a=el('a',c,...k);a.href='#/family/'+p.id;return a};
const year=p=>{const m=/\d{4}/.exec(p.yr);return m&&!/^d/.test(p.yr)?+m[0]:0};
const sorted=l=>{const y=l.map(year).filter(Boolean);if(y.every((v,i)=>!i||v>=y[i-1]))return l; // the family's own order already fits the known years
 return[...l.filter(year).sort((a,b)=>year(a)-year(b)),...l.filter(p=>!year(p))]};
const living=p=>p.row>=1&&!p.dd&&!/^d|–/.test(p.yr);
// where someone was born: navy for Europe, a plain line for the US, and an honest blank
const born=(p,short)=>{if(p.stub)return null;const t=short?p.bp.replace(/, (by|near) [^,]+/,''):p.bp;
 if(t)return el('span',p.eu?'navy':'family-us',short?t:/^Near /.test(t)?'Born near '+t.slice(5):'Born in '+t);
 if(p.eu)return el('span','navy','From '+p.eu);
 return living(p)&&short?null:el('span','family-dim','Birthplace not known yet')};
const strip=(e,p)=>{e.style.setProperty('--f',fill(p));if(!p.sure)e.classList.add('unc');return e};
const when=p=>[p.sure?'':'Likely',p.yr].filter(Boolean).join(' · ');
const mini=p=>strip(link(p,'family-mini',el('b','',p.n),when(p)&&el('small','',when(p)),born(p,1)),p);
const tabs=on=>{const a=el('a','','One person'),b=el('a','','By generation');a.href='#/family/'+last;b.href='#/family/'+GENS;(on?b:a).setAttribute('aria-current','true');const n=el('nav','family-mode',a,b);n.setAttribute('aria-label','How to look at the family');return n};
// shortest way from Will to someone, by blood before marriage
function path(to){const cost=new Map([[me.id,0]]),from=new Map,todo=new Set([me.id]);
 while(todo.size){let i=null;for(const x of todo)if(i===null||cost.get(x)<cost.get(i))i=x;todo.delete(i);if(i===to)break;const p=get(i);
  for(const[k,c]of[['pa',1],['ki',1],['sp',1.1]])for(const j of p[k]){const v=cost.get(i)+c;if(v<(cost.get(j)??1e9)){cost.set(j,v);from.set(j,i);todo.add(j)}}}
 const out=[];for(let i=to;i!==undefined;i=from.get(i))out.unshift(get(i));return out}
function rail(p){const w=path(p.id),n=el('nav','family-rail');n.setAttribute('aria-label','The way from Will to '+p.n);
 if(p===me){n.append(el('p','','Tap anyone to move to them.'));return n}
 const home=link(me,'family-will','Will'),s=el('div','family-steps');home.setAttribute('aria-label','Back to Will');
 w.slice(1).forEach(q=>{const on=q===p,a=on?el('b','',q.f):link(q,'',q.f);if(on)a.setAttribute('aria-current','true');else a.setAttribute('aria-label',q.n+', '+q.rel);s.append(icon('next'),a)});
 n.append(home,s);requestAnimationFrame(()=>s.scrollLeft=s.scrollWidth);return n}
function parents(p,solo){const l=FT.parents(p),c=el('section','family-pa'+(solo?' solo':'')+(l.length?'':' none'));
 c.append(el('h3','',pos(p.stub?'Their':p.f).replace('Their’s','Their')+' parents'));
 if(!l.length){c.append(el('p','','Not known yet'));return c}
 const g=el('div','',...l.map(mini));if(l.length===1)g.append(el('p','','The other parent isn’t in the tree yet'));c.append(g);return c}
function pills(p){const b=el('div','family-pills'),add=(e,t,h)=>{const a=el('a','',el('span','',e),t);a.firstChild.setAttribute('aria-hidden','true');a.href=h;b.append(a)};
 const r=FT.recordsOf(p).filter(x=>x.poly);
 if(FT.portraitOf(p))add('📷','Photo','#/person/'+p.id);if(r.length)add('📜',r.length>1?r.length+' old records':'Old record','#/records/'+r[0].id);if(p.came)add('🚢',FT.shipOf(p)?'The ship':'Came over','#/trips/'+(FT.shipOf(p)||p.id));
 return b.childElementCount?b:null}
function focus(p){const c=el('section','card family-me'),i=FT.portraitOf(p);c.style.background=fill(p);if(!p.sure)c.classList.add('unc');
 if(i){const m=el('img','family-face');m.src=i;m.alt='Photo of '+p.n;c.append(m)}
 const b=born(p),pl=b&&p.pk&&FT.d.places[p.pk]?el('a','family-born',b):b&&el('div','family-born',b);if(pl?.tagName==='A')pl.href='#/born/'+encodeURIComponent(p.pk);
 c.append(el('h2','',p.n));if(p.nee)c.append(el('p','','Last name at birth: '+p.nee));if(p.aka)c.append(el('p','','Called '+p.aka));
 c.append(el('p','family-rel',p===me?'You start here':p.rel));if(p.yr)c.append(el('p','family-yr',p.yr));if(pl)c.append(pl);
 if(!p.sure)c.append(el('span','tag','Not confirmed yet'));
 if(p.direct&&FT.kids(p).filter(k=>k.direct).length>1)c.append(el('p','family-twice','You come from '+(p.g==='f'?'her':'him')+' twice, through '+FT.kids(p).filter(k=>k.direct).map(k=>k.f).join(' and ')+'.'));
 if(p.stub)c.append(el('p','','Not named in the tree yet.'));
 else{const k=pills(p);if(k)c.append(k);const a=el('a','btn',FT.story(p)?'Read the full story':'More about '+p.f);a.href='#/person/'+p.id;c.append(a)}
 return c}
function partner(p){const a=link(p,'family-sp',avatar(p),el('small','','Married to'),el('b','',p.n),when(p)&&el('small','',when(p)),born(p,1),FT.badges(p));a.style.background=fill(p);if(!p.sure)a.classList.add('unc');return a}
function papers(p){const r=FT.recordsOf(p).filter(x=>x.poly);if(!r.length)return null;
 const row=el('div','family-row papers',...r.map(x=>{const a=el('a','family-paper',FT.slip(x,{small:1,ratio:1.9}),el('b','',x.t),el('small','',x.yr+', '+x.pl));a.href='#/records/'+x.id;return a}));
 return el('section','',el('h3','sec',r.length>1?'See the old papers':'See the old paper'),row,el('p','family-cr','Close-ups from Matricula Online, CC BY-NC-ND 2.0. Tap one for the full page.'))}
function people(title,l,p){const all=l.length>1&&l.every(year),row=el('div','family-row');let self;
 l.forEach(q=>{const k=[avatar(q),el('b','',q.stub?q.n:q.f),when(q)&&el('small','',when(q)),FT.badges(q)],a=q===p?self=el('div','family-kid self',...k):link(q,'family-kid',...k);if(q===p)a.setAttribute('aria-label',q.n+', shown above');else a.setAttribute('aria-label',[q.n,q.rel,when(q)].filter(Boolean).join(', '));row.append(a)});
 if(self)requestAnimationFrame(()=>row.scrollLeft=self.offsetLeft-(row.clientWidth-self.offsetWidth)/2);
 return el('section','',el('div','sec family-h',el('h3','',title),all&&el('small','','Oldest first')),row)}
function one(box,p){const from=shown;shown=p.id;last=p.id;box.append(tabs(0));
 const s=el('div','family-stage');box.classList.remove('fade');
 if(from===null||from===p.id)s.classList.add('fade');else{const f=get(from),d=f.row-p.row,o=FT.parents(p)[0]?sorted(FT.parents(p)[0].ki.map(get)):[];s.classList.add(d>0?'from-up':d<0?'from-down':o.includes(f)&&o.indexOf(p)<o.indexOf(f)?'from-left':'from-right')}
 box.append(rail(p),s);
 const sp=FT.spouses(p),up=el('div','family-up');
 if(!sp.length||sp.length>1)up.append(parents(p,1));
 else if(!p.pa.length&&!sp[0].pa.length){const n=el('section','family-pa solo none',el('p','','Their parents aren’t known yet.'));up.append(n)}
 else up.append(parents(p),parents(sp[0]));
 s.append(up,el('div','family-pair'+(pills(p)?' tall':''),focus(p),!!sp.length&&el('div','family-sps',...sp.map(partner))));
 const pp=papers(p);if(pp)s.append(pp);
 const kids=sorted(FT.kids(p)),sib=FT.siblings(p);
 // with more than one partner, say whose kids they are when the tree knows
 const set=sp.length>1&&kids.some(k=>k.pa.length>1)?[...sp.map(q=>['Kids with '+q.f,kids.filter(k=>k.pa.includes(q.id))]),['Their kids',kids.filter(k=>!sp.some(q=>k.pa.includes(q.id)))]]:[[kids.length===1&&!kids[0].stub?'Their child':'Their kids',kids]];
 set.forEach(([t,l])=>{if(l.length)s.append(people(t,l))});
 if(sib.length){const par=FT.parents(p)[0],order=par.ki.map(get);s.append(people('Brothers and sisters',sorted([...new Set([...order,...sib,p])]),p))}
}
function gens(box){box.append(tabs(1),el('p','family-intro','Will’s own line, from his parents back.'));
 const ch=el('div','chips'),list=el('div','family-gens'),all=FT.direct().filter(p=>p!==me);
 const draw=()=>{list.replaceChildren();[...new Set(all.map(p=>p.row))].sort((a,b)=>b-a).forEach(r=>{const g=all.filter(p=>p.row===r),l=g.filter(p=>!fam||p.fam.includes(fam));if(!l.length)return;
   const d=el('details'),s=el('summary','',el('span','',el('b','',GEN(r)),el('small','',fam?l.length+(l.length===1?' person':' people'):g.length+' of '+2**(3-r)+' found')),icon('down'));d.open=open.has(r);d.ontoggle=()=>d.open?open.add(r):open.delete(r);
   const L=el('div','list'),fill=()=>{if(d.open&&!L.childElementCount)L.append(...l.map(who))};fill();d.addEventListener('toggle',fill);d.append(s,L);list.append(d)})};
 [['','Everyone'],...Object.entries(FAM)].forEach(([k,t])=>{const b=el('button','chip',t);b.style.setProperty('--c',HEX[k]||'var(--pale)');b.setAttribute('aria-pressed',fam===k);b.onclick=()=>{fam=k;ch.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};ch.append(b)});
 box.append(ch,list);draw()}
function who(p){const ks=FT.kids(p).filter(k=>k.direct),kid=ks[0],a=link(p,'family-who-a',avatar(p),el('span','tx',el('b','',p.n),kid&&el('small','',(ks.length>1?pos(ks.slice(0,-1).map(k=>k.n).join(', '))+' and '+pos(ks.at(-1).n):pos(kid===me?'Will':kid.n))+(p.g==='m'?' dad':' mom')),when(p)&&el('small','',when(p)),born(p,1))),k=pills(p);
 return strip(el('div','family-who',a,k),p)}
FT.screen('family',{tab:'family',title:a=>{const p=a===GENS?null:get(a);return p&&p!==me&&!p.stub?pos(p.f)+' family':'Family'},render(box,a){if(a===GENS)return gens(box);one(box,(a&&get(a))||me)}});
})();
