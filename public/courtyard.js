const one=(s,n=document)=>n.querySelector(s),many=(s,n=document)=>Array.from(n.querySelectorAll(s));
function select(buttons,current){buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===current)))}
const fine=matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)');
for(const node of many('.hero,.photoplate,.drawing,.process .indexgrid,.company,.studioctrl,footer')){
 node.addEventListener('pointermove',event=>{if(!fine.matches)return;let rect=node.getBoundingClientRect(),x=(event.clientX-rect.left)/rect.width-.5,y=(event.clientY-rect.top)/rect.height-.5;node.style.setProperty('--shift-x',(x*9).toFixed(1)+'px');node.style.setProperty('--shift-y',(y*7).toFixed(1)+'px');node.style.setProperty('--turn',(x*2).toFixed(2)+'deg')},{passive:true});
 node.addEventListener('pointerleave',()=>{for(let key of ['--shift-x','--shift-y','--turn'])node.style.removeProperty(key)})
}
let rows=many('[data-index]');for(const btn of rows){const show=()=>{select(rows,btn);let fig=one('#service-plate'),key=btn.dataset.index;one('source',fig).srcset='/media/'+key+'-mobile.webp';let img=one('img',fig);img.src='/media/'+key+'.webp';img.alt=btn.dataset.alt;one('figcaption',fig).textContent=btn.dataset.caption};btn.onfocus=btn.onclick=show;btn.onpointerenter=ev=>{if(ev.pointerType==='mouse')show()}}
let build='custom',cut=null,frame=one('#cutaway'),start=one('#start-cutaway');
function cutStill(){if(!frame)return;cut?.destroy();cut=null;let img=new Image();img.className='art';img.src='/media/cutaway-'+build+(matchMedia('(max-width:540px)').matches?'-mobile':'')+'.webp';img.alt=build==='custom'?'Site-built basin cutaway with coping and grade':'Pool shell cutaway with delivery approach';frame.replaceChildren(img);start.hidden=false}
for(const b of many('[data-build]'))b.onclick=()=>{build=b.dataset.build;select(many('[data-build]'),b);many('[data-build-copy]').forEach(x=>x.hidden=x.dataset.buildCopy!==build);if(cut)cut.update({mode:build});else cutStill()};
if(start){start.onclick=async()=>{try{await import('/viewer.js');await import('/cutaway.js');cut=window.mountCutaway(frame,{mode:build});start.hidden=true}catch{cutStill()}};new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&cut)cutStill()}).observe(frame)}
for(const b of many('[data-layer]'))b.onclick=()=>{let k=b.dataset.layer;select(many('[data-layer]'),b);one('#garden-plan').src='/media/garden-'+k+'.svg';one('#garden-plan').alt='Garden '+k+' plan with legend';many('[data-layer-copy]').forEach(x=>x.hidden=x.dataset.layerCopy!==k)};
for(const d of many('.step'))d.addEventListener('toggle',()=>{if(d.open){one('#process-plan').src='/media/process-'+d.dataset.step+'.svg';one('#process-plan').alt=d.querySelector('summary').textContent+' site sketch'}});
const hero=one('.hero');if(hero){
 const base=one('picture',hero),copies=['palm-depth','water-depth'].map(cls=>{let copy=base.cloneNode(true);copy.className=cls;copy.setAttribute('aria-hidden','true');let img=one('img',copy);img.alt='';img.removeAttribute('fetchpriority');hero.insertBefore(copy,one('.herocontent',hero));return copy});
 new MutationObserver(()=>copies.forEach(pic=>{one('source',pic).srcset=one('source',base).srcset;one('img',pic).src=one('img',base).src})).observe(base,{subtree:true,attributes:true,attributeFilter:['src','srcset']})
}
