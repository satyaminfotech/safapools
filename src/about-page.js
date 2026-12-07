import copy from './about-copy.json' with {type:'json'};
import {esc as e} from './content.js';
const paragraphs = parts => parts.map(part => '<p>'+e(part)+'</p>').join('');
const rows = fields => '<dl>'+fields.filter(([,value])=>value).map(([label,value])=>'<div><dt>'+e(label)+'</dt><dd>'+e(value)+'</dd></div>').join('')+'</dl>';
const figure = (file,alt,caption) => '<figure><img loading="lazy" src="'+e(file)+'" alt="'+e(alt)+'">'+(caption?'<figcaption>'+e(caption)+'</figcaption>':'')+'</figure>';
const samples=['Registration document','Membership document','Training document','Supplier document'].map(name=>({name,sample:true}));
function sampleDoc(c){
  return '<div class="ab-paper"><i aria-hidden="true">✧</i><strong>'+e(c.name)+'</strong><span>Certificate layout sample</span></div>';
}
function certificates(items){
  if(!items.length)return '';
  return '<section class="ab-band ab-docs"><div class="ab-heading"><h2>Certificates &amp; credentials</h2><div class="ab-controls" hidden><button type="button" data-step="-1" aria-label="Previous certificates">‹</button><button type="button" data-step="1" aria-label="Next certificates">›</button></div></div><div class="ab-track" tabindex="0" aria-label="Certificate gallery">'+items.map((c,i)=>{
    let metadata=rows([['Issuing organization',c.issuer],['Holder',c.holder],['Issue date',c.issued],['Validity',c.validity]]);
    let doc=c.sample?sampleDoc(c):figure(c.file,c.caption||c.name,'');
    return '<article>'+doc+'<h3>'+e(c.name)+'</h3>'+(c.caption?'<p>'+e(c.caption)+'</p>':'')+metadata+'<button type="button" class="ab-view" data-doc="'+i+'">View certificate</button><dialog id="ab-doc-'+i+'" aria-labelledby="ab-title-'+i+'"><form method="dialog"><button autofocus>Close</button></form><h3 id="ab-title-'+i+'">'+e(c.name)+'</h3>'+doc+metadata+'</dialog></article>';
  }).join('')+'</div></section>';
}
export function aboutPage(profile={},review=false){
  const chair=profile.chairman||{}, award=profile.award||{}, billing=profile.billing||{};
  const certs=(profile.certificates||[]).filter(c=>c.approved&&c.file);
  const role='Chairman, Safa Pools & Landscape';
  const signed=chair.approved&&chair.message;
  const legal='SAFA POOLS AND LANDSCAPE, W.L.L.';
  const accountRows=[['Account holder / legal entity',legal],['Accounts email','accounts@safapoolsqa.com'],['Enquiries handled','Invoice copies, payment references, billing correspondence and requests for official company account details']];
  if(billing.approved) for(const [key,title] of Object.entries({beneficiary:'Beneficiary',bank:'Bank',branch:'Branch',type:'Account type',account:'Account number',iban:'IBAN',swift:'SWIFT/BIC',currency:'Currency'}))accountRows.push([title,billing[key]]);
  return '<div class="ab-page"><section class="ab-intro"><div><div class="eyebrow">About Safa Pools &amp; Landscape</div><h1>Pools and landscapes for the way you use your property</h1>'+paragraphs(copy.intro)+'<p class="ab-legal">'+legal+'<small>C.R. NO. 254905</small></p></div><figure><img fetchpriority="high" src="/media/hero.webp" alt="A planted villa courtyard with a pool and shaded terrace"><figcaption>Design concept.</figcaption></figure></section>'+
  '<section class="ab-band"><h2>How we approach a property</h2><div class="ab-method"><div class="ab-plan" data-area="0"><img src="/media/process-4.svg" alt="Annotated courtyard drawing showing the pool footprint, planting beds and access routes"><span class="ab-marker"></span></div><div>'+copy.approach.map(([heading,text],i)=>'<div class="ab-passage"><h3><button aria-pressed="'+(i===0)+'" data-area-button="'+i+'">'+e(heading)+'</button></h3><p>'+e(text)+'</p></div>').join('')+'</div></div></section>'+
  ((signed||review)?'<section class="ab-band ab-letter"><div><h2>A message from the Chairman</h2>'+(!signed?'<p class="ab-note">Draft for chairman’s approval.</p>':'')+(signed&&chair.portrait?figure(chair.portrait,chair.name||role,''):'')+'</div><div>'+paragraphs(signed?chair.message.split(/\n+/).filter(Boolean):copy.chair)+'<p class="ab-sign">'+e(signed?[chair.name,chair.title||role].filter(Boolean).join(' · '):role)+'</p></div></section>':'')+
  '<section class="ab-team"><div class="ab-band ab-team-intro"><h2>Our team</h2><p>'+e(copy.team)+'</p></div>'+((profile.teamPhoto||review)?figure(profile.teamPhoto||'/media/about-team.webp',profile.teamPhoto?'The Safa team':'Illustration of office and field colleagues beside a courtyard pool',profile.teamPhoto?'':'Illustrative team portrait.'):'')+'</section>'+
  certificates(certs.length?certs:review?samples:[])+
  ((award.approved||review)?'<section class="ab-band ab-award">'+figure(award.approved?award.image:'/media/about-award.webp',award.approved?award.title:'Illustrative unengraved award',award.approved?'':'Award layout preview')+'<div><h2>Awards &amp; recognition</h2>'+(award.approved?'<h3>'+e(award.title)+'</h3>'+rows([['Awarding organization',award.organization],['Year',award.year],['Reason for recognition',award.reason]])+(award.source?'<a href="'+e(award.source)+'">Read the award announcement</a>':''):'<p>Award title, awarding organization, year and reason for recognition will appear here after approval.</p>')+'</div></section>':'')+
  '<section class="ab-band ab-billing"><div><h2>Company accounts &amp; billing</h2><p>'+e(copy.billing)+'</p><a class="btn" href="mailto:accounts@safapoolsqa.com">Email the accounts team</a></div>'+rows(accountRows)+'</section></div><script type="module" src="/about.js"></script>';
}
