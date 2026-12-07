const groups=[...document.querySelectorAll('[data-job-group]')];
for(const tab of document.querySelectorAll('[data-jobs]'))tab.onclick=()=>{
 const index=Number(tab.dataset.jobs);groups.forEach((group,i)=>group.hidden=i!==index);
 document.querySelectorAll('[data-jobs]').forEach(b=>b.setAttribute('aria-pressed',String(b===tab)));
};
for(const group of groups){const more=group.querySelector('.more-jobs');if(more)more.onclick=()=>{
 const hidden=[...group.querySelectorAll('article[hidden]')];hidden.forEach(card=>card.hidden=false);
 more.hidden=true;
}}
const region=document.querySelector('.home-reviews'),grid=region?.querySelector('.review-grid');
if(grid){
 const cards=[...grid.children],controls=region.querySelector('.review-controls'),dots=region.querySelector('.review-dots'),play=region.querySelector('[data-play]');
 const mobile=matchMedia('(max-width:640px)'),tablet=matchMedia('(max-width:1024px)'),motion=matchMedia('(prefers-reduced-motion:reduce)');
 let page=0,paused=motion.matches,hover=false,focus=false,timer,down;
 const per=()=>mobile.matches?1:tablet.matches?2:3,total=()=>Math.ceil(cards.length/per());
 function schedule(){clearTimeout(timer);if(!paused&&!hover&&!focus&&!document.hidden&&total()>1)timer=setTimeout(()=>show(page+1),7000)}
 function show(i){page=(i+total())%total();cards.forEach((card,n)=>card.hidden=Math.floor(n/per())!==page);[...dots.children].forEach((b,n)=>b.setAttribute('aria-current',String(n===page)));play.textContent=paused?'Play':'Pause';schedule()}
 function resize(){dots.replaceChildren();for(let i=0;i<total();i++){let b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Show review slide '+(i+1)+' of '+total());b.onclick=()=>show(i);dots.append(b)}controls.hidden=total()<2;show(0)}
 region.querySelector('[data-prev]').onclick=()=>show(page-1);region.querySelector('[data-next]').onclick=()=>show(page+1);play.onclick=()=>{paused=!paused;show(page)};
 region.onpointerenter=ev=>{if(ev.pointerType==='mouse'){hover=true;schedule()}};region.onpointerleave=()=>{hover=false;schedule()};
 region.onfocusin=()=>{focus=true;schedule()};region.onfocusout=ev=>{focus=region.contains(ev.relatedTarget);schedule()};
 grid.onpointerdown=ev=>{down=[ev.clientX,ev.clientY]};grid.onpointercancel=()=>down=null;grid.onpointerup=ev=>{if(!down)return;let dx=ev.clientX-down[0],dy=ev.clientY-down[1];down=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))show(page+(dx<0?1:-1))};
 for(const media of [mobile,tablet])media.addEventListener('change',resize);motion.addEventListener('change',()=>{paused=motion.matches;show(page)});document.addEventListener('visibilitychange',schedule);resize();
}
