const root=document.querySelector('.ab-page');
const plan=root.querySelector('.ab-plan');
const choices=root.querySelectorAll('[data-area-button]');
choices.forEach(button=>button.addEventListener('click',()=>{
  plan.dataset.area=button.dataset.areaButton;
  choices.forEach(choice=>choice.setAttribute('aria-pressed',String(choice===button)));
}));
const track=root.querySelector('.ab-track');
if(track){
  const controls=root.querySelector('.ab-controls');
  const back=controls.querySelector('[data-step="-1"]');
  const next=controls.querySelector('[data-step="1"]');
  function refresh(){
    const end=track.scrollWidth-track.clientWidth;
    controls.hidden=end<3;
    back.disabled=track.scrollLeft<2;
    next.disabled=track.scrollLeft>=end-2;
  }
  function advance(dir){
    const card=track.firstElementChild;
    track.scrollBy({left:dir*(card.getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  controls.addEventListener('click',event=>{const b=event.target.closest('[data-step]');if(b)advance(Number(b.dataset.step))});
  track.addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();advance(event.key==='ArrowLeft'?-1:1)}});
  track.addEventListener('scroll',refresh,{passive:true});
  new ResizeObserver(refresh).observe(track);
  root.querySelectorAll('[data-doc]').forEach(b=>b.addEventListener('click',()=>document.getElementById('ab-doc-'+b.dataset.doc).showModal()));
  refresh();
}
