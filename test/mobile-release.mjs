import {serve,launch,devices} from './support.mjs';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const {server,url}=await serve(process.cwd(),4293);
mkdirSync('test-results',{recursive:true});
let failures=0;
try{
for(const engine of ['chromium','webkit']){
 const b=await launch(engine);
 try{
 const p=await b.newPage({...devices['iPhone SE'],viewport:engine==='webkit'?{width:390,height:844}:{width:320,height:568},deviceScaleFactor:1});
 p.setDefaultTimeout(4500);
 const errors=[],themes=new Set();
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',msg=>{if(msg.text().startsWith('QA_MUSIC ')){const m=JSON.parse(msg.text().slice(9));if(m.event==='start')themes.add(m.theme);if(m.event==='error')errors.push(m.message)}});
 async function check(name){
 await p.waitForTimeout(300);
 await p.screenshot({path:'test-results/'+engine+'-'+name+'.png',fullPage:true});
 const info=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.body.innerText.slice(0,50).replaceAll('\n',' ')]);
 console.log(engine,name,...info,errors);
 if(info[0]>0||errors.length)failures++;
 errors.length=0;
 }
 await p.goto(url+'?qa');
 await check('home');assert.equal(await p.locator('.game-card').count(),16);
 for(const id of ['farm','pirate','factory','pizza','train','platform','obstacle','puzzle','builder','memory','fish','orchard','sort','balloon']){
 await p.tap('[data-game="'+id+'"]');
 await check(id);
 if(id==='balloon'){
 for(let i=0;i<6;i++)await p.tap('[data-balloon="'+i+'"]');
 await p.waitForSelector('[data-balloon="7"]');
 await p.reload();await p.tap('[data-game="balloon"]');
 assert.equal(await p.locator('.balloon').count(),8);
 }
 await p.tap('#home');
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.game),id);
 }
 console.log('music',...themes);if(await p.evaluate(()=>!!(window.AudioContext||window.webkitAudioContext)))assert.equal(themes.size,3);else console.log('Web Audio indisponível');
 for(const name of ['trilha-dos-cristais','ilha-das-estrelas','classicos']){
 await p.goto(url+name+'.html');await check(name);
 if(name==='trilha-dos-cristais'){
 await p.tap('#start');await p.waitForTimeout(1200);await check('running');
 await p.tap('#pause');await p.tap('#start');
 }
 if(name==='classicos'){
 const cards=p.locator('.archipelago button');
 const regions=p.locator('.regions button,#regions button');
 await cards.first().waitFor();
 assert.equal(await regions.count(),5);
 for(let region=0;region<5;region++){
 await regions.nth(region).tap();
 const count=await cards.count();
 assert.ok(count>0);
 for(let i=0;i<count;i++){
 await regions.nth(region).tap();
 const title=await cards.nth(i).locator('b').innerText();
 console.log(title);
 await cards.nth(i).tap();
 await cards.first().waitFor({state:'hidden'});
 await check('area'+region+'-'+i);
 if(region===0&&[1,2,3].includes(i)){
 const items=p.locator('.toy-item');
 const total=await items.count();
 assert.ok(total>=4);
 const limit=i===2?Number((await p.locator('.toy-stage output').innerText()).split(' ').pop()):total;
 await items.first().tap();
 assert.equal(await items.first().getAttribute('aria-pressed'),'true');
 await items.first().tap();
 assert.equal(await items.first().getAttribute('aria-pressed'),'false');
 const answer=i===2?total-limit:total;
 await p.locator('.offers button').filter({hasText:new RegExp('^'+answer+'$')}).tap();
 await p.getByText(/Acertou! Você ganhou uma estrela/).waitFor();
 }
 await p.goto(url+name+'.html');
 }
 }
 const ids=await p.locator('[data-game-entry],[data-operation-entry]').evaluateAll(els=>els.map(e=>e.dataset.gameEntry||e.dataset.operationEntry));
 console.log(ids);
 for(const id of ids){
 await p.tap('[data-game-entry="'+id+'"],[data-operation-entry="'+id+'"]');
 await check(id);
 await p.goto(url+name+'.html');
 }
 }
 }
 }catch(e){console.log(e.message.slice(0,400));failures++}finally{await b.close()}
}
}finally{server.close()}
process.exitCode=failures?1:0;
