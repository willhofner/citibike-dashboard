// Photos and records tied to people. Data is in pics.js (window.FTPICS), built from research findings.
// Used by the tree, the phone view and the Sources page. People ids match mobile/data.js.
(()=>{
const G=window.FTPICS||{pics:[],kinds:{}},DIR='/familytree/img/p/',KIND={portrait:'Photo',census:'Census',church:'Church record',grave:'Gravestone',newspaper:'Newspaper',ship:'Passenger list',land:'Land and maps',book:'Old book',military:'Military',directory:'City directory',place:'Place',other:'Record'},EMO={portrait:'📷',place:'🏡'};
const el=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;for(const x of k)if(x)e.append(x);return e};
const by=new Map;G.pics.forEach((x,i)=>{x.i=i;x.p.forEach(p=>{if(!by.has(p))by.set(p,[]);by.get(p).push(x)})});
const rank=x=>x.k==='portrait'?0:x.k==='place'?2:1,of=id=>(by.get(id)||[]).slice().sort((a,b)=>rank(a)-rank(b)||(parseInt(a.y)||9999)-(parseInt(b.y)||9999));
const face=id=>of(id).find(x=>x.k==='portrait'&&x.p.length<3),rec=id=>of(id).find(x=>rank(x)===1);
const css=el('style');css.textContent=`
.ftg{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px;margin:8px 0 16px}
.ftg.row{display:flex;overflow-x:auto;scroll-snap-type:x proximity;margin-right:-24px;padding:3px 24px 8px 3px;margin-left:-3px;scrollbar-width:thin}.ftg.row button{flex:0 0 128px;scroll-snap-align:start}
.ftg button{display:block;min-width:0;padding:0;border:0;background:#fbfaf5;color:#0f2a1e;border-radius:18px 5px 18px 5px;overflow:hidden;text-align:left;box-shadow:0 3px 10px #0003;cursor:pointer}
.ftg button:hover{box-shadow:0 0 0 3px #0f2a1e}.ftg img{display:block;width:100%;aspect-ratio:1;object-fit:cover;background:#d9d2bd}
.ftg b,.ftg small{display:block;padding:0 10px;line-height:1.25}.ftg b{padding-top:8px;font-size:15px}.ftg small{padding-top:2px;padding-bottom:10px;font-size:14px;opacity:.85}
.ftg-big{display:block;width:100%;padding:0;border:0;background:#0f2a1e14;border-radius:24px 7px 24px 7px;overflow:hidden;cursor:pointer;margin:0 0 14px}.ftg-big img{display:block;width:100%;max-height:340px;object-fit:contain}
@media(min-width:900px){.ftw .ftg{grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px}}
.ftc{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0}.ftc button,.ftm{min-height:44px;padding:0 16px;border:0;border-radius:18px 5px 18px 5px;background:#ffffff1f;color:#eaf6dc;font:inherit;font-weight:700;font-size:16px;cursor:pointer}.ftc button[aria-pressed=true],.ftm{background:#eaf6dc;color:#0f2a1e}.ftm{margin:6px 0 20px}
#ftv-d{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;border:0;padding:0;background:#04120c;color:#eaf6dc;overflow:hidden}
#ftv-d[open]{display:grid;grid-template-columns:minmax(0,1fr) 380px}
#ftv-d .im{overflow:auto;display:grid;overscroll-behavior:contain}#ftv-d .im img{margin:auto;display:block;cursor:zoom-in;max-width:100%;max-height:100dvh;object-fit:contain}#ftv-d .im.big img{cursor:zoom-out;max-width:none;max-height:none}
#ftv-d .sd{background:#eaf6dc;color:#0f2a1e;overflow:auto;padding:16px 24px 28px;font-size:17px;line-height:1.45}
#ftv-d .br{display:flex;gap:6px;align-items:center;margin-bottom:14px}#ftv-d .br span{margin-right:auto;font-size:15px}
#ftv-d .br button{width:44px;height:44px;border:0;border-radius:50%;background:#0f2a1e17;color:inherit;font-size:22px;line-height:1;cursor:pointer}#ftv-d .br button:hover{background:#0f2a1e;color:#fff}
#ftv-d h2{margin:0 0 8px;font-size:27px;line-height:1.1;letter-spacing:-.02em}#ftv-d p{margin:0 0 12px}#ftv-d .kd{font-weight:700;font-size:15px;margin:0 0 4px}
#ftv-d .maybe{display:inline-block;border:2px dashed #0f2a1e;border-radius:12px 4px 12px 4px;padding:3px 10px;font-weight:700;font-size:15px}
#ftv-d blockquote{margin:0 0 14px;padding:10px 14px;background:#fff;border-radius:14px 4px 14px 4px;font-size:16px;white-space:pre-line}
#ftv-d .wh{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}#ftv-d .wh a{display:grid;place-items:center;min-height:44px;padding:4px 14px;border-radius:14px 4px 14px 4px;background:#0f2a1e17;color:inherit;font-weight:700;text-decoration:none}#ftv-d .wh a:hover{background:#0f2a1e;color:#fff}
#ftv-d .cr{font-size:15px}#ftv-d .cr a{color:inherit}
@media(max-width:760px){#ftv-d[open]{grid-template-columns:none;grid-template-rows:minmax(0,1fr) minmax(0,44%)}#ftv-d .im img{max-height:56dvh}#ftv-d .sd{padding:8px 18px 24px}#ftv-d .br{position:sticky;top:-8px;background:#eaf6dc;padding:6px 0;margin-bottom:6px;z-index:1}#ftv-d h2{font-size:23px}}`;
document.head.append(css);
const names=()=>window.FTG.names||{};
// opt.link(id) gives the address for a person, or opt.pick(id) handles the tap
function view(list,at,opt=window.FTG){let i=at;const d=el('dialog');d.id='ftv-d';const im=el('div','im'),sd=el('div','sd');d.append(im,sd);
 const btn=(t,l,f)=>{const b=el('button','',t);b.type='button';b.setAttribute('aria-label',l);b.onclick=f;return b},shut=()=>{removeEventListener('hashchange',shut);if(d.open)d.close();d.remove()};
 const draw=()=>{const x=list[i],m=el('img');m.src=DIR+x.s;m.alt=x.c;im.className='im';
  m.onclick=e=>{const r=m.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width,fy=(e.clientY-r.top)/r.height,big=im.classList.toggle('big');m.style.width=big?Math.max(m.naturalWidth,r.width*1.8)+'px':'';if(big){im.scrollLeft=fx*m.offsetWidth-im.clientWidth/2;im.scrollTop=fy*m.offsetHeight-im.clientHeight/2}};im.replaceChildren(m);
  const br=el('div','br',el('span','',list.length>1?(i+1)+' of '+list.length:''));if(list.length>1)br.append(btn('‹','Previous',()=>go(-1)),btn('›','Next',()=>go(1)));br.append(btn('×','Close',shut));
  sd.replaceChildren(br,el('p','kd',KIND[x.k]+(x.y?', '+x.y:'')),el('h2','',x.c));if(x.m)sd.append(el('p','',el('span','maybe','Likely, not certain')));if(x.w)sd.append(el('p','',x.w));if(x.x)sd.append(el('blockquote','',x.x));
  const w=el('div','wh');x.p.forEach(p=>{const n=names()[p];if(!n)return;const a=el('a','',n);a.href=opt.link(p);a.onclick=e=>{if(opt.pick){e.preventDefault();shut();opt.pick(p)}else shut()};w.append(a)});if(w.childNodes.length)sd.append(w);
  if(x.cr){const c=el('p','cr','From: ');if(x.u){const a=el('a','',x.cr);a.href=x.u;a.target='_blank';a.rel='noopener';c.append(a)}else c.append(x.cr);sd.append(c)}sd.scrollTop=0;d.setAttribute('aria-label',x.c)},go=n=>{i=(i+n+list.length)%list.length;draw()};
 d.addEventListener('keydown',e=>{e.stopPropagation();if(list.length>1&&e.key==='ArrowRight')go(1);if(list.length>1&&e.key==='ArrowLeft')go(-1)});d.onclose=shut;d.onclick=e=>{if(e.target===im)shut()};addEventListener('hashchange',shut);draw();document.body.append(d);d.showModal()}
const card=(x,list,k)=>{const m=el('img');m.src=DIR+x.t;m.alt='';m.loading='lazy';const b=el('button','',m,el('b','',x.c),el('small','',KIND[x.k]+(x.y&&!x.c.includes(x.y)?', '+x.y:'')));b.type='button';b.onclick=()=>view(list,k);return b};
const grid=list=>el('div','ftg',...list.map((x,k)=>card(x,list,k)));
// every picture at once, with buttons to narrow it down
const wall=dark=>{const box=el('section','ftw'),chips=el('div','ftc'),out=el('div'),all=G.pics.filter(x=>x.k!=='place').concat(G.pics.filter(x=>x.k==='place')),ks=Object.keys(KIND).filter(k=>all.some(x=>x.k===k));let on='',open=false;
 const draw=()=>{const l=all.filter(x=>!on||x.k===on),n=open||l.length<=30?l.length:24,g=el('div','ftg',...l.slice(0,n).map((x,k)=>card(x,l,k)));out.replaceChildren(g);if(n<l.length){const b=el('button','ftm','Show all '+l.length);b.type='button';b.onclick=()=>{open=true;draw()};out.append(b)}};
 for(const[k,t]of[['','All '+all.length],...ks.map(k=>[k,KIND[k]+' '+all.filter(x=>x.k===k).length])]){const b=el('button','',t);b.type='button';b.setAttribute('aria-pressed',on===k);b.onclick=()=>{on=k;open=false;[...chips.children].forEach(c=>c.setAttribute('aria-pressed',c===b));draw()};chips.append(b)}
 draw();box.append(chips,out);return box};
window.FTG={G,wall,KIND,EMO,DIR,of,face,rec,grid,view,names:null,link:p=>'/familytree/#i='+p};
})();
