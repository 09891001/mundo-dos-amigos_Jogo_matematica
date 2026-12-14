import assert from 'node:assert/strict';import {words} from '../releases/2.1.0/core.js';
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
  while(await page.locator('#feedback.success').count()===0&&safety++<30){
   const labels=await cards.evaluateAll(els=>els.map(e=>({label:e.getAttribute('aria-label'),matched:e.classList.contains('matched')})));
   const pair=[...discovered.entries()].map(([v,ids])=>({v,ids:ids.filter(i=>!labels[i].matched)})).find(x=>x.ids.length===2);
   if(pair){for(const i of pair.ids)await cards.nth(i).click();continue;}
   const known=new Set([...discovered.values()].flat());const candidates=labels.map((x,i)=>i).filter(i=>!labels[i].matched).sort((a,b)=>Number(known.has(a))-Number(known.has(b)));
   let picked=0;for(const i of candidates){if(picked>=2)break;await cards.nth(i).click();const label=await cards.nth(i).getAttribute('aria-label');const match=/(?:número|quantidade) (\d+)/.exec(label);if(match){const v=Number(match[1]);const ids=discovered.get(v)||[];if(!ids.includes(i))ids.push(i);discovered.set(v,ids);}picked++;}
   const retry=page.getByRole('button',{name:'Virar novamente',exact:true});if(await retry.count())await retry.click();
  }
 }
 await page.locator('#feedback.success').waitFor();assert.match(await page.locator('#feedback').innerText(),/Você conseguiu/);
}
export {solve};
