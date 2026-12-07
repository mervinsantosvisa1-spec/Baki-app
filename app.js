/* Baki App v14 — Thursday sleeping icon, six-day workout rotation. */
(() => {
  'use strict';
  const KEY = 'baki-app-3day-v12';
  const LEGACY_KEY = 'my-workout-anterior-posterior-v1';
  const DEFAULT = JSON.parse(JSON.stringify(INITIAL_LIBRARY));
  const WEEK = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const PLANS = {
    day1: {name:'Chest, Shoulders & Biceps', short:'Day 1', image:'home-chest.jpg',desc:'Chest · Shoulders · Biceps'},
    day2: {name:'Back & Triceps',short:'Day 2', image:'home-back.jpg',desc:'Back · Rear shoulders · Triceps'},
    day3: {name:'Legs & Abs',short:'Day 3',image:'home-legs.jpg',desc:'Legs · Glutes · Calves · Abs'}
  };
  // Day 1 Monday & Friday, Day 2 Tuesday & Saturday, Day 3 Wednesday & Sunday; Thursday recovers.
  const SCHEDULE = ['day1','day2','day3',null,'day1','day2','day3'];
  // Self-contained sleeping-person illustration: it does not require any image files or network requests.
  const SLEEP_ICON = `<svg viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">
    <path d="M20 12a13 13 0 1 0 14 20A14 14 0 0 1 20 12Z" fill="#b5bcc6" opacity=".85"/>
    <g stroke="#fb666a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M50 15h11l-11 12h11M65 8h8l-8 9h8"/>
    </g>
    <g stroke="#e2e5e9" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 66V45m64 21V47M12 65h64M12 48h64" fill="none"/>
      <path d="M14 47h19a8 8 0 0 1 8 8H14z" fill="#303740"/>
      <circle cx="26" cy="42" r="9" fill="#e2e5e9" stroke="#e2e5e9"/>
      <path d="M42 47h27a7 7 0 0 1 7 7v6H42Z" fill="#626d7b" stroke="#e2e5e9"/>
    </g>
  </svg>`;
  const MUSCLES = {chest:'Chest',anteriorDelts:'Front shoulders',lateralDelts:'Side shoulders',biceps:'Biceps',quadriceps:'Quadriceps',abdominals:'Abdominals',lats:'Lats',midback:'Middle back',rearDelts:'Rear shoulders',triceps:'Triceps',hamstrings:'Hamstrings',glutes:'Glutes',lowerback:'Lower back',calves:'Calves'};
  const GROUP_TAG={chest:['Chest','Front delts','Triceps'],anteriorDelts:['Shoulders','Triceps'],lateralDelts:['Side delts'],biceps:['Biceps','Forearms'],quadriceps:['Quadriceps','Glutes'],abdominals:['Core','Abs'],lats:['Lats','Biceps'],midback:['Upper back','Biceps'],rearDelts:['Rear delts','Upper back'],triceps:['Triceps'],hamstrings:['Hamstrings','Glutes'],glutes:['Glutes'],lowerback:['Lower back','Glutes'],calves:['Calves']};
  const KNOWN_PHOTOS = new Set(Object.values(DEFAULT).flat().map(ex=>ex.id));
  const $=id=>document.getElementById(id);
  const safe=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const copy=value=>JSON.parse(JSON.stringify(value));
  const valid=ex=>ex&&typeof ex==='object'&&typeof ex.id==='string'&&ex.id.length<100&&typeof ex.name==='string'&&ex.name.length<130;
  const savedSessions = value => value && typeof value==='object'&&!Array.isArray(value) ? value : {};
  const validLibrary = lib => lib && ['day1','day2','day3'].every(k=>Array.isArray(lib[k]));
  let state={library:copy(DEFAULT),sessions:{},archiveSessions:{},previousScheduleSessions:{},planRevision:13};
  let selectedDay=0,screen='home',detailId=null,editSplit='day1',editIndex=-1,period='week',pendingAction=null;
  let toastTimer=0;

  function toast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3500)}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){toast('Unable to save locally. Export a backup in Settings.')}}
  function load(){
    try {
      const saved=localStorage.getItem(KEY);
      if(saved){
        const parsed=JSON.parse(saved);
        if(validLibrary(parsed.library))state.library=Object.fromEntries(['day1','day2','day3'].map(k=>[k,parsed.library[k].filter(valid).slice(0,60)]));
        state.sessions=savedSessions(parsed.sessions);
        state.archiveSessions=savedSessions(parsed.archiveSessions);
        state.previousScheduleSessions=savedSessions(parsed.previousScheduleSessions);
        state.planRevision=Number(parsed.planRevision)||12;
        migrateSchedule();
        return;
      }
      // New plan starts with clean checkboxes, but old records are kept in a separate history archive.
      // The original key is never deleted or overwritten.
      const legacy=localStorage.getItem(LEGACY_KEY);
      if(legacy){
        const parsed=JSON.parse(legacy);
        state.archiveSessions=savedSessions(parsed.sessions);
        save();
      }
    } catch(e){console.warn('Unable to restore saved workout data',e)}
  }
  function migrateSchedule(){
    if(state.planRevision>=13)return;
    for(const [date,session] of Object.entries(state.sessions)){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!session||typeof session!=='object')continue;
      const plan=SCHEDULE[dayIdx(parseDate(date))]||null;
      if(session.split!==plan){
        // Preserve the old snapshot in History instead of displaying its checkboxes under a different day's plan.
        state.previousScheduleSessions[date]=session;
        delete state.sessions[date];
      }
    }
    state.planRevision=13;
    save();
  }
  function dateKey(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
  function parseDate(iso){const [y,m,d]=iso.split('-').map(Number);return new Date(y,m-1,d)}
  function mondayFor(d){const monday=new Date(d.getFullYear(),d.getMonth(),d.getDate());monday.setDate(monday.getDate()-((monday.getDay()+6)%7));return monday}
  function dateAt(idx){const d=mondayFor(new Date());d.setDate(d.getDate()+idx);return d}
  function dayIdx(d){return (d.getDay()+6)%7}
  function planFor(idx){return SCHEDULE[idx]||null}
  function sessionFor(idx){return state.sessions[dateKey(dateAt(idx))]||null}
  function itemsFor(idx){const plan=planFor(idx);if(!plan)return [];const session=sessionFor(idx);return session&&Array.isArray(session.items)?session.items:state.library[plan]||[]}
  function completionsFor(idx){return sessionFor(idx)?.completed||{}}
  function doneCount(idx){const done=completionsFor(idx);return itemsFor(idx).filter(ex=>!!done[ex.id]).length}
  function ratio(idx){const count=itemsFor(idx).length;return count?Math.round(doneCount(idx)*100/count):0}
  function progressBar(pct){return `<div class="track"><span style="width:${pct}%"></span></div>`}
  function imagePath(id){return `./assets/${KNOWN_PHOTOS.has(id)?id:'exercise-placeholder'}.jpg`}
  function musclePath(key){return `./assets/muscle-${Object.hasOwn(MUSCLES,key)?key:'chest'}.jpg`}
  function formatDate(d){return d.toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}
  function attachImageFallbacks(parent){parent.querySelectorAll('img').forEach(img=>{img.addEventListener('error',()=>{if(!img.dataset.fallback){img.dataset.fallback='1';img.src='./assets/exercise-placeholder.jpg';}})})}
  function renderHome(){
    const root=$('days');
    root.innerHTML=WEEK.map((day,idx)=>{
      const plan=planFor(idx),today=dateKey(dateAt(idx))===dateKey(new Date());
      if(!plan) return `<button type="button" class="day-card recovery-card${today?' today':''}" data-day="${idx}" aria-label="${day}, recovery day"><div class="recovery-icon" aria-hidden="true">${SLEEP_ICON}</div><div class="day-main"><h2 class="day-title">${day}</h2><p class="day-desc">Recovery · Sleep & recharge</p><div class="day-counter">Rest day</div><div class="day-progress"><div class="track rest-track"><span style="width:0"></span></div><span class="day-percent">—</span></div></div><span class="day-chevron" aria-hidden="true">›</span></button>`;
      const info=PLANS[plan],n=itemsFor(idx).length,done=doneCount(idx),pct=ratio(idx);
      return `<button type="button" class="day-card${today?' today':''}" data-day="${idx}" aria-label="${day}, ${safe(info.name)}, ${done} of ${n} exercises completed"><img class="day-photo" src="./assets/${info.image}" alt="${safe(info.name)} muscle illustration"><div class="day-main"><h2 class="day-title">${day}</h2><p class="day-desc">${safe(info.short)} · ${safe(info.name)}</p><div class="day-counter">${done} / ${n} completed</div><div class="day-progress">${progressBar(pct)}<span class="day-percent">${pct}%</span></div></div><span class="day-chevron" aria-hidden="true">›</span></button>`;
    }).join('');
    root.querySelectorAll('[data-day]').forEach(btn=>btn.addEventListener('click',()=>openWorkout(Number(btn.dataset.day))));
    attachImageFallbacks(root);
  }
  function goto(name,scroll=true){
    screen=name;
    document.querySelectorAll('.view').forEach(el=>el.classList.toggle('hidden',el.id!==name+'-view'));
    document.querySelectorAll('.nav-btn').forEach(el=>el.classList.toggle('active',el.dataset.view===(name==='workout'||name==='detail'?'home':name)));
    if(name==='home')renderHome();if(name==='history')renderHistory();if(name==='progress')renderProgress();if(name==='settings')renderSettings();
    if(scroll)window.scrollTo({top:0,behavior:'instant'});
  }
  function openWorkout(idx){
    selectedDay=idx;const key=planFor(idx),info=key?PLANS[key]:null;
    $('workout-day').textContent=WEEK[idx];
    $('workout-subtitle').textContent=info?`${info.name} (${itemsFor(idx).length} exercises)`:'Recovery Day';
    renderWorkout();goto('workout');
  }
  function renderWorkout(){
    const list=itemsFor(selectedDay),done=completionsFor(selectedDay),rest=!planFor(selectedDay);
    $('workout-progress').classList.toggle('hidden',rest);
    $('workout-bar').style.width=ratio(selectedDay)+'%';
    $('workout-counter').textContent=`${doneCount(selectedDay)} of ${list.length} exercises completed`;
    $('workout-percent').textContent=ratio(selectedDay)+'%';
    const root=$('exercise-list');
    if(rest){root.innerHTML=`<section class="rest-message"><div class="rest-moon" aria-hidden="true">${SLEEP_ICON}</div><h2>Recovery day</h2><p>No exercises scheduled today. Rest, take a gentle walk, or do comfortable mobility work if you feel like it.</p><button type="button" class="outline-btn" id="rest-back">Back to my week</button></section>`; $('rest-back').addEventListener('click',()=>goto('home'));return}
    root.innerHTML=list.map((ex,i)=>{
      const on=!!done[ex.id],tags=(GROUP_TAG[ex.muscle]||[MUSCLES[ex.muscle]||'Strength']).slice(0,3).map(t=>`<span>${safe(t)}</span>`).join('');
      return `<article class="exercise-card${on?' completed':''}"><button class="exercise-photo-btn" type="button" data-detail="${safe(ex.id)}" aria-label="Show ${safe(ex.name)} exercise picture and target muscles"><img loading="lazy" src="${imagePath(ex.id)}" alt="${safe(ex.name)} exercise illustration"></button><div class="exercise-meta"><button class="exercise-open" type="button" data-detail="${safe(ex.id)}">${i+1}. ${safe(ex.name)}</button><div class="exercise-rx">${safe(ex.sets)} sets × ${safe(ex.reps)} reps</div><div class="muscle-tags">${tags}</div></div><button class="tick-btn" type="button" data-toggle="${safe(ex.id)}" aria-pressed="${on}" aria-label="${on?'Remove':'Mark'} completion for ${safe(ex.name)}"><span class="tick-visual">✓</span></button></article>`;
    }).join('');
    root.querySelectorAll('[data-detail]').forEach(btn=>btn.addEventListener('click',()=>openDetail(btn.dataset.detail)));
    root.querySelectorAll('[data-toggle]').forEach(btn=>btn.addEventListener('click',()=>confirmToggle(btn.dataset.toggle)));
    attachImageFallbacks(root);
  }
  function getExercise(id){return itemsFor(selectedDay).find(ex=>ex.id===id)}
  function steps(ex){const tip=ex.tip||'Move slowly and work within a comfortable range.';const chunks=tip.split(/(?<=\.)\s+/).filter(Boolean);return chunks.length>1?chunks.slice(0,5):[tip,'Choose a load that allows controlled repetitions.']}
  function openDetail(id){
    const ex=getExercise(id);if(!ex)return;
    detailId=id;$('detail-name').textContent=ex.name;
    $('detail-photo').src=imagePath(ex.id);$('detail-photo').alt=`Exercise demonstration of ${ex.name}`;
    $('detail-anatomy').src=musclePath(ex.muscle);$('detail-anatomy').alt=`Muscle diagram highlighting ${MUSCLES[ex.muscle]||'target muscles'}`;
    $('muscle-label').textContent=MUSCLES[ex.muscle]||'Target muscles';$('primary-muscle').textContent=MUSCLES[ex.muscle]||'Muscles';
    $('secondary-muscle').textContent=ex.secondary||'Other supporting muscles';
    $('detail-steps').innerHTML=steps(ex).map(s=>`<li>${safe(s)}</li>`).join('');
    $('detail-rx').textContent=`${ex.sets} sets × ${ex.reps} reps`;renderDetailButton();goto('detail');
  }
  function renderDetailButton(){const ex=getExercise(detailId);if(!ex)return;const done=!!completionsFor(selectedDay)[detailId],btn=$('detail-complete');btn.textContent=done?'✓ Completed — tap to undo':'✓ Mark as Completed';btn.classList.toggle('is-done',done)}
  function confirmAction(title,description,label,action){
    const dialog=$('confirm-dialog');dialog.returnValue='';
    $('confirm-title').textContent=title;$('confirm-description').textContent=description;
    dialog.querySelector('.confirm-btn').textContent=label;pendingAction=action;dialog.showModal();
  }
  function confirmToggle(id){
    const ex=getExercise(id);if(!ex)return;
    const completed=!!completionsFor(selectedDay)[id];
    confirmAction(completed?'Remove completion?':'Mark as completed?',`${ex.name} · ${WEEK[selectedDay]}, ${formatDate(dateAt(selectedDay))}. ${completed?'Remove this tick?':'Confirm you have completed the exercise?'}`,completed?'Remove tick':'Confirm',()=>{
      const date=dateKey(dateAt(selectedDay));let session=state.sessions[date];
      if(!session){session={split:planFor(selectedDay),items:copy(itemsFor(selectedDay)),completed:{}};state.sessions[date]=session}
      if(!session.completed)session.completed={};
      if(completed)delete session.completed[id];else session.completed[id]=true;
      session.updatedAt=new Date().toISOString();save();renderWorkout();renderDetailButton();renderHome();toast(completed?'Tick removed':'Exercise marked complete');
    });
  }
  function renderHistory(){
    const recent=Object.entries(state.sessions).map(([date,s])=>({date,s,origin:'current'}));
    const archived=Object.entries(state.archiveSessions).map(([date,s])=>({date,s,origin:'legacy'}));
    const prior=Object.entries(state.previousScheduleSessions).map(([date,s])=>({date,s,origin:'prior'}));
    const entries=[...recent,...prior,...archived].filter(({date,s})=>/^\d{4}-\d{2}-\d{2}$/.test(date)&&s&&Array.isArray(s.items)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,120);
    $('history-list').innerHTML=entries.length?entries.map(({date,s,origin})=>{
      const total=s.items.length,done=s.items.filter(ex=>s.completed?.[ex.id]).length,pct=total?Math.round(done*100/total):0;
      const type=origin==='legacy'?`Previous plan · ${s.split==='anterior'?'Anterior':'Posterior'}`:origin==='prior'?`Previous schedule · ${PLANS[s.split]?.name||'Workout'}`:(PLANS[s.split]?.name||'Workout');
      return `<div class="history-item"><div><strong>${safe(formatDate(parseDate(date)))}</strong><div class="secondary">${safe(type)} · ${done} of ${total} exercises</div>${progressBar(pct)}</div><div class="history-num">${pct}%</div></div>`;
    }).join(''):'<p class="empty-state">No recorded workouts yet.<br>Open a training day and confirm a completed exercise to start tracking.</p>';
  }
  function periodDates(){
    const today=new Date();let start=new Date(today.getFullYear(),today.getMonth(),today.getDate());
    if(period==='week')start=mondayFor(today);else if(period==='month')start=new Date(today.getFullYear(),today.getMonth(),1);else start=new Date(today.getFullYear(),0,1);
    const end=new Date(today.getFullYear(),today.getMonth(),today.getDate()+1),result=[];
    for(let d=new Date(start);d<end;d.setDate(d.getDate()+1)){
      const key=dateKey(d),s=state.sessions[key],plan=planFor(dayIdx(d));
      const items=s&&Array.isArray(s.items)?s.items:plan?(state.library[plan]||[]):[];
      result.push({date:new Date(d),items,done:items.filter(ex=>s?.completed?.[ex.id]).length});
    }
    return result;
  }
  function renderProgress(){
    document.querySelectorAll('[data-period]').forEach(btn=>btn.classList.toggle('active',btn.dataset.period===period));
    const rows=periodDates(),total=rows.reduce((a,r)=>a+r.items.length,0),done=rows.reduce((a,r)=>a+r.done,0),pct=total?Math.round(done*100/total):0;
    const groups={};rows.forEach(r=>{const ses=state.sessions[dateKey(r.date)];r.items.forEach(ex=>{const key=ex.muscle||'other';if(!groups[key])groups[key]={planned:0,done:0};groups[key].planned++;if(ses?.completed?.[ex.id])groups[key].done++})});
    let html=`<article class="progress-card"><h2>${period[0].toUpperCase()+period.slice(1)}ly completion</h2><div class="big-percent">${pct}%</div><div class="muted">${done} of ${total} scheduled exercises completed</div>${progressBar(pct)}</article><article class="progress-card"><h2>Daily progress</h2>`;
    html+=rows.filter(r=>r.items.length).slice(period==='week'?0:-14).map(r=>{const p=Math.round(r.done*100/r.items.length);return `<div class="progress-day"><span>${safe(r.date.toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short'}))}</span>${progressBar(p)}<small>${p}%</small></div>`}).join('')||'<p class="empty-state">No training days recorded for this period.</p>';
    html+='</article><article class="progress-card"><h2>Muscles trained</h2>';
    html+=Object.entries(groups).sort((a,b)=>b[1].planned-a[1].planned).map(([muscle,x])=>{const p=Math.round(x.done*100/x.planned);return `<div class="progress-day"><span>${safe(MUSCLES[muscle]||muscle)}</span>${progressBar(p)}<small>${p}%</small></div>`}).join('')||'<p class="empty-state">No training data yet.</p>';
    html+='</article>';$('progress-content').innerHTML=html;
  }
  function renderSettings(){
    document.querySelectorAll('[data-plan]').forEach(btn=>btn.classList.toggle('active',btn.dataset.plan===editSplit));
    const root=$('edit-exercises');root.innerHTML=(state.library[editSplit]||[]).map((ex,i)=>`<div class="edit-row"><span>${i+1}. ${safe(ex.name)}<br><small class="muted">${safe(ex.sets)} × ${safe(ex.reps)}</small></span><button type="button" data-edit="${i}">Edit</button><button type="button" class="delete-btn" data-delete="${i}" aria-label="Remove ${safe(ex.name)}">✕</button></div>`).join('');
    root.querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',()=>openEdit(Number(b.dataset.edit))));
    root.querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',()=>{const idx=Number(b.dataset.delete),ex=state.library[editSplit][idx];confirmAction('Remove exercise?',`Remove ${ex.name} from future ${PLANS[editSplit].name} sessions? Saved history will remain.`,'Remove',()=>{state.library[editSplit].splice(idx,1);save();renderSettings();renderHome();toast('Exercise removed')})}));
  }
  function openEdit(i){
    editIndex=i;const ex=i===-1?{name:'',sets:3,reps:'10',muscle:'chest',secondary:'',tip:''}:state.library[editSplit][i];
    $('edit-title').textContent=i===-1?'Add exercise':'Edit exercise';$('edit-name').value=ex.name;$('edit-sets').value=ex.sets;$('edit-reps').value=ex.reps;
    $('edit-secondary').value=ex.secondary||'';$('edit-tip').value=ex.tip||'';
    $('edit-muscle').innerHTML=Object.entries(MUSCLES).map(([key,name])=>`<option value="${key}">${name}</option>`).join('');
    $('edit-muscle').value=Object.hasOwn(MUSCLES,ex.muscle)?ex.muscle:'chest';$('edit-dialog').showModal();
  }
  function exportBackup(){
    const body=JSON.stringify({app:'Baki App',version:13,exportedAt:new Date().toISOString(),...state},null,2);
    const url=URL.createObjectURL(new Blob([body],{type:'application/json'})),link=document.createElement('a');
    link.href=url;link.download=`baki-app-backup-${dateKey(new Date())}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(url),4000);toast('Backup downloaded');
  }
  document.querySelectorAll('[data-view]').forEach(btn=>btn.addEventListener('click',()=>goto(btn.dataset.view)));
  document.querySelectorAll('[data-period]').forEach(btn=>btn.addEventListener('click',()=>{period=btn.dataset.period;renderProgress()}));
  document.querySelectorAll('[data-plan]').forEach(btn=>btn.addEventListener('click',()=>{editSplit=btn.dataset.plan;renderSettings()}));
  $('add-exercise').addEventListener('click',()=>openEdit(-1));
  $('edit-cancel').addEventListener('click',()=>$('edit-dialog').close());
  $('edit-form').addEventListener('submit',e=>{
    e.preventDefault();const name=$('edit-name').value.trim(),reps=$('edit-reps').value.trim(),sets=Math.max(1,Math.min(8,parseInt($('edit-sets').value,10)||3));
    if(!name||!reps)return;
    const id=editIndex===-1?`custom-${Date.now()}`:state.library[editSplit][editIndex].id;
    const ex={id,name,sets,reps,muscle:$('edit-muscle').value,secondary:$('edit-secondary').value.trim(),tip:$('edit-tip').value.trim()};
    if(editIndex===-1)state.library[editSplit].push(ex);else state.library[editSplit][editIndex]=ex;
    save();$('edit-dialog').close();renderSettings();renderHome();toast('Workout plan updated');
  });
  $('export-data').addEventListener('click',exportBackup);
  $('import-data').addEventListener('change',async e=>{
    const file=e.target.files?.[0];if(!file)return;
    if(file.size>3e6){toast('Backup file too large');e.target.value='';return}
    try{
      const backup=JSON.parse(await file.text());if(!backup.sessions||typeof backup.sessions!=='object')throw Error('Invalid backup');
      if(validLibrary(backup.library)){
        confirmAction('Import Baki App backup?',`Restore ${file.name}? This will replace the current workout plan and its saved history on this device.`,'Import',()=>{
          state={library:Object.fromEntries(['day1','day2','day3'].map(k=>[k,backup.library[k].filter(valid).slice(0,60)])),sessions:savedSessions(backup.sessions),archiveSessions:savedSessions(backup.archiveSessions),previousScheduleSessions:savedSessions(backup.previousScheduleSessions),planRevision:Number(backup.planRevision)||Number(backup.version)||12};migrateSchedule();save();renderSettings();renderHome();toast('Backup imported');
        });
      } else if(backup.library?.anterior&&backup.library?.posterior){
        confirmAction('Import old workout history?',`Import previous anterior/posterior workout history from ${file.name}? Your current 3-day plan stays unchanged.`,'Import',()=>{
          state.archiveSessions={...state.archiveSessions,...backup.sessions};save();renderHistory();toast('Old history imported');
        });
      } else throw Error('Unsupported format');
    } catch(err){toast('Could not read that backup file')}
    e.target.value='';
  });
  $('confirm-dialog').addEventListener('close',()=>{
    if($('confirm-dialog').returnValue==='yes'&&pendingAction){const action=pendingAction;pendingAction=null;action()}
    else pendingAction=null;
  });
  $('back-to-workout').addEventListener('click',()=>{renderWorkout();goto('workout')});
  $('detail-complete').addEventListener('click',()=>confirmToggle(detailId));
  function enlargePhoto(){const img=$('photo-enlarged');img.src=$('detail-photo').src;img.alt=$('detail-photo').alt;$('photo-dialog').showModal()}
  $('photo-source').textContent='Tap to enlarge photo';$('photo-source').addEventListener('click',enlargePhoto);
  $('detail-photo').addEventListener('click',enlargePhoto);$('photo-close').addEventListener('click',()=>$('photo-dialog').close());
  window.addEventListener('popstate',()=>goto('home'));
  load();renderHome();goto('home',false);
  if('serviceWorker'in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
