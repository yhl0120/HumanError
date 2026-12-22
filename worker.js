const ownerHash='a53575eb91b348cd11a11c962bc178369a9daa951f16482f752d4cebbda38dd2';
const metrics=['visits','returns','starts','hue','centre','timer','places','finishes','copies'];
const headers={'content-type':'text/html;charset=utf-8','cache-control':'private, no-store','x-robots-tag':'noindex, nofollow','referrer-policy':'no-referrer'};
async function owner(req){
 const email=req.headers.get('oai-authenticated-user-email');
 if(!email||!req.headers.get('oai-authenticated-user-id'))return false;
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(email.trim().toLowerCase()));
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')===ownerHash
}
function report(rows){
 const pct=(n,d)=>d?Math.round(n/d*100)+'%':'—';
 return `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Human Error · Beta stats</title>
 <style>body{margin:5% auto;width:92%;max-width:940px;color:#242424;background:#f5f2e9;font:16px/1.45 Arial}h1{font:bold italic 48px Arial;letter-spacing:-3px;margin:14px 0}article{padding:20px;background:#ffcd27;border:2px solid;border-radius:18px;box-shadow:0 4px}div{overflow:auto}table{border-collapse:collapse;width:100%;white-space:nowrap}th,td{padding:9px 12px;text-align:right;border-bottom:1px solid #24242455}th:first-child,td:first-child{text-align:left}a{color:inherit}small{font:bold 13px monospace}</style>
 <small>HUMAN ERROR / OWNER ONLY</small><h1>Beta stats</h1>
 <article>${rows.length?'Latest day · '+date(rows[0].day)+'<h2>'+rows[0].visits+' visits · '+rows[0].finishes+' finished</h2>':'No visits recorded yet.'}One visit per participating browser per local day. Your signed-in visits are excluded.</article>
 <h2>Daily play</h2><div><table><tr><th>Date</th><th>Visits</th><th>Starts</th><th>Finished</th><th>Finish rate</th><th>Returned</th><th>Return rate</th><th>Copied</th></tr>${rows.map((r,i)=>'<tr><td>'+date(r.day)+'</td>'+[r.visits,r.starts,r.finishes,pct(r.finishes,r.starts),r.returns,pct(r.returns,rows[i+1]?.day===r.day-1?rows[i+1].visits:0),r.copies].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</table></div>
 <p>Finish rate uses daily starts. Return rate shows how many of yesterday’s browsers came back today. Copied counts browsers that copied daily results, once per day.</p>
 <h2>Rounds completed</h2><div><table><tr><th>Date</th><th>Hue Knew?</th><th>Full of It (formerly Dead Centre)</th><th>Just a Sec</th><th>Straight Up (formerly Going Places)</th><th>Size Matters</th></tr>${rows.map(r=>'<tr><td>'+date(r.day)+'</td>'+[r.hue,r.centre,r.timer,r.places,r.finishes].map(n=>'<td>'+n+'</td>').join('')+'</tr>').join('')}</table></div><p>Last 30 active dates. Counts are estimates. Clearing browser data, using multiple devices or opting out affects them.</p><a href="/">Back to games</a>`
}
function date(d){return new Date(d*86400000).toISOString().slice(0,10)}
export default {async fetch(req,env){
 const u=new URL(req.url);
 if(u.pathname==='/beta-stats'){
 if(!req.headers.get('oai-authenticated-user-id'))return Response.redirect(u.origin+'/signin-with-chatgpt?return_to=%2Fbeta-stats',302);
 if(!await owner(req))return new Response('Owner access only',{status:403,headers});
 const data=await env.DB.prepare('SELECT * FROM daily_counts ORDER BY day DESC LIMIT 30').all();
 return new Response(report(data.results),{headers})
 }
 if(u.pathname==='/count'){
 if(req.method!=='POST'||req.headers.get('origin')!==u.origin||req.headers.get('x-game')!=='beta')return new Response(null,{status:403});
 const event=u.searchParams.get('event'),day=Number(u.searchParams.get('day'));
 if(!metrics.includes(event)||!Number.isInteger(day)||Math.abs(day-Math.floor(Date.now()/86400000))>1)return new Response(null,{status:400});
 if(!await owner(req))await env.DB.prepare('INSERT INTO daily_counts (day,'+event+') VALUES (?,1) ON CONFLICT(day) DO UPDATE SET '+event+'='+event+'+1').bind(day).run();
 return new Response(null,{status:204})
 }
 if(u.pathname==='/robots.txt')return new Response('User-agent: *\\nDisallow: /');
 if(!['/','/index.html'].includes(u.pathname))return new Response('Not found',{status:404});
 return new Response(game,{headers})
}}
