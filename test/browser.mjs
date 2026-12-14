import {chromium,webkit} from 'playwright';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createServer} from 'node:http';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
import {words,GAMES} from '../releases/2.1.0/core.js';
const root=resolve(new URL('..',import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const basePath='/mundo-dos-amigos_Jogo_matematica/';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.ico':'image/x-icon'};
const server=createServer((req,res)=>{try{let url=new URL(req.url,'http://localhost');if(!url.pathname.startsWith(basePath)){res.writeHead(404).end();return;}const relative=decodeURIComponent(url.pathname.slice(basePath.length))||'index.html';const path=resolve(root,relative);if(!path.startsWith(root))throw Error('path');const data=readFileSync(path);res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(data);}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(4173,'127.0.0.1',r));
console.log('Servidor de testes pronto.');
const url=process.env.TEST_URL||'http://127.0.0.1:4173'+basePath;
const results=[];mkdirSync(resolve(root,'test-results'),{recursive:true});
let activeBrowser=null,activePage=null;
const fromWords=Object.fromEntries(Array.from({length:101},(_,i)=>[words(i),i]));
function calculate(text){const match=/Quanto é (.+) (mais|menos|vezes|dividido por) (.+)\?/.exec(text);assert.ok(match,text);const a=fromWords[match[1]],b=fromWords[match[3]];return match[2]==='mais'?a+b:match[2]==='menos'?a-b:match[2]==='vezes'?a*b:a/b;}
async function home(page){await page.getByRole('button',{name:'Mundo dos Amigos, início',exact:true}).click();}
async function enter(page,game,world='Mundo dos Números'){await home(page);await page.getByRole('button',{name:new RegExp('^'+world)}).click();await page.getByRole('button',{name:new RegExp('^'+game)}).click();await page.locator('#question').waitFor();}
async function solve(page,id){
 const question=await page.locator('#question').getAttribute('aria-label'),area=page.locator('#activity');
 if(['classico','baloes','bolhas','cesta','jardim','grupos','doces'].includes(id)){
  const result=calculate(question);
  if(id==='cesta'){const q=/Retire (\d+) de/.exec(await area.innerText());for(let i=0;i<Number(q[1]);i++)await area.locator('.object:not(.removed)').first().click();}
  if(id==='jardim')await page.getByRole('button',{name:'Juntar as flores',exact:true}).click();
  if(id==='grupos'){const count=Number(/Monte (\d+) grupos/.exec(await area.innerText())[1]);for(let i=0;i<count;i++)await page.getByRole('button',{name:'Acrescentar um grupo',exact:true}).click();}
  if(id==='doces'){const missing=Number(/Faltam distribuir (\d+)/.exec(await area.innerText())[1]);for(let i=0;i<missing;i++){const friends=area.locator('.share-friend');await friends.nth(i%await friends.count()).click();}await page.getByRole('button',{name:'Quantos doces para cada amigo?',exact:true}).click();}
  await area.locator(`[data-value="${result}"]`).click();
 }else if(id==='frutas'){const count=await area.locator('.object').count();for(const b of await area.locator('.object').all())await b.click();await area.locator(`[data-value="${count}"]`).click();}
 else if(id==='animais'){const target=Number(/O coelho quer (\d+)/.exec(await area.innerText())[1]);for(let i=0;i<target;i++)await page.getByRole('button',{name:'Acrescentar um',exact:true}).click();await page.getByRole('button',{name:'Confirmar quantidade',exact:true}).click();}
 else if(id==='trem'){const buttons=await area.locator('.answer').all();const values=await Promise.all(buttons.map(async b=>[Number(await b.innerText()),b]));for(const [,b] of values.sort((a,b)=>a[0]-b[0]))await b.click();}
 else if(['sequencia','corrida'].includes(id)){const seq=(await area.locator('.sequence').innerText()).split(' · ').slice(0,3).map(Number);await area.locator(`[data-value="${seq[2]+seq[1]-seq[0]}"]`).click();}
 else if(['pescaria','escondidos'].includes(id)){const value=Number(/Encontre o número (\d+)/.exec(await area.innerText())[1]);await area.locator(`[data-value="${value}"]`).click();}
 else if(id==='puzzle'){const pieces=area.locator('.puzzle-piece');for(const b of await pieces.all()){const n=await b.innerText();await b.click();await area.getByRole('button',{name:`Destino com ${n} pontos`,exact:true}).click();}}
 else if(id==='memoria'){
  const cards=area.locator('.memory-card');const discovered=new Map();let safety=0;
  while(await page.locator('#next-question').count()===0&&safety++<30){
   const labels=await cards.evaluateAll(els=>els.map(e=>({label:e.getAttribute('aria-label'),matched:e.classList.contains('matched')})));
   const pair=[...discovered.entries()].map(([v,ids])=>({v,ids:ids.filter(i=>!labels[i].matched)})).find(x=>x.ids.length===2);
   if(pair){for(const i of pair.ids)await cards.nth(i).click();continue;}
   const known=new Set([...discovered.values()].flat());const candidates=labels.map((x,i)=>i).filter(i=>!labels[i].matched).sort((a,b)=>Number(known.has(a))-Number(known.has(b)));
   let picked=0;for(const i of candidates){if(picked>=2)break;await cards.nth(i).click();const label=await cards.nth(i).getAttribute('aria-label');const match=/(?:número|quantidade) (\d+)/.exec(label);if(match){const v=Number(match[1]);const ids=discovered.get(v)||[];if(!ids.includes(i))ids.push(i);discovered.set(v,ids);}picked++;}
   const retry=page.getByRole('button',{name:'Virar novamente',exact:true});if(await retry.count())await retry.click();
  }
 }
 await page.locator('#next-question').waitFor();assert.match(await page.locator('#feedback').innerText(),/Você conseguiu/);
}
try{
 for(const engine of ['chromium','webkit']){
  console.log('Iniciando '+engine);
  const options={headless:true,timeout:30000};if(engine==='chromium')options.executablePath=process.env.CHROME_PATH||'C:/Users/ugorv/AppData/Local/ms-playwright/chromium-1259/chrome-win64/chrome.exe';
  const browser=await (engine==='chromium'?chromium:webkit).launch(options);activeBrowser=browser;const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),page=await context.newPage();activePage=page;page.setDefaultTimeout(15000);
  const errors=[],missing=[],played=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url()+': '+r.status());});
  await page.addInitScript(()=>{if(!localStorage.getItem('mundoAmigos.v2')){localStorage.setItem('nomeJogador','Perfil de teste');localStorage.setItem('estrelas','42');localStorage.setItem('conquistas','["completo"]');}window.__narrations=[];window.__ended=[];document.addEventListener('narration-play',e=>window.__narrations.push(e.detail));document.addEventListener('narration-ended',e=>window.__ended.push(e.detail));});
  await page.goto(url);await page.getByRole('heading',{name:/Vamos brincar/}).waitFor();
  await page.getByRole('button',{name:'Perfil e área dos responsáveis',exact:true}).click();await page.getByLabel('Modo de fala',{exact:true}).selectOption('manual');await page.getByLabel('Dificuldade',{exact:true}).selectOption('fixed');await page.getByLabel('Nível inicial ou fixo',{exact:true}).selectOption('1');
  await page.getByLabel('Avançar automaticamente após a comemoração',{exact:true}).uncheck();await page.getByLabel('Efeitos sonoros',{exact:true}).fill('0');
  // Testes completos de uma questão em todas as 16 atividades.
  for(const game of GAMES.filter(g=>!['historia','comparacao'].includes(g.id))){
   console.log(engine+': '+game.id);
   const world=game.world==='numeros'?'Mundo dos Números':game.world==='baloes'?'Mundo dos Balões':game.world==='soma'?'Floresta da Adição':game.world==='subtracao'?'Reino da Subtração':game.world==='multiplicacao'?'Parque da Multiplicação':game.world==='divisao'?'Ilha da Divisão':'Floresta da Adição';
   await enter(page,game.title,world);console.log('aberto '+game.id);await solve(page,game.id);console.log('resolvido '+game.id);assert.equal(await page.locator('#next-question').evaluate(e=>e===document.activeElement),true);results.push({engine,test:game.id,result:'pass'});
  }
  // As quatro operações, reprodução real de arquivos e perguntas consecutivas.
  for(const [operation,label,world] of [['soma','Adição','Floresta da Adição'],['subtracao','Subtração','Reino da Subtração'],['multiplicacao','Multiplicação','Parque da Multiplicação'],['divisao','Divisão','Ilha da Divisão']]){
   console.log(engine+': voz '+operation);
   await enter(page,'Balões mágicos',world);await page.getByRole('button',{name:'🔊 Ouvir novamente',exact:true}).click();
   console.log('Solicitada narração '+operation);
   await page.waitForFunction(op=>window.__narrations.some(x=>x.id.startsWith('q-'+op+'-')),operation,{timeout:20000});
   await page.waitForFunction(op=>window.__ended.some(x=>x.ok&&x.id.startsWith('q-'+op+'-')),operation,{timeout:20000});
   const start=await page.evaluate(()=>window.__narrations.length);await solve(page,'baloes');await page.locator('#next-question').click();await page.getByRole('button',{name:'🔊 Ouvir novamente',exact:true}).click();await page.waitForFunction(({op,start})=>window.__narrations.slice(start).some(x=>x.id.startsWith('q-'+op+'-')),{op:operation,start},{timeout:20000});
   results.push({engine,test:'narração '+operation,result:'pass'});
  }
  await home(page);await page.getByRole('button',{name:'Perfil e área dos responsáveis',exact:true}).click();
  assert.equal(await page.getByLabel('Nome ou apelido',{exact:true}).inputValue(),'Perfil de teste');
  await page.getByRole('button',{name:'Desligar todos os sons',exact:true}).click();assert.ok(await page.getByRole('button',{name:'Ligar todos os sons',exact:true}).count());
  // Offline completo e reabertura sem rede.
  console.log(engine+': download offline');
  await page.getByRole('button',{name:'Baixar todas as aventuras e vozes',exact:true}).click();await page.getByText('Download concluído. Todas as aventuras e vozes desta versão estão disponíveis offline.',{exact:true}).waitFor({timeout:180000});
  await home(page);const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('mundoAmigos.v2')));assert.ok(saved.stars>42);assert.ok(saved.badges.includes('completo'));await context.setOffline(true);await page.reload();await page.getByRole('heading',{name:/Vamos brincar/}).waitFor();await enter(page,'Balões mágicos','Mundo dos Balões');await solve(page,'baloes');results.push({engine,test:'offline e preservação',result:'pass'});await context.setOffline(false);
  await home(page);await page.setViewportSize({width:844,height:390});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.addScriptTag({path:resolve('C:/Users/ugorv/node_modules/axe-core/axe.min.js')});const axe=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}));assert.deepEqual(axe.violations.map(x=>({id:x.id,nodes:x.nodes.map(n=>n.target)})),[]);
  await page.screenshot({path:resolve(root,'test-results',engine+'-home.png'),fullPage:true});
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);results.push({engine,test:'axe, orientação, console e recursos',result:'pass'});await browser.close();activeBrowser=null;activePage=null;
 }
}catch(error){results.push({result:'fail',error:error.stack});console.error(error);if(activePage)await activePage.screenshot({path:resolve(root,'test-results','failure.png'),fullPage:true}).catch(()=>{});process.exitCode=1;}
finally{await activeBrowser?.close();writeFileSync(resolve(root,'test-results','browser.json'),JSON.stringify(results,null,2));server.close();console.log(JSON.stringify(results,null,2));}
