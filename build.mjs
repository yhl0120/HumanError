import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
let html=read('dist/index.html')
for(const [a,b] of [
 ['function home(){',read('metrics.js')+'\nfunction home(){'],
 ["$('stats').onclick=stats","$('stats').onclick=stats;privacy();countEvent('visits')"],
 ['if(index===5)return results();play()', "if(index===5)return results();countEvent('visits');countEvent('starts');play()"],
 [" $('host').append(frame)", " $('host').append(frame);if(session==='daily')countEvent('opened'+gameId())"],
 [' a.push(score);'," countEvent('scored'+gameId(),score);countEvent(['hue','centre','timer','places','finishes'][index]);a.push(score);"],
 [" btn.textContent=ok?", " if(ok&&session==='daily')countEvent('copies');btn.textContent=ok?"]
]){if(!html.includes(a))throw Error(a);html=html.replace(a,()=>b)}
fs.writeFileSync('dist/server/index.js','const game='+JSON.stringify(html)+';\n'+read('worker.js'))
