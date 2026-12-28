import {serve,launch} from './support.mjs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const old=new Map(['service-worker.js','index.html','classicos.html','releases/2.5.0/app.js'].map(name=>[name,execFileSync(process.platform==='win32'?'git.exe':'git',['show','dd26f47:'+name])]));
let upgrade=false;
const {server,url}=await serve(process.cwd(),4296,(name,bytes)=>!upgrade&&old.has(name)?old.get(name):bytes);
const browser=await launch();
try{
 const p=await browser.newPage();
 p.setDefaultTimeout(12000);
 await p.goto(url);
 await p.evaluate(async()=>{
  await navigator.serviceWorker.register('./service-worker.js');
  await navigator.serviceWorker.ready;
  localStorage.setItem('mundoAmigos.parque.v1',JSON.stringify({balloon:1,memory:3}));
 });
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
 assert.equal(await p.locator('.game-card').count(),11);
 upgrade=true;
 await p.evaluate(async()=>{
  const reg=await navigator.serviceWorker.ready;
  const change=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(true),{once:true}));
  await reg.update();
  return Promise.race([change,new Promise((_,reject)=>setTimeout(()=>reject(Error('Sem atualização')),15000))]);
 });
 await p.context().setOffline(true);
 await p.goto(url+'?utm_source=chatgpt.com');
 assert.equal(await p.locator('.game-card').count(),12);
 assert.equal(await p.locator('[data-game="memory"] .completion').count(),1);
 await p.click('[data-game=balloon]');
 assert.equal(await p.locator('[data-balloon]').count(),8);
 await p.goto(url+'classicos');
 await p.locator('.archipelago button').nth(1).click();
 await p.locator('.toy-item').first().waitFor();
 console.log('Upgrade dd26f47, progresso, campanha e catálogo offline OK');
}finally{await browser.close();server.close()}
