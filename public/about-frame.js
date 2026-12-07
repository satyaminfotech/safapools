const frame=document.querySelector('iframe');
function fit(){
  const page=frame.contentDocument?.body;
  if(!page)return;
  const resize=()=>{frame.style.height=Math.ceil(page.getBoundingClientRect().height)+'px'};
  new ResizeObserver(resize).observe(page);
  resize();
}
frame.addEventListener('load',fit);
if(frame.contentDocument?.readyState==='complete')fit();
