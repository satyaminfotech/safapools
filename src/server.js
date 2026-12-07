import {aboutEditor,saveAbout} from './about-editor.js';
import {reviewRecords} from './review-records.js';
import {socialForm,parseProfiles} from './profiles.js';
import {cameraMap} from './studio-admin.js';
import {csv,demoStatements,pageBuilder,sizePreview} from './workspace.js';
import {base,options,getServices,validateOptions,advancedForm} from './editor.js';
import {initial,sections,images,services,esc as e,sceneImage} from './content.js';
import {publicPage} from './pages.js';
import {adminPage,post,input,submit,contentForm,inbox,detail,when} from './admin.js';
const now=()=>new Date().toISOString(),uid=()=>crypto.randomUUID();
const html=(body,status=200,home=false)=>new Response(body,{status,headers:{'content-type':'text/html;charset=utf-8','cache-control':'private,no-store','x-content-type-options':'nosniff','referrer-policy':'same-origin','content-security-policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; form-action 'self'; base-uri 'none'; object-src 'none'"+(home?"; frame-src 'self' https://www.google.com":"")}});
const json=(o,status=200)=>Response.json(o,{status,headers:{'cache-control':'no-store'}});
const go=(u)=>new Response(null,{status:303,headers:{location:u}});
function fail(message,status=400,field){throw Object.assign(new Error(message),{status,field})}
const trim=(f,k,l=3000)=>{let v=String(f.get(k)||'').trim();if(v.length>l)fail('Shorten '+k+'.',400,k);return v};
const required=(f,k,l)=>{let v=trim(f,k,l);if(!v)fail('Complete '+k+'.',400,k);return v};
const list=s=>s.split(',').map(x=>x.trim()).filter(Boolean);
export async function handle(req,env){const u=new URL(req.url),p=u.pathname,db=env.DB;
const sql=(q,...a)=>db.prepare(q).bind(...a),first=(q,...a)=>sql(q,...a).first(),all=async(q,...a)=>(await sql(q,...a).all()).results;
let cfg=initial,user,role;
const setting=async id=>(await first('select value from settings where id=?',id))?.value;
const put=(id,v)=>sql('insert into settings(id,value) values(?,?) on conflict(id) do update set value=excluded.value',id,v);
const config=async id=>{if(!id||id===initial.version)return initial;let r=await first('select data from revisions where id=?',id);return r?JSON.parse(r.data):null};
const permit=(...roles)=>{if(!role||!roles.includes(role.role))fail('Staff permission required.',403)};
const admin=(s,status=200)=>html(adminPage(cfg,role,p,s),status);
try{
if(req.method==='POST'&&req.headers.get('origin')!==u.origin)fail('Open this form on the Safa website before submitting.',403);
let current=await setting('published');cfg=(await config(current))||initial;
if(p.startsWith('/admin')||u.searchParams.get('preview')==='draft'){user=req.headers.get('oai-authenticated-user-id');role=user?await first('select * from staff where id=?',user):null}
if(u.searchParams.get('preview')==='draft'){permit('editor','owner');cfg=JSON.parse(await setting('draft')||JSON.stringify(cfg))}
if(p==='/api/enquiry'&&req.method==='POST'){
if(Number(req.headers.get('content-length')||0)>10*1024*1024)fail('Choose up to three photos under 3 MB each.',413,'photos');
const f=await req.formData(),key=required(f,'key',70);if(!/^[0-9a-f-]{36}$/i.test(key))fail('Reload the enquiry and try again.');
const receipt=id=>json({reference:id,message:cfg.confirmation});let prior=await first('select id from leads where key=?',key);if(prior)return receipt(prior.id);
const ip=req.headers.get('cf-connecting-ip')||'preview';let hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip+now().slice(0,10)));let fp=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
if((await first("select count(*) as n from leads where fingerprint=? and created>?",fp,new Date(Date.now()-3600000).toISOString())).n>=10)fail('Please try again later or contact the office.',429);
let service=getServices(cfg).find(s=>s[0]===f.get('service'));if(!service)fail('Select a service.',400,'service');
let d={contactId:uid(),siteId:uid(),service:service[0],serviceName:service[1],name:required(f,'name',120),locality:required(f,'locality',150),brief:required(f,'brief',3000),size:required(f,'size',300),access:required(f,'access',500),questions:[service[4],service[5]],preference:required(f,'preference',20),email:trim(f,'email',254),phone:trim(f,'phone',40),availability:trim(f,'availability',300),consent:f.get('consent')==='on',marketing:f.get('marketing')==='on',photos:[],selection:null};
if(!['Email','Phone'].includes(d.preference))fail('Choose a contact preference.',400,'preference');
if((d.email||d.preference==='Email')&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))fail('Enter a usable email address.',400,'email');
if((d.phone||d.preference==='Phone')&&!/^\+?[\d() -]{7,30}$/.test(d.phone))fail('Enter a usable phone number.',400,'phone');
if(options(cfg).form.requireAvailability&&!d.availability)fail('Enter your availability.',400,'availability');
if(!d.consent)fail('Confirm contact consent.',400,'consent');
if(service[0]==='pool-care'){d.care=required(f,'care',40);if(!['Recurring maintenance','One-time cleaning'].includes(d.care))fail('Choose a care type.',400,'care');if(d.care==='Recurring maintenance')d.frequency=required(f,'frequency',200)}
const sel=JSON.parse(trim(f,'selection',2000)||'null');if(sel){let ver=await config(sel.version);if(!ver||!sel.version||!['pool','deck','view'].every(k=>Object.hasOwn(ver[k],sel[k])))fail('Reopen the studio and choose a published design.');d.selection={id:uid(),scene:'courtyard',version:ver.version,name:ver.scene,pool:sel.pool,deck:sel.deck,view:sel.view,labels:[ver.pool[sel.pool],ver.deck[sel.deck],ver.view[sel.view]],cameraPosition:cameraMap(options(ver).studio)[sel.view],image:sceneImage({...sel,view:cameraMap(options(ver).studio)[sel.view]})}}
let uploads=f.getAll('photos').filter(x=>typeof x!=='string'&&x.size);if(uploads.length>3)fail('Choose at most three photos.',400,'photos');
let id='SF-'+uid().slice(0,8).toUpperCase(),files=[];
for(let photo of uploads){if(photo.size>3*1024*1024)fail('Each photo must be under 3 MB.',400,'photos');let b=new Uint8Array(await photo.arrayBuffer());let jpeg=b[0]===255&&b[1]===216&&b[2]===255,png=[137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v);if(!jpeg&&!png)fail('Use JPEG or PNG photos.',400,'photos');let file={id:uid(),type:jpeg?'image/jpeg':'image/png'};files.push([file,b]);d.photos.push(file)}
let written=[];try{for(let [file,b] of files){let k='private/'+id+'/'+file.id;await env.BUCKET.put(k,b);written.push(k)}
let date=now();await db.batch([sql("insert into leads values(?,?,?,?,?,'New',null)",id,key,fp,date,JSON.stringify(d)),sql("insert into outbox values(?,?,?, ?,0,'Queued')",uid(),id,'LeadCreated.v1',date),sql('insert into activities values(?,?,?,?,?)',uid(),id,'Visitor',date,'Enquiry received')])}catch(err){for(let k of written)await env.BUCKET.delete(k);prior=await first('select id from leads where key=?',key);if(prior)return receipt(prior.id);throw err}
return receipt(id)}
if(p.startsWith('/admin')){
if(!user)return admin('<p>Sign in with the account your owner has authorised.</p><a class="btn" href="/signin-with-chatgpt?return_to=%2Fadmin" target="_top">Sign in with ChatGPT</a>',401);
if(!role){let staff=await first('select count(*) as n from staff');if(!staff.n&&env.SAFA_BOOTSTRAP==='private-owner'){if(req.method==='POST'&&p==='/admin/claim-owner'){await sql("insert into staff select ?, 'owner' where not exists(select 1 from staff)",user).run();return go('/admin')}return admin(post('/admin/claim-owner','<h2>Set up owner access</h2><p>Bind this private preview to your signed-in account.</p>'+submit('Activate owner account')))}return admin('<p>Ask your owner to grant staff access to this account ID.</p><code>'+e(user)+'</code>',403)}
let draft=JSON.parse(await setting('draft')||JSON.stringify(cfg)),m=p.split('/');
if(req.method==='POST'){let f=await req.formData();
if(p==='/admin/export'){permit('owner');let ids=f.getAll('ids').slice(0,200);if(!ids.length)fail('Select at least one enquiry.');let rows=await all('select * from leads where id in ('+ids.map(()=>'?').join(',')+')',...ids);return new Response(csv(rows),{headers:{'content-type':'text/csv;charset=utf-8','content-disposition':'attachment; filename="safa-enquiries.csv"','cache-control':'no-store'}})}
if(p==='/admin/seed'){permit('owner');await db.batch(demoStatements(sql));return go('/admin')}
if(p==='/admin/new-page'||p==='/admin/copy-page'){permit('editor','owner');let o=options(draft),path=required(f,'path',90);let source=p.endsWith('copy-page')?o.pages.find(pg=>pg.path===f.get('from')):{title:required(f,'title',150),template:required(f,'template',30),blocks:[{type:'Text',heading:'',body:required(f,'body',4000),layout:'Standard',hidden:false}]};if(!source)fail('Choose a source page.');o.pages=[...o.pages,{...source,path}];draft.options=validateOptions(o);await put('draft',JSON.stringify(draft)).run();return go('/admin/pages')}
if(p==='/admin/save-social'){permit('owner','editor');let o=options(draft);o.profiles=parseProfiles(f,fail);o.whatsapp=trim(f,'whatsapp',20);o.waVerified=f.has('waVerified');if(o.waVerified&&!o.whatsapp)fail('Supply a verified business number.');draft.options=validateOptions(o);await put('draft',JSON.stringify(draft)).run();return go('/admin/social?saved=1')}
if(p==='/admin/about/save'){
  permit('owner');
  const o=options(draft);
  o.aboutProfile=await saveAbout(o,f,fail);
  draft.options=o;
  await put('draft',JSON.stringify(draft)).run();
  return go('/admin/about?saved=1');
}
if(p==='/admin/save-review-example'){permit('owner','editor');let i=Number(f.get('index')),o=options(draft);if(!Number.isInteger(i)||i<0||i>=12)fail('Choose a review.');let image=required(f,'image',200);if(!reviewRecords.reviews.some(r=>r.image===image)&&!o.media.some(m=>m.approved&&image==='/published-media/'+m.id))fail('Select an approved review image.');o.reviewExamples={...o.reviewExamples,[i]:{firm:required(f,'firm',180),representative:required(f,'representative',180),message:required(f,'message',3000),image}};draft.options=o;await put('draft',JSON.stringify(draft)).run();return go('/admin/settings?saved=1')}
if(p==='/admin/save-settings'){permit('owner','editor');let o=options(draft);for(let k of Object.keys(base))if(!['provider','retentionDays','media'].includes(k)&&f.has(k)){try{o[k]=JSON.parse(String(f.get(k)))}catch{fail('Check JSON formatting for '+k)}}draft.options=validateOptions(o);await put('draft',JSON.stringify(draft)).run();return go('/admin/settings?saved=1')}
if(p==='/admin/upload-media'){permit('owner','editor');let fimg=f.get('image');if(!fimg||typeof fimg==='string'||fimg.size>3*1024*1024||!f.get('approved'))fail('Select an approved image under 3 MB.');let bytes=new Uint8Array(await fimg.arrayBuffer());let type=bytes[0]===255&&bytes[1]===216?'image/jpeg':bytes[0]===137&&bytes[1]===80?'image/png':String.fromCharCode(...bytes.slice(8,12))==='WEBP'?'image/webp':'';if(!type)fail('Choose a JPEG, PNG or WebP.');let asset={id:uid(),type,alt:required(f,'alt',250),approved:true};draft.options=options(draft);draft.options.media=[...draft.options.media,asset];await env.BUCKET.put('editorial/'+asset.id,bytes);await put('draft',JSON.stringify(draft)).run();return go(f.get('from')==='studio'?'/admin/studio?saved=1':f.get('from')==='about'?'/admin/about?saved=1':'/admin/settings?saved=1')}
if(p==='/admin/save-provider'){permit('owner');let o=options(draft);o.retentionDays=Number(f.get('retention'));o.provider={email:trim(f,'ref',100),environment:required(f,'environment',20),routing:required(f,'routing',254)};draft.options=validateOptions(o);await put('draft',JSON.stringify(draft)).run();return go('/admin/people')}

if(p==='/admin/save-content'||p==='/admin/save-studio'){permit('owner','editor');if(p.endsWith('studio')){draft.scene=required(f,'scene',80);if(f.has('sceneId')){let o=options(draft),st={...o.studio},map={};if(f.get('sceneId')!=='courtyard')fail('Unknown courtyard scene.');for(let k of Object.keys(draft.view)){map[k]=required(f,'camera-'+k,30);if(!Object.hasOwn(draft.view,map[k]))fail('Choose a named camera.')}for(let k of ['pool','deck','view'])st[k]=required(f,'default-'+k,30);st.cameraMap=map;let assets=['/media/hero.webp','/media/hero-mobile.webp',...o.media.filter(m=>m.approved).map(m=>'/published-media/'+m.id)];for(let k of ['poster','mobilePoster']){st[k]=required(f,k,160);if(!assets.includes(st[k]))fail('Select an approved poster.')}o.studio=st;draft.options=validateOptions(o)}for(let k of ['pool','deck','view'])for(let id in draft[k])draft[k][id]=required(f,k+'.'+id,80)}else{for(let k of ['headline','intro','phone','address','confirmation'])draft[k]=required(f,k,500);draft.mobiles=[0,1].map(i=>required(f,'mobile'+i,40));draft.emails=[0,1,2].map(i=>required(f,'email'+i,200));draft.faqs=draft.faqs.map((_,i)=>[required(f,'faqQ'+i,300),required(f,'faqA'+i,1000)]);draft.mobileHero=required(f,'mobileHero',30);draft.slides=list(required(f,'slides',80));if(!Object.hasOwn(images,draft.mobileHero)||!draft.slides.length||draft.slides.some(x=>!Object.hasOwn(images,x)))fail('Choose available images.');draft.sections=list(required(f,'sections',500));if(draft.sections.length!==sections.length||!sections.every(s=>draft.sections.includes(s)))fail('Include each section once.');draft.hidden=sections.filter(s=>!f.getAll('visible').includes(s))}await put('draft',JSON.stringify(draft)).run();return go('/admin/'+(p.endsWith('studio')?'studio':'content')+'?saved=1')}
if(p==='/admin/publish'||p==='/admin/restore'){permit('owner');let released=p.endsWith('restore')?await config(required(f,'version',80)):draft;if(!released)fail('Unknown revision.');let id=uid();released={...released,version:id};await db.batch([sql('insert into revisions values(?,?,?,?)',id,JSON.stringify(released),user+(p.endsWith('restore')?' (restore)':''),now()),put('published',id),put('draft',JSON.stringify(released))]);return go('/admin/history')}
if(p==='/admin/grant'){permit('owner');let id=required(f,'id',200),r=required(f,'role',10);if(!['sales','editor','owner'].includes(r)||id===user)fail('Select another staff account and a valid role.');await sql('insert into staff values(?,?) on conflict(id) do update set role=excluded.role',id,r).run();return go('/admin/people')}
if(['claim','update','delete'].includes(m[2])){permit('owner','sales');let r=await first('select * from leads where id=?',m[3]);if(!r)fail('Enquiry unavailable.',404);let trace=(message)=>sql('insert into activities values(?,?,?,?,?)',uid(),r.id,user,now(),message);
if(m[2]==='claim'){await db.batch([sql("update leads set assignee=?,status='In review' where id=? and assignee is null",user,r.id),sql("insert into activities select ?,?,?,?,? where changes()=1",uid(),r.id,user,now(),'Claimed · New to In review')])}
if(m[2]==='update'){if(r.assignee!==user&&role.role!=='owner')fail('Claim this enquiry first.',403);let status=required(f,'status',40),note=required(f,'note',1000);if(!['In review','Awaiting customer','Closed'].includes(status)||(r.status==='Closed'&&status!=='In review'))fail('Reopen a closed request into In review.');await db.batch([sql('update leads set status=? where id=?',status,r.id),trace(r.status+' → '+status+' · '+note)])}
if(m[2]==='delete'){permit('owner');if(f.get('confirm')!==r.id)fail('The reference must match.');for(let photo of JSON.parse(r.data).photos)await env.BUCKET.delete('private/'+r.id+'/'+photo.id);await db.batch(['outbox','activities'].map(t=>sql('delete from '+t+' where lead=?',r.id)).concat(sql('delete from leads where id=?',r.id)));return go('/admin')}return go('/admin/lead/'+r.id)}
fail('Unknown staff action.',404)}
if(p==='/admin/about'){
  permit('owner');
  const editorial=options(draft);
  if(!editorial.aboutProfile?.billing && env.SAFA_OWNER_BILLING_DRAFT){
    const billing={...JSON.parse(env.SAFA_OWNER_BILLING_DRAFT),approved:false};
    editorial.aboutProfile={...editorial.aboutProfile,billing};
  }
  return admin((u.searchParams.has('saved')?'<p role="status">About draft saved.</p>':'')+aboutEditor(editorial));
}
if(p==='/admin/pages'){permit('owner','editor');return admin(pageBuilder(draft))}
if(p==='/admin/preview'){permit('owner','editor');return admin(sizePreview())}
if(p==='/admin/social'){permit('owner','editor');return admin((u.searchParams.has('saved')?'<p>Draft saved.</p>':'')+socialForm(options(draft)))}
if(p==='/admin/settings'){permit('owner','editor');return admin((u.searchParams.has('saved')?'<p>Draft saved.</p>':'')+advancedForm(draft))}
if(p==='/admin/people'){permit('owner');return admin('<h2>People &amp; integrations</h2>'+post('/admin/seed',submit('Load two demonstration enquiries'))+(await all('select * from staff')).map(x=>'<p>'+e(x.id)+' · '+e(x.role)+'</p>').join('')+post('/admin/grant',input('id','Authenticated staff account ID')+'<label>Role<select name="role"><option>sales</option><option>editor</option><option>owner</option></select></label>'+submit('Save access'))+'<h3>Integrations</h3>'+post('/admin/save-provider','<label>Secret reference (optional)<input name="ref" value="'+e(options(draft).provider.email)+'"></label>'+input('routing','Notification recipient',options(draft).provider.routing,'email')+'<label>Environment<select name="environment"><option>test</option><option '+(options(draft).provider.environment==='production'?'selected':'')+'>production</option></select></label>'+input('retention','Review enquiries after this many days',options(draft).retentionDays,'number')+submit('Save settings draft'))+'<p>Email, WhatsApp, CRM, billing and analytics are disabled. Notifications remain queued until an approved provider is configured.</p>')}
if(p==='/admin/content'||p==='/admin/studio'){permit('owner','editor');return admin((p.endsWith('studio')?'<h3>'+e(draft.scene)+'</h3><p>Saved draft · Based on '+e(draft.version)+'</p><div class="buttons"><button class="secondary" data-studio-mode="interactive">Interactive preview</button><button class="secondary" data-studio-mode="static">Static preview</button><button class="secondary" data-studio-mode="reduced">Reduced motion</button></div><iframe id="studio-frame" style="width:100%;height:550px;border:1px solid #bbb" title="Draft studio preview" src="/studio?preview=draft"></iframe>':'')+(u.searchParams.has('saved')?'<p role="status">Draft saved.</p>':'')+contentForm(draft,p.endsWith('studio')))}
if(p==='/admin/history'){permit('editor','owner');let rows=await all('select id,actor,created from revisions order by created desc');return admin('<h2>Release history</h2>'+(role.role==='owner'?post('/admin/publish',submit('Publish saved draft')):'')+[...rows,{id:initial.version,actor:'Safa · initial catalogue',created:'2026-11-26'}].map(r=>'<article class="workcard">'+when(r.created)+' · '+e(r.actor)+'<p>'+e(r.id)+'</p>'+(role.role==='owner'?post('/admin/restore','<input type="hidden" name="version" value="'+e(r.id)+'">'+submit('Restore as new release')):'')+'</article>').join(''))}
if(role.role==='editor'&&p==='/admin')return go('/admin/content');permit('owner','sales');
if(m[2]==='photo'){let r=await first('select data from leads where id=?',m[3]),file=r&&JSON.parse(r.data).photos.find(x=>x.id===m[4]);if(!file)fail('Photo unavailable.',404);let o=await env.BUCKET.get('private/'+m[3]+'/'+m[4]);if(!o)fail('Photo unavailable.',404);return new Response(o.body,{headers:{'content-type':file.type,'cache-control':'private,no-store','x-content-type-options':'nosniff'}})}
if(m[2]==='lead'){let r=await first('select * from leads where id=?',m[3]);if(!r)fail('Unknown reference.',404);return admin(detail(r,await all('select * from activities where lead=? order by created',r.id),role))}
if(p==='/admin'){let q='%'+(u.searchParams.get('q')||'').slice(0,120)+'%',s=u.searchParams.get('status')||'';return admin(inbox(await all("select * from leads where (id like ? or data like ?) and (?='' or status=?) order by created desc limit 200",q,q,s,s),u,role.role==='owner'))}
fail('Unknown staff page.',404)}
if(p.startsWith('/published-media/')){let id=p.split('/')[2],asset=options(cfg).media.find(m=>m.id===id&&m.approved);if(!asset)fail('Image unavailable.',404);let obj=await env.BUCKET.get('editorial/'+id);if(!obj)fail('Image unavailable.',404);return new Response(obj.body,{headers:{'content-type':asset.type,'x-content-type-options':'nosniff'}})}
if(options(cfg).redirects[p])return go(options(cfg).redirects[p]);
if(p==='/robots.txt')return new Response('User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: '+u.origin+'/sitemap.xml');
if(p==='/sitemap.xml'){let paths=['/','/services','/studio','/plan','/about','/contact','/privacy',...services.map(s=>'/services/'+s[0]),...Object.keys(images).map(k=>'/concepts/'+k),...options(cfg).pages.filter(pg=>!pg.archived).map(pg=>pg.path)];return new Response('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(x=>'<url><loc>'+e(u.origin+x)+'</loc></url>').join('')+'</urlset>',{headers:{'content-type':'application/xml'}})}
let page=publicPage(cfg,u);return page?html(page,200,p==='/'):html('<h1>Page unavailable</h1><a href="/">Return to Safa</a>',404)
}catch(err){let msg=err.status?err.message:'The request could not be completed. Please try again.';if(!err.status)console.error('Safa request failed',err.name,err.message?.slice(0,160));return p.startsWith('/api/')?json({error:msg,field:err.field},err.status||503):admin('<p role="alert">'+e(msg)+'</p><a href="/admin">Return to workspace</a>',err.status||503)}}
