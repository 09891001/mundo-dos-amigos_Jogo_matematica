import {serve,launch,devices} from './support.mjs';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
mkdirSync('test-results',{recursive:true});
const {server,url}=await serve(process.cwd(),4308);
try{
 for(const engine of ['chromium','webkit']){
 const browser=await launch(engine);
 try{
 const p=await browser.newPage({...devices['iPhone SE'],deviceScaleFactor:1});
 p.setDefaultTimeout(5000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=name=>p.screenshot({path:'test-results/'+engine+'-action-'+name+'.png',fullPage:true});
 await p.goto(url);
 const play=id=>p.tap('[data-game="'+id+'"]');
 await play('builder');
 await p.locator('[data-tool=tree]').dragTo(p.locator('[data-tile="6"]'));
 await p.tap('[data-tool=house]');await p.tap('[data-tile="12"]');
 await p.tap('[data-tool=pond]');await p.tap('[data-tile="13"]');
 await p.reload();await play('builder');
 assert.deepEqual(await p.evaluate(()=>[6,12,13].map(i=>state.tiles[i])),['tree','house','pond']);
 await shot('garden');await p.tap('#home');
 await play('puzzle');
 await p.locator('[data-piece="0"]').dragTo(p.locator('[data-row="0"][data-col="2"]'));
 assert.equal(await p.evaluate(()=>state.solved),1);
 await shot('puzzle');await p.tap('#home');
 await play('sort');
 const bin=await p.evaluate(()=>sortTarget(state));
 await p.locator('#sortObject .shape').dragTo(p.locator('[data-bin="'+bin+'"]'));
 assert.equal(await p.evaluate(()=>state.index),1);
 await p.tap('#home');await play('memory');
 const pair=await p.evaluate(()=>state.cards.lastIndexOf(state.cards[0]));
 await p.tap('[data-memory="0"]');await p.tap('[data-memory="'+pair+'"]');
 await p.waitForTimeout(350);await shot('memory');
 await p.tap('#home');await play('balloon');
 const boxes=await p.locator('[data-balloon]').evaluateAll(els=>els.slice(0,3).map(el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}));
 await p.mouse.move(...boxes[0]);await p.mouse.down();await p.mouse.move(...boxes[2],{steps:15});await p.mouse.up();
 assert.equal(await p.evaluate(()=>state.popped.size),3);
 await p.tap('#home');
 await p.setViewportSize({width:568,height:320});
 const ids=await p.locator('[data-game]').evaluateAll(els=>els.map(e=>e.dataset.game));
 assert.equal(ids.length,14);
 for(const id of ids){
 await play(id);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id);
 await p.tap('#home');
 }
 await p.goto(url+'ilha-das-estrelas.html');
 const [a,,b]=(await p.locator('#question').innerText()).split(' ');
 await p.locator('.gate-label').filter({hasText:new RegExp('^'+(Number(a)+Number(b))+'$')}).tap();
 assert.equal(await p.locator('#stars').innerText(),'1 de 12 estrelas');
 assert.deepEqual(errors,[]);console.log(engine,'OK');
 }finally{await browser.close()}
 }
}finally{server.close()}
