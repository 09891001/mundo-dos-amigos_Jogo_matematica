import {launch,devices} from './support.mjs';
import assert from 'node:assert/strict';
const root=new URL(process.argv[2]);
assert.ok(['preview-aventura-3d.mundo-dos-amigos-jogo-matematica.pages.dev','mundo-dos-amigos-jogo-matematica.pages.dev'].includes(root.host));
const b=await launch();
try{
 const ctx=await b.newContext({...devices['iPhone SE'],deviceScaleFactor:1});
 const p=await ctx.newPage();
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(15000);
 await p.goto(root+'?utm_source=chatgpt.com');
 assert.equal(await p.locator('.game-card').count(),16);
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:45000});
 const ids=await p.locator('[data-game]').evaluateAll(els=>els.map(e=>e.dataset.game));
 assert.equal(ids.length,14);
 for(const id of ids){
  await p.tap('[data-game="'+id+'"]');
  await p.locator('.panel').waitFor();
  assert.equal(await p.locator('#app').getAttribute('data-world'),id);
  if(id==='pizza'){
   await p.tap('[data-cargo="0"]');await p.tap('[data-slot="0"]');
   assert.equal(await p.locator('.load .slice').count(),1);
  }
  if(id==='balloon'){
   await p.tap('[data-balloon="0"]');
   assert.equal(await p.locator('#balloonCount').innerText(),'1 / 6');
  }
  await p.tap('#home');
 }
 for(const name of ['trilha-dos-cristais','ilha-das-estrelas']){
  await p.tap('a.game-card[href*="'+name+'"]');
  await p.locator('canvas').first().waitFor();
  if(name==='trilha-dos-cristais'){await p.tap('#start');await p.tap('#pause');await p.getByText('Continuar',{exact:true}).waitFor()}
  else await p.locator('#choices button').first().waitFor();
  await p.goto(root.href);
 }
 await ctx.setOffline(true);
 await p.goto(root+'?utm_source=chatgpt.com');
 await p.tap('[data-game=train]');
 assert.equal(await p.locator('.cargo').count(),3);
 assert.deepEqual(errors,[]);
 console.log(root.hostname,'16/16 entradas, pizza, balão, pausa e trem offline OK');
}finally{await b.close()}
