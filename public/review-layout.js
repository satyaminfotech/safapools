const frame=document.querySelector('iframe'),width=document.querySelector('#width'),spot=document.querySelector('#spot');
const services=['pool-care','pool-construction','prefabricated-pools','landscape-design','irrigation'];
function show(){
 const [group,index]=spot.value.split('-').map(Number),path=group===2?'/services/'+services[index]:'/';
 if(new URL(frame.contentWindow.location.href).pathname!==path){frame.src=path;return}
 const d=frame.contentDocument;
 if(!d?.querySelector('main'))return;
 const selectors=['.cleaning','.company-intro','#questions','#projects','#projects','#reviews','#reviews','#reviews','#reviews','#office-map'];
 let node=group===2?d.querySelector('main'):d.querySelector(group===0?'#services':selectors[index]);
 if(group===0)d.querySelectorAll('[data-index]')[index]?.click();
 if(group===1){
  if(index===2)d.querySelector('#questions details').open=true;
  if(index===3||index===4)d.querySelector('[data-jobs="'+(index-3)+'"]')?.click();
  if(index>=5&&index<=8){let count=Number(width.value)<=640?1:Number(width.value)<=1024?2:3;
   if(d.querySelector('[data-play]')?.textContent==='Pause')d.querySelector('[data-play]').click();
   d.querySelectorAll('.review-dots button')[Math.floor((index-5)*3/count)]?.click()}
 }
 node?.scrollIntoView({block:'start'});
}
frame.onload=show;width.onchange=()=>{frame.style.width=width.value+'px';requestAnimationFrame(()=>requestAnimationFrame(show))};spot.onchange=show;
const q=new URLSearchParams(location.search);if(['390','768','1024','1440'].includes(q.get('width')))width.value=q.get('width');if([...spot.options].some(o=>o.value===q.get('show')))spot.value=q.get('show');frame.style.width=width.value+'px';
