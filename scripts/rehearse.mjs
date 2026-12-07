import {deliverPending} from '../src/delivery.js';
// Exercises the real application handler against SQLite and an isolated object store.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync, readdirSync, mkdtempSync, copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {handle} from '../src/server.js';
import {initial,services,sections} from '../src/content.js';
const dir=mkdtempSync(join(tmpdir(),'safa-rehearsal-')),file=join(dir,'test.sqlite');
let db=new DatabaseSync(file);for(let f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+f,'utf8'));
function stmt(q,a=[]){return {bind(...v){return stmt(q,v)},first(){return db.prepare(q).get(...a)},all(){return {results:db.prepare(q).all(...a)}},run(){return db.prepare(q).run(...a)}}}
const photos=new Map(),env={DB:{prepare:stmt,batch(batch){db.exec('begin immediate');try{let r=batch.map(b=>b.run());db.exec('commit');return r}catch(e){db.exec('rollback');throw e}}},BUCKET:{put:(k,v)=>photos.set(k,v),get:k=>({body:photos.get(k)}),delete:k=>photos.delete(k)},SAFA_BOOTSTRAP:'private-owner'};
async function req(path,body,user){let headers={origin:'https://preview.test'};if(user)headers['oai-authenticated-user-id']=user;let opts={headers};if(body){opts.method='POST';opts.body=body instanceof FormData?body:new URLSearchParams(body)}return handle(new Request('https://preview.test'+path,opts),env)}
async function status(path,body,user,code){let r=await req(path,body,user);assert.equal(r.status,code,path+' '+(r.status===code?'':await r.text()));return r}
const page=async(p,user)=>await (await status(p,null,user,200)).text();
for(let p of ['/','/services','/plan','/about','/privacy','/contact','/studio','/robots.txt','/sitemap.xml',...services.map(s=>'/services/'+s[0])])await page(p);
assert.equal((await req('/admin')).status,401);await status('/admin/claim-owner',{},'owner-test',303);
for(let role of ['sales','editor'])await status('/admin/grant',{id:'fixture-'+role,role},'owner-test',303);
const template={service:'pool-care',name:'Demo care',locality:'Doha',brief:'Training request for pool care',size:'unsure',access:'Leaves in water',preference:'Email',email:'demo@example.invalid',consent:'on',care:'Recurring maintenance',frequency:'Weekly',key:crypto.randomUUID()};
const send=async d=>(await status('/api/enquiry',d,null,200)).json();let a=await send(template);assert.equal((await send(template)).reference,a.reference);
const selection={version:initial.version,pool:'aqua',deck:'limestone',view:'overhead'};
let project={...template,key:crypto.randomUUID(),name:'Demo design',service:'pool-construction',access:'Narrow side gate',selection:JSON.stringify(selection)};let b=await send(project);
assert.equal(db.prepare('select count(*) as n from outbox where state=?').get('Queued').n,2);
await deliverPending(env.DB,{deliver:async()=>{throw Error('fixture offline')}});assert.equal(db.prepare("select count(*) as n from outbox where state='Retry'").get().n,2);
assert.match(await page('/admin','fixture-sales'),new RegExp(b.reference));assert.match(await page('/admin/lead/'+b.reference,'fixture-sales'),/Limestone/);
await status('/admin/claim/'+a.reference,{},'fixture-sales',303);await status('/admin/update/'+a.reference,{status:'Closed',note:'Demo completed'},'fixture-sales',303);await status('/admin/update/'+a.reference,{status:'In review',note:'Visitor replied'},'fixture-sales',303);
let studio={scene:initial.scene};for(let k of ['pool','deck','view'])for(let [id,label] of Object.entries(initial[k]))studio[k+'.'+id]=label;studio['deck.limestone']='Pale limestone';
await status('/admin/save-studio',studio,'fixture-editor',303);assert.doesNotMatch(await page('/studio'),/Pale limestone/);assert.match(await page('/studio?preview=draft','fixture-editor'),/Pale limestone/);
for(let role of ['fixture-sales','fixture-editor'])await status('/admin/publish',{},role,403);await status('/admin/publish',{},'owner-test',303);
assert.match(await page('/studio'),/Pale limestone/);assert.doesNotMatch(await page('/admin/lead/'+b.reference,'fixture-sales'),/Pale limestone/);
let revised=db.prepare("select value from settings where id='published'").get().value;let fresh=await send({...project,key:crypto.randomUUID(),selection:JSON.stringify({...selection,version:revised})});assert.match(await page('/admin/lead/'+fresh.reference,'fixture-sales'),/Pale limestone/);
let fd=new FormData();Object.entries({...template,key:crypto.randomUUID()}).forEach(([k,v])=>fd.set(k,v));fd.set('photos',new File([readFileSync('public/media/favicon.png')],'site.png',{type:'image/png'}));let upload=await send(fd);let record=JSON.parse(db.prepare('select data from leads where id=?').get(upload.reference).data);let photoPath='/admin/photo/'+upload.reference+'/'+record.photos[0].id;await status(photoPath,null,'fixture-sales',200);await status(photoPath,null,'fixture-editor',403);
let fields={...initial,phone:'+974 4000 0000',mobileHero:'lap',slides:'lap,hero,plunge',sections:sections.join(', ')};let form=new FormData();for(let k of ['headline','intro','phone','address','confirmation','mobileHero','slides','sections'])form.append(k,fields[k]);initial.mobiles.forEach((v,i)=>form.append('mobile'+i,v));initial.emails.forEach((v,i)=>form.append('email'+i,v));initial.faqs.forEach(([q,a],i)=>{form.append('faqQ'+i,q);form.append('faqA'+i,a)});sections.filter(s=>s!=='Design gallery').forEach(s=>form.append('visible',s));await status('/admin/save-content',form,'fixture-editor',303);assert.doesNotMatch(await page('/'),/4000 0000/);await status('/admin/publish',{},'owner-test',303);let home=await page('/');assert.match(home,/4000 0000/);assert.match(home,/lap-mobile.webp/);assert.doesNotMatch(home,/Courtyard concepts/);await status('/admin/restore',{version:initial.version},'owner-test',303);assert.match(await page('/'),/Courtyard concepts/);
await status('/api/enquiry',{...template,key:crypto.randomUUID(),email:'invalid'},null,400);await status('/admin/delete/'+upload.reference,{confirm:upload.reference},'owner-test',303);assert.equal(photos.size,0);
db.close();copyFileSync(file,join(dir,'restored.sqlite'));db=new DatabaseSync(join(dir,'restored.sqlite'));assert.match(await page('/admin/lead/'+a.reference,'fixture-sales'),/Weekly/);assert.match(await page('/admin/lead/'+b.reference,'fixture-sales'),/Narrow side gate/);assert.equal(db.prepare('select count(*) as n from leads').get().n,3);db.close();console.log('PASS public pages, recurring care, idempotent retry, static design, role checks, private photos, triage, offline outbox, immutable design, CMS publication/restore, restored database.');
