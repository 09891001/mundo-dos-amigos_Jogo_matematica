import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const page=src('index.html');
const logic=page.slice(page.indexOf('const clamp='),page.indexOf('// Ilustrações originais'));
const env=vm.createContext({});
vm.runInContext(src('missions.js')+'\n'+logic,env);
const {contract,deliver}=env;
for(const id of ['farm','pirate','factory','pizza','train']){
 test(id+' — nove missões, sem duplicação e com destino correto',()=>{
  for(let l=0;l<3;l++)for(let r=0;r<3;r++){
   const s=contract(id,l,r),{a,b}=s;
   assert.equal(s.answer,{farm:a+b,pirate:a-b,factory:a*b,pizza:a/b,train:a+3*b}[id]);
   assert.equal(deliver(s,-1,0),false);
   assert.equal(deliver(s,0,s.groups),false);
   if(id==='train')assert.equal(deliver(s,s.answer-1,0),false);
   for(let k=0;k<s.groups*s.size;k++){
    const target=Math.floor(k/s.size),piece=id==='train'?s.answer:k;
    assert.equal(s.done,false);
    if(target>0)assert.equal(deliver(s,piece,0),false);
    assert.equal(deliver(s,piece,target),true);
    assert.equal(deliver(s,piece,target),false);
   }
   assert.equal(s.done,true);
   assert.equal(s.loads.every(n=>n===s.size),true);
  }
 });
}
test('Oficina alterna forma, cor e forma no último nível',()=>{
 const s=env.sortNew(2,()=>.4);
 for(let k=0;k<9;k++){
  assert.equal(env.sortByColor(s),k>=3&&k<6);
  const n=env.sortTarget(s);
  assert.equal(env.sortPut(s,(n+1)%3),false);
  assert.equal(s.index,k);
  assert.equal(env.sortPut(s,n),true);
 }
});
test('Salto não duplica no ar e preserva a entrada junto ao pouso',()=>{
 const s=env.platformNew(0);
 env.platformJump(s);
 for(let i=0;i<16;i++)env.platformTick(s,1/60);
 const before=s.vy;
 env.platformJump(s);
 assert.equal(s.vy,before);
 while(s.y>.35)env.platformTick(s,1/60);
 env.platformJump(s);
 for(let i=0;i<6;i++)env.platformTick(s,1/60);
 assert.ok(s.vy>0);
});
test('Simulação permanece igual com leitura de posição e pontos',()=>{
 for(let level=0;level<3;level++){
  const a=env.obstacleNew(level),b=env.obstacleNew(level);
  for(let k=0;k<800;k++){
   if(k%64===0)a.lane=b.lane=(k/64)%3;
   if(k%92===0)a.hop=b.hop=.84;
   env.obstacleTick(a,1/60);
   const report={distance:b.distance,stars:b.stars,lane:b.lane};
   assert.ok(Number.isFinite(report.distance));
   env.obstacleTick(b,1/60);
   assert.deepEqual(a,b);
  }
  assert.ok(a.finished);
 }
});
