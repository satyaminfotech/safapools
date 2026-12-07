const drawing=document.getElementById('guide-drawing');
const topics=document.querySelectorAll('.guide-topics details');
function updateDrawing(){
  const active=Array.from(topics).find(topic=>topic.open);
  const fragment=active?'#'+active.dataset.topic:'';
  drawing.src='/media/contact-courtyard.svg'+fragment;
  drawing.alt=active?'Courtyard drawing highlighting the '+active.dataset.area.toLowerCase():'Courtyard drawing showing the pool, entrance gate and planting bed';
}
topics.forEach(topic=>topic.addEventListener('toggle',updateDrawing));
