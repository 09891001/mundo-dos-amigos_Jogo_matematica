import {serve,launch} from './support.mjs';
import {mkdirSync} from 'node:fs';
mkdirSync('test-results',{recursive:true});
import assert from 'node:assert/strict';
const {server,url}=await serve(process.cwd(),4294);
const b=await launch(process.env.ENGINE||'chromium');
try{
 const p=await b.newPage({viewport:{width:375,height:667},reducedMotion:'reduce'});
 p.setDefaultTimeout(8000);
 await p.goto(url+'?utm_source=chatgpt.com');
 if(process.env.ENGINE!=='webkit'){
 await p.evaluate(async()=>{await navigator.serviceWorker.register('./service-worker.js');await navigator.serviceWorker.ready});
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await p.context().setOffline(true);
 await p.reload();
 assert.equal(await p.evaluate(()=>typeof MundoMusic),'object');
 console.log('offline OK');
 }
 for(const id of ['puzzle','sort','memory','builder','fish','balloon','orchard']){
 await p.click('[data-game="'+id+'"]');
 for(let n=0;n<3;n++){
 await p.waitForFunction(n=>level===n&&!transitioning,n);
 if(id==='orchard'){
 await p.screenshot({path:'test-results/fruit'+n+'.png'});
 for(let j=0;j<5;j++){
 const answer=await p.evaluate(()=>state.answer);
 if(n===1){
 assert.equal(await p.locator('.pickable button').count(),answer);
 await p.locator('.pickable button').first().dragTo(p.locator('#basket'));
 assert.equal(await p.locator('#basket .apple').count(),1);
 for(let k=1;k<answer;k++)await p.locator('.pickable button:enabled').first().click();
 }else{
 await p.click('[data-fruit]:not([data-fruit="'+answer+'"])');
 assert.equal(await p.evaluate(()=>state.index),j);
 await p.click('[data-fruit="'+answer+'"]');
 }
 if(j<4)await p.waitForFunction(j=>document.querySelector('.sub').textContent==='Colheita '+(j+2)+' de 5',j);
 }
 }
 await p.evaluate(async id=>{
 const click=q=>document.querySelector(q).click();
 const pick=(k,i)=>click('[data-'+k+'="'+i+'"]');
 if(id==='puzzle')state.rows.forEach((r,i)=>{pick('piece',i);click('[data-row="'+i+'"][data-col="'+r.indexOf(0)+'"]')});
 if(id==='sort')for(const item of state.deck)pick('bin',sortTarget(state));
 if(id==='memory')for(const v of new Set(state.cards)){pick('memory',state.cards.indexOf(v));pick('memory',state.cards.lastIndexOf(v))}
 if(id==='builder'){
 let i=0;
 for(const [k,count] of Object.entries(goals[level])){pick('tool',k);for(let j=0;j<count;j++)pick('tile',i++)}
 click('#complete');
 }
 if(id==='fish')for(let i=0;i<state.goal;i++){pick('fish',state.target);await new Promise(r=>setTimeout(r,110))}
 if(id==='balloon')document.querySelectorAll('[data-balloon]').forEach(e=>e.click());
 },id);
 await p.waitForFunction(([id,n])=>saved[id]===n+1,[id,n]);
 console.log(id,n+1,'OK');
 }
 assert.equal(await p.evaluate(()=>document.activeElement.id),'winNext');
 await p.keyboard.press('Escape');
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.game),id);
 }
}finally{await b.close();server.close()}
