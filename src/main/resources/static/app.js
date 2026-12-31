const demoTickets = [
  {id:1,customer:'Priya Sharma',email:'priya.sharma@email.com',subject:'Unable to reset my password',description:'Reset link expired before I could use it.',category:'Account',priority:'High',status:'Open',createdAt:'2027-01-20T09:18:00'},
  {id:2,customer:'Rohan Mehta',email:'rohan.m@email.com',subject:'Invoice for December subscription',description:'Could you share a tax invoice?',category:'Billing',priority:'Normal',status:'In progress',createdAt:'2027-01-20T08:42:00'},
  {id:3,customer:'Ananya Iyer',email:'ananya.iyer@email.com',subject:'Profile details are not saving',description:'The save button spins and then stops.',category:'Technical',priority:'High',status:'Open',createdAt:'2027-01-19T16:26:00'},
  {id:4,customer:'Kabir Nair',email:'kabir.nair@email.com',subject:'How can I update my email?',description:'I have a new work email address.',category:'Account',priority:'Low',status:'Resolved',createdAt:'2027-01-19T14:07:00'},
  {id:5,customer:'Meera Joshi',email:'meera.j@email.com',subject:'Payment received but plan not active',description:'Payment went through this morning.',category:'Billing',priority:'High',status:'In progress',createdAt:'2027-01-19T11:30:00'}
];
const faqs = [
  ['How do I reset my password?','Choose “Forgot password” on the sign-in page and follow the secure link sent to your registered email. The link expires after 30 minutes.'],
  ['Where can I download an invoice?','Open Billing → Payment history, select a transaction, then choose Download invoice.'],
  ['How do I change my account email?','Go to Profile settings → Contact details. Verify the new address from the confirmation email.'],
  ['When will my plan become active?','Most payments activate right away. If your plan is still inactive after 10 minutes, share the payment reference with support.']
];
const $ = (id) => document.getElementById(id);
let tickets = [];
let usingApi = false;
const safe = (value) => String(value ?? '');
function setStatusLabel(status){ return status.toLowerCase().replaceAll(' ','-'); }
function renderFaq(){
  const list = $('faq-list'); list.replaceChildren();
  faqs.forEach(([question,answer],index)=>{
    const item=document.createElement('div'); item.className='faq-item';
    const button=document.createElement('button'); button.className='faq-question'; button.type='button'; button.setAttribute('aria-expanded','false');
    const title=document.createElement('span'); title.textContent=question; const toggle=document.createElement('span'); toggle.textContent='＋'; button.append(title,toggle);
    const body=document.createElement('div'); body.className='faq-answer'; body.textContent=answer; body.hidden=true;
    button.addEventListener('click',()=>{const open=body.hidden;body.hidden=!open;button.setAttribute('aria-expanded',String(open));toggle.textContent=open?'−':'＋';});
    item.append(button,body); list.append(item);
  });
}
function renderTickets(){
  const q=$('search').value.trim().toLowerCase(); const status=$('status-filter').value;
  const shown=tickets.filter(t=>(status==='All statuses'||t.status===status)&&`${t.subject} ${t.customer} ${t.email}`.toLowerCase().includes(q));
  const body=$('ticket-list'); body.replaceChildren(); $('empty').hidden=shown.length>0;
  shown.slice(0,8).forEach(t=>{
    const row=document.createElement('tr');
    const subject=document.createElement('td'); subject.className='subject-cell'; subject.textContent=t.subject;
    const customer=document.createElement('td'); customer.innerHTML=''; const name=document.createElement('div');name.className='customer-name';name.textContent=t.customer;const email=document.createElement('div');email.className='customer-email';email.textContent=t.email;customer.append(name,email);
    const priority=document.createElement('td');const p=document.createElement('span');p.className=`tag priority-${safe(t.priority).toLowerCase()}`;p.textContent=t.priority;priority.append(p);
    const state=document.createElement('td');const select=document.createElement('select');select.className=`status-select status-${setStatusLabel(t.status)}`;select.setAttribute('aria-label',`Status for ${t.subject}`);
    ['Open','In progress','Resolved'].forEach(s=>{const option=document.createElement('option');option.value=s;option.textContent=s;option.selected=s===t.status;select.append(option);});
    select.addEventListener('change',()=>changeStatus(t.id,select.value));state.append(select);
    const more=document.createElement('td');const button=document.createElement('button');button.className='row-more';button.type='button';button.textContent='···';button.title=`${t.category} ticket`;more.append(button);
    row.append(subject,customer,priority,state,more);body.append(row);
  });
  $('nav-count').textContent=tickets.length;
  $('total-count').textContent=tickets.length;
  $('open-count').textContent=tickets.filter(t=>t.status==='Open').length;
  $('progress-count').textContent=tickets.filter(t=>t.status==='In progress').length;
  $('resolved-count').textContent=tickets.filter(t=>t.status==='Resolved').length;
}
async function loadTickets(){
  try{const response=await fetch('/api/tickets');if(!response.ok)throw new Error('API unavailable');tickets=await response.json();usingApi=true;$('api-state').textContent='Connected to Java + PostgreSQL';}
  catch{usingApi=false;const saved=localStorage.getItem('supportdesk-demo-tickets');tickets=saved?JSON.parse(saved):demoTickets;localStorage.setItem('supportdesk-demo-tickets',JSON.stringify(tickets));$('api-state').textContent='Demo data saved in this browser';}
  renderTickets();
}
async function changeStatus(id,status){
  const ticket=tickets.find(t=>t.id===id);if(!ticket)return;const previous=ticket.status;ticket.status=status;renderTickets();
  if(usingApi){try{const response=await fetch(`/api/tickets/${id}/status`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status})});if(!response.ok)throw new Error();Object.assign(ticket,await response.json());renderTickets();}catch{ticket.status=previous;renderTickets();alert('Could not save status. Please try again.');}}
  else localStorage.setItem('supportdesk-demo-tickets',JSON.stringify(tickets));
}
function openDialog(){ $('form-error').textContent='';$('ticket-dialog').showModal(); }
async function createTicket(form){
  const data=Object.fromEntries(new FormData(form).entries());let ticket;
  if(usingApi){const response=await fetch('/api/tickets',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!response.ok){const error=await response.json().catch(()=>({}));throw new Error(error.message||'Could not create ticket.');}ticket=await response.json();}
  else{ticket={...data,id:Date.now(),status:'Open',createdAt:new Date().toISOString()};tickets.unshift(ticket);localStorage.setItem('supportdesk-demo-tickets',JSON.stringify(tickets));}
  if(usingApi)tickets.unshift(ticket);renderTickets();
}
document.addEventListener('DOMContentLoaded',()=>{
  $('today').textContent=new Intl.DateTimeFormat('en-IN',{weekday:'short',month:'short',day:'numeric',year:'numeric'}).format(new Date());
  renderFaq();loadTickets();$('search').addEventListener('input',renderTickets);$('status-filter').addEventListener('change',renderTickets);
  $('new-ticket').addEventListener('click',openDialog);$('close-dialog').addEventListener('click',()=>$('ticket-dialog').close());$('cancel-dialog').addEventListener('click',()=>$('ticket-dialog').close());
  $('view-all').addEventListener('click',()=>{$('status-filter').value='All statuses';$('search').value='';renderTickets();$('search').focus();});
  $('ticket-form').addEventListener('submit',async event=>{event.preventDefault();$('form-error').textContent='';try{await createTicket(event.currentTarget);event.currentTarget.reset();$('ticket-dialog').close();}catch(error){$('form-error').textContent=error.message;}});
});
