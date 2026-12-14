import test from 'node:test';
import assert from 'node:assert/strict';
import {makeQuestion,choices,Progress,sanitize,advanceLevel,words,GAMES} from '../releases/2.4.0/core.js';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
class MemoryStorage{map=new Map();getItem(k){return this.map.get(k)??null;}setItem(k,v){this.map.set(k,String(v));}removeItem(k){this.map.delete(k);}}
test('geradores reais: 16000 questões válidas, limites e quatro operações',()=>{
 for(const op of ['soma','subtracao','multiplicacao','divisao'])for(let level=1;level<=4;level++)for(let i=0;i<1000;i++){
  const q=makeQuestion(op,level);const actual=op==='soma'?q.a+q.b:op==='subtracao'?q.a-q.b:op==='multiplicacao'?q.a*q.b:q.a/q.b;
  assert.equal(q.result,actual);assert.ok(Number.isInteger(q.result)&&q.result>=0);if(op==='divisao')assert.ok(q.b>0);
  if(op==='soma'||op==='subtracao')assert.ok(q.a<=[0,5,10,20,50][level]);
  const options=choices(q.result);assert.equal(options.length,3);assert.equal(new Set(options).size,3);assert.ok(options.includes(q.result));assert.ok(options.every(n=>n>=0));assert.ok(!/[−÷×+]/.test(q.text));
 }
});
test('migração preserva perfil, foto, estrelas, IDs e recordes e é idempotente',()=>{
 const store=new MemoryStorage();for(const [k,v] of Object.entries({nomeJogador:'Perfil de teste',fotoJogador:'data:image/png;base64,AAAA',estrelas:'42',conquistas:'["primeiro_acerto","completo"]',highScores:'[{"name":"Teste","score":70}]',mostRecentScore:'70',mutado:'true'}))store.setItem(k,v);
 const p=new Progress(store);assert.equal(p.state.stars,42);assert.equal(p.state.name,'Perfil de teste');assert.equal(p.state.badges.length,2);assert.equal(p.state.legacy.highScores[0].score,70);assert.equal(p.state.settings.muted,false);assert.ok(p.save());
 const again=new Progress(store);assert.deepEqual(again.state,p.state);assert.equal(store.getItem('highScores'),'[{"name":"Teste","score":70}]');
});
test('armazenamento corrompido e quota não apagam dados',()=>{
 const store=new MemoryStorage();store.setItem('mundoAmigos.v2','{quebrado');store.setItem('estrelas','17');const p=new Progress(store);assert.equal(p.state.stars,17);assert.equal(store.getItem('mundoAmigos.recovery'),'{quebrado');store.setItem=()=>{throw Error('quota');};assert.equal(p.save(),false);assert.ok(p.error.includes('Exporte'));
});
test('recompensas acumulam e conquistas antigas permanecem',()=>{
 const p=new Progress(new MemoryStorage());p.state.stars=42;p.state.badges=['completo'];for(let i=0;i<5;i++)p.reward('baloes','subtracao',i!==2);assert.equal(p.state.stars,55);assert.equal(p.state.completed,5);assert.equal(p.state.stickers.length,1);assert.ok(p.state.badges.includes('completo'));assert.equal(new Set(p.state.badges).size,p.state.badges.length);
});
test('adaptação sobe e desce sem ultrapassar limites',()=>{assert.equal(advanceLevel(Array(8).fill(true),1),2);assert.equal(advanceLevel(Array(8).fill(true),4),4);assert.equal(advanceLevel([false,false,true,false],3),2);assert.equal(advanceLevel([false,false,false,false],1),1);});
test('importação valida valores e rejeita URLs de foto externas',()=>{const p=sanitize({name:'x'.repeat(100),photo:'https://tracker.invalid/photo',stars:-4,settings:{music:9,narration:'invalid'},session:{game:'missing'}});assert.equal(p.name.length,30);assert.equal(p.photo,'');assert.equal(p.stars,0);assert.equal(p.settings.music,.18);assert.equal(p.session,null);assert.equal(GAMES.length,7);assert.equal(words(29),'vinte e nove');});
test('correção inicial: operadores por extenso, fila e cancelamento tardio',async()=>{
 const spoken=[],listeners={},synthesis={getVoices:()=>[{lang:'pt-BR'}],speak:m=>spoken.push(m),cancel:()=>{},resume:()=>{}};
 const ctx={window:{speechSynthesis:synthesis},SpeechSynthesisUtterance:function(text){this.text=text;},document:{addEventListener:(e,f)=>listeners[e]=f},localStorage:{getItem:()=>null},setTimeout,clearTimeout,queueMicrotask};
 vm.runInNewContext(readFileSync(new URL('../js/voz.js',import.meta.url),'utf8'),ctx);
 const api=ctx.window;api.falar('8 − 2');api.falar('10 ÷ 2');assert.equal(spoken.length,0);api.liberarVoz();assert.ok(spoken[0].text.includes('menos'));spoken[0].onend();await new Promise(r=>setImmediate(r));assert.ok(spoken[1].text.includes('dividido por'));
 const old=spoken[1];api.falarPrioritario('3 × 4');assert.ok(spoken[2].text.includes('vezes'));old.onend();api.falar('5 + 3');assert.equal(spoken.length,3);spoken[2].onend();await new Promise(r=>setImmediate(r));assert.ok(spoken[3].text.includes('mais'));api.pararVoz();
});
