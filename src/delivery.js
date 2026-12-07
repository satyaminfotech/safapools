// An adapter receives an immutable event ID for provider-side deduplication.
// Use only an explicitly configured server adapter. Concurrent retries can deliver the same ID.
export async function deliverPending(db,adapter,limit=20){
  if(!adapter)return {state:'Disabled',delivered:0};
  const rows=(await db.prepare("SELECT * FROM outbox WHERE state IN ('Queued','Retry') ORDER BY created LIMIT ?").bind(limit).all()).results;
  let delivered=0;
  for(const row of rows){
    let state;
    try{await adapter.deliver({id:row.id,type:row.type,enquiryId:row.lead,createdAt:row.created});state='Delivered';delivered++}catch{state='Retry'}
    await db.prepare("UPDATE outbox SET attempts=attempts+1,state=? WHERE id=? AND state!='Delivered'").bind(state,row.id).run();
  }
  return {state:'Ready',delivered};
}
