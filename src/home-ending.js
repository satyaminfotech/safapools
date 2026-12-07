import {esc as e} from './content.js';

import {reviewRecords} from './review-records.js';
export function validateEnding(o,asset,bad){
 for(const [key,fields] of [['projects',['service','locality','need','work']],['reviews',['firm','representative','message']]]){
  if(!Array.isArray(o[key]))bad('Enter a list for '+key+'.');
  for(const r of o[key]){
   if(!r||!asset(r.image)||fields.some(k=>typeof r[k]!=='string'||!r[k].trim()))bad('Complete all text and approved image fields for '+key+'.');
   if(key==='projects'&&!['completed','ongoing'].includes(r.kind))bad('Choose completed or ongoing.');
   if(r.published===true&&r.verified!==true)bad('Verify the record before publication.');
  }
 }
 if(o.mapPlace&&typeof o.mapPlace!=='string')bad('Enter a verified Google Maps location or leave it empty.');
}
function projectCard(r,i,example){return '<article class="job-card" '+(i>=6?'hidden':'')+'><img loading="lazy" width="640" height="400" src="'+e(r.image)+'" alt="'+e(r.alt||r.service+' in '+r.locality)+'"><p class="job-meta">'+e(r.service)+' · '+e(r.locality)+'</p><h3>'+e(r.title||r.need)+'</h3><p>'+e(r.property||r.service)+'</p><p>'+e(r.need)+'</p><details><summary>'+ (r.kind==='completed'?'Work and outcome':'Progress and next step')+'</summary><p>'+e(r.work)+'</p></details>'+(r.kind==='ongoing'&&r.frequencyApproved===true&&r.frequency?'<p>Visit frequency · '+e(r.frequency)+'</p>':'')+(example?'<small>Sample project</small>':'')+'</article>'}
function reviewCard(r,i,example){return '<article class="review-card" '+(i>=3?'hidden':'')+'><img loading="lazy" width="640" height="400" src="'+e(r.image)+'" alt="'+e(r.alt||r.firm+' project illustration')+'"><h3>'+e(r.firm)+'</h3><p class="review-person">'+e(r.representative)+'</p><blockquote>'+e(r.message)+'</blockquote>'+(example?'<small>Example review</small>':'')+'</article>'}
export function homeEnding(c,preview=false){
 const o=c.options||{},eligible=r=>r.verified===true&&r.published===true;
 let projects=(o.projects||[]).filter(eligible),featured=(o.reviews||[]).filter(r=>eligible(r)&&r.featured===true).slice(0,12);
 const sampleProjects=preview,sampleReviews=preview;
 if(sampleProjects||sampleReviews){let s=reviewRecords;if(sampleProjects)projects=s.projects;if(sampleReviews)featured=s.reviews.map((r,i)=>({...r,...(o.reviewExamples||[])[i]}))}
 const groups=['completed','ongoing'].map(k=>projects.filter(r=>r.kind===k));
 const query=o.mapPlace?.trim()||c.address,encoded=encodeURIComponent(query);
 return (projects.length?'<section id="projects" class="wrap home-work"><h2>Completed projects &amp; ongoing care</h2>'+(sampleProjects?'<p>Sample projects for design preview</p>':'')+'<div class="job-tabs" role="group" aria-label="Project views">'+['Completed jobs','Ongoing client services'].map((t,i)=>groups[i].length?'<button type="button" data-jobs="'+i+'" aria-controls="job-group-'+i+'" aria-pressed="'+(i===(groups[0].length?0:1))+'">'+t+' · <span>'+groups[i].length+'</span></button>':'').join('')+'</div>'+groups.map((rows,i)=>'<div id="job-group-'+i+'" data-job-group '+(i!==(groups[0].length?0:1)?'hidden':'')+'><div class="job-grid">'+rows.map((r,j)=>projectCard(r,j,sampleProjects)).join('')+'</div>'+(rows.length>6?'<button type="button" class="btn more-jobs">Show all '+rows.length+'</button>':'')+(!rows.length?'<p>Approved '+(i?'ongoing engagements':'completed projects')+' will appear here.</p>':'')+'</div>').join('')+'</section>':'')+
 (featured.length?'<section id="reviews" class="wrap home-reviews" aria-label="Client reviews"><h2>What our clients say</h2>'+(sampleReviews?'<p>Sample testimonials for design preview.</p>':'')+(featured.length?'<div class="review-grid">'+featured.map((r,i)=>reviewCard(r,i,sampleReviews)).join('')+'</div><div class="review-controls" hidden><button type="button" data-prev aria-label="Previous review slide">←</button><div class="review-dots"></div><button type="button" data-next aria-label="Next review slide">→</button><button type="button" data-play>Pause</button></div>':'<p>Approved client reviews will appear here.</p>')+'</section>':'')+
 '<section id="office-map" class="home-map" aria-label="Safa visitor office map"><iframe loading="lazy" tabindex="-1" title="Google Maps · Safa visitor office address search" src="https://www.google.com/maps?q='+encodeURIComponent(o.mapPlace?.trim()||'Al Kassarat Street, Industrial Area, Doha, Qatar')+'&amp;z=15&amp;output=embed" referrerpolicy="no-referrer-when-downgrade"></iframe><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&amp;query='+encoded+'">Search office address on Google Maps ↗</a></section>'
}
