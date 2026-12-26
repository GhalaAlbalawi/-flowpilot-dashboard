'use strict';
const $=id=>document.getElementById(id);
const statuses=['To do','In progress','Completed'], colors=['#aab8c4','#8672ce','#0b8c72'];
const storageKey='flowpilot-tasks-v1';
const dateOffset=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const seed=()=>[
['Audit customer onboarding','Review the onboarding flow and document bottlenecks.','Operations','High','In progress',-1],
['Automate weekly reporting','Create a recurring report template for operations.','Engineering','High','To do',0],
['Build feedback intake form','Collect structured feedback for product improvements.','Product','Medium','In progress',2],
['Update support playbook','Revise response templates for common issues.','Customer Success','Low','To do',5],
['Map internal approval process','Identify manual steps to streamline.','Operations','Medium','Completed',-2],
['Review API integration','Validate expected payloads and error handling.','Engineering','High','In progress',1],
['Prepare release checklist','Confirm QA and deployment requirements.','Product','Medium','To do',4],
['Clean up duplicate records','Review duplicate entries and standardize fields.','Operations','Low','Completed',-3],
['Document escalation policy','Make ownership and response levels clear.','Customer Success','Medium','Completed',0]
].map((a,i)=>({id:'demo-'+i,title:a[0],description:a[1],project:a[2],priority:a[3],status:a[4],due:dateOffset(a[5])}));
let tasks;try{const saved=JSON.parse(localStorage.getItem(storageKey));tasks=Array.isArray(saved)&&saved.every(t=>t&&typeof t.title==='string'&&statuses.includes(t.status))?saved:seed()}catch{tasks=seed()}
let view='dashboard', layout='list',editing=null,toastTimer;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const priorityClass=p=>p.toLowerCase();
const statusClass=s=>s.toLowerCase().replace(/\s/g,'');
const overdue=t=>Boolean(t.due&&t.due<dateOffset(0)&&t.status!=='Completed');
function score(t){if(t.status==='Completed')return -100;return (t.priority==='High'?30:t.priority==='Medium'?15:5)+(overdue(t)?40:t.due===dateOffset(0)?20:t.due&&t.due<=dateOffset(2)?10:0)+(t.status==='In progress'?2:0)}
function ranked(a,b){return score(b)-score(a)||(a.due||'9999').localeCompare(b.due||'9999')||a.title.localeCompare(b.title)}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2500)}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(tasks))}catch{toast('Storage unavailable. Changes will last this session only.')}render()}
function datestr(d){if(!d)return 'No due date';return new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
function render(){
 const counts=statuses.map(s=>tasks.filter(t=>t.status===s).length),total=tasks.length,done=counts[2],pct=total?Math.round(done/total*100):0,late=tasks.filter(overdue).length,high=tasks.filter(t=>t.priority==='High'&&t.status!=='Completed').length;
 $('navCount').textContent=total;
 $('metrics').innerHTML=[['Total tasks',total,'Across all projects','▤',''],['In progress',counts[1],'Currently active','◔','amber'],['Completed',done,pct+'% completion rate','✓','green'],['Overdue',late,high+' high-priority active','!','red']].map(a=>'<article class="metric"><div class="metric-top">'+a[0]+'<span class="metric-icon '+a[4]+'">'+a[3]+'</span></div><strong>'+a[1]+'</strong><small>'+a[2]+'</small></article>').join('');
 $('completion').textContent=pct+'%';
 let offset=0;const segments=counts.map((n,i)=>{const start=offset;offset+=total?n/total*100:0;return colors[i]+' '+start+'% '+offset+'%'});
 $('donut').style.background=total?'conic-gradient('+segments.join(',')+')':'#e7edf0';
 $('legend').innerHTML=statuses.map((s,i)=>'<div class="legend-row"><i class="dot" style="background:'+colors[i]+'"></i>'+s+'<b>'+counts[i]+'</b></div>').join('');
 const focus=tasks.filter(t=>t.status!=='Completed').sort(ranked).slice(0,3);
 $('focus').innerHTML=focus.length?focus.map(t=>'<button class="focus-item" data-edit="'+esc(t.id)+'"><span class="flag">⚑</span><span><strong>'+esc(t.title)+'</strong><small>'+esc(overdue(t)?'Overdue · '+t.priority+' priority':t.due===dateOffset(0)?'Due today · '+t.priority+' priority':t.priority+' priority · '+datestr(t.due))+'</small></span><span class="go">›</span></button>').join(''):'<div class="empty">All caught up! No active tasks.</div>';
 $('bars').innerHTML='<div class="bar-key"><span><i class="dot" style="background:#087b69"></i> Completed</span><span><i class="dot" style="background:#8a73cd"></i> Active</span></div>'+['High','Medium','Low'].map(p=>{const group=tasks.filter(t=>t.priority===p),n=group.length,c=group.filter(t=>t.status==='Completed').length;return '<div class="bar-row"><b>'+p+'</b><div class="bar-track"><div class="bar-fill" style="width:'+(total?n/total*100:0)+'%"><div class="bar-done" style="width:'+(n?c/n*100:0)+'%"></div></div></div><span>'+c+'/'+n+' done</span></div>'}).join('');
 renderTasks();
}
function statusSelect(t){return '<select aria-label="Status for '+esc(t.title)+'" data-status="'+esc(t.id)+'" class="pill status-select '+statusClass(t.status)+'">'+statuses.map(s=>'<option'+(t.status===s?' selected':'')+'>'+s+'</option>').join('')+'</select>'}
function renderTasks(){
 const q=$('search').value.trim().toLowerCase(),status=$('statusFilter').value,priority=$('priorityFilter').value;
 let data=tasks.filter(t=>(!q||[t.title,t.description,t.project].some(s=>String(s||'').toLowerCase().includes(q)))&&(!status||t.status===status)&&(!priority||t.priority===priority));
 data.sort($('sort').value==='title'?(a,b)=>a.title.localeCompare(b.title):$('sort').value==='due'?(a,b)=>(a.due||'9999').localeCompare(b.due||'9999'):ranked);
 $('taskSummary').textContent=data.length+' of '+tasks.length+' tasks';
 $('listBtn').classList.toggle('active',layout==='list');$('boardBtn').classList.toggle('active',layout==='board');
 if(!data.length){$('taskResults').innerHTML='<div class="empty">No matching tasks. Try changing your filters or create a new task.</div>';return}
 const name=t=>'<button class="task-name" data-edit="'+esc(t.id)+'">'+esc(t.title)+'</button><span class="project">'+esc(t.project)+'</span>';
 const pri=t=>'<span class="pill '+priorityClass(t.priority)+'">'+esc(t.priority)+'</span>';
 const due=t=>'<span class="'+(overdue(t)?'due-late':'')+'">'+esc(datestr(t.due))+'</span>';
 if(layout==='list'){$('taskResults').innerHTML='<div class="table-wrap"><table><thead><tr><th>Task / Project</th><th>Priority</th><th>Status</th><th>Due date</th><th>Actions</th></tr></thead><tbody>'+data.map(t=>'<tr><td>'+name(t)+'</td><td>'+pri(t)+'</td><td>'+statusSelect(t)+'</td><td>'+due(t)+'</td><td><button class="edit" data-edit="'+esc(t.id)+'" aria-label="Edit '+esc(t.title)+'">⋯</button></td></tr>').join('')+'</tbody></table></div>'}
 else {$('taskResults').innerHTML='<div class="board-grid">'+statuses.map(s=>{const list=data.filter(t=>t.status===s);return '<div class="column"><h3>'+s+' <span>'+list.length+'</span></h3>'+(list.length?list.map(t=>'<article class="task-card">'+name(t)+pri(t)+'<div class="card-bottom">'+due(t)+'</div><div class="card-bottom">'+statusSelect(t)+'</div></article>').join(''):'<div class="empty">No tasks</div>')+'</div>'}).join('')+'</div>'}
}
function openEditor(id){editing=id||null;const t=tasks.find(t=>t.id===id);$('editorTitle').textContent=t?'Edit task':'New task';$('taskTitle').value=t?.title||'';$('taskDescription').value=t?.description||'';$('taskProject').value=t?.project||'Operations';$('taskDue').value=t?.due||dateOffset(1);$('taskPriority').value=t?.priority||'Medium';$('taskStatus').value=t?.status||'To do';$('deleteTask').hidden=!t;$('editor').showModal();$('taskTitle').focus()}
$('taskForm').addEventListener('submit',e=>{e.preventDefault();const title=$('taskTitle').value.trim();if(!title){$('taskTitle').setCustomValidity('Enter a task name.');$('taskTitle').reportValidity();return}const t={id:editing||crypto.randomUUID(),title,description:$('taskDescription').value.trim(),project:$('taskProject').value,due:$('taskDue').value,priority:$('taskPriority').value,status:$('taskStatus').value};if(editing)tasks=tasks.map(x=>x.id===editing?t:x);else tasks.push(t);$('editor').close();save();toast(editing?'Task updated':'Task created')});
$('taskTitle').addEventListener('input',()=>$('taskTitle').setCustomValidity(''));
$('deleteTask').onclick=()=>{if(confirm('Delete this task permanently?')){tasks=tasks.filter(t=>t.id!==editing);$('editor').close();save();toast('Task deleted')}};
$('closeEditor').onclick=$('cancelEditor').onclick=()=>$('editor').close();
$('newTask').onclick=()=>openEditor();
document.addEventListener('click',e=>{const b=e.target.closest('[data-edit]');if(b)openEditor(b.dataset.edit)});
document.addEventListener('change',e=>{if(e.target.matches('[data-status]')){const t=tasks.find(t=>t.id===e.target.dataset.status);if(t){t.status=e.target.value;save();toast('Status updated')}}});
['search','statusFilter','priorityFilter','sort'].forEach(id=>$(id).addEventListener(id==='search'?'input':'change',renderTasks));
$('listBtn').onclick=()=>{layout='list';renderTasks()};$('boardBtn').onclick=()=>{layout='board';renderTasks()};
const titles={dashboard:['Overview','Workflow overview','Track work, prioritize what matters, and keep projects moving.'],tasks:['All tasks','Task management','Search, filter, and manage your work in one place.'],board:['Board','Workflow board','Move tasks between stages using the status selector.'],analytics:['Analytics','Workflow analytics','Monitor completion and understand workload distribution.']};
function setView(v){view=v;document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===v));$('crumb').textContent=titles[v][0];$('pageTitle').textContent=titles[v][1];$('pageDesc').textContent=titles[v][2];$('overview').hidden=!['dashboard','analytics'].includes(v);$('taskSection').hidden=v==='analytics';$('analytics').hidden=v!=='analytics';layout=v==='board'?'board':'list';render()}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
document.querySelector('[data-action=reset]').onclick=()=>{if(confirm('Reset all tasks to the original demo data?')){tasks=seed();$('search').value='';$('statusFilter').value='';$('priorityFilter').value='';save();toast('Demo data reset')}};
function csvCell(v){let s=String(v??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
document.querySelector('[data-action=export]').onclick=()=>{const csv=[['Task','Description','Project','Priority','Status','Due date'],...tasks.map(t=>[t.title,t.description,t.project,t.priority,t.status,t.due])].map(row=>row.map(csvCell).join(',')).join('\r\n');const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));link.download='flowpilot-tasks.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);toast('CSV exported')};
$('about').onclick=()=>$('aboutDialog').showModal();$('aboutOk').onclick=$('closeAbout').onclick=()=>$('aboutDialog').close();
$('dateLabel').textContent=new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
render();
