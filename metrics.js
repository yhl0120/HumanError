const privacyKey='he:private',countKey='he:daily-counts';
function privateMode(){try{return navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||localStorage.getItem(privacyKey)==='yes'}catch{return true}}
function countEvent(event,score){
 if(privateMode()||document.visibilityState==='hidden'||location.protocol==='file:')return;
 try{
 const d=day(),data=JSON.parse(localStorage.getItem(countKey)||'{}');
 if(data[event]===d)return;
 const returning=event==='visits'&&data.visits===d-1;
 data[event]=d;localStorage.setItem(countKey,JSON.stringify(data));
 fetch('/count?day='+d+'&event='+event,{method:'POST',body:score===undefined?undefined:String(Math.round(score*10)),headers:{'X-Game':'beta'},keepalive:true}).then(r=>{if(!r.ok)throw Error()}).catch(()=>{try{const now=JSON.parse(localStorage.getItem(countKey)||'{}');if(now[event]===d){delete now[event];localStorage.setItem(countKey,JSON.stringify(now))}}catch{}});
 if(returning)countEvent('returns')
 }catch{}
}
function privacy(){
 const el=document.createElement('details');
 el.innerHTML='<summary>Beta privacy</summary><p>We count visits, next-day returns and scorecard copies. For the Daily Error, we also count games opened and send each completed game’s score to help balance difficulty. The game stores totals by date, game and score, without names or player IDs. Free Play and Pass &amp; Play scores stay on this device. Your browser remembers which actions it has counted. Hosting may process standard connection data.</p><label><input type=checkbox style="width:auto"> Don’t count my activity</label>';
 page.append(el);const cb=el.querySelector('input');cb.checked=privateMode();cb.disabled=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
 cb.onchange=()=>{try{localStorage.setItem(privacyKey,cb.checked?'yes':'no');if(cb.checked)localStorage.removeItem(countKey);else countEvent('visits')}catch{}}
}
document.addEventListener('visibilitychange',()=>countEvent('visits'));
