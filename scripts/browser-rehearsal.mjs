// In-memory release fixture. No listening server, external connections or live leads.
import {createRequire} from 'node:module';
import {readFileSync,readdirSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
import {handle} from '../src/server.js';
const require=createRequire(import.meta.url);
const {chromium}=require(require.resolve('playwright',{paths:[process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'node_modules']}));
const dest=resolve(process.argv[2]||'work/review');mkdirSync(dest,{recursive:true});
const db=new DatabaseSync(':memory:');for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+f,'utf8'));
function stmt(q,a=[]){return {bind(...v){return stmt(q,v)},first(){return db.prepare(q).get(...a)},all(){return {results:db.prepare(q).all(...a)}},run(){return db.prepare(q).run(...a)}}}
const env={DB:{prepare:stmt,batch(b){db.exec('begin');try{let out=b.map(s=>s.run());db.exec('commit');return out}catch(e){db.exec('rollback');throw e}}},BUCKET:{},SAFA_BOOTSTRAP:'private-owner'};
db.exec("insert into staff values ('test-sales','sales'),('test-owner','owner')");
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',headless:true,args:['--disable-dev-shm-usage','--no-sandbox','--enable-unsafe-swiftshader']});
let logs=[],report={};const origin='https://safa-fixture.test';
const mime={'.js':'text/javascript','.svg':'image/svg+xml','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpeg':'image/jpeg'};
async function run(width,mobile,webglDisabled){
 const h=mobile?844:900,ctx=await browser.newContext({viewport:{width,height:h},hasTouch:mobile,isMobile:mobile,reducedMotion:webglDisabled?'reduce':'no-preference',deviceScaleFactor:1});
 let staff='',resources=[],errors=[];
 await ctx.route('**/*',async route=>{let req=route.request(),u=new URL(req.url());if(u.origin!==origin){await route.abort();return}let body,status=200,headers={};let ext=extname(u.pathname),file=resolve('public','.'+u.pathname);if(mime[ext]&&existsSync(file)){body=readFileSync(file);headers['content-type']=mime[ext]}else{let r=await handle(new Request(req.url(),{method:req.method(),headers:{...req.headers(),...(staff?{'oai-authenticated-user-id':staff}:{})},body:req.postDataBuffer()||undefined}),env);body=Buffer.from(await r.arrayBuffer());status=r.status;headers=Object.fromEntries(r.headers)}resources.push([u.pathname,body.length]);await route.fulfill({status,headers,body})});
 if(webglDisabled)await ctx.addInitScript(()=>{let orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...args){if(k.includes('webgl'))return null;return orig.call(this,k,...args)}});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));
 async function snap(name,loc){await loc.scrollIntoViewIfNeeded();await page.waitForTimeout(180);await loc.screenshot({path:dest+'/'+width+'-'+name+'.png',timeout:15000})}
 await page.goto(origin);await page.waitForLoadState('networkidle');await page.evaluate(()=>document.fonts.ready);assert.equal(await page.locator('h1').count(),1);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'page overflow '+width);
 let payload=resources.slice();assert.ok(!payload.some(([p])=>p==='/viewer.js'||p==='/cutaway.js'));report['initial'+width]={uncompressedResourceBytes:payload.reduce((s,r)=>s+r[1],0),requests:payload.length,geometryRequests:0};
 if(width!==360){await page.screenshot({path:dest+'/'+width+'-hero.png'});await snap('cleaning',page.locator('.study.cleaning'));await snap('cutaway',page.locator('.construction'));await page.getByRole('button',{name:'Prefabricated shell',exact:true}).click();assert.equal(await page.locator('[data-build-copy="prefab"]').isVisible(),true);await page.locator('[data-layer=irrigation]').click();await snap('garden',page.locator('.garden'));await snap('footer',page.locator('footer'))}
 if(width===360||width===390){await page.locator('.cleaning').scrollIntoViewIfNeeded();let img=page.locator('.cleaning img');await img.evaluate(i=>i.decode());assert.ok((await img.evaluate(i=>i.currentSrc)).includes('cleaning-mobile'));assert.ok(await img.evaluate(i=>i.getBoundingClientRect().width<=innerWidth))}
 if(width===390){
 await page.getByRole('link',{name:'I need pool care',exact:true}).click();await page.locator('[name=care]').selectOption('Recurring maintenance');assert.ok(await page.locator('[name=frequency]').isVisible());await page.locator('[name=frequency]').fill('Weekly');await send('Cleaning UI check');let ref=await receipt();assert.equal(db.prepare("select count(*) n from leads where id=?").get(ref).n,1);staff='test-sales';await page.goto(origin+'/admin/lead/'+ref);assert.ok((await page.locator('main').innerText()).includes('Recurring maintenance'));report.careReference=ref;staff=''
 }
 if(width!==360){
 await page.goto(origin+'/studio');await page.getByRole('button',{name:'Explore in 3D'}).click();await page.locator('#pool').selectOption('slate');await page.locator('#deck').selectOption('travertine');await page.locator('#view').selectOption('overhead');await snap('studio',page.locator('#studio'));
 await page.getByRole('link',{name:'Use this design in my enquiry'}).click();assert.ok((await page.locator('#attached').innerText()).includes('Travertine'));await send('Design UI check '+width);let ref=await receipt();staff='test-sales';await page.goto(origin+'/admin/lead/'+ref);let text=await page.locator('main').innerText();assert.ok(text.includes('Travertine')&&text.includes('Overhead view'));report['design'+width]=ref;staff='';
 }
 function receipt(){return page.locator('output').innerText().then(s=>s.match(/SF-[0-9A-F]{8}/)[0])}
 async function send(name){for(const [k,v] of Object.entries({name,locality:'Doha',access:'Side gate',size:'Unsure',email:'fixture@example.invalid',brief:'Illustrative preview rehearsal'}))await page.locator('[name='+k+']').fill(v);await page.locator('[name=consent]').check();await page.getByRole('button',{name:'Send enquiry'}).click();await page.getByRole('heading',{name:'Enquiry received'}).waitFor({timeout:8000})}
 if(width===1440||width===390){await page.goto(origin);const record=async(n)=>{await page.screenshot({path:dest+'/frame-'+n+'.png'})};if(!mobile){for(let j=0;j<18;j++){await page.mouse.move(160+j*64,450+65*Math.sin(j/6));await page.waitForTimeout(65);await record(String(j).padStart(2,'0'))}}else{await page.locator('.garden').scrollIntoViewIfNeeded();for(let [i,k] of ['planting','shade','irrigation'].entries()){await page.locator('[data-layer='+k+']').tap();await record('touch'+i)}}}
 if(errors.length)throw Error(errors.join('; '));await ctx.close();console.log('Passed browser fixture',width)
}
try{await run(1440,false,false);await run(390,true,true);await run(360,true,true);writeFileSync(dest+'/results.json',JSON.stringify(report,null,2))}finally{await browser.close()}
