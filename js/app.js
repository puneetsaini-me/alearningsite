const base=document.documentElement.dataset.base||'';
document.querySelector('.nav-toggle')?.addEventListener('click',e=>{const o=document.getElementById('nav').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o)});
const db=new Promise((res,rej)=>{const r=indexedDB.open('pylearn',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('lessonProgress',{keyPath:'dayNumber'});d.createObjectStore('quizAttempts',{keyPath:'attemptId'})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const tx=async(s,m,f)=>{const d=await db;return new Promise((res,rej)=>{const t=d.transaction(s,m),o=f(t.objectStore(s));t.oncomplete=()=>res(o.result);t.onerror=()=>rej(t.error)})};
const all=s=>tx(s,'readonly',o=>o.getAll()),put=(s,v)=>tx(s,'readwrite',o=>o.put(v));
const ymd=d=>new Date(d).toLocaleDateString('en-CA');
function streaks(ds){const s=[...new Set(ds)].sort();let best=0,run=0,prev=null;for(const d of s){run=prev&&(new Date(d)-new Date(prev))/864e5===1?run+1:1;best=Math.max(best,run);prev=d}
 let cur=0,t=new Date();if(!s.includes(ymd(t)))t.setDate(t.getDate()-1);while(s.includes(ymd(t))){cur++;t.setDate(t.getDate()-1)}return[cur,best]}
let worker;
document.querySelectorAll('.ex').forEach(ex=>{const out=ex.querySelector('.out'),run=ex.querySelector('[data-run]'),code=()=>ex.querySelector('textarea')?ex.querySelector('textarea').value:ex.querySelector('code').textContent;
 run?.addEventListener('click',()=>{out.textContent='Running… (the first run downloads Python, about 10 MB)';worker||=new Worker(base+'workers/python-worker.js');run.disabled=true;
  worker.onmessage=e=>{run.disabled=false;out.textContent='';const a=document.createElement('span');a.textContent=e.data.o;const b=document.createElement('span');b.className='bad';b.textContent=e.data.r;out.append(a,b);if(!e.data.o&&!e.data.r)out.textContent='(no output)'};
  worker.onerror=()=>{run.disabled=false;out.textContent='Could not load the Python runtime. Check your connection and try again.';worker=null};worker.postMessage(code())});
 ex.querySelector('[data-stop]')?.addEventListener('click',()=>{worker?.terminate();worker=null;run.disabled=false;out.textContent='Stopped.'});
 ex.querySelector('[data-copy]')?.addEventListener('click',e=>{navigator.clipboard?.writeText(code());e.target.textContent='Copied';setTimeout(()=>e.target.textContent='Copy',1200)});
 ex.querySelector('[data-play]')?.addEventListener('click',e=>{e.preventDefault();sessionStorage.setItem('pl-code',code());location.href=base+'playground.html'})});
const ta=document.getElementById('code');if(ta){const c=sessionStorage.getItem('pl-code');if(c)ta.value=c;ta.addEventListener('input',()=>sessionStorage.setItem('pl-code',ta.value));document.getElementById('clear').onclick=()=>{ta.value='';sessionStorage.removeItem('pl-code')}}
document.querySelector('[data-complete]')?.addEventListener('click',async e=>{const d=+e.target.dataset.complete,n=new Date().toISOString();await put('lessonProgress',{courseId:'python30',dayNumber:d,status:'completed',completed:true,completedAt:n,updatedAt:n});e.target.nextElementSibling.textContent='Saved ✓'});
document.querySelector('.quiz')?.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,fs=[...f.querySelectorAll('fieldset')];let s=0;const ans=[];
 fs.forEach(q=>{const c=q.querySelector('input:checked');ans.push(c?+c.value:null);const ok=c&&c.value===q.dataset.a;if(ok)s++;q.querySelector('.why').hidden=false;q.classList.toggle('ok',!!ok);q.classList.toggle('bad',!ok)});
 f.querySelector('.score').textContent=`Score: ${s}/${fs.length} (${Math.round(100*s/fs.length)}%)`;await put('quizAttempts',{attemptId:crypto.randomUUID(),quizId:'day'+f.dataset.day,score:s,totalQuestions:fs.length,percentage:Math.round(100*s/fs.length),answers:ans,attemptedAt:new Date().toISOString()})});
const lessons=await all('lessonProgress').catch(()=>[]),done=new Set(lessons.map(l=>l.dayNumber));
document.querySelectorAll('.row[data-day]').forEach(r=>{const c=done.has(+r.dataset.day);r.dataset.s=c?'done':'todo';r.querySelector('.st').textContent=c?'✓ Completed':''});
document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>document.querySelectorAll('.row[data-day]').forEach(r=>r.hidden=b.dataset.f!=='all'&&r.dataset.s!==b.dataset.f));
const st=document.getElementById('stats');if(st){const at=await all('quizAttempts'),[cur,best]=streaks([...lessons.map(l=>ymd(l.completedAt)),...at.map(a=>ymd(a.attemptedAt))]),avg=at.length?Math.round(at.reduce((a,b)=>a+b.percentage,0)/at.length):0;
 st.innerHTML=[['Course completion',Math.round(100*done.size/30)+'%'],['Lessons completed',done.size+' / 30'],['Quiz attempts',at.length],['Average score',avg+'%'],['Current streak',cur],['Longest streak',best]].map(([k,v])=>`<div class="stat"><b>${v}</b>${k}</div>`).join('')}
document.getElementById('export')?.addEventListener('click',async()=>{const data={schemaVersion:1,exportedAt:new Date().toISOString(),lessonProgress:await all('lessonProgress'),quizAttempts:await all('quizAttempts')};const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='python-learning-progress.json';a.click()});
document.getElementById('reset')?.addEventListener('click',async()=>{if(confirm('Delete ALL local progress? This cannot be undone.')){await tx('lessonProgress','readwrite',o=>o.clear());await tx('quizAttempts','readwrite',o=>o.clear());location.reload()}});
