const ownerHash='a53575eb91b348cd11a11c962bc178369a9daa951f16482f752d4cebbda38dd2';
const metrics=['visits','returns','starts','hue','centre','timer','places','finishes','copies'];
const headers={'content-type':'text/html;charset=utf-8','cache-control':'private, no-store','x-robots-tag':'noindex, nofollow','referrer-policy':'no-referrer'};
async function owner(req){
 const email=req.headers.get('oai-authenticated-user-email');
 if(!email||!req.headers.get('oai-authenticated-user-id'))return false;
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(email.trim().toLowerCase()));
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')===ownerHash
}
const names=['Hue Knew?','Straight Up','Just a Sec','Size Matters','Full of It','Balancing Act'];
function balanceTable(rows){
 const pct=(n,d)=>d?(100*n/d).toFixed(1)+'%':'—';
 const body=[0,4,2,5,3,1].map(id=>{
  const bins=rows.filter(r=>r.game===id);
  const starts=bins.find(r=>r.bucket===-1)?.n||0;
  const scores=bins.filter(r=>r.bucket>=0);
  const above=b=>scores.reduce((n,r)=>n+(r.bucket>=b?r.n:0),0);
  const n=above(0),total=scores.reduce((v,r)=>v+r.bucket*r.n,0);
  function at(k){for(const r of scores){if(k<r.n)return r.bucket;k-=r.n}}
  const median=n?(at(Math.floor((n-1)/2))+at(Math.floor(n/2)))/20:0;
  const rate=above(900);
  const style=n>=30?(rate/n<.2?'low':rate/n>.25?'high':'target'):'';
  const left=Math.max(0,starts-n);
  return '<tr><th>'+names[id]+'</th><td>'+starts+'</td><td>'+n+'</td><td>'+(n?(total/n/10).toFixed(1)+'%':'—')+'</td><td>'+(n?median.toFixed(1)+'%':'—')+'</td><td class="'+style+'">'+pct(rate,n)+'</td><td>'+pct(above(950),n)+'</td><td>'+above(1000)+' · '+pct(above(1000),n)+'</td><td>'+(starts>=n&&starts?left+' · '+pct(left,starts):'—')+'</td></tr>'
 }).join('');
 return `<section><h2>Game balance</h2><p>Daily Error · Last 30 active dates, including today. Only rounds recorded since score tracking began are included.</p>
 <div><table><thead><tr><th>Game</th><th>Opened</th><th>Scored</th><th>Average</th><th>Median</th><th>90%+</th><th>95%+</th><th>Perfect</th><th>Unfinished</th></tr></thead><tbody>${body}</tbody></table></div>
 <p>Aim for <b>20–25%</b> of scored rounds to reach 90% or higher. After 30 scores per game, the 90%+ column shows <span class="low">below</span>, <span class="target">on target</span> or <span class="high">above</span>.</p>
 <p>Perfect shows the count and share scoring 100.0%. Unfinished estimates opens without a score, as a share of opens. Players may still return. Missing events can affect these estimates.</p></section>`
}
function report(rows,balance){
 const pct=(n,d)=>d?Math.round(n/d*100)+'%':'—';
 return `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Human Error · Beta stats</title>
 <style>body{margin:5% auto;width:92%;max-width:940px;color:#242424;background:#f5f2e9;font:16px/1.45 Arial}h1{font:bold italic 48px Arial;letter-spacing:-3px;margin:14px 0}article{padding:20px;background:#ffcd27;border:2px solid;border-radius:18px;box-shadow:0 4px}div{overflow:auto}table{border-collapse:collapse;width:100%;white-space:nowrap}th,td{padding:9px 12px;text-align:right;border-bottom:1px solid #24242455}th:first-child,td:first-child{text-align:left}a{color:inherit}small{font:bold 13px monospace}section{margin:30px 0}section th:first-child{position:sticky;left:0;background:#f5f2e9}section span{padding:2px 5px}section td[class]:not([class=""]){font-weight:bold}.low{background:#ffb7aa}.target{background:#a6dfb2}.high{background:#ffdc6a}section p{max-width:76ch}td{font-variant-numeric:tabular-nums}</style>
 <small>HUMAN ERROR / OWNER ONLY</small><h1>Beta stats</h1>
 <article>${rows.length?'Latest day · '+date(rows[0].day)+'<h2>'+rows[0].visits+' visits · '+rows[0].finishes+' finished</h2>':'No visits recorded yet.'}One visit per participating browser per local day. Your signed-in visits are excluded.</article>
 ${balanceTable(balance)}<h2>Daily play</h2><div><table><tr><th>Date</th><th>Visits</th><th>Starts</th><th>Finished</th><th>Finish rate</th><th>Returned</th><th>Return rate</th><th>Copied</th></tr>${rows.map((r,i)=>'<tr><td>'+date(r.day)+'</td>'+[r.visits,r.starts,r.finishes,pct(r.finishes,r.starts),r.returns,pct(r.returns,rows[i+1]?.day===r.day-1?rows[i+1].visits:0),r.copies].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</table></div>
 <p>Finish rate uses daily starts. Return rate shows how many of yesterday’s browsers came back today. Copied counts browsers that copied daily results, once per day.</p>
 <h2>Rounds completed</h2><div><table><tr><th>Date</th><th>Hue Knew?</th><th>Full of It (formerly Dead Centre)</th><th>Just a Sec</th><th>Round 4 · Balancing Act (formerly Straight Up)</th><th>Size Matters</th></tr>${rows.map(r=>'<tr><td>'+date(r.day)+'</td>'+[r.hue,r.centre,r.timer,r.places,r.finishes].map(n=>'<td>'+n+'</td>').join('')+'</tr>').join('')}</table></div><p>Last 30 active dates. Counts are estimates. Clearing browser data, using multiple devices or opting out affects them.</p><a href="/">Back to games</a>`
}
function date(d){return new Date(d*86400000).toISOString().slice(0,10)}
export default {async fetch(req,env){
 const u=new URL(req.url);
 if(u.pathname==='/beta-stats'){
 if(!req.headers.get('oai-authenticated-user-id'))return Response.redirect(u.origin+'/signin-with-chatgpt?return_to=%2Fbeta-stats',302);
 if(!await owner(req))return new Response('Owner access only',{status:403,headers});
 const data=await env.DB.prepare('SELECT * FROM daily_counts ORDER BY day DESC LIMIT 30').all();
 const balance=await env.DB.prepare('SELECT game,bucket,SUM(tally) AS n FROM daily_balance WHERE day IN (SELECT DISTINCT day FROM daily_balance ORDER BY day DESC LIMIT 30) GROUP BY game,bucket ORDER BY game,bucket').all();
 return new Response(report(data.results,balance.results),{headers})
 }
 if(u.pathname==='/count'){
 if(req.method!=='POST'||req.headers.get('origin')!==u.origin||req.headers.get('x-game')!=='beta')return new Response(null,{status:403});
 const event=u.searchParams.get('event'),day=Number(u.searchParams.get('day'));
 if(!Number.isInteger(day)||Math.abs(day-Math.floor(Date.now()/86400000))>1)return new Response(null,{status:400});
 const round=/^(opened|scored)([0-5])$/.exec(event);
 if(round){
  const body=await req.text();
  if(round[1]==='scored'?!/^(?:0|[1-9][0-9]{0,2}|1000)$/.test(body):body!=='')return new Response(null,{status:400});
  const bucket=round[1]==='opened'?-1:Number(body);
  if(!await owner(req))await env.DB.prepare('INSERT INTO daily_balance(day,game,bucket) VALUES (?,?,?) ON CONFLICT(day,game,bucket) DO UPDATE SET tally=tally+1').bind(day,Number(round[2]),bucket).run();
  return new Response(null,{status:204})
 }
 if(!metrics.includes(event))return new Response(null,{status:400});
 if(!await owner(req))await env.DB.prepare('INSERT INTO daily_counts (day,'+event+') VALUES (?,1) ON CONFLICT(day) DO UPDATE SET '+event+'='+event+'+1').bind(day).run();
 return new Response(null,{status:204})
 }
 if(u.pathname==='/robots.txt')return new Response('User-agent: *\\nDisallow: /');
 if(!['/','/index.html'].includes(u.pathname))return new Response('Not found',{status:404});
 return new Response(game,{headers})
}}
