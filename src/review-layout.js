export function reviewLayout(){
const groups=[
 ['Service selections',['Clean an existing pool','Build a custom pool','Install a prefabricated pool','Plan a garden','Review irrigation or repairs']],
 ['Homepage',['Signature cleaning image','Company introduction','Open a FAQ','Completed jobs','Ongoing client services','Review slide 1','Review slide 2','Review slide 3','Review slide 4','Office map and footer']],
 ['Service pages',['Pool care','Custom construction','Prefabricated pools','Landscape design','Irrigation']]
];
return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Safa responsive review</title><link rel="stylesheet" href="/review-layout.css"></head><body><header><h1>Safa responsive review</h1><label>Viewport <select id="width">'+[390,768,1024,1440].map(w=>'<option>'+w+'</option>').join('')+'</select> px</label><label>Show <select id="spot">'+groups.map(([g,items],k)=>'<optgroup label="'+g+'">'+items.map((t,i)=>'<option value="'+k+'-'+i+'">'+t+'</option>').join('')+'</optgroup>').join('')+'</select></label></header><main><iframe title="Live Safa website review" src="/"></iframe></main><script src="/review-layout.js" defer></script></body></html>'
}
