const app=document.querySelector('#app'), key='vce-bio-v1'
let unit=0, attempts=[], saved=true
try{attempts=JSON.parse(localStorage.getItem(key)||'[]').filter(valid)}catch{saved=false}
function valid(r){
 return r && Number.isInteger(r.id)&&bank[r.id]&&Number.isSafeInteger(r.time)&&r.time>0&&r.time<8640000000000000&&Array.isArray(r.answers)&&r.answers.length===bank[r.id].questions.length&&r.answers.every(a=>[1,2,3].includes(a))
}
function score(r){return r.answers.filter(a=>a===1).length}
function pct(r){return Math.round(100*score(r)/r.answers.length)+'%'}
function helix(){
 let art=''
 for(let i=0;i<35;i++){
 const x=i*12,y=72*Math.sin(i*.32),z=Math.cos(i*.32)
 art+='<path d="M'+x+' '+(100-y)+'v'+2*y+'" stroke="#9de4c6" stroke-width="3" opacity=".55"/>'
 for(const k of [-1,1])art+='<circle cx="'+x+'" cy="'+(100+y*k)+'" r="'+(7+2*k*z)+'" fill="'+(k===1?'#d4f792':'#6dd6be')+'"/>'
 }
 return '<svg aria-hidden="true" viewBox="0 0 410 220"><g transform="rotate(-30 205 110)">'+art+'</g></svg>'
}
function home(){
 app.innerHTML='<header>'+helix()+'<div><small>Units 1–4 &nbsp; / &nbsp; 12 quizzes</small><h1>Biology quiz library</h1><p>Choose a topic, answer four questions and review the reasoning behind each answer.</p></div></header><div class="filters">'+[0,1,2,3,4].map(i=>'<button aria-pressed="'+(unit===i)+'" onclick="unit='+i+';home()">'+(i?'Unit '+i:'All units')+'</button>').join('')+'<input aria-label="Search topics" type="search" placeholder="Search topics…" oninput="cards(this.value)"></div><div class="grid" id="cards"></div>'
 cards('')
}
function cards(term){
 document.querySelector('#cards').innerHTML=bank.map((q,i)=>{
 if(unit&&unit!=q.unit||!(q.title+' '+q.focus).toLowerCase().includes(term.trim().toLowerCase()))return ''
 const past=attempts.filter(r=>r.id===i).sort((a,b)=>score(b)-score(a))
 return '<article style="--accent:'+['','#d0efd7','#fee1ac','#d5dfff','#ead8f4'][q.unit]+'"><div class="row"><small>Unit '+q.unit+' · AOS '+q.area+'</small><span>'+(past.length?'Best '+pct(past[0]):'4 questions')+'</span></div><h3>'+q.title+'</h3><p>'+q.focus+'</p><div class="row"><span>~ 3 min</span><button class="primary" onclick="start('+i+')">'+(past.length?'Retry':'Start quiz')+' →</button></div></article>'
 }).join('')||'<p>No matching quizzes. Try another topic or unit.</p>'
}
function show(html){app.innerHTML='<div class="narrow"><button onclick="home()">← Library</button>'+html+'</div>';window.scrollTo(0,0)}
function start(id){
 const q=bank[id]
 show('<h2>'+q.title+'</h2>'+q.focus+'<form><progress value="0" max="4"></progress>'+q.questions.map(([prompt,...rest],i)=>{
 const order=[1,2,3]
 for(let n=2;n;n--){const j=Math.floor(Math.random()*(n+1));[order[n],order[j]]=[order[j],order[n]]}
 return '<fieldset aria-labelledby="p'+i+'"><b id="p'+i+'">'+(i+1)+'. '+prompt+'</b>'+order.map(a=>'<label><input required type="radio" name="q'+i+'" value="'+a+'">'+rest[a-1]+'</label>').join('')+'</fieldset>'
 }).join('')+'<button class="primary">Mark my quiz →</button></form>')
 const f=app.querySelector('form')
 f.onchange=()=>f.querySelector('progress').value=f.querySelectorAll(':checked').length
 f.onsubmit=e=>{
 e.preventDefault()
 const r={id,time:Date.now(),answers:Array.from(new FormData(f).values(),Number)}
 if(!valid(r))return
 attempts.unshift(r)
 try{localStorage.setItem(key,JSON.stringify(attempts))}catch{saved=false}
 review(0)
 }
}
function review(n){
 const r=attempts[n],q=bank[r.id]
 show('<h2>'+q.title+' · '+score(r)+'/4</h2><section><h3>'+pct(r)+' correct</h3><p>'+(saved?'Saved in this browser only.':'Browser storage unavailable. Download before leaving.')+' To share your score, download the file and send it privately through your school platform.</p><div class="row"><button class="primary" onclick="download('+n+')">Download result</button><button onclick="start('+r.id+')">Try again</button></div></section>'+q.questions.map((a,i)=>'<section><b>'+a[0]+'</b><p class="'+(r.answers[i]===1?'good':'bad')+'">'+(r.answers[i]===1?'Correct · ':'Your answer · ')+a[r.answers[i]]+'</p>'+(r.answers[i]===1?'':'<b>Correct answer · '+a[1]+'</b>')+'<p>'+a[4]+'</p></section>').join(''))
}
function exportFile(data,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type:name.endsWith('.csv')?'text/csv':'application/json'}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
function download(n){
 const code=prompt('Enter a teacher-assigned code (letters and numbers only). Do not use a name or email.')
 if(code===null)return
 if(!/^[a-z0-9]{1,16}$/i.test(code))return alert('Use 1–16 letters or numbers.')
 exportFile(JSON.stringify({...attempts[n],code,version:1}),'biology-'+code+'-'+attempts[n].time+'.json')
}
function historyView(){
 show('<h2>My results</h2><p>Attempts on this browser are visible to anyone using this profile.</p>'+attempts.map((r,n)=>'<section class="row"><div><b>'+bank[r.id].title+' · '+pct(r)+'</b><br>'+new Date(r.time).toLocaleString('en-AU')+'</div><button onclick="review('+n+')">Review</button></section>').join('')+(attempts.length?'<button id="clear">Clear local attempts</button>':'No attempts yet.'))
 if(attempts.length)document.querySelector('#clear').onclick=()=>{if(confirm('Clear all attempts on this browser?')){attempts=[];try{localStorage.removeItem(key)}catch{}historyView()}}
}
function teacher(){
 show('<h2>Teacher results</h2><section><p>Assign each student a unique code. Collect downloaded JSON files privately through your school platform. Select all files together to calculate scores here.</p><p>This viewer runs locally. Files are never uploaded. Students can edit files, so use these results for practice only.</p><input type="file" multiple accept=".json" aria-label="Import student results"><div id="report"></div></section>')
 const input=app.querySelector('input'),out=app.querySelector('#report')
 input.onchange=async()=>{
 const rows=[],seen=new Set()
 let skipped=0
 for(const file of input.files){
 try{
 if(file.size>4096)throw Error()
 const r=JSON.parse(await file.text())
 if(!valid(r)||r.version!==1||typeof r.code!=='string'||!/^[a-z0-9]{1,16}$/i.test(r.code))throw Error()
 const key=[r.code,r.id,r.time].join('-')
 if(seen.has(key))throw Error()
 seen.add(key)
 rows.push([r.code,bank[r.id].title,new Date(r.time).toISOString(),pct(r),...r.answers.map(a=>a===1?'Correct':'Incorrect')])
 }catch{skipped++}
 }
 rows.sort((a,b)=>a[0].localeCompare(b[0])||a[2].localeCompare(b[2]))
 const data=[['Code','Quiz','Time (UTC)','Score','Q1','Q2','Q3','Q4'],...rows]
 out.innerHTML='<p>'+rows.length+' attempts · '+skipped+' invalid or duplicate files skipped</p>'+(rows.length?'<button>Export CSV</button><table>'+data.map((row,i)=>'<tr>'+row.map(v=>i?'<td>'+v+'</td>':'<th>'+v+'</th>').join('')+'</tr>').join('')+'</table>':'')
 if(rows.length)out.querySelector('button').onclick=()=>exportFile(data.map(row=>row.map(v=>'"'+v+'"').join(',')).join('\r\n'),'biology-results.csv')
 }
}
home()
