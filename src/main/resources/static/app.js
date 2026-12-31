const demoTickets = [
  {id:1,customer:'Priya Sharma',email:'priya.sharma@email.com',subject:'Unable to reset my password',description:'Reset link expired before I could use it.',category:'Account',priority:'High',status:'Open',assignee:'Ayush Kumar',createdAt:'2027-01-20T09:18:00'},
  {id:2,customer:'Rohan Mehta',email:'rohan.m@email.com',subject:'Invoice for December subscription',description:'Could you share a tax invoice?',category:'Billing',priority:'Normal',status:'In progress',assignee:'Maya Patel',createdAt:'2027-01-20T08:42:00'},
  {id:3,customer:'Ananya Iyer',email:'ananya.iyer@email.com',subject:'Profile details are not saving',description:'The save button spins and then stops.',category:'Technical',priority:'High',status:'Open',assignee:'',createdAt:'2027-01-19T16:26:00'},
  {id:4,customer:'Kabir Nair',email:'kabir.nair@email.com',subject:'How can I update my email?',description:'I have a new work email address.',category:'Account',priority:'Low',status:'Resolved',assignee:'Ayush Kumar',createdAt:'2027-01-19T14:07:00'},
  {id:5,customer:'Meera Joshi',email:'meera.j@email.com',subject:'Payment received but plan not active',description:'Payment went through this morning.',category:'Billing',priority:'High',status:'In progress',assignee:'Maya Patel',createdAt:'2027-01-19T11:30:00'}
];
const demoFaqs = [
  {id:1,question:'How do I reset my password?',answer:'Choose “Forgot password” on the sign-in page and follow the secure link sent to your registered email.',sortOrder:1},
  {id:2,question:'Where can I download an invoice?',answer:'Open Billing → Payment history, select a transaction, then choose Download invoice.',sortOrder:2},
  {id:3,question:'How do I change my account email?',answer:'Go to Profile settings → Contact details. Verify the new address from the confirmation email.',sortOrder:3},
  {id:4,question:'When will my plan become active?',answer:'Most payments activate right away. If it is still inactive after 10 minutes, share the payment reference with support.',sortOrder:4}
];
const demoBugs = [{id:1,title:'Missing ticket status returned HTTP 500',description:'A status update without a status value returned an internal server error instead of a validation response.',severity:'Medium',environment:'Spring Boot REST API',reproductionSteps:'PATCH /api/tickets/{id}/status with an empty JSON object: {}',expectedResult:'HTTP 400 with a clear validation message',actualResult:'HTTP 500 Internal Server Error',status:'Verified',assignee:'Ayush Kumar',fixSummary:'Check for a missing status before checking the supported status values.',verificationNotes:'Missing or unsupported status returns HTTP 400; valid status updates still succeed.',createdAt:new Date().toISOString()}];
const $ = (id) => document.getElementById(id);
let tickets = [], faqs = [], bugs = [], activities = [], currentTicket = null, currentBug = null;
let usingApi = false, managingFaq = false;
const storage = {tickets:'supportdesk-demo-tickets',faqs:'supportdesk-demo-faqs',bugs:'supportdesk-demo-bugs',activities:'supportdesk-demo-activities'};
function setStatusLabel(status){ return String(status || '').toLowerCase().replaceAll(' ','-'); }
function readSaved(key,fallback){try{return JSON.parse(localStorage.getItem(key)) ?? fallback;}catch{return fallback;}}
function saveDemo(){localStorage.setItem(storage.tickets,JSON.stringify(tickets));localStorage.setItem(storage.faqs,JSON.stringify(faqs));localStorage.setItem(storage.bugs,JSON.stringify(bugs));localStorage.setItem(storage.activities,JSON.stringify(activities));}
function renderFaq(){
  const list=$('faq-list');list.replaceChildren();
  [...faqs].sort((a,b)=>(a.sortOrder||0)-(b.sortOrder||0)).forEach(faq=>{
    const item=document.createElement('div');item.className='faq-item';
    const button=document.createElement('button');button.className='faq-question';button.type='button';button.setAttribute('aria-expanded','false');
    const title=document.createElement('span');title.textContent=faq.question;const toggle=document.createElement('span');toggle.textContent='＋';button.append(title,toggle);
    const answer=document.createElement('div');answer.className='faq-answer';answer.textContent=faq.answer;answer.hidden=true;
    button.addEventListener('click',()=>{if(managingFaq)return;const open=answer.hidden;answer.hidden=!open;button.setAttribute('aria-expanded',String(open));toggle.textContent=open?'−':'＋';});
    item.append(button,answer);
    if(managingFaq){const actions=document.createElement('div');actions.className='faq-actions';const edit=document.createElement('button');edit.type='button';edit.className='text-button';edit.textContent='Edit';edit.addEventListener('click',()=>openFaq(faq));const remove=document.createElement('button');remove.type='button';remove.className='text-button danger-text';remove.textContent='Delete';remove.addEventListener('click',()=>deleteFaq(faq.id));actions.append(edit,remove);item.append(actions);}
    list.append(item);
  });
}
function renderTickets(){
  const q=$('search').value.trim().toLowerCase(),status=$('status-filter').value;
  const shown=tickets.filter(t=>(status==='All statuses'||t.status===status)&&`${t.subject} ${t.customer} ${t.email} ${t.assignee||''}`.toLowerCase().includes(q));
  const body=$('ticket-list');body.replaceChildren();$('empty').hidden=shown.length>0;
  shown.slice(0,8).forEach(t=>{
    const row=document.createElement('tr');
    const subject=document.createElement('td');subject.className='subject-cell clickable-subject';subject.textContent=t.subject;subject.tabIndex=0;subject.setAttribute('role','button');subject.setAttribute('aria-label',`Open issue ${t.subject}`);subject.addEventListener('click',()=>openIssue(t));subject.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openIssue(t);}});
    const customer=document.createElement('td');const name=document.createElement('div');name.className='customer-name';name.textContent=t.customer;const email=document.createElement('div');email.className='customer-email';email.textContent=t.assignee?`Assigned: ${t.assignee}`:t.email;customer.append(name,email);
    const priority=document.createElement('td');const p=document.createElement('span');p.className=`tag priority-${String(t.priority||'Normal').toLowerCase()}`;p.textContent=t.priority||'Normal';priority.append(p);
    const state=document.createElement('td');const select=document.createElement('select');select.className=`status-select status-${setStatusLabel(t.status)}`;select.setAttribute('aria-label',`Status for ${t.subject}`);
    ['Open','In progress','Resolved'].forEach(s=>{const option=document.createElement('option');option.value=s;option.textContent=s;option.selected=s===t.status;select.append(option);});select.addEventListener('change',()=>changeStatus(t.id,select.value));state.append(select);
    const more=document.createElement('td');const detail=document.createElement('button');detail.className='row-more';detail.type='button';detail.textContent='···';detail.title='Open issue tracking';detail.addEventListener('click',()=>openIssue(t));more.append(detail);
    row.append(subject,customer,priority,state,more);body.append(row);
  });
  $('nav-count').textContent=tickets.length;$('total-count').textContent=tickets.length;$('open-count').textContent=tickets.filter(t=>t.status==='Open').length;$('progress-count').textContent=tickets.filter(t=>t.status==='In progress').length;$('resolved-count').textContent=tickets.filter(t=>t.status==='Resolved').length;
}
function renderBugs(){
  const q=$('bug-search').value.trim().toLowerCase(),status=$('bug-status-filter').value;
  const shown=bugs.filter(b=>(status==='All statuses'||b.status===status)&&`${b.title} ${b.description} ${b.assignee||''}`.toLowerCase().includes(q));
  const body=$('bug-list');body.replaceChildren();$('bug-empty').hidden=shown.length>0;
  shown.forEach(b=>{const row=document.createElement('tr');const title=document.createElement('td');title.className='bug-title-cell';const open=document.createElement('button');open.type='button';open.textContent=b.title;open.addEventListener('click',()=>openBug(b));title.append(open);const severity=document.createElement('td');const tag=document.createElement('span');tag.className=`tag bug-severity-${String(b.severity||'Medium').toLowerCase()}`;tag.textContent=b.severity||'Medium';severity.append(tag);const assignee=document.createElement('td');assignee.textContent=b.assignee||'Unassigned';const state=document.createElement('td');const stateTag=document.createElement('span');stateTag.className=`tag status-${setStatusLabel(b.status)}`;stateTag.textContent=b.status;state.append(stateTag);const action=document.createElement('td');const button=document.createElement('button');button.type='button';button.className='row-more';button.textContent='···';button.setAttribute('aria-label',`Open bug ${b.title}`);button.addEventListener('click',()=>openBug(b));action.append(button);row.append(title,severity,assignee,state,action);body.append(row);});
}
async function loadData(){
  try{
    const [ticketResponse,faqResponse,bugResponse]=await Promise.all([fetch('/api/tickets'),fetch('/api/faqs'),fetch('/api/bugs')]);
    if(!ticketResponse.ok||!faqResponse.ok||!bugResponse.ok)throw new Error('API unavailable');
    tickets=await ticketResponse.json();faqs=await faqResponse.json();bugs=await bugResponse.json();usingApi=true;$('api-state').textContent='Connected to Java + PostgreSQL';
  }catch{
    usingApi=false;tickets=readSaved(storage.tickets,demoTickets);faqs=readSaved(storage.faqs,demoFaqs);bugs=readSaved(storage.bugs,demoBugs);activities=readSaved(storage.activities,{});saveDemo();$('api-state').textContent='Demo data saved in this browser';
  }
  renderTickets();renderFaq();renderBugs();
}
async function changeStatus(id,status){
  const ticket=tickets.find(t=>t.id===id);if(!ticket)return;const previous=ticket.status;ticket.status=status;renderTickets();
  if(usingApi){try{const response=await fetch(`/api/tickets/${id}/status`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status})});if(!response.ok)throw new Error();Object.assign(ticket,await response.json());}catch{ticket.status=previous;alert('Could not save status. Please try again.');}}
  else addDemoActivity(id,'Status',`Status changed to ${status}`);
  renderTickets();if(currentTicket?.id===id)renderActivities();
}
function openDialog(){$('form-error').textContent='';$('ticket-dialog').showModal();}
async function createTicket(form){
  const data=Object.fromEntries(new FormData(form).entries());let ticket;
  if(usingApi){const response=await fetch('/api/tickets',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!response.ok){const error=await response.json().catch(()=>({}));throw new Error(error.message||'Could not create issue.');}ticket=await response.json();}
  else{ticket={...data,id:Date.now(),status:'Open',assignee:'',createdAt:new Date().toISOString()};tickets.unshift(ticket);addDemoActivity(ticket.id,'Created','Issue created with status Open');}
  if(usingApi)tickets.unshift(ticket);renderTickets();
}
function addDemoActivity(id,kind,message){const entry={id:Date.now()+Math.random(),ticketId:id,kind,message,createdAt:new Date().toISOString()};activities[id]??=[];activities[id].unshift(entry);saveDemo();return entry;}
function renderActivities(){
  const list=$('activity-list');list.replaceChildren();let items=[];
  if(usingApi)items=currentTicket.activities||[];else items=activities[currentTicket.id]||[];
  if(!items.length){const empty=document.createElement('p');empty.className='activity-empty';empty.textContent='No updates yet. Record a comment or result to start the issue history.';list.append(empty);return;}
  items.forEach(entry=>{const card=document.createElement('article');card.className='activity-card';const head=document.createElement('div');head.className='activity-head';const kind=document.createElement('strong');kind.textContent=entry.kind;const date=document.createElement('time');date.textContent=new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short'}).format(new Date(entry.createdAt));head.append(kind,date);const message=document.createElement('p');message.textContent=entry.message;card.append(head,message);list.append(card);});
}
async function loadActivities(ticket){
  if(usingApi){const response=await fetch(`/api/tickets/${ticket.id}/activities`);if(!response.ok)throw new Error('Could not load issue activity.');ticket.activities=await response.json();}
  renderActivities();
}
async function openIssue(ticket){
  currentTicket=ticket;$('issue-meta').textContent=`ISSUE #${ticket.id} · ${ticket.category||'General'} · ${ticket.priority||'Normal'} PRIORITY`;$('issue-title').textContent=ticket.subject;$('issue-description').textContent=ticket.description||'No description provided.';$('issue-status').value=ticket.status;$('issue-assignee').value=ticket.assignee||'';$('activity-message').value='';$('activity-error').textContent='';$('issue-dialog').showModal();
  try{await loadActivities(ticket);}catch(error){$('activity-list').textContent=error.message;}
}
async function saveAssignee(){
  if(!currentTicket)return;const assignee=$('issue-assignee').value.trim(),previous=currentTicket.assignee;currentTicket.assignee=assignee;let entry;
  try{if(usingApi){const response=await fetch(`/api/tickets/${currentTicket.id}/assignee`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({assignee})});if(!response.ok)throw new Error('Could not save assignee.');Object.assign(currentTicket,await response.json());}else entry=addDemoActivity(currentTicket.id,'Assignment',assignee?`Assigned to ${assignee}`:'Ticket unassigned');renderTickets();await loadActivities(currentTicket);}
  catch(error){currentTicket.assignee=previous;$('activity-error').textContent=error.message;}
}
async function addActivity(kind,message){
  if(usingApi){const response=await fetch(`/api/tickets/${currentTicket.id}/activities`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,message})});if(!response.ok){const error=await response.json().catch(()=>({}));throw new Error(error.message||'Could not save update.');}const created=await response.json();currentTicket.activities=[created,...(currentTicket.activities||[])];}
  else addDemoActivity(currentTicket.id,kind,message);
  renderActivities();
}
function openFaq(faq=null){const form=$('faq-form');form.reset();$('faq-error').textContent='';$('faq-form-title').textContent=faq?'Edit article':'Add article';form.elements.id.value=faq?.id||'';form.elements.question.value=faq?.question||'';form.elements.answer.value=faq?.answer||'';$('faq-dialog').showModal();}
async function saveFaq(form){
  const id=form.elements.id.value,question=form.elements.question.value.trim(),answer=form.elements.answer.value.trim();if(!question||!answer)throw new Error('Question and answer are required.');
  if(usingApi){const response=await fetch(id?`/api/faqs/${id}`:'/api/faqs',{method:id?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,answer,sortOrder:id?(faqs.find(f=>String(f.id)===id)?.sortOrder||0):faqs.length+1})});if(!response.ok)throw new Error('Could not save article.');const saved=await response.json();if(id)faqs=faqs.map(f=>String(f.id)===id?saved:f);else faqs.push(saved);}
  else{if(id){const faq=faqs.find(f=>String(f.id)===id);Object.assign(faq,{question,answer});}else faqs.push({id:Date.now(),question,answer,sortOrder:faqs.length+1});saveDemo();}
  renderFaq();
}
async function deleteFaq(id){if(!confirm('Delete this FAQ article?'))return;try{if(usingApi){const response=await fetch(`/api/faqs/${id}`,{method:'DELETE'});if(!response.ok)throw new Error('Could not delete article.');}faqs=faqs.filter(f=>f.id!==id);if(!usingApi)saveDemo();renderFaq();}catch(error){alert(error.message);}}
function renderBugActivities(){const list=$('bug-activity-list');list.replaceChildren();const items=currentBug?.activities||[];if(!items.length){const empty=document.createElement('p');empty.className='activity-empty';empty.textContent='No bug activity has been recorded yet.';list.append(empty);return;}items.forEach(item=>{const card=document.createElement('article');card.className='activity-card';const head=document.createElement('div');head.className='activity-head';const kind=document.createElement('strong');kind.textContent=item.kind;const time=document.createElement('time');time.textContent=new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short'}).format(new Date(item.createdAt));head.append(kind,time);const message=document.createElement('p');message.textContent=item.message;card.append(head,message);list.append(card);});}
async function loadBugActivities(){if(usingApi){const response=await fetch(`/api/bugs/${currentBug.id}/activities`);if(!response.ok)throw new Error('Could not load bug history.');currentBug.activities=await response.json();}else currentBug.activities=activities[`bug-${currentBug.id}`]||[];renderBugActivities();}
async function openBug(bug){currentBug=bug;$('bug-meta').textContent=`BUG #${bug.id} · ${bug.severity} SEVERITY · ${bug.status.toUpperCase()}`;$('bug-title').textContent=bug.title;$('bug-description').textContent=bug.description;$('bug-environment').textContent=bug.environment||'Not specified';$('bug-steps').textContent=bug.reproductionSteps||'Not provided';$('bug-expected').textContent=bug.expectedResult||'Not provided';$('bug-actual').textContent=bug.actualResult||'Not provided';$('bug-status').value=bug.status;$('bug-assignee').value=bug.assignee||'';$('fix-summary').value=bug.fixSummary||'';$('fix-verification').value=bug.verificationNotes||'';$('verify-notes').value='';$('verify-section').hidden=bug.status!=='Fixed';$('fix-error').textContent='';$('verify-error').textContent='';$('bug-comment-error').textContent='';$('bug-comment').value='';$('bug-detail-dialog').showModal();try{await loadBugActivities();}catch(error){$('bug-activity-list').textContent=error.message;}}
async function createBug(form){const data=Object.fromEntries(new FormData(form).entries());let bug;if(usingApi){const response=await fetch('/api/bugs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!response.ok){const error=await response.json().catch(()=>({}));throw new Error(error.message||'Could not create bug report.');}bug=await response.json();}else{bug={...data,id:Date.now(),status:'Open',assignee:'',createdAt:new Date().toISOString()};bugs.unshift(bug);activities[`bug-${bug.id}`]=[{id:Date.now(),bugId:bug.id,kind:'Reported',message:'Bug report created',createdAt:new Date().toISOString()}];saveDemo();}if(usingApi)bugs.unshift(bug);renderBugs();return bug;}
async function changeBugStatus(status){if(!currentBug)return;const previous=currentBug.status;try{if(usingApi){const response=await fetch(`/api/bugs/${currentBug.id}/status`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status})});if(!response.ok)throw new Error('Could not update bug status.');Object.assign(currentBug,await response.json());}else{currentBug.status=status;addBugActivity('Status',`Status changed to ${status}`);}renderBugs();await loadBugActivities();$('bug-meta').textContent=`BUG #${currentBug.id} · ${currentBug.severity} SEVERITY · ${currentBug.status.toUpperCase()}`;}catch(error){currentBug.status=previous;$('bug-status').value=previous;alert(error.message);}}
async function saveBugAssignee(){if(!currentBug)return;const assignee=$('bug-assignee').value.trim();try{if(usingApi){const response=await fetch(`/api/bugs/${currentBug.id}/assignee`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({assignee})});if(!response.ok)throw new Error('Could not save assignee.');Object.assign(currentBug,await response.json());}else{currentBug.assignee=assignee;addBugActivity('Assignment',assignee?`Assigned to ${assignee}`:'Bug unassigned');}renderBugs();await loadBugActivities();}catch(error){$('bug-comment-error').textContent=error.message;}}
function addBugActivity(kind,message){const entry={id:Date.now()+Math.random(),bugId:currentBug.id,kind,message,createdAt:new Date().toISOString()};activities[`bug-${currentBug.id}`]??=[];activities[`bug-${currentBug.id}`].unshift(entry);currentBug.activities=activities[`bug-${currentBug.id}`];saveDemo();}
async function applyBugFix(){if(!currentBug)return;const fixSummary=$('fix-summary').value.trim(),verificationNotes=$('fix-verification').value.trim();if(!fixSummary)throw new Error('Write a fix summary first.');if(usingApi){const response=await fetch(`/api/bugs/${currentBug.id}/fix`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fixSummary,verificationNotes})});if(!response.ok){const error=await response.json().catch(()=>({}));throw new Error(error.message||'Could not save fix.');}Object.assign(currentBug,await response.json());}else{currentBug.fixSummary=fixSummary;currentBug.verificationNotes=verificationNotes;currentBug.status='Fixed';currentBug.fixedAt=new Date().toISOString();addBugActivity('Fix',fixSummary+(verificationNotes?` — Verification: ${verificationNotes}`:''));}renderBugs();$('bug-status').value=currentBug.status;$('bug-meta').textContent=`BUG #${currentBug.id} · ${currentBug.severity} SEVERITY · FIXED`;$('verify-section').hidden=false;await loadBugActivities();}
async function verifyBug(notes){if(!currentBug)return;if(!notes.trim())throw new Error('Add verification evidence first.');if(usingApi){const response=await fetch(`/api/bugs/${currentBug.id}/verify`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({notes})});if(!response.ok){const error=await response.json().catch(()=>({}));throw new Error(error.message||'Could not verify fix.');}Object.assign(currentBug,await response.json());}else{currentBug.status='Verified';currentBug.verificationNotes=notes.trim();currentBug.verifiedAt=new Date().toISOString();addBugActivity('Verified',notes.trim());}renderBugs();$('bug-status').value=currentBug.status;$('bug-meta').textContent=`BUG #${currentBug.id} · ${currentBug.severity} SEVERITY · VERIFIED`;$('verify-section').hidden=true;await loadBugActivities();}
async function addBugComment(message){if(!currentBug||!message.trim())throw new Error('Write a comment first.');if(usingApi){const response=await fetch(`/api/bugs/${currentBug.id}/activities`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message})});if(!response.ok)throw new Error('Could not add comment.');const item=await response.json();currentBug.activities=[item,...(currentBug.activities||[])];}else addBugActivity('Comment',message.trim());renderBugActivities();}
document.addEventListener('DOMContentLoaded',()=>{
  $('today').textContent=new Intl.DateTimeFormat('en-IN',{weekday:'short',month:'short',day:'numeric',year:'numeric'}).format(new Date());loadData();
  $('search').addEventListener('input',renderTickets);$('status-filter').addEventListener('change',renderTickets);$('new-ticket').addEventListener('click',openDialog);
  $('close-dialog').addEventListener('click',()=>$('ticket-dialog').close());$('cancel-dialog').addEventListener('click',()=>$('ticket-dialog').close());$('close-issue').addEventListener('click',()=>$('issue-dialog').close());
  $('view-all').addEventListener('click',()=>{$('status-filter').value='All statuses';$('search').value='';renderTickets();$('search').focus();});
  $('ticket-form').addEventListener('submit',async event=>{event.preventDefault();$('form-error').textContent='';try{await createTicket(event.currentTarget);event.currentTarget.reset();$('ticket-dialog').close();}catch(error){$('form-error').textContent=error.message;}});
  $('issue-status').addEventListener('change',event=>changeStatus(currentTicket.id,event.target.value));$('save-assignee').addEventListener('click',saveAssignee);
  $('activity-form').addEventListener('submit',async event=>{event.preventDefault();$('activity-error').textContent='';try{await addActivity($('activity-kind').value,$('activity-message').value.trim());$('activity-message').value='';}catch(error){$('activity-error').textContent=error.message;}});
  $('bug-search').addEventListener('input',renderBugs);$('bug-status-filter').addEventListener('change',renderBugs);$('report-bug').addEventListener('click',()=>{$('bug-form').reset();$('bug-form-error').textContent='';$('bug-dialog').showModal();});$('close-bug').addEventListener('click',()=>$('bug-dialog').close());$('cancel-bug').addEventListener('click',()=>$('bug-dialog').close());$('close-bug-detail').addEventListener('click',()=>$('bug-detail-dialog').close());
  $('bug-form').addEventListener('submit',async event=>{event.preventDefault();$('bug-form-error').textContent='';try{const bug=await createBug(event.currentTarget);event.currentTarget.reset();$('bug-dialog').close();await openBug(bug);}catch(error){$('bug-form-error').textContent=error.message;}});
  $('bug-status').addEventListener('change',event=>changeBugStatus(event.target.value));$('save-bug-assignee').addEventListener('click',saveBugAssignee);$('fix-form').addEventListener('submit',async event=>{event.preventDefault();$('fix-error').textContent='';try{await applyBugFix();}catch(error){$('fix-error').textContent=error.message;}});
  $('verify-form').addEventListener('submit',async event=>{event.preventDefault();$('verify-error').textContent='';try{await verifyBug($('verify-notes').value);$('verify-notes').value='';}catch(error){$('verify-error').textContent=error.message;}});$('bug-comment-form').addEventListener('submit',async event=>{event.preventDefault();$('bug-comment-error').textContent='';try{await addBugComment($('bug-comment').value);$('bug-comment').value='';}catch(error){$('bug-comment-error').textContent=error.message;}});
  $('manage-faq').addEventListener('click',()=>{managingFaq=!managingFaq;$('manage-faq').textContent=managingFaq?'Done':'Manage';$('add-faq').hidden=!managingFaq;renderFaq();});
  $('add-faq').addEventListener('click',()=>openFaq());$('close-faq').addEventListener('click',()=>$('faq-dialog').close());$('cancel-faq').addEventListener('click',()=>$('faq-dialog').close());
  $('faq-form').addEventListener('submit',async event=>{event.preventDefault();$('faq-error').textContent='';try{await saveFaq(event.currentTarget);$('faq-dialog').close();}catch(error){$('faq-error').textContent=error.message;}});
});
