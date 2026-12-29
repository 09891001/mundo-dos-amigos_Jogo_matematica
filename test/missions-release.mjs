import {launch,serve,devices} from './support.mjs';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
mkdirSync('test-results',{recursive:true});
const {server,url}=await serve(process.cwd(),4302);
try{
 for(const engine of ['chromium','webkit']){
 const b=await launch(engine);
 try{
 const p=await b.newPage({...devices['iPhone SE'],viewport:engine==='chromium'?{width:320,height:568}:{width:390,height:844},deviceScaleFactor:1,reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(6000);
 await p.goto(url);
 for(const id of ['farm','pirate','factory','pizza','train']){
 await p.tap('[data-game="'+id+'"]');
 for(let i=0;i<9;i++){
 await p.waitForFunction(i=>!transitioning&&level===Math.floor(i/3)&&state.r===i%3,i);
 const s=await p.evaluate(()=>({a:state.a,b:state.b,answer:state.answer}));
 const {a,b}=s;
 const result={farm:a+b,pirate:a-b,factory:a*b,pizza:a/b,train:a+3*b}[id];
 assert.equal(result,s.answer);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 if(i===8)await p.screenshot({path:'test-results/'+engine+'-end-'+id+'.png',fullPage:true});
 if(id==='train'){
 await p.tap('[data-cargo]:not([data-cargo="'+result+'"])');
 assert.equal(await p.evaluate(()=>state.done),false);
 await p.tap('[data-cargo="'+result+'"]');
 }else{
 const total={farm:b,pirate:b,factory:a*b,pizza:a}[id];
 const slots=await p.locator('[data-slot]').count();
 assert.equal(slots,id==='pizza'?b:id==='factory'?a:1);
 for(let j=0;j<total;j++){
 const source=p.locator('[data-cargo="'+j+'"]'),slot=p.locator('[data-slot="'+(j%slots)+'"]');
 if(j===0&&i===0)await source.dragTo(slot);
 else{await source.tap();if(slots>1)await slot.tap()}
 assert.equal(await p.evaluate(()=>state.used.size),j+1);
 }
 }
 assert.equal(await p.evaluate(()=>state.done),true);
 }
 await p.tap('#winHome');console.log(engine,id,'9/9');
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
 }
}finally{server.close()}
