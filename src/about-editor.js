import {esc as e} from './content.js';
import {post, submit} from './admin.js';

const leadership = {name:'Name', title:'Title', message:'Message'};
const credential = {name:'Certificate name',issuer:'Issuing organization',holder:'Holder',issued:'Issue date',validity:'Validity',caption:'Document caption'};
const recognition = {title:'Award title',organization:'Awarding organization',year:'Year',reason:'Reason for recognition',source:'Announcement URL'};
const banking = {beneficiary:'Beneficiary as stated by the bank', bank:'Bank', branch:'Branch',type:'Account type',account:'Account number',iban:'IBAN',swift:'SWIFT/BIC',currency:'Currency'};
function fields(labels, values) {
  return Object.entries(labels).map(([key,label]) => {
    const value = e(values?.[key] || '');
    const control = ['message','reason','caption'].includes(key)
      ? '<textarea name="'+key+'" rows="4">'+value+'</textarea>'
      : '<input name="'+key+'" value="'+value+'">';
    return '<label>'+e(label)+control+'</label>';
  }).join('');
}
function mediaSelect(name,label,current,media) {
  return '<label>'+e(label)+'<select name="'+name+'"><option value="">No selection</option>'+media.filter(m=>m.approved).map(m=>{
    const path='/published-media/'+m.id;
    return '<option value="'+e(path)+'"'+(path===current?' selected':'')+'>'+e(m.alt)+'</option>';
  }).join('')+'</select></label>';
}
function approve(approved,label) {
  return '<label class="check"><input type="checkbox" name="approved"'+(approved?' checked':'')+'>'+e(label)+'</label>';
}
const hidden=(name,value)=>'<input type="hidden" name="'+name+'" value="'+e(value)+'">';
const edit=(kind,body)=>post('/admin/about/save',hidden('kind',kind)+body+submit('Save draft'));
export function aboutEditor(options) {
  const p=options.aboutProfile || {}, certificates=p.certificates || [], media=options.media;
  function editCert(c,index) {
    return edit('certificate',hidden('id',c.id||'')+fields(credential,c)+mediaSelect('file','Redacted certificate image',c.file,media)+
      '<label>Display position<input type="number" name="position" min="1" max="'+(certificates.length+(c.id?0:1))+'" value="'+(index+1)+'"></label>'+
      approve(c.approved,'Approve this public-safe certificate for publication'));
  }
  return '<h2>About page</h2><p>Save your changes here, check the <a href="/about?preview=draft">About page draft</a>, then publish from release history.</p>'+
    '<h3>Chairman’s message</h3>'+edit('chairman',fields(leadership,p.chairman)+mediaSelect('portrait','Approved chairman portrait',p.chairman?.portrait,media)+approve(p.chairman?.approved,'Chairman has approved this message for publication'))+
    '<h3>Company team photograph</h3>'+edit('team',mediaSelect('teamPhoto','Approved group photograph',p.teamPhoto,media))+
    '<h3>Certificates</h3>'+certificates.map((c,i)=>'<details><summary>'+e(c.name || 'Certificate draft')+'</summary>'+editCert(c,i)+'</details>').join('')+
    '<details><summary>Add a certificate</summary>'+editCert({},certificates.length)+'</details>'+
    '<h3>Award</h3>'+edit('award',fields(recognition,p.award)+mediaSelect('image','Award photograph',p.award?.image,media)+approve(p.award?.approved,'Approve this recognition for publication'))+
    '<h3>Banking information</h3>'+edit('billing',fields(banking,p.billing)+approve(p.billing?.approved,'Approve the populated banking fields for public display'))+
    '<details><summary>Import banking fields as an unpublished draft</summary><form class="workcard" method="post" action="/admin/about/save" enctype="multipart/form-data">'+hidden('kind','billing-import')+
    '<label>Banking fields (JSON)<input required type="file" name="file" accept=".json,application/json"></label><p>Supported fields: '+Object.keys(banking).join(', ')+'. Import clears publication approval.</p>'+submit('Import private draft')+'</form></details>'+
    '<h3>Upload an approved image</h3><form class="workcard" method="post" action="/admin/upload-media" enctype="multipart/form-data">'+hidden('from','about')+
    '<label>Image<input required type="file" name="image" accept="image/jpeg,image/webp,image/png"></label><label>Alternative text<input required name="alt" maxlength="250"></label>'+
    '<label class="check"><input type="checkbox" name="approved" required>Approved for public use. Certificate copies have private identifiers, signatures and banking details removed.</label>'+submit('Upload to draft media')+'</form>';
}
export async function saveAbout(options,form,fail) {
  const profile={...options.aboutProfile},kind=form.get('kind'),approved=form.has('approved');
  function read(keys,source=form) {
    return Object.fromEntries(Object.keys(keys).map(key=>{
      const value=source.get(key)??'';
      if(typeof value!=='string'||value.length>(key==='message'?8000:1000))fail('Check the '+keys[key]+' field.');
      return [key,value.trim()];
    }));
  }
  function image(key) {
    const path=form.get(key)||'';
    if(path&&!options.media.some(m=>m.approved&&path==='/published-media/'+m.id))fail('Choose an approved image from the media collection.');
    return path;
  }
  if(kind==='chairman') {
    const record={...read(leadership),portrait:image('portrait'),approved};
    if(approved&&!record.message)fail('Enter the approved message.');
    profile.chairman=record;
  } else if(kind==='team') {
    profile.teamPhoto=image('teamPhoto');
  } else if(kind==='award') {
    const record={...read(recognition),image:image('image'),approved};
    if(record.source){let url;try{url=new URL(record.source)}catch{}if(url?.protocol!=='https:')fail('Enter an HTTPS announcement URL.');}
    if(approved&&!record.title)fail('Enter the approved award title.');
    profile.award=record;
  } else if(kind==='certificate') {
    const certificates=[...(profile.certificates||[])],id=form.get('id'),record={...read(credential),id:id||crypto.randomUUID(),file:image('file'),approved};
    const index=certificates.findIndex(c=>c.id===id);
    if(id&&index<0)fail('The certificate is unavailable.');
    if(!id&&certificates.length>=100)fail('Up to 100 certificates can be stored.');
    if(!record.name||(approved&&!record.file))fail('Enter a certificate name and select a redacted image before approval.');
    if(index>=0)certificates.splice(index,1);
    const position=Number(form.get('position'));
    if(!Number.isInteger(position)||position<1||position>certificates.length+1)fail('Choose a valid document position.');
    certificates.splice(position-1,0,record);
    profile.certificates=certificates;
  } else if(kind==='billing') {
    profile.billing={...read(banking),approved};
  } else if(kind==='billing-import') {
    const file=form.get('file');
    if(!file||typeof file==='string'||file.size>16000)fail('Choose a banking fields JSON file under 16 KB.');
    let data;try{data=JSON.parse(await file.text());}catch{fail('The file must contain valid JSON.');}
    if(data && typeof data==='object' && !Array.isArray(data)){
      if(data.accountType && !data.type)data.type=data.accountType;
      delete data.accountType; delete data.documentDate; delete data.approved;
    }
    if(!data||Array.isArray(data)||typeof data!=='object'||!Object.keys(data).length||Object.keys(data).some(k=>!Object.hasOwn(banking,k)))fail('Use only the supported banking fields.');
    profile.billing={...read(banking,new Map(Object.entries(data))),approved:false};
  } else fail('Unknown About section.');
  return profile;
}
